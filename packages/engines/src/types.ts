/**
 * 네 체계가 공유하는 입력과 출력 타입.
 *
 * 이 파일은 어떤 런타임에도 의존하지 않는다. 브라우저 API도, Node API도
 * 쓰지 않으므로 서버와 클라이언트 어디서든 같은 결과가 나온다.
 */

/** 점술 체계 식별자. */
export type SystemId = "saju" | "thai" | "western" | "numerology";

export const SYSTEM_IDS: readonly SystemId[] = [
  "saju",
  "thai",
  "western",
  "numerology",
];

/**
 * 출생 정보.
 *
 * `date`는 항상 양력 `YYYY-MM-DD`다. 음력 입력은 이 타입에 도달하기 전에
 * 양력으로 변환된다. 계산을 한 가지 달력으로 통일해두면 각 엔진이
 * 달력 변환을 몰라도 된다.
 */
/**
 * 사주의 대운은 진행 방향이 성별로 갈린다. 양의 해에 태어난 남자와 음의
 * 해에 태어난 여자는 순행, 그 반대는 역행이다. 다른 세 체계는 성별을
 * 쓰지 않는다.
 *
 * 밝히고 싶지 않은 사람도 있으므로 받지 못할 수 있는 값으로 둔다. 없으면
 * 대운을 계산하지 않고, 시기 판단이 그만큼 얕아진다는 것을 화면에 밝힌다.
 */
export type Gender = "male" | "female";

export interface BirthInput {
  /** 양력 생년월일. `YYYY-MM-DD`. */
  date: string;
  /** 24시간제 출생 시각. `HH:mm`. 모르면 생략한다. */
  time?: string;
  /** 사주의 대운 방향을 정한다. 모르면 생략한다. */
  gender?: Gender;
  /** 출생지 위도. 서양 점성술의 상승궁 계산에만 쓴다. */
  lat?: number;
  /** 출생지 경도. 동경이 양수다. */
  lon?: number;
  /**
   * 출생 순간 출생지의 UTC 기준 분 단위 시차. 서머타임까지 넣은 실제 값이다.
   * 한국은 보통 540이고 1987년 여름에는 600이었다.
   */
  tzOffsetMinutes?: number;
  /**
   * 그 시차 가운데 서머타임 몫(분). 사주는 시계 시각에서 이만큼 빼고 표준시로
   * 본다. 천체 위치는 실제 시차를 그대로 쓴다.
   */
  dstMinutes?: number;
  /** 화면에 보여 줄 출생지. 계산에는 쓰지 않는다. */
  place?: BirthPlace;
}

/** 입력에서 고른 출생지. 나라는 ISO 3166-1 두 글자, 도시는 GeoNames 아이디다. */
export interface BirthPlace {
  country: string;
  city: number;
  /** 고를 때 화면에 보인 도시 이름. */
  name: string;
  /** IANA 시간대 이름. */
  tz: string;
}

/** 출생 시각을 모를 때 계산에 쓰는 기본값. 정오를 쓰면 오차가 가장 작다. */
export const DEFAULT_HOUR = 12;
export const DEFAULT_MINUTE = 0;

/** 한국 기준 기본 좌표. 출생지를 받지 못했을 때의 대체값이다. */
export const DEFAULT_LAT = 37.5665;
export const DEFAULT_LON = 126.978;
export const DEFAULT_TZ_OFFSET = 540;

/**
 * 한 체계가 산출한 원시 판정 재료.
 *
 * 판정 축 스코어를 직접 담지 않는다. 축 매핑은 `@crossfate/axes`의 책임이고,
 * 엔진은 그 체계가 전통적으로 말하는 값만 낸다. 이 경계를 지켜야 축을
 * 바꿀 때 엔진을 건드리지 않는다.
 */
export interface SystemReading<T> {
  system: SystemId;
  /** 체계 고유의 계산 결과. */
  raw: T;
  /** 화면에 그대로 보여줄 수 있는 짧은 요약. */
  summary: string;
}

/** 출생 시각을 알 수 없을 때 정밀도가 떨어지는 항목을 표시한다. */
export interface Precision {
  /** 출생 시각을 받았는가. */
  hasTime: boolean;
  /** 출생지 좌표를 받았는가. */
  hasPlace: boolean;
}
