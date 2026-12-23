/** 자개 다섯 빛과 짙기다. 조각 번호로 고르므로 같은 크기면 늘 같은 그림이 나온다. */
const COLORS = [
  "var(--kr-jagae)",
  "var(--kr-jagae-pink)",
  "var(--kr-jagae-teal)",
  "var(--kr-jagae-violet)",
  "var(--kr-jagae-deep)",
] as const;
const OPACITIES = [1, 0.86, 0.94, 0.8, 0.9, 0.78, 0.98] as const;

/** 귀갑 조각이 차지하는 칸과 조각 사이에 드러나는 옻칠이다. */
const CELL_W = 24;
const CELL_H = 20;
const GAP = 1.2;
/** 칸에서 사방으로 0.6 씩 들인 육각이다. 이웃 조각과 1.2 벌어진다. */
export const JAGAE_PIECE = "M.7 10L6.34 .6H17.66L23.3 10L17.66 19.4H6.34Z";
/** 둘째 줄은 옆으로 이만큼, 아래로 반 칸 밀려 첫 줄 사이에 맞물린다. */
const COLUMN_STEP = 18;
/** 이보다 좁으면 가장자리마다 한 줄만 박아 가운데 메달 자리를 남긴다. */
const TWO_COLUMNS_FROM = 240;

/** 끊음질 상사 선이다. 6 을 긋고 1.5 를 띄운다. */
const LINE_W = 1.5;
const DASH = 6;
const DASH_GAP = 1.5;
const LINE_MARGIN = 3;

/** 메달 쪽의 빛 번호다. 이웃한 쪽끼리 빛이 겹치지 않는다. 앞 여섯이 바깥, 뒤 여섯이 안쪽이다. */
const MEDAL_TONES = [0, 1, 2, 3, 4, 2, 3, 4, 0, 1, 2, 0] as const;

/** 서버와 브라우저가 같은 글자를 내도록 자릿수를 고정한다. */
const fixed = (value: number) => value.toFixed(2);

export const jagaeTone = (index: number) => ({
  fill: COLORS[index % COLORS.length],
  fillOpacity: OPACITIES[index % OPACITIES.length],
});

/** 한쪽 가장자리의 귀갑 조각 자리다. 온전한 조각만 놓고 위아래 남는 틈을 고르게 나눈다. */
function sidePieces(height: number, columns: number) {
  const rows = Math.max(1, Math.floor((height + GAP) / CELL_H));
  const top = (height - rows * CELL_H) / 2;
  return Array.from({ length: columns }, (_, column) =>
    Array.from({ length: rows - column }, (_, row) => ({
      x: column * COLUMN_STEP,
      y: top + row * CELL_H + (column * CELL_H) / 2,
      index: row + column * 3,
    })),
  ).flat();
}

/** 여섯 쪽 가운데 `sector` 번째 쪽을 중심에서 `from`~`to` 만큼 떨어진 두 변 사이로 자른다. */
function medalPiece(cx: number, cy: number, sector: number, from: number, to: number) {
  const angle = ((sector * 60 + 30) * Math.PI) / 180;
  const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
  const corner = (distance: number, side: 1 | -1) => {
    const half = Math.max(0, distance - GAP) * Math.tan(Math.PI / 6) * side;
    return `${fixed(cx + ux * distance - uy * half)} ${fixed(cy + uy * distance + ux * half)}`;
  };
  return `M${corner(from, -1)}L${corner(to, -1)}L${corner(to, 1)}L${corner(from, 1)}Z`;
}

/**
 * 어두운 판의 머리 그림 뒤에 까는 나전 주인공 조각이다(ADR-0077 6절, DESIGN.md 5차).
 * 옻칠 바탕은 놓이는 자리가 맡고 여기서는 자개 조각만 그린다.
 */
export function JagaeHero({ width, height, className }: { width: number; height: number; className?: string }) {
  const columns = width >= TWO_COLUMNS_FROM ? 2 : 1;
  const sideWidth = CELL_W + (columns - 1) * COLUMN_STEP;
  const pieces = sidePieces(height, columns);

  const lineX = sideWidth + LINE_MARGIN + LINE_W / 2;
  const dashes = Math.floor((height + DASH_GAP) / (DASH + DASH_GAP));
  const lineLength = dashes * (DASH + DASH_GAP) - DASH_GAP;
  const lineTop = (height - lineLength) / 2;

  const cx = width / 2;
  const cy = height / 2;
  // 중심에서 육각의 변까지 거리다. 꼭짓점이 양옆 상사 선에 닿지 않고 위아래로도 넘치지 않게 잡는다.
  const reach = cx - lineX - LINE_W / 2 - LINE_MARGIN;
  const apothem = Math.min(reach * (Math.sqrt(3) / 2), cy - GAP);
  const split = apothem / 2;

  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: "block" }}
      aria-hidden="true"
      focusable="false"
      data-kr-night-only=""
    >
      {pieces.map(({ x, y, index }) => (
        <path key={`l${x}-${y}`} d={JAGAE_PIECE} transform={`translate(${fixed(x)} ${fixed(y)})`} {...jagaeTone(index)} />
      ))}
      {pieces.map(({ x, y, index }) => (
        <path
          key={`r${x}-${y}`}
          d={JAGAE_PIECE}
          transform={`translate(${fixed(width - x - CELL_W)} ${fixed(y)})`}
          {...jagaeTone(index + 2)}
        />
      ))}
      {[lineX, width - lineX].map((x) => (
        <path
          key={x}
          d={`M${fixed(x)} ${fixed(lineTop)}V${fixed(lineTop + lineLength)}`}
          fill="none"
          stroke="var(--kr-jagae)"
          strokeWidth={LINE_W}
          strokeDasharray={`${DASH} ${DASH_GAP}`}
        />
      ))}
      {MEDAL_TONES.map((toneIndex, i) => (
        <path
          key={i}
          d={
            i < 6
              ? medalPiece(cx, cy, i, split + GAP / 2, apothem)
              : medalPiece(cx, cy, i - 6, GAP, split - GAP / 2)
          }
          fill={COLORS[toneIndex]}
          fillOpacity={OPACITIES[i % OPACITIES.length]}
        />
      ))}
    </svg>
  );
}
