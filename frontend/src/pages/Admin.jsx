import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PortalHeader } from "@/components/portal/PortalHeader";
import { Eyebrow } from "@/components/isct/Primitives";
import { AppsAdmin } from "@/components/admin/AppsAdmin";
import { UsersPanel } from "@/components/admin/UsersPanel";
import { AuditPanel } from "@/components/admin/AuditPanel";

const TABS = [
  { id: "apps", label: "Apps", el: <AppsAdmin /> },
  { id: "users", label: "Users", el: <UsersPanel /> },
  { id: "audit", label: "Audit log", el: <AuditPanel /> },
];

export default function Admin() {
  return (
    <div className="min-h-screen bg-v-ink" data-testid="admin-page">
      <PortalHeader title="ISCT Admin" />
      <main className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8">
        <Eyebrow>Administration</Eyebrow>
        <h1 className="heading mt-4 text-4xl text-v-text sm:text-5xl">Control Room.</h1>
        <Tabs defaultValue="apps" className="mt-10">
          <TabsList className="h-auto rounded-full border border-v-line bg-v-surface p-1">
            {TABS.map((t) => (
              <TabsTrigger key={t.id} value={t.id} data-testid={`admin-tab-${t.id}`}
                className="rounded-full px-5 py-2 text-sm font-bold text-v-mute data-[state=active]:bg-v-orange data-[state=active]:text-v-ink">
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {TABS.map((t) => <TabsContent key={t.id} value={t.id} className="mt-6">{t.el}</TabsContent>)}
        </Tabs>
      </main>
    </div>
  );
}
