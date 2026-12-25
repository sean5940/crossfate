/**
 * 입춘첩의 글귀다. 앞 구절이 오른쪽 폭이다.
 * 글자는 『경도잡지』와 『동국세시기』의 입춘 대목(위키문헌 전사본)과 맞췄다. 부모천년수 구절은 뒤의 책에만 있다. 뜻은 새로 옮겼다.
 */
export const PHRASE_IDS = ["daegil", "hangul", "bumo", "san"] as const;
export type PhraseId = (typeof PHRASE_IDS)[number];

export interface Column {
  /** 종이에 쓰는 글자다. */
  chars: string;
  sound: string;
}

export interface Phrase {
  id: PhraseId;
  /** 고르는 칸의 이름이다. */
  name: string;
  columns: readonly [Column, Column];
  meaning: string;
}

const DAEGIL = "봄이 드니 좋은 일이 크고 볕이 드니 기쁜 일이 많기를";

export const PHRASES: Readonly<Record<PhraseId, Phrase>> = {
  daegil: {
    id: "daegil",
    name: "대문",
    columns: [
      { chars: "\u7acb\u6625\u5927\u5409", sound: "입춘대길" },
      { chars: "\u5efa\u967d\u591a\u6176", sound: "건양다경" },
    ],
    meaning: DAEGIL,
  },
  hangul: {
    id: "hangul",
    name: "한글로 쓴 것",
    columns: [
      { chars: "입춘대길", sound: "입춘대길" },
      { chars: "건양다경", sound: "건양다경" },
    ],
    meaning: DAEGIL,
  },
  bumo: {
    id: "bumo",
    name: "부모님 댁",
    columns: [
      { chars: "\u7236\u6bcd\u5343\u5e74\u58fd", sound: "부모천년수" },
      { chars: "\u5b50\u5b6b\u842c\u4ee3\u69ae", sound: "자손만대영" },
    ],
    meaning: "부모님은 천 년을 사시고 자손은 만 대까지 잘되기를",
  },
  san: {
    id: "san",
    name: "방문이나 가게",
    columns: [
      { chars: "\u58fd\u5982\u5c71", sound: "수여산" },
      { chars: "\u5bcc\u5982\u6d77", sound: "부여해" },
    ],
    meaning: "산처럼 오래 살고 바다처럼 넉넉하기를",
  },
};
