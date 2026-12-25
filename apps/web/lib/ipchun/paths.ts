/** 입춘 쪽의 주소와 파일 자리다. 해마다 같은 주소를 쓰므로 해를 넣지 않는다. */
import type { PhraseId } from "@/content/ipchun/phrases";
import { JEOLGI_PATH } from "@/lib/jeolgi/paths";

export const IPCHUN_PATH = `${JEOLGI_PATH}/ipchun`;

export const ipchunKey = (name: string): string => `ux.ipchun.01.${name}`;

/** 글씨나 테를 고치면 판 번호를 올린다. 이 아래 파일은 한 해 동안 캐시한다(`public/_headers`). */
export const IPCHUN_FILES = "/ipchun/v1";

/** 저장하는 그림에는 날짜가 있어 그해 것만 굽는다. */
export const PICTURE_YEAR = 2027;
export const PICTURE_SIZE = { width: 1080, height: 1350 } as const;

export const paperPath = (id: PhraseId): string => `${IPCHUN_FILES}/${id}.svg`;
export const pdfPath = (id: PhraseId): string => `${IPCHUN_FILES}/ipchun-${id}-a4.pdf`;
export const picturePath = (id: PhraseId): string => `${IPCHUN_FILES}/ipchun-${id}-${PICTURE_YEAR}.png`;

/** 보내는 주소다. 글귀 이름은 `#` 뒤에만 두어 서버와 기록에 남지 않는다. 글귀가 하나뿐이면 붙이지 않는다. */
export function ipchunShareUrl(pageUrl: string, id: PhraseId | null): string {
  const url = new URL(pageUrl);
  url.searchParams.set("utm_source", "ipchun_share");
  url.searchParams.set("utm_medium", "share");
  if (id !== null) url.hash = id;
  return url.toString();
}
