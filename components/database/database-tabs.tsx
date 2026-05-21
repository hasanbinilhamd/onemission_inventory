"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Truck, Trophy, GraduationCap, Calendar, Megaphone, Users, Plus,
} from "lucide-react";
import type {
  Supplier, Athlete, School, Event, Campaign, Customer,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  EditableText, EditableNumber, EditableCurrency, EditableSelect, EditableDate, EditableAvatar,
} from "@/components/editable";

type TabId = "suppliers" | "athletes" | "schools" | "events" | "campaigns" | "customers";

interface DatabaseTabsProps {
  suppliers: Supplier[];
  athletes: Athlete[];
  schools: School[];
  events: Event[];
  campaigns: Campaign[];
  customers: Customer[];
  onSupplierChange?: (id: string, fields: Partial<Supplier>) => Promise<void>;
  onAthleteChange?:  (id: string, fields: Partial<Athlete>)  => Promise<void>;
  onSchoolChange?:   (id: string, fields: Partial<School>)   => Promise<void>;
  onEventChange?:    (id: string, fields: Partial<Event>)    => Promise<void>;
  onCampaignChange?: (id: string, fields: Partial<Campaign>) => Promise<void>;
  onCustomerChange?: (id: string, fields: Partial<Customer>) => Promise<void>;
  onSupplierAdd?: () => Promise<void>;
  onAthleteAdd?:  () => Promise<void>;
  onSchoolAdd?:   () => Promise<void>;
  onEventAdd?:    () => Promise<void>;
  onCampaignAdd?: () => Promise<void>;
  onCustomerAdd?: () => Promise<void>;
}

const ADD_LABEL: Record<TabId, string> = {
  suppliers: "Supplier baru",
  athletes:  "Atlet baru",
  schools:   "Sekolah baru",
  events:    "Event baru",
  campaigns: "Campaign baru",
  customers: "Customer baru",
};

