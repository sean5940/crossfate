/** 자주 묻는 것이다. 답을 접지 않고 모두 펼쳐 둔다. */
import type { JSX } from "react";

import { KR_BODY, KR_HEADLINE, KrPiece } from "@/components/newyear/kr-ui";

export function KrFaq({
  title,
  items,
  uxKey,
  className,
}: {
  title: string;
  items: readonly { q: string; a: string }[];
  uxKey: string;
  className?: string;
}): JSX.Element {
  return (
    <KrPiece className={className}>
      <h2 className={KR_HEADLINE}>{title}</h2>
      <div data-ux-key={uxKey} className="mt-3 grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
        {items.map(({ q, a }) => (
          <div key={q} className="border-t border-(--kr-seam-line) py-4">
            <h3 className={`${KR_BODY} font-bold`}>{q}</h3>
            <p className={`${KR_BODY} mt-1`}>{a}</p>
          </div>
        ))}
      </div>
    </KrPiece>
  );
}
