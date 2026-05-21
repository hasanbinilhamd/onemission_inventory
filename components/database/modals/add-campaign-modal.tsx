"use client";

import { useState } from "react";

interface AddCampaignModalProps {
  onAdd: (data: any) => void;
}

export function AddCampaignModal({ onAdd }: AddCampaignModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    channel: "tiktok",
    budget: "",
    spent: "",
    status: "draft",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    onAdd({
      name: formData.name,
      channel: formData.channel,
      budget: parseInt(formData.budget) || 0,
      spent: parseInt(formData.spent) || 0,
      revenue: 0,
      status: formData.status,
      startDate: new Date(),
    });

    setFormData({ name: "", channel: "tiktok", budget: "", spent: "", status: "draft" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
          Nama Campaign
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Summer Collection Launch"
          className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
            Channel
          </label>
          <select
            value={formData.channel}
            onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          >
            <option value="tiktok">TikTok</option>
            <option value="instagram">Instagram</option>
            <option value="shopee">Shopee</option>
          </select>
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
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
            Budget (Rp)
          </label>
          <input
            type="number"
            value={formData.budget}
            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
            placeholder="50000000"
            className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest font-semibold text-text-tertiary mb-2">
            Spent (Rp)
          </label>
          <input
            type="number"
            value={formData.spent}
            onChange={(e) => setFormData({ ...formData, spent: e.target.value })}
            placeholder="0"
            className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-base/60 text-sm focus:outline-none focus:border-border-strong"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full mt-6 px-4 py-2.5 rounded-lg bg-text-primary text-bg-primary font-medium text-sm hover:opacity-90 transition-opacity"
      >
        Add Campaign
      </button>
    </form>
  );
}