export function DatabaseTabs(props: DatabaseTabsProps) {
  const [tab, setTab] = useState<TabId>("suppliers");

  const tabs = [
    { id: "suppliers" as const, label: "Suppliers", icon: Truck,         count: props.suppliers.length },
    { id: "athletes"  as const, label: "Athletes",  icon: Trophy,        count: props.athletes.length },
    { id: "schools"   as const, label: "Schools",   icon: GraduationCap, count: props.schools.length },
    { id: "events"    as const, label: "Events",    icon: Calendar,      count: props.events.length },
    { id: "campaigns" as const, label: "Campaigns", icon: Megaphone,     count: props.campaigns.length },
    { id: "customers" as const, label: "Customers", icon: Users,         count: props.customers.length },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-1 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "shrink-0 inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium tracking-tight transition-colors border",
                active
                  ? "bg-text-primary text-bg-primary border-text-primary"
                  : "bg-bg-elevated text-text-secondary border-border-base/60 hover:border-border-strong"
              )}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={2} />
              {t.label}
              <span
                className={cn(
                  "text-[10px] tabular-nums px-1.5 py-0.5 rounded-full",
                  active ? "bg-bg-primary/20" : "bg-bg-secondary"
                )}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Add button strip — context-aware to active tab */}
      {(() => {
        const onAdd =
          tab === "suppliers" ? props.onSupplierAdd :
          tab === "athletes"  ? props.onAthleteAdd  :
          tab === "schools"   ? props.onSchoolAdd   :
          tab === "events"    ? props.onEventAdd    :
          tab === "campaigns" ? props.onCampaignAdd :
          tab === "customers" ? props.onCustomerAdd : undefined;
        if (!onAdd) return null;
        return (
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => onAdd()}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-accent-gold/30 bg-accent-gold-dim text-accent-gold hover:bg-accent-gold/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              {ADD_LABEL[tab]}
            </button>
          </div>
        );
      })()}

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
        >
          {tab === "suppliers" && <SuppliersList items={props.suppliers} onChange={props.onSupplierChange} onAdd={props.onSupplierAdd} />}
          {tab === "athletes"  && <AthletesList  items={props.athletes}  onChange={props.onAthleteChange}  onAdd={props.onAthleteAdd} />}
          {tab === "schools"   && <SchoolsList   items={props.schools}   onChange={props.onSchoolChange}   onAdd={props.onSchoolAdd} />}
          {tab === "events"    && <EventsList    items={props.events}    onChange={props.onEventChange}    onAdd={props.onEventAdd} />}
          {tab === "campaigns" && <CampaignsList items={props.campaigns} onChange={props.onCampaignChange} onAdd={props.onCampaignAdd} />}
          {tab === "customers" && <CustomersList items={props.customers} onChange={props.onCustomerChange} onAdd={props.onCustomerAdd} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─── Shared shells ────────────────────────────────────────────────────────────

function ListCard({ children, empty, emptyLabel, onAdd, addLabel }: {
  children: React.ReactNode;
  empty?: boolean;
  emptyLabel?: string;
  onAdd?: () => void | Promise<void>;
  addLabel?: string;
}) {
  if (empty) {
    return (
      <div className="rounded-2xl bg-bg-elevated border border-border-base/60 p-8 flex flex-col items-center gap-3">
        <p className="text-sm text-text-tertiary text-center">
          {emptyLabel ?? "Belum ada data."}
        </p>
        {onAdd && addLabel && (
          <button
            type="button"
            onClick={() => onAdd()}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-accent-gold/30 bg-accent-gold-dim text-accent-gold hover:bg-accent-gold/20 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            {addLabel}
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-bg-elevated border border-border-base/60 overflow-hidden divide-y divide-border-base/60">
      {children}
    </div>
  );
}

function ListRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 p-4 hover:bg-bg-secondary/40 transition-colors group">
      {children}
    </div>
  );
}

// ─── Suppliers ────────────────────────────────────────────────────────────────

function SuppliersList({ items, onChange, onAdd }: { items: Supplier[]; onChange?: (id: string, fields: Partial<Supplier>) => Promise<void>; onAdd?: () => Promise<void> }) {
  const editable = !!onChange;
  return (
    <ListCard empty={items.length === 0} emptyLabel="Belum ada supplier." onAdd={onAdd} addLabel="Tambah supplier pertama">
      {items.map((s) => (
        <ListRow key={s.id}>
          <EditableAvatar
            id={s.id}
            entityType="supplier"
            imageUrl={s.imageUrl}
            onChange={(url) => onChange?.(s.id, { imageUrl: url || undefined })}
            rounded="lg"
            fallback={
              <div className="w-full h-full bg-text-primary/[0.04] flex items-center justify-center">
                <span className="text-sm font-semibold tracking-tight">
                  {s.name.split(" ").slice(0, 2).map((w) => w[0]).join("") || "?"}
                </span>
              </div>
            }
          />
          <div className="flex-1 min-w-0">
            <EditableText
              value={s.name}
              onSave={async (v) => onChange && onChange(s.id, { name: v })}
              readOnly={!editable}
              inline
              className="font-medium tracking-tight"
            />
            <div className="flex items-center gap-1.5 text-xs text-text-tertiary truncate">
              <EditableText
                value={s.category}
                onSave={async (v) => onChange && onChange(s.id, { category: v })}
                readOnly={!editable}
                inline
                placeholder="kategori"
              />
              <span>·</span>
              <EditableText
                value={s.city}
                onSave={async (v) => onChange && onChange(s.id, { city: v })}
                readOnly={!editable}
                inline
                placeholder="kota"
              />
            </div>
          </div>
          <EditableText
            value={s.contactPerson}
            onSave={async (v) => onChange && onChange(s.id, { contactPerson: v })}
            readOnly={!editable}
            inline
            placeholder="kontak"
            className="hidden sm:inline-block text-xs text-text-secondary"
          />
          <EditableSelect
            value={s.status}
            options={[
              { value: "active",   label: "Active",   dotClass: "bg-success" },
              { value: "inactive", label: "Inactive", dotClass: "bg-text-tertiary" },
            ]}
            onSave={async (v) => onChange && onChange(s.id, { status: v as Supplier["status"] })}
            readOnly={!editable}
            inline
            showDot
            asChip
            className="text-text-secondary"
          />
        </ListRow>
      ))}
    </ListCard>
  );
}

// ─── Athletes ─────────────────────────────────────────────────────────────────

function AthletesList({ items, onChange, onAdd }: { items: Athlete[]; onChange?: (id: string, fields: Partial<Athlete>) => Promise<void>; onAdd?: () => Promise<void> }) {
  const editable = !!onChange;
  return (
    <ListCard empty={items.length === 0} emptyLabel="Belum ada atlet terdaftar." onAdd={onAdd} addLabel="Tambah atlet pertama">
      {items.map((a) => (
        <ListRow key={a.id}>
          <EditableAvatar
            id={a.id}
            entityType="athlete"
            imageUrl={a.imageUrl}
            onChange={(url) => onChange?.(a.id, { imageUrl: url || undefined })}
            fallback={
              <div className="w-full h-full bg-gradient-to-br from-text-primary to-text-tertiary flex items-center justify-center text-bg-primary text-xs font-semibold">
                {a.name.split(" ")[0]?.[0] ?? "·"}
              </div>
            }
          />
          <div className="flex-1 min-w-0">
            <EditableText
              value={a.name}
              onSave={async (v) => onChange && onChange(a.id, { name: v })}
              readOnly={!editable}
              inline
              className="font-medium tracking-tight"
            />
            <div className="flex items-center gap-1.5 text-xs text-text-tertiary truncate">
              <EditableText
                value={a.sport}
                onSave={async (v) => onChange && onChange(a.id, { sport: v })}
                readOnly={!editable}
                inline
                placeholder="cabang"
              />
              <span>·</span>
              <EditableText
                value={a.city}
                onSave={async (v) => onChange && onChange(a.id, { city: v })}
                readOnly={!editable}
                inline
                placeholder="kota"
              />
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end shrink-0">
            <span className="text-xs text-text-tertiary">Performance</span>
            <span className="text-sm font-semibold tabular-nums inline-flex items-center gap-1">
              <EditableNumber
                value={a.performanceScore}
                onSave={async (v) => onChange && onChange(a.id, { performanceScore: v })}
                readOnly={!editable}
                min={0}
                max={100}
                inline
              />
              <span className="text-text-tertiary">/100</span>
            </span>
          </div>
          <EditableSelect
            value={a.status}
            options={[
              { value: "active",      label: "Active",      dotClass: "bg-success" },
              { value: "negotiating", label: "Negotiating", dotClass: "bg-warning" },
              { value: "inactive",    label: "Inactive",    dotClass: "bg-text-tertiary" },
            ]}
            onSave={async (v) => onChange && onChange(a.id, { status: v as Athlete["status"] })}
            readOnly={!editable}
            inline
            showDot
            asChip
            className="text-text-secondary"
          />
        </ListRow>
      ))}
    </ListCard>
  );
}

// ─── Schools ──────────────────────────────────────────────────────────────────

function SchoolsList({ items, onChange, onAdd }: { items: School[]; onChange?: (id: string, fields: Partial<School>) => Promise<void>; onAdd?: () => Promise<void> }) {
  const editable = !!onChange;
  return (
    <ListCard empty={items.length === 0} emptyLabel="Belum ada sekolah/pesantren terdaftar." onAdd={onAdd} addLabel="Tambah sekolah pertama">
      {items.map((s) => (
        <ListRow key={s.id}>
          <EditableAvatar
            id={s.id}
            entityType="school"
            imageUrl={s.imageUrl}
            onChange={(url) => onChange?.(s.id, { imageUrl: url || undefined })}
            rounded="lg"
            fallback={
              <div className="w-full h-full bg-text-primary/[0.04] flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-text-secondary" strokeWidth={1.75} />
              </div>
            }
          />
          <div className="flex-1 min-w-0">
            <EditableText
              value={s.name}
              onSave={async (v) => onChange && onChange(s.id, { name: v })}
              readOnly={!editable}
              inline
              className="font-medium tracking-tight"
            />
            <div className="flex items-center gap-1.5 text-xs text-text-tertiary truncate">
              <EditableSelect
                value={s.type}
                options={[
                  { value: "school",     label: "School" },
                  { value: "pesantren",  label: "Pesantren" },
                  { value: "university", label: "University" },
                ]}
                onSave={async (v) => onChange && onChange(s.id, { type: v as School["type"] })}
                readOnly={!editable}
                inline
              />
              <span>·</span>
              <EditableText
                value={s.city}
                onSave={async (v) => onChange && onChange(s.id, { city: v })}
                readOnly={!editable}
                inline
                placeholder="kota"
              />
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end shrink-0">
            <span className="text-xs text-text-tertiary">Students</span>
            <span className="text-sm font-semibold tabular-nums">
              <EditableNumber
                value={s.studentsCount}
                onSave={async (v) => onChange && onChange(s.id, { studentsCount: v })}
                readOnly={!editable}
                min={0}
                step={50}
                inline
                format={(v) => v.toLocaleString("id-ID")}
              />
            </span>
          </div>
          <EditableSelect
            value={s.partnershipStatus}
            options={[
              { value: "active",    label: "Active",    dotClass: "bg-success" },
              { value: "exploring", label: "Exploring", dotClass: "bg-info" },
              { value: "paused",    label: "Paused",    dotClass: "bg-text-tertiary" },
            ]}
            onSave={async (v) => onChange && onChange(s.id, { partnershipStatus: v as School["partnershipStatus"] })}
            readOnly={!editable}
            inline
            showDot
            asChip
            className="text-text-secondary"
          />
        </ListRow>
      ))}
    </ListCard>
  );
}

// ─── Events ───────────────────────────────────────────────────────────────────

function EventsList({ items, onChange, onAdd }: { items: Event[]; onChange?: (id: string, fields: Partial<Event>) => Promise<void>; onAdd?: () => Promise<void> }) {
  const editable = !!onChange;
  return (
    <ListCard empty={items.length === 0} emptyLabel="Belum ada event terjadwal." onAdd={onAdd} addLabel="Tambah event pertama">
      {items.map((e) => (
        <ListRow key={e.id}>
          <EditableAvatar
            id={e.id}
            entityType="event"
            imageUrl={e.imageUrl}
            onChange={(url) => onChange?.(e.id, { imageUrl: url || undefined })}
            rounded="lg"
            fallback={
              <div className="w-full h-full bg-text-primary/[0.04] flex items-center justify-center">
                <Calendar className="w-4 h-4 text-text-secondary" strokeWidth={1.75} />
              </div>
            }
          />
          <div className="flex-1 min-w-0">
            <EditableText
              value={e.name}
              onSave={async (v) => onChange && onChange(e.id, { name: v })}
              readOnly={!editable}
              inline
              className="font-medium tracking-tight"
            />
            <div className="flex items-center gap-1.5 text-xs text-text-tertiary truncate">
              <EditableText
                value={e.type}
                onSave={async (v) => onChange && onChange(e.id, { type: v })}
                readOnly={!editable}
                inline
                placeholder="tipe"
              />
              <span>·</span>
              <EditableText
                value={e.location}
                onSave={async (v) => onChange && onChange(e.id, { location: v })}
                readOnly={!editable}
                inline
                placeholder="lokasi"
              />
            </div>
          </div>
          <EditableDate
            value={e.date}
            onSave={async (v) => onChange && onChange(e.id, { date: v })}
            readOnly={!editable}
            inline
            className="hidden sm:inline-block text-xs text-text-secondary tabular-nums"
          />
          <EditableSelect
            value={e.status}
            options={[
              { value: "upcoming",  label: "Upcoming",  dotClass: "bg-info" },
              { value: "live",      label: "Live",      dotClass: "bg-success" },
              { value: "completed", label: "Completed", dotClass: "bg-text-tertiary" },
            ]}
            onSave={async (v) => onChange && onChange(e.id, { status: v as Event["status"] })}
            readOnly={!editable}
            inline
            showDot
            asChip
            className="text-text-secondary"
          />
        </ListRow>
      ))}
    </ListCard>
  );
}

// ─── Campaigns ────────────────────────────────────────────────────────────────

function CampaignsList({ items, onChange, onAdd }: { items: Campaign[]; onChange?: (id: string, fields: Partial<Campaign>) => Promise<void>; onAdd?: () => Promise<void> }) {
  const editable = !!onChange;
  return (
    <ListCard empty={items.length === 0} emptyLabel="Belum ada campaign aktif." onAdd={onAdd} addLabel="Tambah campaign pertama">
      {items.map((c) => {
        const roas = c.spent > 0 ? c.revenue / c.spent : 0;
        return (
          <ListRow key={c.id}>
            <EditableAvatar
              id={c.id}
              entityType="campaign"
              imageUrl={c.imageUrl}
              onChange={(url) => onChange?.(c.id, { imageUrl: url || undefined })}
              rounded="lg"
              fallback={
                <div className="w-full h-full bg-text-primary/[0.04] flex items-center justify-center">
                  <Megaphone className="w-4 h-4 text-text-secondary" strokeWidth={1.75} />
                </div>
              }
            />
            <div className="flex-1 min-w-0">
              <EditableText
                value={c.name}
                onSave={async (v) => onChange && onChange(c.id, { name: v })}
                readOnly={!editable}
                inline
                className="font-medium tracking-tight"
              />
              <div className="flex items-center gap-1.5 text-xs text-text-tertiary truncate">
                <EditableSelect
                  value={c.channel}
                  options={[
                    { value: "instagram", label: "Instagram" },
                    { value: "tiktok",    label: "TikTok" },
                    { value: "shopee",    label: "Shopee" },
                    { value: "whatsapp",  label: "WhatsApp" },
                    { value: "event",     label: "Event" },
                    { value: "school",    label: "School" },
                    { value: "web",       label: "Web" },
                  ]}
                  onSave={async (v) => onChange && onChange(c.id, { channel: v as Campaign["channel"] })}
                  readOnly={!editable}
                  inline
                />
                <span>· spent</span>
                <EditableCurrency
                  value={c.spent}
                  onSave={async (v) => onChange && onChange(c.id, { spent: v })}
                  readOnly={!editable}
                  inline
                  compact
                />
                <span>dari</span>
                <EditableCurrency
                  value={c.budget}
                  onSave={async (v) => onChange && onChange(c.id, { budget: v })}
                  readOnly={!editable}
                  inline
                  compact
                />
              </div>
            </div>
            <div className="hidden sm:flex flex-col items-end shrink-0">
              <span className="text-xs text-text-tertiary">ROAS</span>
              <span className={cn("text-sm font-semibold tabular-nums", roas >= 2 ? "text-success" : roas >= 1 ? "text-warning" : "text-danger")}>
                {roas.toFixed(1)}×
              </span>
            </div>
            <div className="hidden md:flex flex-col items-end shrink-0">
              <span className="text-xs text-text-tertiary">Revenue</span>
              <span className="text-sm font-semibold tabular-nums">
                <EditableCurrency
                  value={c.revenue}
                  onSave={async (v) => onChange && onChange(c.id, { revenue: v })}
                  readOnly={!editable}
                  compact
                />
              </span>
            </div>
            <EditableSelect
              value={c.status}
              options={[
                { value: "draft",     label: "Draft",     dotClass: "bg-text-tertiary" },
                { value: "active",    label: "Active",    dotClass: "bg-success" },
                { value: "completed", label: "Completed", dotClass: "bg-text-tertiary" },
              ]}
              onSave={async (v) => onChange && onChange(c.id, { status: v as Campaign["status"] })}
              readOnly={!editable}
              inline
              showDot
              asChip
              className="text-text-secondary"
            />
          </ListRow>
        );
      })}
    </ListCard>
  );
}

// ─── Customers ────────────────────────────────────────────────────────────────

function CustomersList({ items, onChange, onAdd }: { items: Customer[]; onChange?: (id: string, fields: Partial<Customer>) => Promise<void>; onAdd?: () => Promise<void> }) {
  const editable = !!onChange;
  return (
    <ListCard empty={items.length === 0} emptyLabel="Belum ada pelanggan terdaftar." onAdd={onAdd} addLabel="Tambah customer pertama">
      {items.map((c) => (
        <ListRow key={c.id}>
          <EditableAvatar
            id={c.id}
            entityType="customer"
            imageUrl={c.imageUrl}
            onChange={(url) => onChange?.(c.id, { imageUrl: url || undefined })}
            fallback={
              <div className="w-full h-full bg-gradient-to-br from-text-primary to-text-tertiary flex items-center justify-center text-bg-primary text-xs font-semibold">
                {c.name.split(" ")[0]?.[0] ?? "·"}
              </div>
            }
          />
          <div className="flex-1 min-w-0">
            <EditableText
              value={c.name}
              onSave={async (v) => onChange && onChange(c.id, { name: v })}
              readOnly={!editable}
              inline
              className="font-medium tracking-tight"
            />
            <div className="flex items-center gap-1.5 text-xs text-text-tertiary truncate">
              <EditableText
                value={c.city}
                onSave={async (v) => onChange && onChange(c.id, { city: v })}
                readOnly={!editable}
                inline
                placeholder="kota"
              />
              <span>· via</span>
              <EditableSelect
                value={c.channelOrigin}
                options={[
                  { value: "instagram", label: "Instagram" },
                  { value: "tiktok",    label: "TikTok" },
                  { value: "shopee",    label: "Shopee" },
                  { value: "whatsapp",  label: "WhatsApp" },
                  { value: "event",     label: "Event" },
                  { value: "school",    label: "School" },
                  { value: "web",       label: "Web" },
                ]}
                onSave={async (v) => onChange && onChange(c.id, { channelOrigin: v as Customer["channelOrigin"] })}
                readOnly={!editable}
                inline
              />
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end shrink-0">
            <span className="text-xs text-text-tertiary">Orders</span>
            <span className="text-sm font-semibold tabular-nums inline-flex items-center gap-0.5">
              <EditableNumber
                value={c.totalOrders}
                onSave={async (v) => onChange && onChange(c.id, { totalOrders: v })}
                readOnly={!editable}
                inline
              />
              <span className="text-text-tertiary">×</span>
            </span>
          </div>
          <div className="flex flex-col items-end shrink-0">
            <span className="text-xs text-text-tertiary">LTV</span>
            <span className="text-sm font-semibold tabular-nums">
              <EditableCurrency
                value={c.lifetimeValue}
                onSave={async (v) => onChange && onChange(c.id, { lifetimeValue: v })}
                readOnly={!editable}
                compact
              />
            </span>
          </div>
        </ListRow>
      ))}
    </ListCard>
  );
}
