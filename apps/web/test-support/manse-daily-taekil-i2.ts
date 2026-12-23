// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 인수 시험이 구현 코드를 읽지 않고 쓰는 값을 여기 적는다(ADR-0081 6절).
//
// 개인 결과를 여는 고정 기록:
// - 브라우저 시험은 `result-app-server.ts` 의 `resultAppServer()` 로 앱을 띄우고 `resultLayoutFixtures()` 로 결과를 넣는다.
//   `{ p1ResultId, p2ResultId, ownerCookie }` 가 나온다. p1 은 1990-05-17 08:30 남성, p2 는 1985-11-03 시각 모름 여성이고 둘 다 서울이다.
// - 주소는 한국어가 `/result/<아이디>`, 영어가 `/en/result/<아이디>` 다. 만든 사람으로 열려면 `ownerCookie` 를 `Cookie` 헤더로 보낸다.
// - 서버를 띄우지 않는 시험은 `locale-flows.ts` 의 `createFreeResultForTest({ birthDate, birthTime, gender, locale })` 로
//   `{ resultId, path }` 를 얻는다.
import { computeBirthReadings, type BirthInput, type LifeStage, type TenGod } from "@crossfate/engines";

import { LOCALE_PREF_COOKIE } from "@/i18n/locale-route";
import { checkBirthDraft, type DateToolBirthDraft } from "@/lib/date-tools/birth";

/** 고른 언어를 담는 쿠키 이름이다. 값은 `ko`·`en` 같은 언어 값이다. */
export const LANGUAGE_COOKIE_NAME: string = LOCALE_PREF_COOKIE;

/** 출생지 칸에서 서울과 부산을 고르면 `DateToolBirthDraft.place` 에 담기는 값이다. 좌표는 `public/geo/base/KR.json`, 이름은 `public/geo/ko/KR.json` 의 값이다. */
export const BIRTH_PLACE_VALUES = {
  seoul: "KR|1835848|서울특별시|37.5665|126.978|Asia/Seoul",
  busan: "KR|1838524|부산광역시|35.102|129.03|Asia/Seoul",
} as const;

/** 화면 명세의 시안 값과 같은 입력이다. */
export const SAMPLE_BIRTH_DRAFT: DateToolBirthDraft = {
  year: "1965",
  month: "3",
  day: "21",
  time: "1400",
  place: BIRTH_PLACE_VALUES.seoul,
  gender: "female",
};

/** 화면과 같은 변환이다. 화면이 받지 않는 입력이면 던진다. 미래인지는 보지 않는다. 화면을 구현하기 전에는 늘 던지므로 시험은 화면 단언을 먼저 하고 그 뒤에 부른다. */
export function toBirthInput(draft: DateToolBirthDraft): BirthInput {
  const checked = checkBirthDraft(draft, "9999-12-31");
  if (!checked.ok) throw new Error(`출생 입력을 읽지 못했습니다: ${checked.field} ${checked.error}`);
  return checked.input;
}

/** 개인 결과가 쓰는 계산을 불러 네 지지의 십신을 낸다. 시각이 없으면 시지는 null 이다. */
export function personalResultBranchTenGods(input: BirthInput): {
  year: TenGod;
  month: TenGod;
  day: TenGod;
  hour: TenGod | null;
} {
  const { stages } = computeBirthReadings(input).saju.raw;
  const find = (stage: LifeStage) => stages.find((entry) => entry.stage === stage)?.tenGod ?? null;
  const [year, month, day] = [find("초년"), find("청년"), find("중년")];
  if (year === null || month === null || day === null) throw new Error("개인 결과에 연·월·일 기둥이 없습니다");
  return { year, month, day, hour: find("말년") };
}
