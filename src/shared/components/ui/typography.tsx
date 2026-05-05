import type { ElementType, HTMLAttributes, ReactNode } from "react";

import { textStyle } from "@/shared/lib/design-tokens";
import { cn } from "@/shared/lib/cn";

export type TypographyVariant = keyof typeof textStyle;

export type TypographyColor =
  | "default"
  | "muted"
  | "subtle"
  | "emphasis"
  | "inverted"
  | "primary"
  | "destructive"
  | "warning";

const DEFAULT_TAG: Record<TypographyVariant, ElementType> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  body: "p",
  bodyMedium: "p",
  caption: "p",
  captionMedium: "p",
  label: "span",
};

const COLOR_CLASS: Record<TypographyColor, string> = {
  default: "text-foreground",
  muted: "text-slate-500 dark:text-slate-400",
  subtle: "text-slate-400 dark:text-slate-500",
  emphasis: "text-slate-900 dark:text-slate-100",
  inverted: "text-white dark:text-slate-950",
  primary: "text-teal-700 dark:text-teal-400",
  destructive: "text-red-700 dark:text-red-400",
  warning: "text-amber-600 dark:text-amber-400",
};

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  color?: TypographyColor;
  as?: ElementType;
  className?: string;
  children: ReactNode;
}

export const Typography = ({
  variant = "body",
  color = "default",
  as,
  className,
  children,
  ...rest
}: TypographyProps) => {
  const Tag = as ?? DEFAULT_TAG[variant];

  return (
    <Tag
      className={cn(textStyle[variant], COLOR_CLASS[color], className)}
      {...rest}
    >
      {children}
    </Tag>
  );
};
