// 네 체계 절 바로 뒤의 안내 한 줄과 테두리 버튼. 맨 위·맨 아래 주 버튼과 같은 행동이라 채움 없이 낮춘다.
import type { TypeKey } from "@crossfate/axes";
import type { JSX } from "react";

import { patchClass } from "@/components/ui/Patch";
import type { TypePageLocale } from "@/content/type-pages/locales";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";

import { TypeCtaLink } from "./TypeCtaLink";

export function TypeSystemsCta(props: { typeKey: TypeKey; href: string; locale: TypePageLocale }): JSX.Element {
  const { ui } = TYPE_PAGE_PACKS[props.locale];
  return (
    <div data-ui="patch" className={patchClass("kr-yeonchija")}>
      <p className="text-[15px] leading-[22px] break-keep">
        {ui.systemsCtaLead}
      </p>
      <div className="mt-3">
        <TypeCtaLink typeKey={props.typeKey} position="systems" href={props.href} variant="outline">
          {ui.ctaLabel}
        </TypeCtaLink>
      </div>
    </div>
  );
}
