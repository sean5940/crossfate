/** 일본어 기능 소개 자료다. 한국 풍습임을 본문에 밝히고 일본 풍습 이름으로 바꿔 부르지 않는다. */
import type { FeatureExpressionPack } from "./types";

const SAJUPLUS = "https://sajuplus.com/jp/home";
const KOREA_TIMES = "https://www.koreatimes.co.kr/lifestyle/others/20130131/222-samjae-three-ill-fated-years";
const DATA_GO_KR = "https://www.data.go.kr/dataset/15012679/openapi.do";
const GUNGHAP = "https://www.gunghap.com/taekil/taekil_ilban.php3";

export const FEATURE_EXPRESSIONS_JA: FeatureExpressionPack = {
  tojeong: {
    name: { value: "土亭秘訣", sources: [SAJUPLUS] },
    intro: "韓国で旧正月の頃に親しまれてきた新年占いです。旧暦の生年月日と占う年から卦をひとつ出し、一年の運勢を月ごとに読みます。",
  },
  ddi_samjae: {
    name: { value: "三災", sources: [KOREA_TIMES] },
    intro: "十二年のうち三年を慎重に過ごすという韓国の言い習わしです。生まれ年の干支で見るので、干支ごとの新年運と一緒に読みます。日本の厄年と似た風習ですが数え方が違います。",
  },
  manseryeok: {
    name: { value: "万年暦", sources: [SAJUPLUS, DATA_GO_KR] },
    intro: "韓国で四柱を見るときに開く暦です。新暦と旧暦の日付を行き来し、その日の年・月・日の干支を確かめられます。",
  },
  iljin: {
    name: { value: "日辰", sources: [DATA_GO_KR] },
    intro: "一日ごとに割り当てられた干支のことです。韓国では自分の生まれ日の干支と並べて、その日の運勢を読みます。",
  },
  taekil: {
    name: { value: "択日", sources: [GUNGHAP] },
    intro: "結婚や引っ越しなどの日取りを暦で選ぶ韓国の習わしです。候補の日を並べ、予定に合う日を探します。",
  },
};
