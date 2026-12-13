"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookingWizard } from "@/components/BookingWizard";
import { User } from "@/lib/api";
import { Lock, Eye, CheckCircle2, X } from "lucide-react";

export interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  initialRoomId?: number;
  initialDate?: string;
  initialStartTime?: string;
  initialEndTime?: string;
  onSuccess?: () => void;
}

export function BookingModal({
  isOpen,
  onClose,
  currentUser,
  initialRoomId,
  initialDate,
  initialStartTime,
  initialEndTime,
  onSuccess,
}: BookingModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow || "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Key ensures a fresh wizard state when a new room slot or date is selected
  const wizardKey = `${initialRoomId ?? "any"}-${initialDate ?? "now"}-${initialStartTime ?? "s"}-${initialEndTime ?? "e"}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Schedule a Meeting"
        >
          {/* Subtle Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40 dark:bg-black/70 backdrop-blur-[2px]"
          />

          {/* Full-Height Right Slide-Over Sheet */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 340 }}
            className="relative z-10 w-full max-w-2xl lg:max-w-[740px] h-full bg-white dark:bg-[#0f172a] border-l border-slate-200/90 dark:border-slate-800 shadow-2xl shadow-slate-950/20 flex flex-col overflow-hidden"
          >
            {currentUser?.bookingAccess === "VIEW_ONLY" ? (
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Room Booking Restricted
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
                  <div className="max-w-md w-full text-center space-y-5">
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
                      <Lock className="w-7 h-7" />
                    </div>

                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100/80 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Probationary / View-Only Account</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        Self-Service Booking Locked
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Your account is currently set to <strong>View Only</strong> access. During probation, self-service room reservation is restricted.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-left space-y-2 text-xs">
                      <p className="font-bold text-slate-700 dark:text-slate-200">What you can still do:</p>
                      <ul className="space-y-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Browse corporate room availability and calendar timelines</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Attend meetings and respond to RSVPs sent to you</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Receive reminder notifications on Telegram</span>
                        </li>
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      Understood, Close
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <BookingWizard
                key={wizardKey}
                variant="drawer"
                currentUser={currentUser}
                initialRoomId={initialRoomId}
                initialDate={initialDate}
                initialStartTime={initialStartTime}
                initialEndTime={initialEndTime}
                onSuccess={() => {
                  if (onSuccess) onSuccess();
                  onClose();
                }}
                onCancel={onClose}
              />
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default BookingModal;
