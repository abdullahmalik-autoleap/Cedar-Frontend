"use client";

interface WorkboardTagSvgProps {
  svgHtml: string;
  className?: string;
  label: string;
}

export function WorkboardTagSvg({ svgHtml, className, label }: WorkboardTagSvgProps) {
  return (
    <span
      className={className}
      aria-label={label}
      role="img"
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
}
