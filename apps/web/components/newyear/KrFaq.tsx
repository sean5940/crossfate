/** 자주 묻는 것이다. 답을 접지 않고 모두 펼쳐 둔다. */
import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_HEADLINE, KR_LABEL, KrPiece } from "@/components/newyear/kr-ui";

export function KrFaq({
  title,
  items,
  uxKey,
  className,
}: {
  title: string;
  /** `links` 는 답의 근거로 읽은 바깥 글이다. `ask` 는 줄 바꿀 자리를 잡아 그린 물음이다. */
  items: readonly { q: string; ask?: ReactNode; a: ReactNode; links?: readonly { href: string; label: string }[] }[];
  uxKey: string;
  className?: string;
}): JSX.Element {
  return (
    <KrPiece className={className}>
      <h2 className={KR_HEADLINE}>{title}</h2>
      <div data-ux-key={uxKey} className="mt-3 grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
        {items.map(({ q, ask, a, links }) => (
          <div key={q} className="border-t border-(--kr-seam-line) py-4">
            <h3 className={`${KR_BODY} font-bold`}>{ask ?? q}</h3>
            <p className={`${KR_BODY} mt-1`}>{a}</p>
            {links?.map(({ href, label }) => (
              <a key={href} href={href} rel="noopener" target="_blank" className={`${KR_LABEL} mr-4 inline-flex min-h-11 items-center underline underline-offset-4`}>
                {label}
              </a>
            ))}
          </div>
        ))}
      </div>
    </KrPiece>
  );
}
