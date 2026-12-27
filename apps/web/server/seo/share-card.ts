/**
 * 공유 그림 한 장의 내용과 주소, 그리고 그 그림을 다는 메타데이터다.
 *
 * 그림은 `scripts/share-preview/render.mts` 가 미리 그려 `public/og/` 에 둔다. 요청마다 그리면 한 장에 CPU 를 0.8~2초 쓴다.
 * 레이아웃도 이 파일을 읽으므로 종류마다 다른 글은 끌어오지 않는다. 그 글은 `share-cards.ts` 에 있다.
 */
import type { Metadata } from "next";

import type { Branch, SajuElement, Stem, StemId } from "@/content/date-tools/codes";
import type { SupportedLocale } from "@/i18n/config";
import type { KoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { getMessages } from "@/i18n/messages";
import type { PhraseId } from "@/content/ipchun/phrases";
import type { DishKind } from "@/lib/jesa/boards";
import type { CardSlug } from "@/lib/sinsal/cards";
import type { DdiSlug } from "@/server/newyear/constants";

export const SHARE_PREVIEW_SIZE = { width: 1200, height: 630 } as const;

export interface CityClock {
  city: string;
  date: string;
  hour: number;
  minute: number;
}

/** 왼쪽 칸에 놓는 물건이다. 그리는 일은 `scripts/share-preview/art.mts` 가 맡는다. */
export type ShareArt =
  /** 이름 카드 한 장이다. `words` 는 카드에 적히는 글이고 그림 지문과 글꼴 부분집합이 이 글을 본다. */
  | { kind: "name"; id: number; locale: KoreanNameIndexedLocale; words: readonly string[] }
  | { kind: "service" }
  | { kind: "santong" }
  | { kind: "book" }
  | { kind: "ddi"; slugs: readonly DdiSlug[] }
  /** 두 띠와 그 사이의 실이다. 번호는 0 이 쥐다. */
  | { kind: "pair"; a: number; b: number }
  /** 획수 조각과 빈 조각이 번갈아 놓인 이름 궁합 판이다. */
  | { kind: "strokes"; known: readonly number[] }
  /** 높이 괸 잔칫상이다. 켜마다 띠를 두르고 나이를 적는다. 아래부터 차례다. */
  | { kind: "feast"; tiers: readonly { name: string; age: string }[]; basis: string }
  /** 나무 상에 놓은 그릇이다. 화면의 상과 같은 그림을 쓴다. */
  | { kind: "table"; rows: readonly (readonly DishKind[])[] }
  /** 한가운데 구멍에 보름달이 찬 방패연이다. */
  | { kind: "kite" }
  /** 멍석 위에 「걸」 로 놓인 윷가락 넷이다. */
  | { kind: "yut" }
  /** 댓돌 위의 고무신 두 켤레다. 안창 색만 다르다. */
  | { kind: "shoes" }
  /** 대문에 붙인 입춘첩 두 폭이다. 글귀가 바뀌면 그림도 다시 그린다. */
  | { kind: "ipchun"; phrase: PhraseId }
  /** 지방 종이 두 장이다. 누구의 지방도 아니게 본관 자리를 비우고 끝의 「신위」 만 쓴다. */
  | { kind: "jibang" }
  /** `public/types` 의 그림 이름이다. 하나면 크게, 넷이면 두 줄로 놓는다. */
  | { kind: "type"; names: readonly string[] }
  /** 네 조각 가운데 셋에 유형 그림을 놓고 마지막 하나는 물음표로 비워 둔다. */
  | { kind: "friends"; names: readonly [string, string, string] }
  | { kind: "system"; slugs: readonly string[] }
  | { kind: "year"; year: number }
  /** `marked` 는 홍화 조각으로 칠할 날이다. */
  | { kind: "month"; label: string; firstWeekday: number; length: number; marked: readonly number[] }
  | { kind: "day" }
  /** 같은 순간을 가리키는 두 도시의 시계와 그 사이의 빈 달이다. 왼쪽 칸이 아니라 그림 전체를 쓴다. */
  | { kind: "clocks"; clocks: readonly [CityClock, CityClock] }
  /** 신살 자개 패다. 하나면 크게, 셋이면 부채로 펼친다. */
  | { kind: "sinsal"; slugs: readonly CardSlug[] }
  /** 해 이름 예순 개를 열씩 여섯 장에 적은 표다. `marked` 번째 칸만 뒤집는다. */
  | { kind: "sixty"; names: readonly string[]; marked: number }
  /** 나무 활자 여덟 개다. 기둥 넷을 화면과 같은 차례로 담는다. */
  | { kind: "types"; pillars: readonly { stem: Stem; branch: Branch }[] }
  /** 접은 금이 있는 종이 한 장의 양 끝에 두 사람이 태어난 날의 활자를 세운다. */
  | { kind: "paper"; days: readonly [{ stem: Stem; branch: Branch }, { stem: Stem; branch: Branch }] }
  /** 일간 카드다. 빗댄 물건 그림에 그 글자의 활자를 얹는다. */
  | { kind: "stem"; stem: Stem; id: StemId; element: SajuElement };

export interface ShareCard {
  /** 언어 폴더 아래의 파일 이름이다. 여러 쪽이 같은 그림을 쓰면 같은 이름을 준다. */
  file: string;
  /** 그림에 크게 쓰는 글이다. `\n` 에서 줄을 바꾼다. */
  title: string;
  /** 서비스 이름 옆의 작은 글이다. 없으면 서비스 소개 한 줄을 쓴다. */
  line?: string;
  art: ShareArt;
}

/** 틀이나 물건 그림을 고치면 올린다. 그러면 모든 그림을 다시 그리고 주소도 바뀐다. */
const TEMPLATE_VERSION = 1;

const OG_LOCALES: Partial<Record<SupportedLocale, string>> = {
  ko: "ko_KR",
  en: "en_US",
  ja: "ja_JP",
  "zh-hant": "zh_TW",
  th: "th_TH",
  vi: "vi_VN",
};

/** 첫 화면 제목에서 서비스 이름을 뗀 소개 한 줄이다. 「생년월일로 보는 무료 운세」. */
export function shareTagline(locale: SupportedLocale): string {
  const { ui } = getMessages(locale);
  return ui.home.metaTitle.replace(`${ui.meta.brand} - `, "");
}

/** 첫 화면·약관과 따로 정한 그림이 없는 화면이 쓰는 기본 그림이다. */
export function defaultShareCard(locale: SupportedLocale): ShareCard {
  return { file: "home", title: shareTagline(locale), line: serviceLine(locale), art: { kind: "service" } };
}

/** 첫 화면 그림은 소개 한 줄을 제목으로 쓰므로 옆 글에는 가입이 없다는 말을 둔다. */
function serviceLine(locale: SupportedLocale): string {
  return SERVICE_LINES[locale] ?? SERVICE_LINES.en ?? "";
}

const SERVICE_LINES: Partial<Record<SupportedLocale, string>> = {
  ko: "가입 없이 바로 봐요",
  en: "No sign-up needed",
  ja: "会員登録なしで見られます",
  "zh-hant": "不用註冊就能看",
  th: "ไม่ต้องสมัครสมาชิก",
  vi: "Không cần đăng ký",
};

/** 그림 내용의 지문이다. 내용이 바뀌면 주소가 바뀌어 메신저가 옛 그림을 쓰지 않는다. FNV-1a 32비트다. */
export function shareCardHash(card: ShareCard, locale: SupportedLocale): string {
  const { brand } = getMessages(locale).ui.meta;
  const text = JSON.stringify([TEMPLATE_VERSION, brand, card.title, card.line ?? shareTagline(locale), card.art]);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/** `public` 아래의 자리다. */
export function shareCardPath(card: ShareCard, locale: SupportedLocale): string {
  return `/og/${locale}/${card.file}.jpg`;
}

/** 제목 끝의 서비스 이름을 뗀다. 이름은 `og:site_name` 이 따로 알린다. */
export function shareTitle(title: string, locale: SupportedLocale): string {
  const { brand } = getMessages(locale).ui.meta;
  const cut = [" - ", " · ", " | "].map((mark) => mark + brand).find((suffix) => title.endsWith(suffix));
  return cut === undefined ? title : title.slice(0, -cut.length);
}

/** 어느 화면에서나 같은 값이다. 루트 레이아웃이 달아 두면 따로 정하지 않은 화면이 물려받는다. */
export function shareCardMetadata(card: ShareCard, locale: SupportedLocale): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      siteName: getMessages(locale).ui.meta.brand,
      locale: OG_LOCALES[locale],
      images: [{ url: `${shareCardPath(card, locale)}?v=${shareCardHash(card, locale)}`, ...SHARE_PREVIEW_SIZE, type: "image/jpeg", alt: card.title.replace(/\s+/g, " ") }],
    },
    twitter: { card: "summary_large_image" },
  };
}
