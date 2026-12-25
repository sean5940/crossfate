/**
 * 신년 화면의 문구를 언어로 고른다. 브라우저 부품도 쓰므로 순수 모듈로 둔다.
 *
 * 한국어·영어 문구만 여기에 싣는다. 다른 언어 문구까지 싣으면 어느 언어에서나 모든 글을 내려받는다.
 * 그 문구는 서버에서는 `server/newyear/locale-packs.ts` 가, 브라우저에서는 `NewyearCopySeed` 가 지금 언어 것만 채운다.
 */
import en from "@/i18n/en/newyear.json";
import enDdi from "@/i18n/en/newyear-ddi.json";
import enFamily from "@/i18n/en/newyear-family.json";
import enKit from "@/i18n/en/newyear-kit.json";
import ko from "@/i18n/ko/newyear.json";
import koDdi from "@/i18n/ko/newyear-ddi.json";
import koFamily from "@/i18n/ko/newyear-family.json";
import koKit from "@/i18n/ko/newyear-kit.json";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { kitAltKey, type KitAsset, type KitSlotRole } from "@/server/newyear/kit-names";

export type NewyearCopy = (typeof ko)["newyear"];
export type NewyearDdiCopy = (typeof koDdi)["newyear"]["ddi"];
export type NewyearFamilyCopy = (typeof koFamily)["newyear"]["family"];

/** 한국 밖 독자에게만 싣는 설명이다. `sign` 은 띠 동물이 한국과 다른 언어에만 있다. */
export interface NewyearExplainCopy {
  title: string;
  tojeong: string;
  samjae: string;
  seol: string;
  sign?: string;
}

/** 언어 하나의 화면 문구다. */
export interface NewyearCopyBundle {
  copy: NewyearCopy;
  ddi: NewyearDdiCopy;
  family: NewyearFamilyCopy;
  kit: (typeof koKit)["newyear"]["kit"];
  explain: NewyearExplainCopy | null;
}

const BUNDLES: Partial<Record<NewyearLocale, NewyearCopyBundle>> = {
  ko: { copy: ko.newyear, ddi: koDdi.newyear.ddi, family: koFamily.newyear.family, kit: koKit.newyear.kit, explain: null },
  en: {
    copy: en.newyear,
    ddi: enDdi.newyear.ddi,
    family: enFamily.newyear.family,
    kit: enKit.newyear.kit,
    explain: en.newyear.explain,
  },
};

/** 언어 하나의 문구를 채운다. 언어마다 값이 하나라 여러 번 불러도 결과가 같다. */
export function provideNewyearCopy(locale: NewyearLocale, bundle: NewyearCopyBundle): void {
  BUNDLES[locale] = bundle;
}

function bundleOf(locale: NewyearLocale): NewyearCopyBundle {
  const bundle = BUNDLES[locale];
  if (bundle === undefined) throw new Error(`신년 문구를 채우지 않은 언어다: ${locale}`);
  return bundle;
}

export function newyearCopy(locale: NewyearLocale): NewyearCopy {
  return bundleOf(locale).copy;
}

/** 띠별 공개 쪽과 열두 띠 목록의 문구다. */
export function newyearDdiCopy(locale: NewyearLocale): NewyearDdiCopy {
  return bundleOf(locale).ddi;
}

/** 가족 띠·삼재 화면의 문구다. */
export function newyearFamilyCopy(locale: NewyearLocale): NewyearFamilyCopy {
  return bundleOf(locale).family;
}

/** 한국어 밖 결과에만 싣는 설명이다. */
export function newyearExplain(locale: NewyearLocale): NewyearExplainCopy | null {
  return bundleOf(locale).explain;
}

/** 문구가 없으면 빈 글을 주고 `KitFigure` 가 개발 때 던진다. */
export function kitAlt(locale: NewyearLocale, role: KitSlotRole, asset: KitAsset): string {
  let node: unknown = { newyear: { kit: bundleOf(locale).kit } };
  for (const key of kitAltKey(role, asset).split(".")) {
    node = typeof node === "object" && node !== null ? (node as Record<string, unknown>)[key] : undefined;
  }
  return typeof node === "string" ? node : "";
}

/** 열두 달 글의 머리다. 태국어는 달을 번호로 부르지 않아 이름을 넣는다. */
export function newyearMonthLabel(locale: NewyearLocale, month: number): string {
  const name = locale === "th" ? THAI_MONTHS[month - 1] : undefined;
  return fillCopy(newyearCopy(locale).result.month, { month: name ?? String(month) });
}

const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

/** `{name}`·`{month}` 자리를 채운다. */
export function fillCopy(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}
