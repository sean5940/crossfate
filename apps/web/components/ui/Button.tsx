import type { ButtonHTMLAttributes, JSX, ReactNode } from "react";

/** 공통 버튼의 자리다(ADR-0078 6절). 아직 자식만 그린다. */
export function Button({
  children,
}: {
  variant?: "primary" | "secondary" | "link";
  href?: string;
  uxKey?: string;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>): JSX.Element {
  return <>{children}</>;
}
