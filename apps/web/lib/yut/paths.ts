/** 언어 접두어가 없는 주소다. 해마다 같은 주소를 쓰므로 해를 넣지 않는다. */
export const YUT_PATH = "/yut";

export const yutKey = (name: string): string => `ux.yut.01.${name}`;

/** 보내는 주소다. 던진 결과나 집 규칙을 싣지 않는다. 물음표 뒤는 서버로 간다. */
export function yutShareUrl(pageUrl: string): string {
  const url = new URL(pageUrl);
  url.searchParams.set("utm_source", "yut_share");
  url.searchParams.set("utm_medium", "share");
  return url.toString();
}
