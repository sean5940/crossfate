/** 힘든 말이 적힌 소원 아래에 조용히 두는 상담 창구 한 줄이다. 살피는 일은 이 브라우저 안에서만 한다. */
import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import type { BellWriteCopy } from "@/content/bell";
import { needsCare } from "@/lib/bell/care";

const LINK = "font-bold underline underline-offset-4";

export function WishCare({ own, copy }: { own: string | undefined; copy: BellWriteCopy["care"] }): JSX.Element | null {
  if (own === undefined || !needsCare(own)) return null;
  const [before = "", after = ""] = copy.text.split("{who}");
  return (
    <p className={`${KR_LABEL} mt-2 max-w-[420px] text-balance`}>
      {before}
      {copy.href.startsWith("tel:") ? (
        <a href={copy.href} className={`${LINK} whitespace-nowrap`}>
          {copy.who}
        </a>
      ) : (
        // 바깥 링크로 두면 구글 분석이 누른 주소를 저절로 적을 수 있다. 단추로 새 창을 연다.
        <button type="button" onClick={() => window.open(copy.href, "_blank", "noopener,noreferrer")} className={LINK}>
          {copy.who}
        </button>
      )}
      {after}
    </p>
  );
}
