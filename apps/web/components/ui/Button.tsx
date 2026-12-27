import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, JSX, ReactNode } from "react";

import { KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";

import { LinkWait } from "./LinkWait";

const VARIANT_CLASS = {
  primary: KR_PRIMARY_BUTTON,
  secondary: KR_SECONDARY_BUTTON,
  link:
    `${KR_LABEL} inline-flex min-h-12 items-center rounded-[4px] text-(--kr-text) underline decoration-1 ` +
    "underline-offset-4 disabled:opacity-60",
} as const;

/**
 * 공통 버튼이다(ADR-0078 6절). `href` 를 주면 링크로 그린다.
 * 채운 `primary` 는 한 화면에 하나만 둔다. 글은 말줄임 없이 줄을 바꾼다.
 */
export function Button({
  variant = "primary",
  href,
  uxKey,
  className,
  type = "button",
  disabled,
  children,
  ...rest
}: {
  variant?: "primary" | "secondary" | "link";
  href?: string;
  uxKey?: string;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>): JSX.Element {
  const look = {
    "data-ui": `button-${variant}`,
    "data-ux-key": uxKey,
    className: className ? `${VARIANT_CLASS[variant]} ${className}` : VARIANT_CLASS[variant],
  };
  if (href !== undefined) {
    return (
      <Link href={href} prefetch={false} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} {...look}>
        {children}
        <LinkWait />
      </Link>
    );
  }
  return (
    <button type={type} disabled={disabled} {...rest} {...look}>
      {children}
    </button>
  );
}
