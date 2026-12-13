"use client";

import React from "react";
import {
  Box,
  PlusCircle,
  MinusCircle,
  AlertTriangle,
  Edit2,
  Layers,
} from "lucide-react";
import { Material } from "@/lib/api";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

interface MaterialDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  material: Material | null;
  isAdmin: boolean;
  onEdit: (material: Material) => void;
  onAdjustStock: (material: Material, delta: number) => void;
  actionLoading: boolean;
}

export function MaterialDetailsModal({
  isOpen,
  onClose,
  material,
  isAdmin,
  onEdit,
  onAdjustStock,
  actionLoading,
}: MaterialDetailsModalProps) {
  const { t } = useLanguage();
  if (!material) return null;

  const isLowStock = material.quantityAvailable > 0 && material.quantityAvailable < 5;
  const isOutOfStock = material.quantityAvailable === 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("b3.materials.details.title")}
      description={t("b3.materials.details.description")}
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Header Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-50/70 via-slate-50 to-white dark:from-cyan-950/40 dark:via-slate-900/80 dark:to-slate-900/90 border border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-2xl bg-cyan-600 text-white shadow-xs">
              <Box className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{material.name}</h3>
              <div className="inline-flex items-center gap-1.5 mt-1 text-[11px] font-semibold tracking-wider uppercase text-cyan-700 bg-cyan-100/70 px-2 py-0.5 rounded-md">
                <Layers className="w-3 h-3" />
                {t(`b3.materials.catShort.${material.type}`, material.type)}
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-1">
                {t("b3.materials.details.itemId", { id: material.materialId })}
              </div>
            </div>
          </div>

          <div>
            {isOutOfStock ? (
              <Badge variant="neutral">{t("b3.materials.status.outOfStock")}</Badge>
            ) : isLowStock ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                {t("b3.materials.status.lowStock")}
              </span>
            ) : (
              <Badge variant="available">{t("b3.materials.status.inStock")}</Badge>
            )}
          </div>
        </div>

        {/* Stock Level Card with Quick Stepper */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">{t("b3.materials.details.warehouseInventory")}</span>
            <span className="text-[11px] font-mono text-slate-400">{t("b3.materials.details.realtimeCount")}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono text-slate-900">
                {material.quantityAvailable}
              </span>
              <span className="text-xs text-slate-500 font-medium">{t("b3.materials.details.unitsReady")}</span>
            </div>

            {isAdmin && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAdjustStock(material, -1)}
                  disabled={actionLoading || material.quantityAvailable <= 0}
                  className="h-8 text-xs px-2.5"
                  title={t("b3.materials.deductOne")}
                >
                  <MinusCircle className="w-3.5 h-3.5 mr-1 text-slate-600" />
                  -1
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAdjustStock(material, 1)}
                  disabled={actionLoading}
                  className="h-8 text-xs px-2.5"
                  title={t("b3.materials.addOne")}
                >
                  <PlusCircle className="w-3.5 h-3.5 mr-1 text-cyan-600" />
                  +1
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Warning */}
        {isLowStock && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">{t("b3.materials.details.lowStockTitle")}</div>
              <div className="text-[11px] text-amber-800/90 mt-0.5">
                {t("b3.materials.details.lowStockDesc")}
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          {isAdmin && (
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => {
                onClose();
                onEdit(material);
              }}
              leftIcon={<Edit2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
              className="text-xs text-slate-700 border-slate-200 hover:bg-slate-50"
            >
              {t("common.edit")}
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={onClose}
            className="text-xs"
          >
            {t("common.close")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
