import { DatabaseManager } from "@/components/database/database-manager";
import {
  getSuppliers,
  getAthletes,
  getSchools,
  getEvents,
  getCampaigns,
  getCustomers,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DatabasePage() {
  const [suppliers, athletes, schools, events, campaigns, customers] =
    await Promise.all([
      getSuppliers(),
      getAthletes(),
      getSchools(),
      getEvents(),
      getCampaigns(),
      getCustomers(),
    ]);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
            Master Database
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Brand network
          </h1>
          <p className="text-xs text-text-tertiary mt-1.5">
            Klik avatar untuk upload foto · klik field untuk edit · tombol &quot;+ baru&quot; di setiap tab
          </p>
        </div>
      </div>

      <DatabaseManager
        initialSuppliers={suppliers}
        initialAthletes={athletes}
        initialSchools={schools}
        initialEvents={events}
        initialCampaigns={campaigns}
        initialCustomers={customers}
      />
    </div>
  );
}
