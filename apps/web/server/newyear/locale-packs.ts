/**
 * 한국어·영어 밖 언어의 신년 글 묶음이다. 언어마다 `i18n/<언어>/newyear.json` 한 파일이다.
 *
 * 브라우저 부품은 이 모듈을 가져오지 않는다. 가져오면 모든 언어의 글이 브라우저 묶음에 들어간다.
 * 서버에서는 아래에서 `newyear-copy` 에 바로 채우고 브라우저에는 `NewyearFrame` 이 지금 언어의 화면 문구만 넘긴다.
 * 괘 글 144개는 여기에도 없다. `texts.ts` 의 `loadNewyearReadings` 가 그 언어 결과를 열 때만 가져온다.
 */
import type { SamjaeStage } from "@crossfate/engines";

import { provideNewyearCopy, type NewyearCopyBundle } from "@/components/newyear/newyear-copy";
import ja from "@/i18n/ja/newyear.json";
import th from "@/i18n/th/newyear.json";
import vi from "@/i18n/vi/newyear.json";
import zhHant from "@/i18n/zh-hant/newyear.json";
import type { NewyearLocale, NewyearPackLocale } from "@/i18n/newyear-locales";

import type { NewyearSeoCopy } from "./seo-copy";

export interface NewyearPack extends NewyearCopyBundle {
  /** 지지 번호 0(자)부터 11(해) 차례다. */
  signs: readonly string[];
  seo: NewyearSeoCopy;
  texts: {
    /** 해마다 띠 글 열둘이다. */
    years: Readonly<Record<string, readonly string[]>>;
    samjae: Readonly<Record<SamjaeStage, string>>;
    split: string;
    tojeongBasis: string;
    ddiBasis: string;
    disclaimer: string;
  };
}

const PACKS: Readonly<Record<NewyearPackLocale, NewyearPack>> = { ja, "zh-hant": zhHant, th, vi };

for (const locale of Object.keys(PACKS) as NewyearPackLocale[]) provideNewyearCopy(locale, bundleOf(PACKS[locale]));

function bundleOf({ copy, ddi, family, kit, explain }: NewyearPack): NewyearCopyBundle {
  return { copy, ddi, family, kit, explain };
}

/** 한국어와 영어는 글이 따로 있어 null 이다. */
export function newyearPack(locale: NewyearLocale): NewyearPack | null {
  return locale === "ko" || locale === "en" ? null : PACKS[locale];
}

/** 브라우저에 넘길 화면 문구다. 한국어와 영어는 브라우저 묶음에 이미 있어 null 이다. */
export function newyearClientCopy(locale: NewyearLocale): NewyearCopyBundle | null {
  const pack = newyearPack(locale);
  return pack === null ? null : bundleOf(pack);
}
