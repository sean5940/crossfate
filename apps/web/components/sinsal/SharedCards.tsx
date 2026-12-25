import type { JSX } from "react";

import { KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { SINSAL_PAGES } from "@/content/sinsal/pages";
import type { CardSlug } from "@/lib/sinsal/cards";
import { countWord } from "@/lib/sinsal/words";

import { CardArt } from "./CardArt";

/** 받은 주소에 담긴 보낸 사람의 패다. */
export function SharedCards({ slugs, uxKey }: { slugs: readonly CardSlug[]; uxKey: string }): JSX.Element {
  return (
    <div data-ux-key={uxKey}>
      <p className={`${KR_BRAND} mt-1`}>보낸 사람의 사주에 든 패 {countWord(slugs.length)}</p>
      <ul className="mt-4 flex flex-wrap gap-3">
        {slugs.map((slug) => (
          <li key={slug} className="w-[72px] text-center">
            <CardArt slug={slug} sizes="72px" eager />
            <span className={`${KR_CAPTION} mt-1 block`}>{SINSAL_PAGES[slug].name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
