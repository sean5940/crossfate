/** 정월대보름 쪽이 보일 때와 표를 고른다. 때는 요청한 순간의 한국 날짜로 가르고 다음 대보름 날짜는 엔진의 음력에서 얻는다. */
import { lunarCalendarOffset, lunarToSolar } from "@crossfate/engines";
import { weekdayOf } from "@crossfate/engines/birth-year/age";

import { DAEBOREUM_COPY, DAEBOREUM_DATE, PLACE_GROUPS, type Place, type PlaceGroup } from "@/content/daeboreum";
import { fmt } from "@/i18n/format";
import type { RegionGroup } from "@/lib/daeboreum/region";

const KST_MS = 9 * 3_600_000;
/** 달이 서쪽으로 기우는 때(방위 241도)부터 가장 이른 곳의 달이 질 때(울릉 6시 56분)까지다. */
const DAWN = { from: "0300", until: "0656" } as const;

/** 처음 보이는 곳이다. */
export const SEOUL = 1;
/** 첫 화면에 늘어놓는 도시와 펼쳐 두는 표의 도시다. */
const HERO_CITIES: readonly number[] = [33, 66, 142, 162, 96, 167];
const OPEN_CITIES: readonly number[] = [1, 33, 14, 48, 36, 63, 65, 66, 93, 96, 104, 109, 142, 141, 164, 156, 162, 167];

/** `before` 는 전날까지, `day` 는 그날 내내, `past` 는 다음 날부터다. */
export type MoonStage = "before" | "day" | "past";

interface Day {
  year: number;
  month: number;
  day: number;
}

const isoOf = ({ year, month, day }: Day): string => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

/** 그해 한국 음력 정월 보름의 양력 날짜다. */
export function daeboreumOf(year: number): Day {
  const { month, day } = lunarToSolar({ year, month: 1, day: 15, leap: false }, lunarCalendarOffset("korean", year));
  return { year, month, day };
}

const PLACES = new Map(PLACE_GROUPS.flatMap(({ places }) => places).map((place) => [place.id, place]));

function placeOf(id: number): Place {
  const place = PLACES.get(id);
  if (place === undefined) throw new Error(`${id}번 지역이 없습니다`);
  return place;
}

/** 도시만 늘어놓는 곳에서는 「수원」 처럼 부른다. */
const cityOf = (id: number): Place => {
  const place = placeOf(id);
  return { ...place, name: place.name.replace(/시$/, "") };
};

export interface DaeboreumView {
  stage: MoonStage;
  /** 그날 새벽에 보름달이 서쪽 하늘에 떠 있는 때다. */
  dawn: boolean;
  /** 오늘 뒤에 처음 오는 정월대보름이다. 「2028년 2월 10일 목요일」 */
  next: string;
  sameYear: boolean;
  heroCities: readonly Place[];
  openCities: readonly Place[];
  /** 접어 두는 묶음이다. 한 곳뿐이고 이미 펼친 표에 있는 묶음은 뺀다. */
  folded: readonly PlaceGroup[];
  /** 브라우저로 넘기는 것이다. 이름과 달 뜨는 시각만 담는다. */
  regions: readonly RegionGroup[];
}

export function daeboreumView(now: Date): DaeboreumView {
  const kst = new Date(now.getTime() + KST_MS).toISOString();
  const today = kst.slice(0, 10);
  const clock = kst.slice(11, 13) + kst.slice(14, 16);
  const year = Number(today.slice(0, 4));
  const stage: MoonStage = today < DAEBOREUM_DATE ? "before" : today === DAEBOREUM_DATE ? "day" : "past";
  const thisYears = daeboreumOf(year);
  const next = isoOf(thisYears) > today ? thisYears : daeboreumOf(year + 1);
  return {
    stage,
    dawn: stage === "day" && clock >= DAWN.from && clock < DAWN.until,
    next: fmt(DAEBOREUM_COPY.hero.past.next, { ...next, weekday: DAEBOREUM_COPY.weekdays[weekdayOf(next)] ?? "" }),
    sameYear: DAEBOREUM_DATE.startsWith(String(year)),
    heroCities: HERO_CITIES.map(cityOf),
    openCities: OPEN_CITIES.map(cityOf),
    folded: PLACE_GROUPS.filter(({ places }) => places.length > 1),
    regions: PLACE_GROUPS.map(({ name, places }) => ({ name, places: places.map(({ id, name: place, sendName, moonrise }) => ({ id, name: place, sendName, moonrise })) })),
  };
}
