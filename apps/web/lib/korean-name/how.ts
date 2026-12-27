/** 짓는 법 쪽에 보이는 보기다. 이름은 모두 이름 표에 있는 것이고 번호로 찾는다. */
import type { SajuElement } from "@/content/date-tools/codes";

/** 부를 때 「아·야」 가 붙는 모양을 보일 이름이다. 받침이 있는 이름과 없는 이름을 둘씩 놓는다. */
export const CALLED_NAMES = [
  { id: 123, call: "\uc544", roman: "a", kana: "\u30a2", thai: "\u0e2d\u0e32" },
  { id: 13, call: "\uc544", roman: "a", kana: "\u30a2", thai: "\u0e2d\u0e32" },
  { id: 6, call: "\uc57c", roman: "ya", kana: "\u30e4", thai: "\u0e22\u0e32" },
  { id: 42, call: "\uc57c", roman: "ya", kana: "\u30e4", thai: "\u0e22\u0e32" },
] as const;

/** 소리가 같고 한자가 다른 지호 셋이다. */
export const SAME_SOUND_NAMES = [42, 105, 131] as const;

/**
 * 이름에 쓴 부수 열셋과 보기 글자 둘씩이다. `id` 는 문구 파일의 열쇠다.
 * 글자 안에서 모양이 바뀌는 부수(물과 구슬)는 바뀐 꼴을 나란히 적는다.
 */
export const NAME_RADICALS: Readonly<Record<SajuElement, readonly { id: RadicalId; radical: string; examples: readonly [string, string] | readonly [string] }[]>> = {
  목: [
    { id: "grass", radical: "\u8279", examples: ["\u82bd", "\u829d"] },
    { id: "tree", radical: "\u6728", examples: ["\u6797", "\u67d4"] },
    { id: "grain", radical: "\u79be", examples: ["\u79c0"] },
  ],
  화: [
    { id: "sun", radical: "\u65e5", examples: ["\u662d", "\u6620"] },
    { id: "fire", radical: "\u706b", examples: ["\u70ab", "\u71e6"] },
    { id: "heart", radical: "\u5fc3", examples: ["\u6069", "\u60a0"] },
  ],
  토: [
    { id: "earth", radical: "\u571f", examples: ["\u57a0", "\u57ce"] },
    { id: "mountain", radical: "\u5c71", examples: ["\u5ce8", "\u5cb7"] },
  ],
  금: [
    { id: "metal", radical: "\u91d1", examples: ["\u9280", "\u93ac"] },
    { id: "jade", radical: "\u7389\u738b", examples: ["\u73e0", "\u745e"] },
    { id: "shell", radical: "\u8c9d", examples: ["\u8ce2"] },
  ],
  수: [
    { id: "water", radical: "\u6c34\u6c35", examples: ["\u6cb3", "\u6d69"] },
    { id: "rain", radical: "\u96e8", examples: ["\u96e8", "\u971e"] },
  ],
};

export type RadicalId = "grass" | "tree" | "grain" | "sun" | "fire" | "heart" | "earth" | "mountain" | "metal" | "jade" | "shell" | "water" | "rain";

/**
 * 때마다 많은 이름이다. 순위는 `sources.json` 에 적은 그 이름의 쓰임에서 옮겼다.
 * 1988년은 남녀마다의 앞 네 자리, 2025년은 남녀를 합친 앞 열 자리에 든다.
 */
export const GENERATIONS = [
  { id: "then", names: [87, 88, 107, 106], source: { name: "The Financial News", url: "https://www.fnnews.com/news/202507090655316630" } },
  { id: "now", names: [102, 115, 98, 128], source: { name: "NameChart", url: "https://www.namechart.kr/chart/2025" } },
] as const;
