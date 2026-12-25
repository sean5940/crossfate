/**
 * 종이 걸린 무대다. 서버가 그린 정지 그림이 먼저 보이고 화면이 살아나면 그 위에 붓(canvas)이 얹힌다.
 * 모든 층을 한 카메라로 구웠으므로 `--u`(세상 좌표 1 의 길이) 하나로 자리를 맞춘다.
 */
import type { CSSProperties, JSX, Ref } from "react";

import { BELL_BOX, BELL_STEP_SIZE, STAGE_VIEW, STRIKER_BOX, STRIKER_ROPE_TOP, STRIKER_SIZE, STRIKER_SRC, bellStepSrc, type ArtBox } from "@/lib/bell/art";

const UNIT = `min(calc(100cqw / ${STAGE_VIEW.width}), calc(100cqh / ${STAGE_VIEW.height}))`;

function place([left, bottom, right, top]: ArtBox): CSSProperties {
  return {
    left: `calc(50cqw + ${(left - STAGE_VIEW.centerX).toFixed(3)} * ${UNIT})`,
    top: `calc(100cqh - ${(top - STAGE_VIEW.bottom).toFixed(3)} * ${UNIT})`,
    width: `calc(${(right - left).toFixed(3)} * ${UNIT})`,
    height: `calc(${(top - bottom).toFixed(3)} * ${UNIT})`,
  };
}

const HALO_BOX: ArtBox = [-2.3, -0.9, 2.3, 4.1];
const HALO =
  "radial-gradient(closest-side, color-mix(in srgb, var(--kr-jagae-deep) 42%, transparent), " +
  "color-mix(in srgb, var(--kr-jagae-deep) 13%, transparent) 58%, transparent)";

const ROPE_ORIGIN = `50% ${(((STRIKER_BOX[3] - STRIKER_ROPE_TOP) / (STRIKER_BOX[3] - STRIKER_BOX[1])) * 100).toFixed(2)}%`;
const LAYER = "pointer-events-none absolute max-w-none select-none will-change-transform";

export function BellStage({
  pieces,
  alt,
  painted,
  bellRef,
  strikerRef,
  haloRef,
  canvasRef,
}: {
  pieces: number;
  alt: string;
  /** 붓이 그리기 시작했는가. 그러면 정지 그림을 감춘다. */
  painted: boolean;
  bellRef: Ref<HTMLDivElement>;
  strikerRef: Ref<HTMLImageElement>;
  haloRef: Ref<HTMLDivElement>;
  canvasRef: Ref<HTMLCanvasElement>;
}): JSX.Element {
  return (
    <>
      <div ref={haloRef} aria-hidden="true" className={LAYER} style={{ ...place(HALO_BOX), background: HALO, opacity: 0.5 }} />
      <div ref={bellRef} className={LAYER} style={{ ...place(BELL_BOX), transformOrigin: "50% 0" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- 미리 구운 그림을 HTML 에 바로 실어 먼저 받게 한다 */}
        <img
          src={bellStepSrc(pieces)}
          alt={alt}
          width={BELL_STEP_SIZE.width}
          height={BELL_STEP_SIZE.height}
          fetchPriority="high"
          draggable={false}
          className={`absolute inset-0 size-full ${painted ? "opacity-0" : ""}`}
        />
        <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 size-full ${painted ? "" : "opacity-0"}`} />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- 위와 같다 */}
      <img
        ref={strikerRef}
        src={STRIKER_SRC}
        alt=""
        width={STRIKER_SIZE.width}
        height={STRIKER_SIZE.height}
        draggable={false}
        className={LAYER}
        style={{ ...place(STRIKER_BOX), transformOrigin: ROPE_ORIGIN }}
      />
    </>
  );
}
