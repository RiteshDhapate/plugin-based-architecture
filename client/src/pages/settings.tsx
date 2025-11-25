import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DevModeLoader } from "@/components/dev-mode-loader";
import { Badge } from "@/components/ui/badge";
import { Settings as SettingsIcon, Shield, Bell, Zap } from "lucide-react";
import { useState } from "react";

export default function Settings() {
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [strictMode, setStrictMode] = useState(false);

  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="border-b border-border bg-background">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-semibold text-foreground mb-2">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Configure plugin system behavior and preferences
          </p>
        </div>
      </div>

      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
          <DevModeLoader />

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 text-primary">
                  <SettingsIcon className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle>General Settings</CardTitle>
                  <CardDescription>Plugin system configuration</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="auto-update" className="text-sm font-medium">
                    Auto-update plugins
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically update plugins to the latest compatible version
                  </p>
                </div>
                <Switch
                  id="auto-update"
                  checked={autoUpdate}
                  onCheckedChange={setAutoUpdate}
                  data-testid="switch-auto-update"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notifications" className="text-sm font-medium">
                    Plugin notifications
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Show notifications when plugins are installed or updated
                  </p>
                </div>
                <Switch
                  id="notifications"
                  checked={notifications}
                  onCheckedChange={setNotifications}
                  data-testid="switch-notifications"
                />
              </div>

              <Separator />

              <div className="space-y-3">
                <Label htmlFor="host-version" className="text-sm font-medium">
                  Host version
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="host-version"
                    defaultValue="1.0.0"
                    className="font-mono"
                    readOnly
                    data-testid="input-host-version"
                  />
                  <Badge variant="secondary" className="self-center">
                    Current
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Plugins check compatibility against this version
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 text-primary">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>Plugin security and permissions</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="strict-mode" className="text-sm font-medium">
                    Strict security mode
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Only allow verified and signed plugins to be installed
                  </p>
                </div>
                <Switch
                  id="strict-mode"
                  checked={strictMode}
                  onCheckedChange={setStrictMode}
                  data-testid="switch-strict-mode"
                />
              </div>

              <Separator />

              <div className="space-y-3">
                <Label className="text-sm font-medium">Trusted publishers</Label>
                <p className="text-xs text-muted-foreground">
                  Manage trusted plugin publishers and signature keys
                </p>
                <Button variant="outline" size="sm" data-testid="button-manage-publishers">
                  Manage Publishers
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 text-primary">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle>Performance</CardTitle>
                  <CardDescription>Resource limits and quotas</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="max-storage" className="text-sm font-medium">
                  Max storage per plugin (MB)
                </Label>
                <Input
                  id="max-storage"
                  type="number"
                  defaultValue="10"
                  data-testid="input-max-storage"
                />
                <p className="text-xs text-muted-foreground">
                  Maximum storage quota for each plugin
                </p>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label htmlFor="max-requests" className="text-sm font-medium">
                  Max HTTP requests per minute
                </Label>
                <Input
                  id="max-requests"
                  type="number"
                  defaultValue="60"
                  data-testid="input-max-requests"
                />
                <p className="text-xs text-muted-foreground">
                  Rate limit for plugin HTTP requests
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" data-testid="button-reset-settings">
              Reset to Defaults
            </Button>
            <Button variant="default" data-testid="button-save-settings">
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
