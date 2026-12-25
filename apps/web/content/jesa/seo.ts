/** 세 쪽의 이름과 검색에 나가는 글이다. 해를 적지 않아 명절이 지나도 그대로 쓴다. */
import type { JesaLocale } from "@/i18n/jesa-locales";

/** 공개 페이지 등록표의 이름과 같다. */
export type JesaPageKind = "jesa" | "jesa_sang" | "jesa_jibang" | "jesa_49jae";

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
    jesa_49jae: {
      heading: "49재와 삼우제 날짜",
      title: "49재(49제) 계산기, 삼우제(삼오제) 날짜와 첫 기일",
      description: "돌아가신 날과 장례 날을 고르면 49재와 삼우제(삼오제), 일곱 번의 재, 백일, 첫 기일이 며칠인지 바로 나와요. 첫 기일은 음력과 양력을 함께 적었어요.",
      shareTitle: "49재와 삼우제, 며칠인가요",
      shareLine: "돌아가신 날과 장례 날로 세어 봐요",
    },
    jesa: {
      heading: "제사 순서",
      title: "제사 순서와 차례 순서, 술 올리고 절하는 차례",
      description: "기제사를 지내는 순서를 번호로 봐요. 짧게 지내는 여섯 단계, 설·추석 차례 순서, 지내는 시각, 한글 축문도 있어요.",
      shareTitle: "제사 순서, 술 올리고 절하는 차례",
      shareLine: "기제사 열네 단계와 짧게 지내는 여섯 단계",
    },
    jesa_jibang: {
      heading: "지방 쓰는 법",
      title: "제사 지방 쓰는 법, 아버지·어머니·부모님 지방 한자와 한글",
      description: "관계를 고르면 제사와 차례에 쓰는 지방 글귀가 한글과 한자로 나와요. 종이 크기에 맞게 인쇄하거나 보고 쓸 수 있어요. 본관을 모를 때 쓰는 법도 있어요.",
      shareTitle: "제사 지방 쓰는 법, 한글과 한자",
      shareLine: "어느 분인지 고르면 한글과 한자 글귀가 나와요",
    },
  },
};

export const jesaTexts = (kind: JesaPageKind, locale: JesaLocale): JesaTexts => TEXTS[locale][kind];
