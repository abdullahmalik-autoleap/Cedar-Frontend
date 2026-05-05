"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { useButtonStyle } from "@/shared/hooks/use-button-style";
import {
  isFilledVariant,
  resolveButtonAppearance,
  type SharedButtonVariant,
} from "@/shared/lib/button-appearance";
import { cn } from "@/shared/lib/cn";

export type ButtonLinkSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<ButtonLinkSize, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-5 text-sm",
};

export type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: SharedButtonVariant;
  size?: ButtonLinkSize;
  className?: string;
  /**
   * Force the 3D filled appearance for filled variants regardless of
   * the user's `data-button-style` preference. See {@link ButtonProps.force3d}.
   */
  force3d?: boolean;
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  force3d = false,
  ...linkProps
}: ButtonLinkProps) {
  const { buttonStyle } = useButtonStyle();
  const { variantClass, focusClass, use3dFilled } = resolveButtonAppearance(
    variant,
    force3d ? "3d" : buttonStyle,
  );

  return (
    <Link
      {...linkProps}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-all duration-120 ease-out",
        SIZE_CLASSES[size],
        focusClass,
        variantClass,
        !use3dFilled && isFilledVariant(variant) && "active:scale-[0.98]",
        className,
      )}
    />
  );
}
