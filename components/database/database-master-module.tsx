"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Download, Plus, X } from "lucide-react";
import type { Supplier, Athlete, School, Campaign } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SuppliersTab } from "./tabs/suppliers-tab";
import { AthletesTab } from "./tabs/athletes-tab";
import { SchoolsTab } from "./tabs/schools-tab";
import { CampaignsTab } from "./tabs/campaigns-tab";
import { AddSupplierModal } from "./modals/add-supplier-modal";
import { AddAthleteModal } from "./modals/add-athlete-modal";
import { AddSchoolModal } from "./modals/add-school-modal";
import { AddCampaignModal } from "./modals/add-campaign-modal";

type TabId = "suppliers" | "athletes" | "schools" | "campaigns";

interface DatabaseMasterModuleProps {
  initialSuppliers: Supplier[];
  initialAthletes: Athlete[];
  initialSchools: School[];
  initialCampaigns: Campaign[];
}

const TAB_CONFIG: Record<
  TabId,
  {
    label: string;
    icon: React.ElementType;
    description: string;
    fields: string[];
  }
> = {
  suppliers: {
    label: "Suppliers",
    icon: () => <span>📦</span>,
    description: "Nama, kategori, kota, kontak",
    fields: ["name", "category", "city", "contactPerson"],
  },
  athletes: {
    label: "Athlete Partners",
    icon: () => <span>🏆</span>,
    description: "Nama, olahraga, kota, status",
    fields: ["name", "sport", "city", "status"],
  },
  schools: {
    label: "Schools/Pesantren",
    icon: () => <span>🎓</span>,
    description: "Nama, tipe, kota, partnership status",
    fields: ["name", "type", "city", "partnershipStatus"],
  },
  campaigns: {
    label: "Campaigns",
    icon: () => <span>📢</span>,
    description: "Nama, channel, budget, status",
    fields: ["name", "channel", "budget", "status"],
  },
};

