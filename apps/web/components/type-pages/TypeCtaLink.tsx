"use client";

// 「내 유형 확인하기」 버튼. 일반 클릭은 클릭 이벤트를 보낸 뒤 이동한다. 보조 키·가운데 단추 클릭은 이벤트만 보내고 이동은 브라우저에 맡긴다.
// 버튼 글은 서버 쪽이 children 으로 넘긴다. 유형 문구 파일을 여기서 import 하면 32 유형 문구가 브라우저 번들에 실린다.
import type { TypeKey } from "@crossfate/axes";
import type { JSX, MouseEvent, ReactNode } from "react";

import { buttonPrimary } from "@/components/ui";
import { trackEvent, trackEventThen } from "@/lib/analytics/client";
import { typePageUxKey, type TypeCtaPosition, type TypePageUxElement } from "@/server/type-pages/ux-key";

const CTA_ELEMENT: Readonly<Record<TypeCtaPosition, TypePageUxElement>> = {
  top: "cta_top",
  systems: "cta_systems",
  bottom: "cta_bottom",
};

const OUTLINE =
  "flex min-h-11 items-center justify-center rounded-full border border-[var(--color-muted)] px-5 text-[14px] font-semibold break-keep";

export function TypeCtaLink(props: {
  typeKey: TypeKey;
  position: TypeCtaPosition;
  href: string;
  variant: "primary" | "outline";
  children: ReactNode;
}): JSX.Element {
  const { typeKey, position, href, variant, children } = props;
  const params = { type_key: typeKey, cta_position: position };

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      trackEvent("type_cta_click", params);
      return;
    }
    event.preventDefault();
    trackEventThen("type_cta_click", params, () => window.location.assign(href));
  };

  // 가운데 단추는 click 이 아니라 auxclick 으로 온다. 오른쪽 단추(메뉴 열기)는 세지 않는다.
  const onAuxClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button === 1) trackEvent("type_cta_click", params);
  };

  return (
    <a
      href={href}
      onClick={onClick}
      onAuxClick={onAuxClick}
      data-ux-key={typePageUxKey(CTA_ELEMENT[position])}
      className={variant === "primary" ? `${buttonPrimary} w-full px-6 break-keep` : OUTLINE}
    >
      {children}
    </a>
  );
}
