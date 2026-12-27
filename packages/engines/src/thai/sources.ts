/** 태국 여덟 요일의 방향과 피할 색을 확인한 출처. 값은 `data.ts` 가 타크사 원에서 셈한다. */

export interface ThaiSource {
  name: string;
  url: string;
  checkedAt: string;
}

export const THAI_DAY_SOURCES: Readonly<Record<"direction" | "avoidColor", ThaiSource>> = {
  /** 여덟 행성신마다 맡은 방향과 힘의 수(행운의 수)가 있다. */
  direction: {
    name: "태국어 위키백과 「นพเคราะห์」",
    url: "https://th.wikipedia.org/wiki/%E0%B8%99%E0%B8%9E%E0%B9%80%E0%B8%84%E0%B8%A3%E0%B8%B2%E0%B8%B0%E0%B8%AB%E0%B9%8C",
    checkedAt: "2026-12-26",
  },
  /** 수요일을 낮과 밤으로 나눠 여덟 요일의 피할 색을 모두 싣는다. */
  avoidColor: {
    name: "Thairath 「สีกาลกิณี 2568」 기사",
    url: "https://www.thairath.co.th/horoscope/belief/2826816",
    checkedAt: "2026-12-26",
  },
};
