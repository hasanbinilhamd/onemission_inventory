"use client";

import { useState } from "react";

interface AddSchoolModalProps {
  onAdd: (data: any) => void;
}

export function AddSchoolModal({ onAdd }: AddSchoolModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    type: "school",
    city: "",
    studentsCount: "",
    partnershipStatus: "exploring",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    onAdd({
      name: formData.name,
      type: formData.type,
      city: formData.city,
      studentsCount: parseInt(formData.studentsCount) || 0,
      partnershipStatus: formData.partnershipStatus,
    });

    setFormData({ name: "", type: "school", city: "", studentsCount: "", partnershipStatus: "exploring" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
          Nama Sekolah/Pesantren
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Pesantren Al-Ihsan"
          className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
            Tipe
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          >
            <option value="school">School</option>
            <option value="pesantren">Pesantren</option>
            <option value="university">University</option>
          </select>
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
          Jumlah Siswa
        </label>
        <input
          type="number"
          value={formData.studentsCount}
          onChange={(e) => setFormData({ ...formData, studentsCount: e.target.value })}
          placeholder="500"
          className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
          Partnership Status
        </label>
        <select
          value={formData.partnershipStatus}
          onChange={(e) => setFormData({ ...formData, partnershipStatus: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
        >
          <option value="active">Active</option>
          <option value="exploring">Exploring</option>
          <option value="paused">Paused</option>
        </select>
      </div>

      <button
        type="submit"
        className="w-full mt-6 px-4 py-2.5 rounded-lg bg-text-primary text-bg-primary font-medium text-sm hover:opacity-90 transition-opacity"
      >
        Add School
      </button>
    </form>
  );
}
