import type { EmblemSpec } from "@crossfate/narrate";

/** 정다각형 꼭짓점을 이어 경로를 만든다. 꼭짓점이 없으면 원을 쓴다. */
function polygonPath(corners: number, radius: number): string {
  const points = Array.from({ length: corners }, (_, i) => {
    const angle = (Math.PI * 2 * i) / corners - Math.PI / 2;
    const x = 50 + Math.cos(angle) * radius;
    const y = 50 + Math.sin(angle) * radius;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  return `M${points.join("L")}Z`;
}

/**
 * 유형 문양.
 *
 * 다섯 축의 방향이 갈래와 중심 도형과 테두리로 나타난다. 같은 유형이면
 * 언제나 같은 그림이 나오고, 축 하나만 달라도 눈에 띄게 바뀐다.
 */
export function Emblem({
  spec,
  size = 160,
  label,
}: {
  spec: EmblemSpec;
  size?: number;
  /** 화면 낭독기가 읽을 이름. 부르는 쪽이 언어에 맞게 만들어 넘긴다. */
  label: string;
}) {
  const stroke = `hsl(${spec.hue} 70% 62%)`;
  const soft = `hsl(${spec.hue} 60% 45%)`;
  const core = `hsl(${spec.hue} 80% 70%)`;
  const gradId = `emblem-${spec.hue}-${spec.rays}-${spec.corners}`;

  // 갈래는 밖으로 뻗거나 안으로 모인다.
  const inner = spec.outward ? 26 : 42;
  const outer = spec.outward ? 44 : 30;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={label}
    >
      <defs>
        <radialGradient id={gradId}>
          <stop offset="0%" stopColor={core} stopOpacity={spec.glow} />
          <stop
            offset="70%"
            stopColor={soft}
            stopOpacity={(spec.glow * 0.35).toFixed(3)}
          />
          <stop offset="100%" stopColor={soft} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 중심의 빛. 시기 축이 밝기를 정한다. */}
      <circle cx="50" cy="50" r="46" fill={`url(#${gradId})`} />

      {/* 바깥 테두리. 일 축이 두를지 말지를 정한다. */}
      {spec.ring && (
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke={soft}
          strokeWidth="0.8"
          strokeOpacity="0.6"
        />
      )}
      {spec.dashed && (
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke={soft}
          strokeWidth="0.8"
          strokeOpacity="0.45"
          strokeDasharray="3 5"
        />
      )}

      {/* 갈래. 관계 축이 수를, 성향 축이 방향을 정한다.
          좌표를 소수 둘째 자리로 고정한다. 부동소수점을 그대로 두면 서버와
          브라우저가 만든 문자열이 미세하게 달라져 하이드레이션이 어긋난다. */}
      <g stroke={stroke} strokeWidth="1.1" strokeLinecap="round">
        {Array.from({ length: spec.rays }, (_, i) => {
          const angle = (Math.PI * 2 * i) / spec.rays - Math.PI / 2;
          const at = (r: number, fn: (n: number) => number) =>
            (50 + fn(angle) * r).toFixed(2);
          return (
            <line
              key={i}
              x1={at(inner, Math.cos)}
              y1={at(inner, Math.sin)}
              x2={at(outer, Math.cos)}
              y2={at(outer, Math.sin)}
              strokeOpacity={i % 2 === 0 ? 0.95 : 0.5}
            />
          );
        })}
      </g>

      {/* 중심 도형. 재물 축이 원인지 각진 모양인지를 정한다. */}
      {spec.corners === 0 ? (
        <>
          <circle cx="50" cy="50" r="18" fill="none" stroke={stroke} strokeWidth="1.4" />
          <circle cx="50" cy="50" r="10" fill={core} fillOpacity="0.5" />
        </>
      ) : (
        <>
          <path
            d={polygonPath(spec.corners, 18)}
            fill="none"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d={polygonPath(spec.corners, 9)} fill={core} fillOpacity="0.5" />
        </>
      )}
    </svg>
  );
}
