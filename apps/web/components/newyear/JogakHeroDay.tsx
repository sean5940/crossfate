import type { ReactNode } from "react";

const SEAM = "var(--kr-seam-day)";

/** 양옆 조각이다. 왼쪽과 오른쪽의 솔기 높이가 서로 엇갈린다. 대비 조각은 쪽마다 하나다. */
const SIDE_PIECES = [
  { area: "l1", color: "var(--kr-yeonchija)" },
  { area: "l2", color: "var(--kr-chija-mid)" },
  { area: "l3", color: "var(--kr-yeonjjok)" },
  { area: "r1", color: "var(--kr-yeonssuk)" },
  { area: "r2", color: "var(--kr-yeonchija)" },
  { area: "r3", color: "var(--kr-chija-mid)" },
] as const;

/**
 * 밝은 판의 조각보 머리 판이다(ADR-0077 6절, DESIGN.md 5차). 가운데 치자 조각에 `children` 을 놓는다.
 * `height` 는 최소 높이다. 글자를 키운 기기에서 제목이 잘리지 않게 내용이 길면 늘어난다.
 */
export function JogakHeroDay({
  width,
  height,
  sidePiece,
  children,
  className,
}: {
  width: number;
  height: number;
  /** 옆 조각의 폭이다. 폭 390 은 44, 폭 1280 은 64 다. */
  sidePiece: 44 | 64;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        display: "grid",
        width,
        maxWidth: "100%",
        minHeight: height,
        gap: 2,
        background: SEAM,
        gridTemplateColumns: `${sidePiece}px minmax(0,1fr) ${sidePiece}px`,
        gridTemplateRows: "20fr 24fr 38fr 18fr",
        gridTemplateAreas: '"l1 c r1" "l2 c r2" "l2 c r3" "l3 c r3"',
      }}
      data-kr-day-only=""
    >
      {SIDE_PIECES.map(({ area, color }) => (
        <span key={area} aria-hidden="true" style={{ gridArea: area, position: "relative", background: color }}>
          {/* 홑겹 모시에 겹친 시접이 비치는 띠다. */}
          <span style={{ position: "absolute", inset: 0, border: `3px solid ${SEAM}`, opacity: 0.28 }} />
        </span>
      ))}
      <div style={{ gridArea: "c", position: "relative", background: "var(--kr-chija)" }}>{children}</div>
    </div>
  );
}
