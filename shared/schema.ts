import { pgTable, text, varchar, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Plugin Manifest Schema (matches specification)
export const pluginManifestSchema = z.object({
  name: z.string().regex(/^[a-z0-9-_.]+\.[a-z0-9-_.]+\.[a-z0-9-_]+$/, "Must be in format: com.example.plugin-name"),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, "Must be semantic version (e.g., 1.2.0)"),
  displayName: z.string().min(1),
  description: z.string(),
  author: z.string(),
  entry: z.string().url("Must be a valid URL"),
  integrity: z.string().regex(/^sha256-[A-Za-z0-9+/=]+$/, "Must be SHA256 integrity hash"),
  permissions: z.array(z.string()),
  capabilities: z.array(z.enum(["widget", "route", "toolbar", "modal"])),
  mountPoints: z.array(z.object({
    type: z.enum(["sidebar", "toolbar", "modal"]),
    id: z.string(),
    label: z.string(),
  })),
  compatibility: z.object({
    hostVersion: z.string(),
  }),
  signedBy: z.string().optional(),
});

export type PluginManifest = z.infer<typeof pluginManifestSchema>;

// Permission types
export const permissionSchema = z.union([
  z.literal("storage"),
  z.literal("router"),
  z.literal("telemetry"),
  z.string().regex(/^http:(get|post|put|delete):.*$/, "HTTP permission format: http:method:path"),
  z.string().regex(/^telemetry:.*$/, "Telemetry permission format: telemetry:scope"),
  z.literal("ui:mount:sidebar"),
  z.literal("ui:mount:toolbar"),
]);

export type Permission = z.infer<typeof permissionSchema>;

// Plugin state in storage
export const plugins = pgTable("plugins", {
  id: varchar("id").primaryKey(),
  manifest: jsonb("manifest").notNull(),
  enabled: boolean("enabled").notNull().default(false),
  installedAt: text("installed_at").notNull(),
});

export const insertPluginSchema = createInsertSchema(plugins).omit({
  id: true,
  installedAt: true,
});

export type InsertPlugin = z.infer<typeof insertPluginSchema>;
export type Plugin = typeof plugins.$inferSelect;

// Plugin Context API Types (TypeScript runtime API)
export interface PluginStorageAPI {
  get(key: string): Promise<any>;
  set(key: string, value: any): Promise<void>;
}

export interface PluginHttpAPI {
  request(input: {
    method: string;
    url: string;
    headers?: Record<string, string>;
    body?: any;
  }): Promise<any>;
}

export interface PluginRouterAPI {
  navigate(path: string): void;
  registerRoute(path: string, mount: (el: HTMLElement) => void): void;
}

export interface PluginTelemetryAPI {
  track(event: string, props?: Record<string, any>): void;
}

export interface PluginI18nAPI {
  t(key: string): string;
}

export interface PluginContext {
  id: string;
  hostVersion: string;
  permissions: Permission[];
  api: {
    storage: PluginStorageAPI;
    http: PluginHttpAPI;
    router: PluginRouterAPI;
    telemetry: PluginTelemetryAPI;
    i18n: PluginI18nAPI;
  };
}

export interface PluginModule {
  mount(ctx: PluginContext, mountPoint: HTMLElement): Promise<void> | void;
  unmount?(ctx: PluginContext, mountPoint: HTMLElement): Promise<void> | void;
  onHostEvent?(event: string, payload?: any): void;
}

// Risk level for permissions
export type RiskLevel = "high" | "medium" | "low";

export function getPermissionRisk(permission: string): RiskLevel {
  if (permission.includes("http:post") || permission.includes("http:put") || permission.includes("http:delete")) {
    return "high";
  }
  if (permission === "storage" || permission.includes("http:get")) {
    return "medium";
  }
  return "low";
}

// Plugin status
export type PluginStatus = "enabled" | "disabled" | "loading" | "error";
export type SecurityStatus = "verified" | "signed" | "unsigned" | "invalid";
export type CompatibilityStatus = "compatible" | "upgrade-available" | "incompatible";
