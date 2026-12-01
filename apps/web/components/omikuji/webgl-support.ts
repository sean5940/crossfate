/**
 * WebGL2 를 쓸 수 있는지 판별한다 (ADR-0057 2.1·6절). three 를 부르지 않는다.
 * three `WebGL.isWebGL2Available` 과 같은 판별을 옮긴다. 판별 때 three 를 받으면 WebGL 없는 기기에서도 요청이 나가기 때문이다.
 */

export function canUseWebGL2(doc?: Document, win?: Window): boolean {
  const d = doc ?? (typeof document === "undefined" ? undefined : document);
  const w = win ?? (typeof window === "undefined" ? undefined : window);
  if (d === undefined || w === undefined) return false;
  try {
    if (!("WebGL2RenderingContext" in w) || (w as unknown as { WebGL2RenderingContext?: unknown }).WebGL2RenderingContext === undefined) return false;
    const canvas = d.createElement("canvas");
    return canvas.getContext("webgl2") != null;
  } catch {
    return false;
  }
}
