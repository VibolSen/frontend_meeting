"use client";

import React from "react";
import { Package, Box, AlertTriangle, Layers } from "lucide-react";
import { MaterialStats } from "./types";
import { useLanguage } from "@/lib/i18n";

interface MaterialStatsCardsProps {
  stats: MaterialStats;
}

export function MaterialStatsCards({ stats }: MaterialStatsCardsProps) {
  const { t } = useLanguage();
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Total Catalog Items */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5 hover:border-slate-300 transition-all">
        <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-600 shrink-0">
          <Package className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            {t("b3.materials.stats.catalogItems")}
          </p>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {stats.totalItems}
            </span>
            <span className="text-xs text-slate-400">{t("b3.materials.stats.types")}</span>
          </div>
        </div>
      </div>

      {/* Total Units Available */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5 hover:border-blue-200 transition-all">
        <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
          <Box className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            {t("b3.materials.stats.totalStock")}
          </p>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-2xl font-bold font-mono text-blue-600">
              {stats.totalUnits}
            </span>
            <span className="text-xs text-blue-600/70">{t("b3.materials.unitsLower")}</span>
          </div>
        </div>
      </div>

      {/* Low Stock Warning */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5 hover:border-amber-200 transition-all">
        <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            {t("ops.lowStockAlert")}
          </p>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span
              className={`text-2xl font-bold font-mono ${
                stats.lowStockCount > 0 ? "text-amber-600" : "text-slate-900"
              }`}
            >
              {stats.lowStockCount}
            </span>
            <span className="text-xs text-amber-600/70">{t("b3.materials.stats.under5")}</span>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5 hover:border-purple-200 transition-all">
        <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 shrink-0">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            {t("b3.materials.stats.categories")}
          </p>
          <div className="flex items-center gap-2 mt-1 text-[11px] font-medium text-slate-600">
            <span className="text-indigo-600 font-bold">{stats.equipmentCount} {t("b3.materials.stats.avShort")}</span>
            <span>&bull;</span>
            <span className="text-emerald-600 font-bold">{stats.stationeryCount} {t("b3.materials.stats.statShort")}</span>
            <span>&bull;</span>
            <span className="text-amber-600 font-bold">{stats.cateringCount} {t("b3.materials.stats.foodShort")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
