import { DatabaseMasterModule } from "@/components/database/database-master-module";
import {
  getSuppliers,
  getAthletes,
  getSchools,
  getCampaigns,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DatabasePage() {
  const [suppliers, athletes, schools, campaigns] = await Promise.all([
    getSuppliers(),
    getAthletes(),
    getSchools(),
    getCampaigns(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
            Master Database
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Brand Network Management
          </h1>
          <p className="text-xs text-text-tertiary mt-2 max-w-2xl">
            Kelola supplier, atlet, sekolah, dan campaign data. Search, filter, tambah baru, atau export ke CSV.
          </p>
        </div>
      </div>

      <DatabaseMasterModule
        initialSuppliers={suppliers}
        initialAthletes={athletes}
        initialSchools={schools}
        initialCampaigns={campaigns}
      />
    </div>
  );
}
