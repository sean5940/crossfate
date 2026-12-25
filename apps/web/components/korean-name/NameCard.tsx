import type { JSX } from "react";

import { KR_TOKENS } from "@/lib/design/kr-tokens";
import { CARD, type CardDrawing } from "@/lib/korean-name/card";

/** 이름 카드 한 장이다. 글은 화면의 글꼴로 쓴다. 저장한 그림(`lib/korean-name/picture.ts`)과 같은 자리다. */
export function NameCard({ drawing: { art, texts }, label, className }: { drawing: CardDrawing; label: string | null; className?: string }): JSX.Element {
  return (
    <svg
      viewBox={`0 0 ${CARD.width} ${CARD.height}`}
      {...(label === null ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
      className={`block h-auto w-full ${className ?? ""}`}
    >
      {/* 그림은 우리 코드가 숫자로만 짠 글이다. 사람이 넣은 값이 들어가지 않는다. */}
      <g dangerouslySetInnerHTML={{ __html: art }} />
      {texts.map((text) => (
        <text
          key={`${text.y}-${text.text}`}
          x={text.x}
          y={text.y}
          fontSize={text.size}
          fontWeight={text.weight}
          textAnchor={text.anchor}
          fill={KR_TOKENS.light[text.color]}
          style={{ fontFamily: `var(--kr-font-${text.family})` }}
        >
          {text.text}
        </text>
      ))}
    </svg>
  );
}
