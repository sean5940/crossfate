/**
 * 태국 글자로 적은 한국 이름을 읽는다. 한글 이름을 `thaiName` 으로 적어 두고 거꾸로 찾는다. 목록에 있는 이름만 읽는다. 순수 함수다.
 */
import { thaiName } from "../korean-name/thai";

import { KOREAN_GIVEN, KOREAN_SURNAMES } from "./korean-given";

/** 이 화면의 보기에 나오는 옛이야기 이름이다. 요즘 이름 목록에는 없다. */
const OLD_STORY = ["몽룡", "춘향", "방자"];

/** 태국에서 굳은 성의 적기다. 지침대로 적은 것과 다르다. */
export const SURNAME_SPELLINGS: Readonly<Record<string, string>> = {
  คิม: "김", อี: "이", ลี: "이", พัค: "박", ปาร์ค: "박", ชเว: "최", จอง: "정", คัง: "강", โช: "조", โจ: "조", ยุน: "윤", ชัง: "장", จาง: "장", ลิม: "임", อิม: "임",
  ฮัน: "한", โอ: "오", ซอ: "서", ชิน: "신", ควอน: "권", กวอน: "권", ฮวัง: "황", อัน: "안", ซง: "송", รยู: "류", ยู: "유", ฮง: "홍", ชอน: "전", โค: "고", มุน: "문", แพ: "배", แบ: "배", แพค: "백", แบค: "백",
};

type Index = ReadonlyMap<string, readonly string[]>;

function indexOf(names: readonly string[], more: Readonly<Record<string, string>> = {}): Index {
  const found = new Map<string, string[]>();
  const add = (thai: string, hangul: string) => {
    const before = found.get(thai) ?? [];
    if (!before.includes(hangul)) found.set(thai, [...before, hangul]);
  };
  for (const [thai, hangul] of Object.entries(more)) add(thai, hangul);
  for (const hangul of names) {
    // 태국 글자로 적지 못하는 된소리 이름 몇은 건너뛴다.
    let thai: string;
    try {
      thai = thaiName(hangul);
    } catch {
      continue;
    }
    add(thai, hangul);
  }
  return found;
}

/** 색인은 처음 물을 때 한 번만 만든다. */
let givens: Index | undefined;
let surnames: Index | undefined;

/** 성조 부호를 뺀 글을 받는다. 흔한 이름이 먼저다. */
export function givenOfThai(thai: string): readonly string[] {
  givens ??= indexOf([...KOREAN_GIVEN.keys(), ...OLD_STORY]);
  return givens.get(thai) ?? [];
}

export function surnameOfThai(thai: string): readonly string[] {
  surnames ??= indexOf(KOREAN_SURNAMES, SURNAME_SPELLINGS);
  return surnames.get(thai) ?? [];
}
