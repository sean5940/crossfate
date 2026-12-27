import type { JSX } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import type { CardSlug } from "@/lib/sinsal/cards";
import { sinsalPath } from "@/lib/sinsal/paths";

import { CardArt } from "./CardArt";

export interface CardLine {
  slug: CardSlug;
  name: string;
  text: string;
}

/** 패 그림과 한 줄을 나란히 놓은 목록이다. 줄 전체가 그 패의 뜻 쪽으로 간다. */
export function CardLines({ cards, uxKey }: { cards: readonly CardLine[]; uxKey: string }): JSX.Element {
  return (
    <ul className="border-t border-(--kr-seam-line)">
      {cards.map(({ slug, name, text }) => (
        <li key={slug} className="border-b border-(--kr-seam-line)">
          <Link href={sinsalPath(slug)} prefetch={false} data-ux-key={`${uxKey}.${slug}`} className="flex min-h-14 items-center gap-4 py-3">
            <span className="w-14 shrink-0">
              <CardArt slug={slug} sizes="56px" />
            </span>
            <span className="min-w-0">
              <span className={`${KR_LABEL} block font-bold! underline underline-offset-4`}>{name}</span>
              <span className={`${KR_CAPTION} mt-0.5 block`}>{text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
