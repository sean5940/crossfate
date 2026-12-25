/** 언어 접두어가 없는 주소다. 해마다 같은 주소를 쓰므로 해를 넣지 않는다. */
export const SEOLLAL_PATH = "/seollal";

export const seollalKey = (name: string): string => `ux.seollal.01.${name}`;

/** 보내는 주소다. 고른 휴가는 글에 다 적혀 있어 주소에는 싣지 않는다. */
export function seollalShareUrl(pageUrl: string): string {
  const url = new URL(pageUrl);
  url.searchParams.set("utm_source", "seollal_share");
  url.searchParams.set("utm_medium", "share");
  return url.toString();
}
