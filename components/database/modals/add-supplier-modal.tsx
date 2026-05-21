"use client";

import { useState } from "react";

interface AddSupplierModalProps {
  onAdd: (data: any) => void;
}

export function AddSupplierModal({ onAdd }: AddSupplierModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    city: "",
    contactPerson: "",
    status: "active",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    onAdd({
      name: formData.name,
      category: formData.category,
      city: formData.city,
      contactPerson: formData.contactPerson,
      status: formData.status,
    });

    setFormData({ name: "", category: "", city: "", contactPerson: "", status: "active" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
          Nama Supplier
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., PT Tekstil Indonesia"
          className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
            Kategori
          </label>
          <input
            type="text"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            placeholder="e.g., Fabric"
            className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
            Kota
          </label>
          <input
            type="text"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            placeholder="e.g., Jakarta"
            className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
          Kontak Orang
        </label>
        <input
          type="text"
          value={formData.contactPerson}
          onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
          placeholder="e.g., Budi Santoso"
          className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
          Status
        </label>
        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <button
        type="submit"
        className="w-full mt-6 px-4 py-2.5 rounded-lg bg-text-primary text-bg-primary font-medium text-sm hover:opacity-90 transition-opacity"
      >
        Add Supplier
      </button>
    </form>
  );
}
