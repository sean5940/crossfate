/**
 * 오미쿠지 문구 풀이다 (ADR-0035 2.5·6절). 단계마다 시조·풀이·오늘 해 볼 일을 담은 글을 둔다.
 *
 * `no` 는 발급 기록의 `verse_no` 다. 단계 안에서 유일하고 한 번 쓴 번호는 다른 글에 다시 쓰지 않는다.
 * 글을 빼려면 지우지 않고 `retired: true` 로 둔다. 뽑히지는 않지만 130일 안의 옛 결과는 읽힌다.
 * `todo` 에는 「오늘 해 볼 일: 」 뒤의 글만 담는다. 화면과 이미지가 앞말을 붙인다.
 *
 * `scripts/qa/haeyo-check.ts` 가 평 node 로도 읽으므로 `node:fs`·`server-only`·`next/*` 를 끌어오지 않는다.
 */

import type { OmikujiGrade } from "../../server/omikuji/grades";

export interface OmikujiVerse {
  no: number;
  chojang: string;
  jungjang: string;
  jongjang: string;
  reading: string;
  todo: string;
  retired?: true;
}

export const OMIKUJI_VERSES_KO: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>> = {
  daeun: [],
  jungun: [],
  soun: [],
  botong: [],
  sohyung: [],
  junghyung: [],
  daehyung: [],
};
