import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Save, Globe, Smartphone, Palette, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PageHeader } from "@/components/lms-ui";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: [
    { title: "Settings — Admin" },
    { name: "description", content: "Website and mobile app settings." },
    { property: "og:title", content: "Settings" },
    { property: "og:description", content: "Platform configuration." },
  ]}),
  component: S,
});

function S() {
  const [site, setSite] = useState({ name: "Lumen LMS", tagline: "Learn. Ship. Grow.", url: "https://lumen-lms.com", supportEmail: "support@lumen-lms.com", description: "A modern learning management system." });
  const [app, setApp] = useState({ iosVersion: "2.4.1", androidVersion: "2.4.1", forceUpdate: false, maintenanceMode: false, pushEnabled: true });
  const [brand, setBrand] = useState({ primary: "#4f46e5", logo: "/logo.png", favicon: "/favicon.png" });
  const [security, setSecurity] = useState({ twoFactor: true, sessionMinutes: 60, passwordMinLength: 8, allowSignups: true });

  return (
    <div>
      <PageHeader title="Platform Settings" description="Configure the website, mobile apps, branding, and security." />
      <Tabs defaultValue="site">
        <TabsList className="mb-4">
          <TabsTrigger value="site"><Globe className="h-4 w-4 mr-1" /> Website</TabsTrigger>
          <TabsTrigger value="app"><Smartphone className="h-4 w-4 mr-1" /> Mobile App</TabsTrigger>
          <TabsTrigger value="brand"><Palette className="h-4 w-4 mr-1" /> Branding</TabsTrigger>
          <TabsTrigger value="security"><Shield className="h-4 w-4 mr-1" /> Security</TabsTrigger>
        </TabsList>

        <TabsContent value="site">
          <Card>
            <CardHeader><CardTitle>Website Settings</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><Label>Site Name</Label><Input value={site.name} onChange={(e) => setSite({ ...site, name: e.target.value })} /></div>
              <div><Label>Tagline</Label><Input value={site.tagline} onChange={(e) => setSite({ ...site, tagline: e.target.value })} /></div>
              <div><Label>Base URL</Label><Input value={site.url} onChange={(e) => setSite({ ...site, url: e.target.value })} /></div>
              <div><Label>Support Email</Label><Input value={site.supportEmail} onChange={(e) => setSite({ ...site, supportEmail: e.target.value })} /></div>
              <div className="md:col-span-2"><Label>Meta Description</Label><Textarea value={site.description} onChange={(e) => setSite({ ...site, description: e.target.value })} /></div>
              <div className="md:col-span-2"><Button onClick={() => toast.success("Website settings saved")}><Save className="mr-1 h-4 w-4" /> Save</Button></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="app">
          <Card>
            <CardHeader><CardTitle>Mobile App Settings</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><Label>iOS Version</Label><Input value={app.iosVersion} onChange={(e) => setApp({ ...app, iosVersion: e.target.value })} /></div>
              <div><Label>Android Version</Label><Input value={app.androidVersion} onChange={(e) => setApp({ ...app, androidVersion: e.target.value })} /></div>
              <div className="flex items-center justify-between rounded border p-3"><Label>Force Update</Label><Switch checked={app.forceUpdate} onCheckedChange={(v) => setApp({ ...app, forceUpdate: v })} /></div>
              <div className="flex items-center justify-between rounded border p-3"><Label>Maintenance Mode</Label><Switch checked={app.maintenanceMode} onCheckedChange={(v) => setApp({ ...app, maintenanceMode: v })} /></div>
              <div className="flex items-center justify-between rounded border p-3 md:col-span-2"><Label>Push Notifications</Label><Switch checked={app.pushEnabled} onCheckedChange={(v) => setApp({ ...app, pushEnabled: v })} /></div>
              <div className="md:col-span-2"><Button onClick={() => toast.success("App settings saved")}><Save className="mr-1 h-4 w-4" /> Save</Button></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="brand">
          <Card>
            <CardHeader><CardTitle>Branding</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><Label>Primary Color</Label><div className="flex gap-2"><Input type="color" value={brand.primary} onChange={(e) => setBrand({ ...brand, primary: e.target.value })} className="w-16 h-10 p-1" /><Input value={brand.primary} onChange={(e) => setBrand({ ...brand, primary: e.target.value })} /></div></div>
              <div><Label>Logo URL</Label><Input value={brand.logo} onChange={(e) => setBrand({ ...brand, logo: e.target.value })} /></div>
              <div className="md:col-span-2"><Label>Favicon URL</Label><Input value={brand.favicon} onChange={(e) => setBrand({ ...brand, favicon: e.target.value })} /></div>
              <div className="md:col-span-2"><Button onClick={() => toast.success("Branding saved")}><Save className="mr-1 h-4 w-4" /> Save</Button></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader><CardTitle>Security & Access</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded border p-3"><Label>Require 2FA for Admins</Label><Switch checked={security.twoFactor} onCheckedChange={(v) => setSecurity({ ...security, twoFactor: v })} /></div>
              <div className="flex items-center justify-between rounded border p-3"><Label>Allow Public Signups</Label><Switch checked={security.allowSignups} onCheckedChange={(v) => setSecurity({ ...security, allowSignups: v })} /></div>
              <div><Label>Session Timeout (minutes)</Label><Input type="number" value={security.sessionMinutes} onChange={(e) => setSecurity({ ...security, sessionMinutes: Number(e.target.value) })} /></div>
              <div><Label>Min Password Length</Label><Input type="number" value={security.passwordMinLength} onChange={(e) => setSecurity({ ...security, passwordMinLength: Number(e.target.value) })} /></div>
              <div className="md:col-span-2"><Button onClick={() => toast.success("Security saved")}><Save className="mr-1 h-4 w-4" /> Save</Button></div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
