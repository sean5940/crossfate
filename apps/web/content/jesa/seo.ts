/** 두 쪽의 이름과 검색에 나가는 글이다. 해를 적지 않아 명절이 지나도 그대로 쓴다. */
import type { JesaLocale } from "@/i18n/jesa-locales";

/** 공개 페이지 등록표의 이름과 같다. */
export type JesaPageKind = "jesa" | "jesa_sang";

export interface JesaTexts {
  /** 화면 제목이자 바닥글 이름이다. */
  heading: string;
  title: string;
  description: string;
  shareTitle: string;
  /** 공유 그림에 제목과 함께 적는 한 줄이다. */
  shareLine: string;
}

const TEXTS: Readonly<Record<JesaLocale, Readonly<Record<JesaPageKind, JesaTexts>>>> = {
  ko: {
    jesa_sang: {
      heading: "제사상 차림",
      title: "제사상 차림과 차례상 차림, 올리는 음식과 놓는 자리",
      description: "기제사 상과 설·추석 차례상에 무엇을 어디에 놓는지 그림으로 봐요. 전과 홍동백서의 근거, 혼자 차리는 작은 상도 적었어요.",
      shareTitle: "제사상 차림, 무엇을 어디에 놓나요",
      shareLine: "기제사 상과 설·추석 차례상을 그림으로 봐요",
    },
    jesa: {
      heading: "제사 순서",
      title: "제사 순서와 차례 순서, 술 올리고 절하는 차례",
      description: "기제사를 지내는 순서를 번호로 봐요. 짧게 지내는 여섯 단계, 설·추석 차례 순서, 지내는 시각, 한글 축문도 있어요.",
      shareTitle: "제사 순서, 술 올리고 절하는 차례",
      shareLine: "기제사 열네 단계와 짧게 지내는 여섯 단계",
    },
  },
};

export const jesaTexts = (kind: JesaPageKind, locale: JesaLocale): JesaTexts => TEXTS[locale][kind];