export function DatabaseMasterModule({
  initialSuppliers,
  initialAthletes,
  initialSchools,
  initialCampaigns,
}: DatabaseMasterModuleProps) {
  const [activeTab, setActiveTab] = useState<TabId>("suppliers");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [athletes, setAthletes] = useState(initialAthletes);
  const [schools, setSchools] = useState(initialSchools);
  const [campaigns, setCampaigns] = useState(initialCampaigns);

  // Get current data and filter
  const currentData = useMemo(() => {
    const dataMap = {
      suppliers,
      athletes,
      schools,
      campaigns,
    };
    const data = dataMap[activeTab] as any[];
    let filtered: any[] = data;

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = data.filter((item: any) => {
        const name = item.name?.toLowerCase() || "";
        const contact = item.contact?.toLowerCase() || "";
        const city = item.city?.toLowerCase() || "";
        return name.includes(query) || contact.includes(query) || city.includes(query);
      });
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((item: any) => {
        if (activeTab === "suppliers") return (item as Supplier).status === statusFilter;
        if (activeTab === "athletes") return (item as Athlete).status === statusFilter;
        if (activeTab === "schools") return (item as School).partnershipStatus === statusFilter;
        if (activeTab === "campaigns") return (item as Campaign).channel === statusFilter;
        return true;
      });
    }

    return filtered;
  }, [activeTab, searchQuery, statusFilter, suppliers, athletes, schools, campaigns]);

  const handleExportCSV = () => {
    const config = TAB_CONFIG[activeTab];
    let data: any[] = [];
    let headers: string[] = [];

    if (activeTab === "suppliers") {
      data = suppliers;
      headers = ["Name", "Category", "City", "Contact Person"];
    } else if (activeTab === "athletes") {
      data = athletes;
      headers = ["Name", "Sport", "City", "Status"];
    } else if (activeTab === "schools") {
      data = schools;
      headers = ["Name", "Type", "City", "Partnership Status"];
    } else if (activeTab === "campaigns") {
      data = campaigns;
      headers = ["Name", "Channel", "Budget", "Status"];
    }

    const rows = data.map((item: any) => {
      if (activeTab === "suppliers") {
        return [item.name, item.category, item.city, item.contactPerson];
      } else if (activeTab === "athletes") {
        return [item.name, item.sport, item.city, item.status];
      } else if (activeTab === "schools") {
        return [item.name, item.type, item.city, item.partnershipStatus];
      } else if (activeTab === "campaigns") {
        return [item.name, item.channel, item.budget, item.status];
      }
      return [];
    });

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeTab}-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleAddEntry = (newEntry: any) => {
    if (activeTab === "suppliers") {
      setSuppliers([...suppliers, { ...newEntry, id: Date.now().toString() }]);
    } else if (activeTab === "athletes") {
      setAthletes([...athletes, { ...newEntry, id: Date.now().toString() }]);
    } else if (activeTab === "schools") {
      setSchools([...schools, { ...newEntry, id: Date.now().toString() }]);
    } else if (activeTab === "campaigns") {
      setCampaigns([...campaigns, { ...newEntry, id: Date.now().toString() }]);
    }
    setShowAddModal(false);
  };

  const tabCounts = {
    suppliers: suppliers.length,
    athletes: athletes.length,
    schools: schools.length,
    campaigns: campaigns.length,
  };

  return (
    <div className="space-y-5">
      {/* Tab Navigation */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {(Object.keys(TAB_CONFIG) as TabId[]).map((tabId) => (
          <button
            key={tabId}
            onClick={() => setActiveTab(tabId)}
            className={cn(
              "shrink-0 px-4 py-2.5 rounded-xl font-medium text-sm transition-all border",
              activeTab === tabId
                ? "bg-text-primary text-bg-primary border-text-primary"
                : "bg-bg-secondary text-text-secondary border-border-base/60 hover:border-border-strong"
            )}
          >
            {TAB_CONFIG[tabId].label}
            <span className={cn("ml-2 text-xs font-bold", activeTab === tabId ? "opacity-75" : "")}>
              {tabCounts[tabId]}
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar: Search, Filter, Add, Export */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex-1 relative min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            type="text"
            placeholder={`Cari ${TAB_CONFIG[activeTab].label.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-bg-elevated border border-border-base/60 text-sm placeholder:text-text-tertiary focus:outline-none focus:border-border-strong transition-colors"
          />
        </div>

        {/* Filter dropdown */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-bg-elevated border border-border-base/60 text-sm text-text-secondary focus:outline-none focus:border-border-strong transition-colors"
        >
          <option value="all">All</option>
          {activeTab === "suppliers" && (
            <>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </>
          )}
          {activeTab === "athletes" && (
            <>
              <option value="active">Active</option>
              <option value="negotiating">Negotiating</option>
              <option value="inactive">Inactive</option>
            </>
          )}
          {activeTab === "schools" && (
            <>
              <option value="active">Active</option>
              <option value="exploring">Exploring</option>
              <option value="paused">Paused</option>
            </>
          )}
          {activeTab === "campaigns" && (
            <>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </>
          )}
        </select>

        {/* Add & Export buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-text-primary text-bg-primary font-medium text-sm hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            Add New
          </button>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bg-elevated border border-border-base/60 text-text-secondary font-medium text-sm hover:border-border-strong transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Results count */}
      <div className="text-xs text-text-tertiary">
        {currentData.length} dari {tabCounts[activeTab]} {TAB_CONFIG[activeTab].label.toLowerCase()}
        {searchQuery && ` (matching "${searchQuery}")`}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === "suppliers" && <SuppliersTab data={currentData} />}
          {activeTab === "athletes" && <AthletesTab data={currentData} />}
          {activeTab === "schools" && <SchoolsTab data={currentData} />}
          {activeTab === "campaigns" && <CampaignsTab data={currentData} />}
        </motion.div>
      </AnimatePresence>

      {/* Empty state */}
      {currentData.length === 0 && (
        <div className="rounded-2xl border border-border-base/60 bg-bg-elevated p-12 text-center">
          <p className="text-text-tertiary text-sm mb-3">Tidak ada data</p>
          {searchQuery || statusFilter !== "all" ? (
            <button
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
              className="text-accent-gold text-xs font-medium hover:underline"
            >
              Clear filters
            </button>
          ) : (
            <button
              onClick={() => setShowAddModal(true)}
              className="text-accent-gold text-xs font-medium hover:underline"
            >
              Add first entry
            </button>
          )}
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50"
            >
              <div className="rounded-2xl border border-border-base/60 bg-bg-elevated p-6 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Add {TAB_CONFIG[activeTab].label}</h2>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="text-text-tertiary hover:text-text-secondary transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {activeTab === "suppliers" && <AddSupplierModal onAdd={handleAddEntry} />}
                {activeTab === "athletes" && <AddAthleteModal onAdd={handleAddEntry} />}
                {activeTab === "schools" && <AddSchoolModal onAdd={handleAddEntry} />}
                {activeTab === "campaigns" && <AddCampaignModal onAdd={handleAddEntry} />}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
