"use client";

import { useState, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Check } from "lucide-react";
import type { Tech } from "@/features/calendar/types";

interface TechFilterProps {
  techs: Tech[];
  selectedTechs: Set<string>;
  onToggle: (techId: string) => void;
}

export function TechFilter({ techs, selectedTechs, onToggle }: TechFilterProps) {
  const t = useTranslations("calendar");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeTechs = techs.filter((tech) => !tech.isInActive);
  const selectedCount = activeTechs.filter((t) => selectedTechs.has(t._id)).length;
  const label = selectedCount === activeTechs.length
    ? t("selectTechnicians")
    : `${selectedCount} selected`;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-slate-50 dark:hover:bg-gray-800"
      >
        {label}
        <ChevronDown size={14} strokeWidth={1.5} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-56 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg z-50 max-h-72 overflow-y-auto">
          {activeTechs.map((tech) => (
            <button
              key={tech._id}
              onClick={() => onToggle(tech._id)}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-gray-800 text-left"
            >
              <div
                className={`w-4 h-4 rounded border flex items-center justify-center ${
                  selectedTechs.has(tech._id)
                    ? "bg-teal-700 dark:bg-teal-600 border-teal-700 dark:border-teal-600"
                    : "border-gray-300 dark:border-gray-600"
                }`}
              >
                {selectedTechs.has(tech._id) && (
                  <Check size={10} strokeWidth={2.5} className="text-white" />
                )}
              </div>
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-gray-800 text-[10px] font-semibold uppercase">
                {tech.initials}
              </span>
              <span className="text-gray-900 dark:text-gray-100">
                {tech.firstName} {tech.lastName}
              </span>
            </button>
          ))}

          <button
            onClick={() => onToggle("unassigned-techs")}
            className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-gray-800 text-left border-t border-gray-100 dark:border-gray-800"
          >
            <div
              className={`w-4 h-4 rounded border flex items-center justify-center ${
                selectedTechs.has("unassigned-techs")
                  ? "bg-teal-700 dark:bg-teal-600 border-teal-700 dark:border-teal-600"
                  : "border-gray-300 dark:border-gray-600"
              }`}
            >
              {selectedTechs.has("unassigned-techs") && (
                <Check size={10} strokeWidth={2.5} className="text-white" />
              )}
            </div>
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-gray-800 text-[10px] font-semibold">
              UA
            </span>
            <span className="text-gray-900 dark:text-gray-100">{t("unassigned")}</span>
          </button>
        </div>
      )}
    </div>
  );
}
