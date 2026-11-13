"use client";

import { useEffect, useRef, useState } from "react";

import type { EmblemSpec } from "@crossfate/narrate";

import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";
import { ART_VERSION } from "@/lib/artVersion";
import { emblemPathForArt } from "@/lib/design/type-emblems";

import { Emblem } from "./Emblem";
import { LoadingOrbit } from "./LoadingScreen";

/**
 * 유형 그림.
 *
 * `public/types/` 아래의 유형 SVG(`emblemPathForArt`)가 있으면 그것을 쓰고,
 * 없으면 도형 문양으로 물러선다. 공유 이미지도 같은 SVG 를 쓴다.
 *
 * 파일이 있는지는 서버가 미리 보고 알려준다. 없는 그림을 불러오게 두면
 * 콘솔에 404 가 쌓이기 때문이다. 그래도 불러오다 실패하면 문양으로 바꾼다.
 *
 * 그림을 받는 동안에는 그림 자리에 계산 중 화면과 같은 애니메이션을 작게
 * 띄운다. 그림 아래층에 깔아 두므로 그림이 받아지면 그림이 위를 덮는다.
 * 그림을 투명하게 숨겼다가 보여주는 식으로 하면 스크립트가 늦게 붙거나
 * 실패했을 때 그림이 끝내 안 보일 수 있어 그렇게 하지 않는다.
 */
export function TypeArt({
  art,
  spec,
  name,
  size = 170,
  available,
}: {
  art: string;
  spec: EmblemSpec;
  name: string;
  size?: number;
  /** 서버가 확인한 그림 파일 유무. */
  available: boolean;
}) {
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // 서버가 그린 <img> 는 스크립트가 붙기 전에 다 받아질 수 있다. 캐시에 있으면
  // 특히 그렇다. 그러면 onLoad 가 이미 지나가 버리므로 붙은 직후 한 번 본다.
  useEffect(() => {
    const img = ref.current;
    if (!img?.complete) return;
    if (img.naturalWidth > 0) setLoaded(true);
    else setFailed(true);
  }, []);

  if (!available || failed) {
    const label = name ? fmt(t.art.emblemLabel, { name }) : t.art.emblemDefault;
    return <Emblem spec={spec} size={size} label={label} />;
  }

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center"
        >
          <LoadingOrbit size={Math.round(size * 0.55)} />
        </div>
      )}
      <img
        ref={ref}
        // 그림은 1년 동안 캐시된다. 그림이 바뀌면 해시가 바뀌어 새로 받는다.
        src={`${emblemPathForArt(art)}?v=${ART_VERSION}`}
        alt={fmt(t.art.imageAlt, { name })}
        width={size}
        height={size}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        // 뒤에 오는 위치 지정 요소라 로딩 표시 위에 그려진다.
        className="relative"
        style={{ borderRadius: 24 }}
      />
    </div>
  );
}
