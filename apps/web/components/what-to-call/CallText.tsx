/** 한국말이 섞인 글 한 토막이다. 한글에 언어를 달아 화면 읽기 도구가 한국말로 읽게 한다. */
import type { JSX } from "react";

import { HeadingText } from "@/components/ui/HeadingText";
import type { WhatToCallLocale } from "@/i18n/what-to-call-locales";
import { heldWords } from "@/lib/i18n/line-breaks";

import { hangulFont } from "./fonts";

/** 띄어 쓴 이름(지민 씨)과 두 갈래(아 / 야)는 한 덩이다. */
const HANGUL = /([\uac00-\ud7a3]+(?:(?: | \/ |\uff0f)[\uac00-\ud7a3]+)*)/;
/** 이보다 짧은 한국말은 줄 끝에서 갈리지 않는다. */
const HELD = 8;

export function CallText({ text, locale }: { text: string; locale: WhatToCallLocale }): JSX.Element {
  return (
    <>
      {/* 「(a / ya)」 처럼 빗금으로 이은 소리와 날짜도 줄 끝에서 갈리지 않게 한다. 태국어의 오빠·언니도 한 덩이다. */}
      {text.split(HANGUL).map((part, at) =>
        at % 2 === 0 ? (
          <HeadingText key={at} text={heldWords(part.replaceAll(" / ", "\u00a0/\u00a0").replaceAll("\uff0f", "\u2060\uff0f\u2060"), locale)} locale={locale} />
        ) : (
          <span key={at} lang="ko" className={`${hangulFont(locale)} ${part.length <= HELD ? "whitespace-nowrap" : "[word-break:keep-all]"}`}>
            {part}
          </span>
        ),
      )}
    </>
  );
}
