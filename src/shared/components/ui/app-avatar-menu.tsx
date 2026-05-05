"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Clock, Shield, Globe, LogOut } from "lucide-react";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { AppToggle } from "./app-toggle";

// ── Types ────────────────────────────────────────────

interface AppAvatarMenuProps {
  initials: string;
  clockedIn: boolean;
  onClockToggle: () => void;
  onLogout: () => void;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppAvatarMenu = ({
  initials,
  clockedIn,
  onClockToggle,
  onLogout,
  className,
}: AppAvatarMenuProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        close();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen, close]);

  return (
    <div className={cn("relative", className)} ref={menuRef}>
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer",
          menuOpen
            ? "border-teal-700 bg-teal-50"
            : "border-slate-200 bg-slate-100",
        )}
      >
        <span
          className={cn(
            textStyle.captionMedium,
            menuOpen ? "text-teal-700" : "text-slate-700",
          )}
        >
          {initials}
        </span>
      </button>

      {menuOpen && (
        <div className="absolute left-0 top-11 z-50 w-[min(80vw,340px)] min-w-[260px] rounded-xl border border-slate-200 bg-white shadow-lg">
          <MenuTile
            icon={<Clock className="h-[18px] w-[18px]" />}
            label={clockedIn ? "Clock Out" : "Clock In"}
            onClick={() => { onClockToggle(); close(); }}
          />
          <Divider />
          <MenuTile
            icon={<Shield className="h-[18px] w-[18px]" />}
            label="Privacy Policy"
            onClick={close}
          />
          <Divider />
          <LanguageTile />
          <Divider />
          <MenuTile
            icon={<LogOut className="h-[18px] w-[18px] text-red-700" />}
            label="Logout"
            onClick={() => { onLogout(); close(); }}
          />
          <Divider />
          <div className="flex h-[50px] items-center justify-center">
            <span className={cn(textStyle.captionMedium, "text-slate-500")}>
              Version ...
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Internal components ─────────────────────────────

function MenuTile({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[70px] w-full cursor-pointer items-center gap-2 px-4 transition-colors hover:bg-teal-700/5"
    >
      <span className="text-slate-900/80">{icon}</span>
      <span className={cn(textStyle.label, "text-slate-900")}>{label}</span>
    </button>
  );
}

function LanguageTile() {
  const [langIndex, setLangIndex] = useState(1);

  return (
    <div className="flex h-[70px] items-center gap-2 px-4">
      <Globe className="h-[18px] w-[18px] text-slate-900/80" />
      <span className={cn(textStyle.label, "flex-1 text-slate-900")}>Language</span>
      <AppToggle
        options={[{ label: "FR", key: "fr" }, { label: "EN", key: "en" }]}
        selectedIndex={langIndex}
        onChanged={setLangIndex}
      />
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-slate-200" />;
}
