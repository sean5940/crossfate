"use client";

import { useEffect, useRef, useState } from "react";

import type { EmblemSpec } from "@crossfate/narrate";

import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";
import { typeArtSrcForArt } from "@/lib/design/type-art-path";

import { Emblem } from "./Emblem";
import { TYPE_ART_FRAME_CLASS } from "./type-art-frame";

/**
 * 유형 그림.
 *
 * `public/types/` 아래의 유형 웹피 한 장(`typeArtSrcForArt`)을 원 자리에 그리고,
 * 없으면 도형 문양으로 물러선다. 공유 이미지는 같은 그림의 jpg 를 쓴다.
 *
 * 파일이 있는지는 서버가 미리 보고 알려준다. 없는 그림을 불러오게 두면
 * 콘솔에 404 가 쌓이기 때문이다. 그래도 불러오다 실패하면 문양으로 바꾼다.
 *
 * 그림을 받는 동안에는 자리 바탕 lilac 원이 보이고 그림이 오면 그 원을 덮는다.
 * `width`·`height` 속성이 자리 크기를 정해 그림이 뜨기 전과 뒤에 아래 글이 움직이지 않는다.
 */
export function TypeArt({
  art,
  spec,
  name,
  size = 170,
  available,
  uxKey,
}: {
  art: string;
  spec: EmblemSpec;
  name: string;
  size?: number;
  /** 서버가 확인한 그림 파일 유무. */
  available: boolean;
  /** 그림 `img` 에 달 UX Key. 주지 않으면 달지 않는다. */
  uxKey?: string;
}) {
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // 서버가 그린 <img> 는 스크립트가 붙기 전에 받기가 끝날 수 있다. 그때 실패했으면
  // onError 가 이미 지나갔으므로 붙은 직후 한 번 본다.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (!available || failed) {
    const label = name ? fmt(t.art.emblemLabel, { name }) : t.art.emblemDefault;
    return <Emblem spec={spec} size={size} label={label} />;
  }

  return (
    <img
      ref={ref}
      // 그림은 1년 동안 캐시된다. 주소에 판 값이 붙어 그림이 바뀌면 새로 받는다.
      src={typeArtSrcForArt(art)}
      alt={fmt(t.art.imageAlt, { name })}
      width={size}
      height={size}
      data-ux-key={uxKey}
      onError={() => setFailed(true)}
      className={TYPE_ART_FRAME_CLASS}
    />
  );
}
