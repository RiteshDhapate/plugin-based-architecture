import { type Plugin, type InsertPlugin, type PluginManifest } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Plugin management
  getPlugin(id: string): Promise<Plugin | undefined>;
  getPluginByName(name: string): Promise<Plugin | undefined>;
  getAllPlugins(): Promise<Plugin[]>;
  getInstalledPlugins(): Promise<Plugin[]>;
  createPlugin(plugin: InsertPlugin): Promise<Plugin>;
  updatePlugin(id: string, updates: Partial<InsertPlugin>): Promise<Plugin | undefined>;
  deletePlugin(id: string): Promise<boolean>;
  
  // Plugin state management
  enablePlugin(id: string): Promise<boolean>;
  disablePlugin(id: string): Promise<boolean>;
  
  // Plugin registry (available plugins)
  getRegistryPlugins(): Promise<PluginManifest[]>;
}

export class MemStorage implements IStorage {
  private plugins: Map<string, Plugin>;
  private registry: PluginManifest[];

  constructor() {
    this.plugins = new Map();
    this.registry = this.initializeRegistry();
  }

  // Initialize with sample registry plugins
  private initializeRegistry(): PluginManifest[] {
    return [
      {
        name: "com.example.todo-widget",
        version: "1.2.0",
        displayName: "Todo Widget",
        description: "A beautiful todo list widget for your sidebar. Track tasks, set priorities, and manage your workflow efficiently.",
        author: "Example Team",
        entry: "https://cdn.example.com/plugins/todo/v1.2.0/main.js",
        integrity: "sha256-abcd1234efgh5678ijkl9012mnop3456qrst7890uvwx1234yzab5678",
        permissions: ["storage", "telemetry", "ui:mount:sidebar"],
        capabilities: ["widget"],
        mountPoints: [
          {
            type: "sidebar",
            id: "plugin-sidebar",
            label: "Todos",
          },
        ],
        compatibility: {
          hostVersion: ">=1.0.0 <3.0.0",
        },
        signedBy: "example-publisher-key",
      },
      {
        name: "com.example.dashboard-route",
        version: "2.0.1",
        displayName: "Analytics Dashboard",
        description: "Comprehensive analytics dashboard with charts, metrics, and real-time data visualization. Get insights into your application performance.",
        author: "Analytics Corp",
        entry: "https://cdn.example.com/plugins/dashboard/v2.0.1/main.js",
        integrity: "sha256-xyz9876wvu5432tsr1098qpo7654nml3210kji9876hgf5432edc1098",
        permissions: ["http:get:/api/analytics/*", "http:get:/api/metrics/*", "router", "telemetry", "ui:mount:sidebar"],
        capabilities: ["route", "widget"],
        mountPoints: [
          {
            type: "sidebar",
            id: "plugin-sidebar",
            label: "Dashboard",
          },
        ],
        compatibility: {
          hostVersion: ">=1.0.0 <3.0.0",
        },
        signedBy: "analytics-corp-key",
      },
      {
        name: "com.example.theme-switcher",
        version: "1.0.5",
        displayName: "Theme Switcher",
        description: "Quick theme switcher toolbar plugin. Toggle between light and dark modes with beautiful animations.",
        author: "Design Studio",
        entry: "https://cdn.example.com/plugins/theme/v1.0.5/main.js",
        integrity: "sha256-theme123switch456beautiful789animations012plugin345switcher678",
        permissions: ["storage", "telemetry", "ui:mount:toolbar"],
        capabilities: ["toolbar"],
        mountPoints: [
          {
            type: "toolbar",
            id: "plugin-toolbar",
            label: "Theme",
          },
        ],
        compatibility: {
          hostVersion: ">=1.0.0 <2.0.0",
        },
      },
      {
        name: "com.example.api-explorer",
        version: "3.1.0",
        displayName: "API Explorer",
        description: "Interactive API explorer and tester. Make HTTP requests, inspect responses, and debug your integrations with ease.",
        author: "DevTools Inc",
        entry: "https://cdn.example.com/plugins/api-explorer/v3.1.0/main.js",
        integrity: "sha256-api9999explorer8888testing7777http6666requests5555debug4444",
        permissions: [
          "http:get:*",
          "http:post:*",
          "http:put:*",
          "http:delete:*",
          "storage",
          "router",
          "telemetry",
          "ui:mount:sidebar",
        ],
        capabilities: ["route", "widget"],
        mountPoints: [
          {
            type: "sidebar",
            id: "plugin-sidebar",
            label: "API Explorer",
          },
        ],
        compatibility: {
          hostVersion: ">=1.2.0 <4.0.0",
        },
        signedBy: "devtools-inc-key",
      },
      {
        name: "com.example.notifications",
        version: "1.5.2",
        displayName: "Notifications Center",
        description: "Centralized notifications center with real-time updates, filtering, and customizable alerts for your application.",
        author: "Notify Team",
        entry: "https://cdn.example.com/plugins/notifications/v1.5.2/main.js",
        integrity: "sha256-notify1111center2222realtime3333updates4444alerts5555filter6666",
        permissions: ["http:get:/api/notifications/*", "storage", "telemetry", "ui:mount:toolbar"],
        capabilities: ["widget", "toolbar"],
        mountPoints: [
          {
            type: "toolbar",
            id: "plugin-toolbar",
            label: "Notifications",
          },
        ],
        compatibility: {
          hostVersion: ">=1.0.0 <3.0.0",
        },
        signedBy: "notify-team-key",
      },
      {
        name: "com.example.markdown-editor",
        version: "2.3.0",
        displayName: "Markdown Editor",
        description: "Rich markdown editor with live preview, syntax highlighting, and export capabilities. Perfect for documentation and notes.",
        author: "Editor Pro",
        entry: "https://cdn.example.com/plugins/markdown/v2.3.0/main.js",
        integrity: "sha256-markdown7777editor8888preview9999syntax0000highlight1111export2222",
        permissions: ["storage", "telemetry", "ui:mount:sidebar"],
        capabilities: ["route", "widget"],
        mountPoints: [
          {
            type: "sidebar",
            id: "plugin-sidebar",
            label: "Markdown",
          },
        ],
        compatibility: {
          hostVersion: ">=1.1.0 <3.0.0",
        },
      },
    ];
  }

