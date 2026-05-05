import { cn } from "@/shared/lib/cn";
import type { TechJobServiceTech } from "../../types";

// ── Helpers ──────────────────────────────────────────

/** Collects up to three nullable tech slots into a flat array. */
export function buildTechAvatarList(
  tech?: TechJobServiceTech | null,
  hTechOne?: TechJobServiceTech | null,
  hTechTwo?: TechJobServiceTech | null,
): TechJobServiceTech[] {
  return [tech, hTechOne, hTechTwo].filter((t): t is TechJobServiceTech => !!t);
}

// ── Component ─────────────────────────────────────────

interface TechAvatarStackProps {
  techs: TechJobServiceTech[];
  unassigned?: boolean;
}

const AVATAR_COLORS = [
  "bg-teal-100 text-teal-700",
  "bg-indigo-100 text-indigo-700",
  "bg-amber-100 text-amber-700",
];

export function TechAvatarStack({ techs, unassigned = false }: TechAvatarStackProps) {
  if (unassigned) {
    return (
      <div className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-slate-300 bg-slate-50">
        <span className="text-[9px] leading-none text-slate-400">?</span>
      </div>
    );
  }

  if (techs.length === 0) return null;

  return (
    <div className="flex -space-x-1.5">
      {techs.map((tech, idx) => (
        <div
          key={tech.techId}
          title={tech.name}
          className={cn(
            "flex h-6 w-6 items-center justify-center rounded-full border border-white text-[9px] font-semibold leading-none",
            AVATAR_COLORS[idx % AVATAR_COLORS.length],
          )}
        >
          {tech.initials?.slice(0, 2).toUpperCase() ?? "?"}
        </div>
      ))}
    </div>
  );
}
