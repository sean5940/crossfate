/** 49재와 삼우제 날짜(`/jesa/49jae`)에서 브라우저가 쓰는 글이다. 설명 글은 `after.ts` 에 두어 브라우저로 보내지 않는다. */
import type { DayProblem, Feast, JaeWay, RowKey, SamuWay } from "@/lib/jesa/after-death";

export const PICK = {
  death: "돌아가신 날",
  deathMonth: "돌아가신 달",
  chooseMonth: "달 고르기",
  chooseDay: "날 고르기",
  older: "그보다 전",
  funeral: "장례를 치른 날",
  noFuneral: "아직 정하지 않았어요",
  /** 장례 날 목록에서 며칠째인지 적는다. */
  nth: "{date} ({nth}일째)",
  help: ["돌아가신 날은 사망진단서에 적힌 날짜로 골라 주세요.", "장례를 치른 날은 땅에 모시거나 화장한 날이에요."],
  privacy: "고른 날짜는 이 화면에서만 써요. 저희 서버로 보내지 않아요.",
} as const;

export const ANSWER = {
  title: "날짜",
  jae: "49재",
  samu: "삼우제",
  jaeRule: "돌아가신 날부터 49일째예요. 돌아가신 날에 48일을 더해요.",
  samuRule: "장례 날부터 셋째 날이에요. 장례 날에 이틀을 더해요.",
  jaeEmpty: "돌아가신 날을 고르면 나와요. 돌아가신 날에 48일을 더한 날이에요.",
  samuEmpty: "장례 날을 고르면 나와요. 장례 날에 이틀을 더한 날이에요.",
  older: "해마다 돌아오는 제삿날은 음력 변환에서 볼 수 있어요.",
  olderLink: "음력 변환으로 가기",
} as const;

/** 고른 날에 맞춰 세는 법을 적는다. 화면과 복사하는 글이 함께 쓴다. */
export const COUNTED = {
  both: "49재는 돌아가신 날부터, 삼우제는 장례 날부터 세었어요. 그날이 첫째 날이에요.",
  death: "49재는 돌아가신 날부터 세었어요. 그날이 첫째 날이에요.",
  funeral: "삼우제는 장례 날부터 세었어요. 그날이 첫째 날이에요.",
} as const;

export const PROBLEMS: Readonly<Record<DayProblem | "funeral_too_far", string>> = {
  no_such_day: "달력에 없는 날이에요. 날짜를 다시 골라 주세요.",
  future_death: "아직 오지 않은 날이에요. 돌아가신 날을 다시 골라 주세요.",
  funeral_before_death: "장례 날이 돌아가신 날보다 앞이에요. 장례 날을 다시 골라 주세요.",
  funeral_too_far: "장례 날은 돌아가신 날부터 30일 안에서 고를 수 있어요. 장례 날을 다시 골라 주세요.",
};

export const FEAST_NAMES: Readonly<Record<Feast, string>> = { seol: "설날", chuseok: "추석" };

export const NOTES = {
  feast: { "-1": "49재 전날이 {feast}이에요.", "0": "49재가 {feast}과 같은 날이에요.", "1": "49재 다음 날이 {feast}이에요." },
  weekend: "49재가 {weekday}이에요. 바로 앞 주말은 {saturday}과 {sunday}이에요.",
  /** 토요일이 이미 지났을 때다. */
  sunday: "49재가 {weekday}이에요. 바로 앞 일요일은 {sunday}이에요.",
  weekendFeast: "{date}은 {feast}이에요.",
  sameDay: "삼우제와 첫째 재가 같은 날이에요.",
  weekday: "일곱 번의 재는 모두 {weekday}이에요. 돌아가신 요일의 하루 앞이에요.",
  lunarMoved: "음력 {month}월 30일이 없는 해라 29일로 적었어요.",
  leapMonth: "윤{month}월에 돌아가셔서 이듬해 {month}월로 적었어요.",
  solarMoved: "2월 29일이 없는 해라 28일로 적었어요. 집에서 정한 날이 있으면 그날로 하세요. (저희 제안)",
} as const;

export const ALL_DAYS = {
  head: { name: "이름", rule: "세는 법", date: "날짜" },
  next: "다음에 오는 날",
  eve: "전날 밤에 모이면 {date}",
  /** 음력 기일을 지내는 날의 음력 날짜다. */
  lunar: "음력 {month}월 {day}일",
  onlySamu: "나머지 날짜는 돌아가신 날을 고르면 나와요.",
  noSamu: "삼우제는 장례 날을 고르면 나와요.",
  copy: "모든 날짜 복사하기",
  copySamu: "삼우제 날짜 복사하기",
  copied: "복사했어요. 대화방에 붙여 넣으세요.",
  copyFailed: "복사하지 못했어요. 아래 글을 길게 눌러 복사하세요.",
} as const;

export const ROW_WORDS: Readonly<Record<RowKey, { name: string; rule: string; short: string }>> = {
  samu: { name: "삼우제", rule: "장례 날부터 셋째 날", short: "삼우제" },
  jae1: { name: "첫째 재(초재)", rule: "돌아가신 날부터 7일째", short: "첫째 재" },
  jae2: { name: "둘째 재", rule: "14일째", short: "둘째 재" },
  jae3: { name: "셋째 재", rule: "21일째", short: "셋째 재" },
  jae4: { name: "넷째 재", rule: "28일째", short: "넷째 재" },
  jae5: { name: "다섯째 재", rule: "35일째", short: "다섯째 재" },
  jae6: { name: "여섯째 재", rule: "42일째", short: "여섯째 재" },
  jae7: { name: "49재(일곱째 재, 막재)", rule: "49일째", short: "49재" },
  baegil: { name: "백일", rule: "돌아가신 날부터 100일째", short: "백일" },
  first_lunar: { name: "첫 기일, 음력으로 지내면", rule: "이듬해 음력 같은 날", short: "첫 기일(음력 {month}월 {day}일)" },
  first_solar: { name: "첫 기일, 양력으로 지내면", rule: "이듬해 양력 같은 날", short: "첫 기일(양력)" },
};

export const OTHER = {
  how: "이렇게 세었어요",
  jae: {
    base: "돌아가신 날이 첫째 날이에요. 위에 적은 날짜예요.",
    day48: "48일째에 지낸다고 적은 글이 있어요.",
    next_day: "돌아가신 다음 날이 첫째 날이에요.",
    from_funeral: "장례 날부터 49일째예요.",
  } satisfies Record<JaeWay, string>,
  samu: {
    base: "장례 날이 첫째 날이에요. 위에 적은 날짜예요.",
    next_day: "장례 다음 날이 첫째 날이에요.",
    old: "옛글대로 세어도 이날이에요.",
  } satisfies Record<SamuWay, string>,
  /** 날을 고르기 전과 스크립트가 없을 때 보인다. */
  rules: [
    "돌아가신 다음 날부터 세면 49재가 하루 늦어져요.",
    "48일째에 지낸다고 적은 글도 있어요. 그러면 하루 일러요.",
    "장례 날부터 세면 돌아가신 날에서 장례 날까지 걸린 만큼 늦어져요.",
    "장례 다음 날부터 세면 삼우제가 하루 늦어져요.",
  ],
} as const;
