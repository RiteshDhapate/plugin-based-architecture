# Plugin Architecture System

## Overview
Production-ready plugin architecture with secure runtime loading, sandboxed execution via iframes, comprehensive lifecycle management, granular permission controls, and admin UI.

## Current Status
- **Backend**: Complete with plugin registry, installation, enable/disable, manifest validation, and permission management APIs
- **Frontend**: Full Material Design + Developer Tool UI with marketplace, detail views, admin panel, and dev mode
- **Security**: Complete permission enforcement for all APIs (storage, HTTP, router, telemetry)
- **Architecture**: Clean separation with in-memory storage, type-safe schemas, iframe sandboxing

## System Architecture

### Core Components

**Backend (`server/`)**
- `storage.ts`: In-memory plugin registry with 6 example plugins
- `routes.ts`: RESTful API endpoints for plugin CRUD operations
- `index-dev.ts`: Express + Vite dev server

**Frontend (`client/src/`)**
- `App.tsx`: Main application with Shadcn sidebar navigation
- `pages/plugin-registry.tsx`: Marketplace with search and filtering
- `pages/plugin-detail.tsx`: Detailed plugin view with install/enable controls
- `pages/admin-panel.tsx`: System administration and permission management
- `components/iframe-sandbox.tsx`: Secure plugin execution environment
- `components/plugin-mount-point.tsx`: Host mounting system for sidebar/toolbar
- `components/dev-mode-loader.tsx`: Local plugin development loader

**Schema (`shared/schema.ts`)**
- Plugin manifest structure
- Permission types and validation
- Storage interface types

## Permission System

### Permission Types
- `storage`: LocalStorage access (namespaced per plugin)
- `router`: Navigation and route registration
- `telemetry`: Event tracking and monitoring
- `http:<method>:<path-pattern>`: HTTP requests (e.g., `http:get:/api/analytics/*`)
- `telemetry:<scope>`: Scoped telemetry (e.g., `telemetry:errors`)
- `ui:mount:sidebar`: Sidebar mount point access
- `ui:mount:toolbar`: Toolbar mount point access

### Permission Enforcement
All permissions are explicitly checked before API access:
- Storage API: Requires "storage" permission
- Router API: Requires "router" permission (no implicit grants)
- Telemetry API: Requires "telemetry" permission (silent fail if missing)
- HTTP API: Validates method and path pattern separately

## Plugin Lifecycle

1. **Discovery**: Browse plugins in registry (`/`)
2. **Installation**: Validate manifest and create plugin entry (`POST /api/plugins/install`)
3. **Configuration**: View details and permissions (`/plugin/:id`)
4. **Activation**: Enable plugin to load it (`POST /api/plugins/:id/enable`)
5. **Mounting**: Plugin appears in configured mount points (sidebar/toolbar)
6. **Execution**: Iframe sandbox loads plugin entry with postMessage bridge
7. **Deactivation**: Disable plugin (`POST /api/plugins/:id/disable`)
8. **Removal**: Uninstall plugin (`DELETE /api/plugins/:id`)

## Mount Point System

### Host Mount Points
- **Sidebar**: `id="plugin-sidebar"`, `type="sidebar"`
- **Toolbar**: `id="plugin-toolbar"`, `type="toolbar"`

### Plugin Declaration
Plugins declare mount points in manifest:
```json
{
  "mountPoints": [
    {
      "type": "sidebar",
      "id": "plugin-sidebar",
      "label": "My Widget"
    }
  ]
}
```

## Iframe Sandbox & Bridge API

### Sandbox Configuration
- `sandbox="allow-scripts allow-same-origin"`
- postMessage communication with origin validation
- Isolated execution environment

### Bridge API
```typescript
window.pluginAPI = {
  storage: { get, set },
  http: { request },
  router: { navigate, registerRoute },
  telemetry: { track },
  i18n: { t }
}
```

## Development Mode

Load local plugins for testing:
1. Place manifest at `/plugin-manifest.json`
2. Use Dev Mode Loader in UI
3. Auto-reinstalls on 409 conflicts (uninstall + install)
4. Supports both absolute and relative URLs

## Security Features

- Manifest validation at install time
- Explicit permission grants (no implicit permissions)
- Permission enforcement for every API call
- Iframe sandbox isolation
- postMessage origin validation
- Signed manifest support (integrity field)

## Example Plugins

1. **Todo Widget**: Storage + sidebar mounting
2. **Analytics Dashboard**: HTTP + sidebar + router + telemetry
3. **Theme Switcher**: Storage + toolbar
4. **API Explorer**: Full HTTP access + router
5. **Notifications**: HTTP + storage + toolbar
6. **Markdown Editor**: Storage + sidebar + router

## Design System

- **Typography**: Inter (UI), JetBrains Mono (technical data)
- **Theme**: Material Design + Developer Tool aesthetics
- **Colors**: VS Code/GitHub Marketplace inspired
- **Components**: Shadcn UI with consistent spacing and elevation

## Known Issues

- React warnings about hook calls (non-blocking UI warnings)
- Missing keys in PermissionTable component (cosmetic issue)

## Future Enhancements

- Persistent database storage (currently in-memory)
- Plugin marketplace with remote CDN
- Version updates and migration system
- Enhanced dev tools and debugging
- Plugin analytics and usage metrics
