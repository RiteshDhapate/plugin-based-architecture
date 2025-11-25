import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";
import type { PluginContext, PluginManifest } from "@shared/schema";

interface IframeSandboxProps {
  manifest: PluginManifest;
  enabled: boolean;
  mountPointId: string;
  onError?: (error: string) => void;
}

export function IframeSandbox({ manifest, enabled, mountPointId, onError }: IframeSandboxProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!enabled || !iframeRef.current) {
      return;
    }

    const iframe = iframeRef.current;
    
    // Handle both absolute and relative URLs
    let entryUrl: URL;
    try {
      entryUrl = new URL(manifest.entry);
    } catch {
      // Relative URL - resolve against current origin
      entryUrl = new URL(manifest.entry, window.location.origin);
    }
    const targetOrigin = entryUrl.origin;

    // Create plugin context with host API
    const pluginContext: PluginContext = {
      id: manifest.name,
      hostVersion: "1.0.0",
      permissions: manifest.permissions,
      api: {
        storage: {
          async get(key: string) {
            // Check permission
            if (!manifest.permissions.includes("storage")) {
              throw new Error("Permission denied: storage");
            }
            return JSON.parse(localStorage.getItem(`plugin:${manifest.name}:${key}`) || "null");
          },
          async set(key: string, value: any) {
            // Check permission
            if (!manifest.permissions.includes("storage")) {
              throw new Error("Permission denied: storage");
            }
            localStorage.setItem(`plugin:${manifest.name}:${key}`, JSON.stringify(value));
          },
        },
        http: {
          async request(input) {
            // Check if plugin has permission for this HTTP request
            const requestMethod = input.method.toLowerCase();
            
            // Parse the request URL to extract pathname (handle both absolute and relative URLs)
            let requestPathname: string;
            try {
              const url = new URL(input.url, window.location.origin);
              requestPathname = url.pathname;
            } catch {
              // If URL parsing fails, use the raw URL as fallback
              requestPathname = input.url;
            }
            
            const hasPermission = manifest.permissions.some((perm) => {
              // Permission format: http:<method>:<path-pattern>
              if (!perm.startsWith("http:")) return false;
              
              const parts = perm.split(":");
              if (parts.length < 3) return false;
              
              const permMethod = parts[1].toLowerCase();
              const permPath = parts.slice(2).join(":"); // Rejoin in case path has colons
              
              // Check method matches
              if (permMethod !== requestMethod && permMethod !== "*") {
                return false;
              }
              
              // Check pathname matches (convert wildcard to regex)
              const pathRegex = new RegExp("^" + permPath.replace(/\*/g, ".*") + "$");
              return pathRegex.test(requestPathname);
            });

            if (!hasPermission) {
              throw new Error(`Permission denied for ${input.method} ${requestPathname}`);
            }

            const response = await fetch(input.url, {
              method: input.method,
              headers: input.headers,
              body: input.body ? JSON.stringify(input.body) : undefined,
            });

            return await response.json();
          },
        },
        router: {
          navigate(path: string) {
            // Check for explicit router permission (no implicit grants)
            if (!manifest.permissions.includes("router")) {
              throw new Error("Permission denied: router");
            }
            window.location.hash = path;
          },
          registerRoute(path: string, mount: (el: HTMLElement) => void) {
            // Check for explicit router permission (no implicit grants)
            if (!manifest.permissions.includes("router")) {
              throw new Error("Permission denied: router");
            }
            console.log("Plugin registered route:", path);
          },
        },
        telemetry: {
          track(event: string, props?: Record<string, any>) {
            // Check for telemetry permission
            const hasTelemetryPermission = manifest.permissions.includes("telemetry") || 
              manifest.permissions.some(p => p.startsWith("telemetry:"));
            if (!hasTelemetryPermission) {
              // Silently ignore telemetry if no permission (don't break plugin)
              return;
            }
            console.log(`[Telemetry] ${manifest.name}:`, event, props);
          },
        },
        i18n: {
          t(key: string) {
            return key; // Simple passthrough for MVP
          },
        },
      },
    };

    // Message handler for plugin communication
    const handleMessage = (event: MessageEvent) => {
      // Verify origin
      if (event.origin !== targetOrigin) {
        return;
      }

      const { type, payload, id } = event.data;

      switch (type) {
        case "PLUGIN_READY":
          setLoading(false);
          // Send mount command
          if (!mountedRef.current) {
            iframe.contentWindow?.postMessage(
              {
                type: "HOST_MOUNT",
                payload: {
                  context: pluginContext,
                  mountPointId,
                },
                id: Date.now(),
              },
              targetOrigin
            );
            mountedRef.current = true;
          }
          break;

        case "PLUGIN_ERROR":
          setError(payload.message || "Plugin error");
          onError?.(payload.message);
          break;

        case "PLUGIN_LOG":
          console.log(`[Plugin ${manifest.name}]:`, payload);
          break;

        case "API_CALL":
          // Handle API calls from plugin
          handleApiCall(event.data, targetOrigin);
          break;
      }
    };

    const handleApiCall = async (data: any, targetOrigin: string) => {
      const { payload, id } = data;
      const { method, args } = payload;

      try {
        let result;
        
        // Route API calls to appropriate handler
        if (method.startsWith("storage.")) {
          const storageMethod = method.split(".")[1];
          result = await pluginContext.api.storage[storageMethod as "get" | "set"](...args);
        } else if (method.startsWith("http.")) {
          result = await pluginContext.api.http.request(args[0]);
        } else if (method.startsWith("router.")) {
          const routerMethod = method.split(".")[1];
          pluginContext.api.router[routerMethod as "navigate"](...args);
          result = null;
        } else if (method.startsWith("telemetry.")) {
          pluginContext.api.telemetry.track(...args);
          result = null;
        }

        iframe.contentWindow?.postMessage(
          {
            type: "API_RESPONSE",
            payload: { result },
            id,
          },
          targetOrigin
        );
      } catch (error) {
        iframe.contentWindow?.postMessage(
          {
            type: "API_ERROR",
            payload: { error: error instanceof Error ? error.message : "Unknown error" },
            id,
          },
          targetOrigin
        );
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
      
      // Send unmount message
      if (mountedRef.current && iframe.contentWindow) {
        iframe.contentWindow.postMessage(
          {
            type: "HOST_UNMOUNT",
            payload: {},
            id: Date.now(),
          },
          targetOrigin
        );
        mountedRef.current = false;
      }
    };
  }, [enabled, manifest, mountPointId, onError]);

  if (!enabled) {
    return null;
  }

  return (
    <div className="relative w-full h-full">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading plugin...</p>
          </div>
        </div>
      )}

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <iframe
        ref={iframeRef}
        src={manifest.entry.startsWith("http") ? manifest.entry : new URL(manifest.entry, window.location.origin).href}
        sandbox="allow-scripts allow-same-origin"
        className="w-full h-full border-0"
        title={manifest.displayName}
        data-testid={`iframe-${manifest.name}`}
      />
    </div>
  );
}
