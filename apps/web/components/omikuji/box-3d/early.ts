/**
 * 뽑기 화면 코드가 읽히는 순간 장면 받기를 먼저 시작한다. 화면이 살아나기(하이드레이션)를 기다리는 만큼 산통이 일찍 뜬다.
 *
 * 슬롯의 `start` 와 같은 차례(움직임 줄이기 → 온라인 → WebGL2)로 받을 수 있는 기기에서만 시작한다.
 * 다른 화면이 이 코드를 미리 읽었을 때는 받지 않도록 주소를 본다. 그때는 슬롯이 마운트 뒤에 받는다.
 */

import { preload } from "react-dom";

import { OMIKUJI_SANTONG_GLB_URL } from "@/content/omikuji/box-asset";

import { canUseWebGL2 } from "../webgl-support";
import { loadBoxScene } from "./load";
import type { BoxSceneModule } from "./scene";

/** 산통 모델을 미리 받는다. 여러 번 불러도 요청은 하나다. */
export function preloadSantongModel(): void {
  preload(OMIKUJI_SANTONG_GLB_URL, { as: "fetch", crossOrigin: "anonymous" });
}

export function startSceneEarly(load: () => Promise<BoxSceneModule> = loadBoxScene): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (!/(^|\/)santong\/?$/.test(window.location.pathname)) return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.onLine === false || !canUseWebGL2()) return false;
    preloadSantongModel();
    // 실패는 슬롯이 같은 모듈을 다시 부를 때 처리한다.
    load().catch(() => undefined);
    return true;
  } catch {
    return false;
  }
}
