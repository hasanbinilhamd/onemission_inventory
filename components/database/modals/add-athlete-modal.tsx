"use client";

import { useState } from "react";

interface AddAthleteModalProps {
  onAdd: (data: any) => void;
}

export function AddAthleteModal({ onAdd }: AddAthleteModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    sport: "",
    city: "",
    status: "active",
    performanceScore: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    onAdd({
      name: formData.name,
      sport: formData.sport,
      city: formData.city,
      status: formData.status,
      performanceScore: parseInt(formData.performanceScore) || 0,
    });

    setFormData({ name: "", sport: "", city: "", status: "active", performanceScore: "" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
          Nama Atlet
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Muhammad Rizki"
          className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
            Olahraga
          </label>
          <input
            type="text"
            value={formData.sport}
            onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
            placeholder="e.g., Football"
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
          Performance Score
        </label>
        <input
          type="number"
          value={formData.performanceScore}
          onChange={(e) => setFormData({ ...formData, performanceScore: e.target.value })}
          placeholder="85"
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
          <option value="negotiating">Negotiating</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <button
        type="submit"
        className="w-full mt-6 px-4 py-2.5 rounded-lg bg-text-primary text-bg-primary font-medium text-sm hover:opacity-90 transition-opacity"
      >
        Add Athlete
      </button>
    </form>
  );
}
