import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, CheckCircle2, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { PluginManifest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface ManifestViewerProps {
  manifest: PluginManifest;
}

interface SectionProps {
  title: string;
  content: any;
  defaultExpanded?: boolean;
}

function ManifestSection({ title, content, defaultExpanded = false }: SectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const contentStr = typeof content === "string" ? content : JSON.stringify(content, null, 2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(contentStr);
    setCopied(true);
    toast({
      title: "Copied to clipboard",
      description: `${title} copied successfully`,
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-border rounded-md overflow-hidden">
      <div
        className="flex items-center justify-between p-3 bg-muted/50 cursor-pointer hover-elevate"
        onClick={() => setIsExpanded(!isExpanded)}
        data-testid={`section-${title.toLowerCase().replace(/\s+/g, "-")}`}
      >
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          )}
          <span className="text-sm font-semibold font-mono">{title}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleCopy();
          }}
          data-testid={`button-copy-${title.toLowerCase().replace(/\s+/g, "-")}`}
        >
          {copied ? (
            <CheckCircle2 className="w-4 h-4 text-green-600" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </Button>
      </div>
      {isExpanded && (
        <div className="p-4 bg-card">
          <pre className="text-xs font-mono overflow-x-auto">
            <code>{contentStr}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

export function ManifestViewer({ manifest }: ManifestViewerProps) {
  const [copiedAll, setCopiedAll] = useState(false);
  const { toast } = useToast();

  const handleCopyAll = async () => {
    const manifestStr = JSON.stringify(manifest, null, 2);
    await navigator.clipboard.writeText(manifestStr);
    setCopiedAll(true);
    toast({
      title: "Manifest copied",
      description: "Full manifest copied to clipboard",
    });
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
        <CardTitle className="text-lg">Plugin Manifest</CardTitle>
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyAll}
          data-testid="button-copy-manifest"
        >
          {copiedAll ? (
            <>
              <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 mr-2" />
              Copy All
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <ManifestSection title="Basic Info" content={{
          name: manifest.name,
          version: manifest.version,
          displayName: manifest.displayName,
          author: manifest.author,
        }} defaultExpanded />
        <ManifestSection title="Entry Point" content={manifest.entry} />
        <ManifestSection title="Integrity Hash" content={manifest.integrity} />
        <ManifestSection title="Permissions" content={manifest.permissions} />
        <ManifestSection title="Capabilities" content={manifest.capabilities} />
        <ManifestSection title="Mount Points" content={manifest.mountPoints} />
        <ManifestSection title="Compatibility" content={manifest.compatibility} />
        {manifest.signedBy && <ManifestSection title="Signature" content={manifest.signedBy} />}
      </CardContent>
    </Card>
  );
}
