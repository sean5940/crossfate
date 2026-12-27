// 「내 유형 확인하기」 버튼이다. 버튼 글은 부르는 쪽이 children 으로 넘긴다.
import type { TypeKey } from "@crossfate/axes";
import type { JSX, ReactNode } from "react";

import { EventLink } from "@/components/analytics/EventLink";
import { KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { typePageUxKey, type TypeCtaPosition, type TypePageUxElement } from "@/server/type-pages/ux-key";

const CTA_ELEMENT: Readonly<Record<TypeCtaPosition, TypePageUxElement>> = {
  top: "cta_top",
  systems: "cta_systems",
  bottom: "cta_bottom",
};

export function TypeCtaLink(props: {
  typeKey: TypeKey;
  position: TypeCtaPosition;
  href: string;
  variant: "primary" | "outline";
  children: ReactNode;
}): JSX.Element {
  const { typeKey, position, href, variant, children } = props;

  return (
    <EventLink
      event="type_cta_click"
      params={{ type_key: typeKey, cta_position: position }}
      href={href}
      data-ux-key={typePageUxKey(CTA_ELEMENT[position])}
      data-ui={variant === "primary" ? "button-primary" : "button-secondary"}
      className={variant === "primary" ? KR_PRIMARY_BUTTON : KR_SECONDARY_BUTTON}
    >
      {children}
    </EventLink>
  );
}
