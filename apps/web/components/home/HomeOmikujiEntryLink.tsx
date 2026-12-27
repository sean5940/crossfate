"use client";

import type { JSX, ReactNode } from "react";

import { EventLink } from "@/components/analytics/EventLink";

import { ENTRY_PLACEMENT, ENTRY_UX_KEYS } from "./omikuji-entry-keys";

export interface HomeOmikujiEntryLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

/** 첫 화면 오늘의 운세 입구 링크다 (ADR-0055 2.2·6절). `HomeCardLink` 와 같은 꼴이다. */
export function HomeOmikujiEntryLink({ href, className, children }: HomeOmikujiEntryLinkProps): JSX.Element {
  return (
    <EventLink
      event="omikuji_entry_click"
      params={{ placement: ENTRY_PLACEMENT }}
      newTab={false}
      href={href}
      data-ui="button-secondary"
      data-ux-key={ENTRY_UX_KEYS.link}
      className={className}
    >
      {children}
    </EventLink>
  );
}