  async getPlugin(id: string): Promise<Plugin | undefined> {
    return this.plugins.get(id);
  }

  async getPluginByName(name: string): Promise<Plugin | undefined> {
    return Array.from(this.plugins.values()).find((plugin) => {
      const manifest = plugin.manifest as PluginManifest;
      return manifest.name === name;
    });
  }

  async getAllPlugins(): Promise<Plugin[]> {
    return Array.from(this.plugins.values());
  }

  async getInstalledPlugins(): Promise<Plugin[]> {
    return Array.from(this.plugins.values());
  }

  async createPlugin(insertPlugin: InsertPlugin): Promise<Plugin> {
    const manifest = insertPlugin.manifest as PluginManifest;
    const id = manifest.name; // Use plugin name as ID for uniqueness
    const installedAt = new Date().toISOString();
    
    const plugin: Plugin = {
      id,
      ...insertPlugin,
      installedAt,
    };
    
    this.plugins.set(id, plugin);
    return plugin;
  }

  async updatePlugin(id: string, updates: Partial<InsertPlugin>): Promise<Plugin | undefined> {
    const existing = this.plugins.get(id);
    if (!existing) {
      return undefined;
    }

    const updated: Plugin = {
      ...existing,
      ...updates,
    };

    this.plugins.set(id, updated);
    return updated;
  }

  async deletePlugin(id: string): Promise<boolean> {
    return this.plugins.delete(id);
  }

  async enablePlugin(id: string): Promise<boolean> {
    const plugin = this.plugins.get(id);
    if (!plugin) {
      return false;
    }

    plugin.enabled = true;
    this.plugins.set(id, plugin);
    return true;
  }

  async disablePlugin(id: string): Promise<boolean> {
    const plugin = this.plugins.get(id);
    if (!plugin) {
      return false;
    }

    plugin.enabled = false;
    this.plugins.set(id, plugin);
    return true;
  }

  async getRegistryPlugins(): Promise<PluginManifest[]> {
    return this.registry;
  }
}

export const storage = new MemStorage();
