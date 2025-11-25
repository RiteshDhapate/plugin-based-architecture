import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { pluginManifestSchema, type PluginManifest } from "@shared/schema";
import { z } from "zod";

// Validation helper
function validateManifest(manifest: unknown): { valid: boolean; errors?: any } {
  try {
    pluginManifestSchema.parse(manifest);
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, errors: error.errors };
    }
    return { valid: false, errors: [{ message: "Unknown validation error" }] };
  }
}

// Version compatibility check (semver-like)
function checkCompatibility(hostVersion: string, requiredVersion: string): boolean {
  // Simple compatibility check
  // In production, use a proper semver library
  return true; // For MVP, assume all compatible
}

// Integrity verification (SRI)
function verifyIntegrity(content: string, expectedHash: string): boolean {
  // In production, implement actual SHA-256 verification
  // For MVP, we'll skip actual verification
  return expectedHash.startsWith("sha256-");
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all plugins from registry (available for installation)
  app.get("/api/plugins/registry", async (_req, res) => {
    try {
      const registryPlugins = await storage.getRegistryPlugins();
      res.json(registryPlugins);
    } catch (error) {
      console.error("Failed to fetch registry:", error);
      res.status(500).json({ error: "Failed to fetch plugin registry" });
    }
  });

  // Get all installed plugins
  app.get("/api/plugins/installed", async (_req, res) => {
    try {
      const installed = await storage.getInstalledPlugins();
      res.json(installed);
    } catch (error) {
      console.error("Failed to fetch installed plugins:", error);
      res.status(500).json({ error: "Failed to fetch installed plugins" });
    }
  });

  // Get specific plugin by name (from registry or installed)
  app.get("/api/plugins/:name", async (req, res) => {
    try {
      const { name } = req.params;
      
      // First check if it's installed
      const installed = await storage.getPluginByName(name);
      if (installed) {
        const manifest = installed.manifest as PluginManifest;
        return res.json({
          manifest,
          enabled: installed.enabled,
          installedAt: installed.installedAt,
          isInstalled: true,
        });
      }

      // Check registry
      const registryPlugins = await storage.getRegistryPlugins();
      const registryPlugin = registryPlugins.find((p) => p.name === name);
      
      if (registryPlugin) {
        return res.json({
          manifest: registryPlugin,
          enabled: false,
          isInstalled: false,
        });
      }

      res.status(404).json({ error: "Plugin not found" });
    } catch (error) {
      console.error("Failed to fetch plugin:", error);
      res.status(500).json({ error: "Failed to fetch plugin" });
    }
  });

  // Validate plugin manifest
  app.post("/api/plugins/validate", async (req, res) => {
    try {
      const manifest = req.body;
      
      // Validate schema
      const validation = validateManifest(manifest);
      if (!validation.valid) {
        return res.status(400).json({
          valid: false,
          errors: validation.errors,
        });
      }

      // Check compatibility
      const hostVersion = "1.0.0"; // This should come from config
      const compatible = checkCompatibility(hostVersion, manifest.compatibility.hostVersion);
      
      if (!compatible) {
        return res.status(400).json({
          valid: false,
          errors: [{ message: "Plugin is not compatible with host version" }],
        });
      }

      // Verify integrity format (not actual hash verification in MVP)
      if (!verifyIntegrity("", manifest.integrity)) {
        return res.status(400).json({
          valid: false,
          errors: [{ message: "Invalid integrity hash format" }],
        });
      }

      res.json({
        valid: true,
        compatible: true,
        securityStatus: manifest.signedBy ? "signed" : "unsigned",
      });
    } catch (error) {
      console.error("Validation error:", error);
      res.status(500).json({ error: "Validation failed" });
    }
  });

  // Install a plugin
  app.post("/api/plugins/install", async (req, res) => {
    try {
      const { manifest } = req.body;
      
      if (!manifest) {
        return res.status(400).json({ error: "Manifest is required" });
      }

      // Validate manifest
      const validation = validateManifest(manifest);
      if (!validation.valid) {
        return res.status(400).json({
          error: "Invalid manifest",
          details: validation.errors,
        });
      }

      // Check if already installed
      const existing = await storage.getPluginByName(manifest.name);
      if (existing) {
        return res.status(409).json({ error: "Plugin already installed" });
      }

      // Create plugin
      const plugin = await storage.createPlugin({
        manifest,
        enabled: false,
      });

      res.status(201).json(plugin);
    } catch (error) {
      console.error("Failed to install plugin:", error);
      res.status(500).json({ error: "Failed to install plugin" });
    }
  });

  // Enable a plugin
  app.post("/api/plugins/:id/enable", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.enablePlugin(id);
      
      if (!success) {
        return res.status(404).json({ error: "Plugin not found" });
      }

      const plugin = await storage.getPlugin(id);
      res.json(plugin);
    } catch (error) {
      console.error("Failed to enable plugin:", error);
      res.status(500).json({ error: "Failed to enable plugin" });
    }
  });

  // Disable a plugin
  app.post("/api/plugins/:id/disable", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.disablePlugin(id);
      
      if (!success) {
        return res.status(404).json({ error: "Plugin not found" });
      }

      const plugin = await storage.getPlugin(id);
      res.json(plugin);
    } catch (error) {
      console.error("Failed to disable plugin:", error);
      res.status(500).json({ error: "Failed to disable plugin" });
    }
  });

  // Uninstall a plugin
  app.delete("/api/plugins/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // First disable if enabled
      await storage.disablePlugin(id);
      
      // Then delete
      const success = await storage.deletePlugin(id);
      
      if (!success) {
        return res.status(404).json({ error: "Plugin not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Failed to uninstall plugin:", error);
      res.status(500).json({ error: "Failed to uninstall plugin" });
    }
  });

  // Update plugin permissions (enable/disable specific permissions)
  app.patch("/api/plugins/:id/permissions", async (req, res) => {
    try {
      const { id } = req.params;
      const { permissions } = req.body;

      const plugin = await storage.getPlugin(id);
      if (!plugin) {
        return res.status(404).json({ error: "Plugin not found" });
      }

      // In a real implementation, you'd update the enabled permissions
      // For MVP, we'll just return success
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to update permissions:", error);
      res.status(500).json({ error: "Failed to update permissions" });
    }
  });

  // Bulk operations
  app.post("/api/plugins/bulk/enable", async (req, res) => {
    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids)) {
        return res.status(400).json({ error: "IDs must be an array" });
      }

      const results = await Promise.all(
        ids.map(async (id) => {
          const success = await storage.enablePlugin(id);
          return { id, success };
        })
      );

      res.json({ results });
    } catch (error) {
      console.error("Bulk enable failed:", error);
      res.status(500).json({ error: "Bulk enable failed" });
    }
  });

  app.post("/api/plugins/bulk/disable", async (req, res) => {
    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids)) {
        return res.status(400).json({ error: "IDs must be an array" });
      }

      const results = await Promise.all(
        ids.map(async (id) => {
          const success = await storage.disablePlugin(id);
          return { id, success };
        })
      );

      res.json({ results });
    } catch (error) {
      console.error("Bulk disable failed:", error);
      res.status(500).json({ error: "Bulk disable failed" });
    }
  });

  app.delete("/api/plugins/bulk", async (req, res) => {
    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids)) {
        return res.status(400).json({ error: "IDs must be an array" });
      }

      const results = await Promise.all(
        ids.map(async (id) => {
          await storage.disablePlugin(id);
          const success = await storage.deletePlugin(id);
          return { id, success };
        })
      );

      res.json({ results });
    } catch (error) {
      console.error("Bulk delete failed:", error);
      res.status(500).json({ error: "Bulk delete failed" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
