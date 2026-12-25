/** 정월대보름 쪽의 글과 지역별 시각이다. 서버에서만 부른다. 브라우저에는 지역 이름과 달 뜨는 시각만 넘긴다. */
import times from "./2027.json";
import ko from "./ko.json";

export interface FaqItem {
  q: string;
  a: string;
  links?: readonly { label: string; href: string }[];
}

export type DaeboreumCopy = Omit<typeof ko, "faq"> & { faq: { title: string; items: readonly FaqItem[] } };

export const DAEBOREUM_COPY: DaeboreumCopy = ko;

/** 번호, 이름, 저녁 달 뜸, 해 짐, 새벽 달 짐, 해 뜸 차례다. 마지막 칸은 이름이 겹치는 곳에만 있는 보내는 이름이다. */
type PlaceRow = readonly [id: number, name: string, moonrise: string, sunset: string, moonset: string, sunrise: string, sendName?: string];

export interface Place {
  id: number;
  name: string;
  /** 보내는 글에 넣는 이름이다. 고성군이 둘이고 경기 광주시와 광주가 있어 따로 둔다. */
  sendName: string;
  moonrise: string;
  sunset: string;
  moonset: string;
  sunrise: string;
}

export interface PlaceGroup {
  name: string;
  places: readonly Place[];
}

export const DAEBOREUM_DATE = times.date;

export const PLACE_GROUPS: readonly PlaceGroup[] = times.groups.map(({ name, places }) => ({
  name,
  places: (places as unknown as readonly PlaceRow[]).map(([id, place, moonrise, sunset, moonset, sunrise, sendName = place]) => ({
    id,
    name: place,
    sendName,
    moonrise,
    sunset,
    moonset,
    sunrise,
  })),
}));
