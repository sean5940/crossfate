/** 영어 기능 소개 자료다. 한국 풍습임을 본문에 밝히고 다른 나라 풍습 이름으로 바꿔 부르지 않는다. */
import type { FeatureExpressionPack } from "./types";

const SAJUPLUS = "https://sajuplus.com/en/tojeong-secret";
const KOREA_TIMES = "https://www.koreatimes.co.kr/lifestyle/others/20130131/222-samjae-three-ill-fated-years";
const DATA_GO_KR = "https://www.data.go.kr/dataset/15012679/openapi.do";
const GUNGHAP = "https://www.gunghap.com/taekil/taekil_ilban.php3";

export const FEATURE_EXPRESSIONS_EN: FeatureExpressionPack = {
  tojeong: {
    name: { value: "Tojeong Bigyeol", sources: [SAJUPLUS] },
    intro:
      "A New Year reading that families in Korea have long shared around the Lunar New Year. Your lunar birth date and the coming year together give one hexagram, read month by month.",
  },
  ddi_samjae: {
    name: { value: "Samjae", sources: [KOREA_TIMES] },
    intro:
      "A folk belief in Korea that three years in every twelve call for extra care. Your birth-year animal tells which three, so it is read together with the New Year fortune for that animal.",
  },
  manseryeok: {
    name: { value: "Manseryeok", sources: [DATA_GO_KR] },
    intro:
      "The calendar used in Korea to look up a birth chart. It matches solar dates with lunar ones and shows the traditional stem-and-branch signs of each year, month and day.",
  },
  iljin: {
    name: { value: "Iljin", sources: [DATA_GO_KR] },
    intro:
      "Every day carries its own stem-and-branch sign. In Korea people set the sign of the day beside the sign of their birth day to read how that day may go.",
  },
  taekil: {
    name: { value: "Taekil", sources: [GUNGHAP] },
    intro:
      "The custom in Korea of choosing a day for a wedding, a move or an opening by the traditional calendar. Compare a few candidate days and find one that suits your plans.",
  },
};
