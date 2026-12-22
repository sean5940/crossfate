import { useId } from "react";

/**
 * 어두운 판에만 보이는 자개 귀갑 띠다(ADR-0077 6절). 폭은 부모를 채운다.
 * 한 쪽에 두 번 놓일 수 있어 무늬 id 를 부품마다 따로 만든다.
 */
export function JagaeBand({ className }: { className?: string }) {
  const patternId = `kr-jagae-band-${useId()}`;
  return (
    <svg
      className={className}
      width="100%"
      height={12}
      style={{ display: "block" }}
      aria-hidden="true"
      focusable="false"
      data-kr-night-only=""
    >
      <defs>
        <pattern id={patternId} width={14} height={12} patternUnits="userSpaceOnUse">
          <path d="M3.5 .5h7L13.5 6l-3 5.5h-7L.5 6z" fill="none" stroke="var(--kr-jagae)" strokeWidth={1} />
          <path d="M5.6 3.6h2.8L9.8 6 8.4 8.4H5.6L4.2 6z" fill="var(--kr-jagae-deep)" />
        </pattern>
      </defs>
      <rect width="100%" height={12} fill={`url(#${patternId})`} />
    </svg>
  );
}
