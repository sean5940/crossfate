"use client";

import { useState } from "react";

import type { EmblemSpec } from "@crossfate/narrate";

import { ART_VERSION } from "@/lib/artVersion";

import { Emblem } from "./Emblem";

/**
 * 유형 그림.
 *
 * `public/types/` 아래에 그림이 있으면 그것을 쓰고, 없으면 도형 문양으로
 * 물러선다. 서른두 장을 한 번에 만들지 않아도 되도록 파일 유무로 갈린다.
 *
 * 파일이 있는지는 서버가 미리 보고 알려준다. 없는 그림을 불러오게 두면
 * 콘솔에 404 가 쌓이기 때문이다. 그래도 불러오다 실패하면 문양으로 바꾼다.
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
  const [failed, setFailed] = useState(false);

  if (!available || failed) {
    return <Emblem spec={spec} size={size} label={name} />;
  }

  return (
    <img
      // 그림은 1년 동안 캐시된다. 그림이 바뀌면 해시가 바뀌어 새로 받는다.
      src={`/types/${art}?v=${ART_VERSION}`}
      alt={`${name} 그림`}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      style={{ borderRadius: 24 }}
    />
  );
}
