/**
 * WebGL2 를 쓸 수 있는지 판별한다 (ADR-0057 2.1·6절). three 를 부르지 않는다.
 * three `WebGL.isWebGL2Available` 과 같은 판별을 옮긴다. 판별 때 three 를 받으면 WebGL 없는 기기에서도 요청이 나가기 때문이다.
 *
 * 판별에 쓴 캔버스는 남겨 두었다가 장면이 이어받는다. 화면이 WebGL 문맥을 하나만 쓰게 하려는 것이다(ADR-0078 6절).
 */

/** 산통 장면의 문맥 속성이다. 첫 `getContext` 의 속성이 그대로 남으므로 판별과 렌더러가 같은 값을 쓴다. */
export const SCENE_CONTEXT_ATTRIBUTES = { alpha: true, antialias: false, powerPreference: "low-power" } as const;

let spare: HTMLCanvasElement | null = null;

export function canUseWebGL2(doc?: Document, win?: Window): boolean {
  const d = doc ?? (typeof document === "undefined" ? undefined : document);
  const w = win ?? (typeof window === "undefined" ? undefined : window);
  if (d === undefined || w === undefined) return false;
  // 먼저 받기(`startSceneEarly`)가 이미 판별했으면 문맥을 새로 만들지 않는다.
  if (doc === undefined && win === undefined && spare !== null) return true;
  try {
    if (!("WebGL2RenderingContext" in w) || (w as unknown as { WebGL2RenderingContext?: unknown }).WebGL2RenderingContext === undefined) return false;
    const canvas = d.createElement("canvas");
    if (canvas.getContext("webgl2", SCENE_CONTEXT_ATTRIBUTES) == null) return false;
    releaseWebGL2Canvas();
    spare = canvas;
    return true;
  } catch {
    return false;
  }
}

/** 판별에 쓴 캔버스를 한 번만 내준다. 없으면 null 이다. */
export function takeWebGL2Canvas(): HTMLCanvasElement | null {
  const canvas = spare;
  spare = null;
  return canvas;
}

/** 장면이 이어받지 않은 캔버스의 WebGL 문맥을 GC 를 기다리지 않고 돌려준다. */
export function releaseWebGL2Canvas(): void {
  takeWebGL2Canvas()?.getContext("webgl2")?.getExtension?.("WEBGL_lose_context")?.loseContext();
}
