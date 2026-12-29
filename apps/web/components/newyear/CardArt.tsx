import type { JSX, Ref } from "react";

import { CARD_HEIGHT, CARD_WIDTH, isHangulLine, type CardItem } from "@/lib/newyear/card-scene";

/** 화면에 보이는 연하장이다. 서버에서 그려 두어 스크립트가 붙기 전에도 카드가 보인다. 내보내는 그림도 같은 목록으로 그린다. `hangul` 이면 한국말 줄을 한글 글꼴로 그린다. 카드가 바뀌면 `ref` 로 초점을 옮긴다. */
export function CardArt({
  ref,
  scene,
  dollSrc,
  label,
  hangul = false,
}: {
  ref?: Ref<SVGSVGElement>;
  scene: readonly CardItem[];
  dollSrc: string;
  label: string;
  hangul?: boolean;
}): JSX.Element {
  return (
    <svg ref={ref} tabIndex={-1} viewBox={`0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`} role="img" aria-label={label} className="block h-auto w-full" style={{ fontFamily: "var(--kr-font-serif)" }}>
      {scene.map((item, index) => {
        if (item.kind === "doll") {
          return <image key={index} href={dollSrc} x={item.x} y={item.y} width={item.size} height={item.size} />;
        }
        if (item.kind === "text") {
          return (
            <text
              key={index}
              x={item.x}
              y={item.y}
              fontSize={item.size}
              fontWeight={item.weight}
              textAnchor={item.anchor}
              fill={`var(--${item.fill})`}
              style={hangul && isHangulLine(item) ? { fontFamily: "var(--kr-font-hangul)" } : undefined}
            >
              {item.text}
            </text>
          );
        }
        return (
          <path
            key={index}
            d={item.d}
            fill={item.fill === undefined ? "none" : `var(--${item.fill})`}
            stroke={item.stroke === undefined ? undefined : `var(--${item.stroke})`}
            strokeWidth={item.width}
            strokeDasharray={item.dash?.join(" ")}
            opacity={item.alpha}
          />
        );
      })}
    </svg>
  );
}
