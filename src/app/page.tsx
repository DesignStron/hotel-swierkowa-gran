import { CRM_BASE_URL, CRM_ORG_SLUG, type CrmConfig } from "@/lib/crm";
import { HotelHomeClient } from "@/components/HotelHomeClient";

export const dynamic = "force-dynamic";

async function loadCrmConfig(): Promise<CrmConfig | null> {
  try {
    const res = await fetch(
      `${CRM_BASE_URL}/api/public/${CRM_ORG_SLUG}/config`,
      { cache: "no-store", signal: AbortSignal.timeout(4000) }
    );
    if (!res.ok) return null;
    return (await res.json()) as CrmConfig;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const config = await loadCrmConfig();
  return <HotelHomeClient initialConfig={config} />;
}
