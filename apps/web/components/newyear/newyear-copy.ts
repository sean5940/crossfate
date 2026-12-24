/** 신년 화면의 문구를 언어로 고른다. 브라우저 부품도 쓰므로 순수 모듈로 둔다. */
import en from "@/i18n/en/newyear.json";
import enFamily from "@/i18n/en/newyear-family.json";
import enKit from "@/i18n/en/newyear-kit.json";
import ko from "@/i18n/ko/newyear.json";
import koFamily from "@/i18n/ko/newyear-family.json";
import koKit from "@/i18n/ko/newyear-kit.json";
import { kitAltKey, type KitAsset, type KitSlotRole } from "@/server/newyear/kit-names";
import type { NewyearLocale } from "@/server/newyear/texts";

export type NewyearCopy = (typeof ko)["newyear"];

export function newyearCopy(locale: NewyearLocale): NewyearCopy {
  return locale === "en" ? en.newyear : ko.newyear;
}

export type NewyearFamilyCopy = (typeof koFamily)["newyear"]["family"];

/** 가족 띠·삼재 화면의 문구다. */
export function newyearFamilyCopy(locale: NewyearLocale): NewyearFamilyCopy {
  return (locale === "en" ? enFamily : koFamily).newyear.family;
}

/** 영어 결과에만 싣는 설명이다. */
export function newyearExplain(locale: NewyearLocale): (typeof en)["newyear"]["explain"] | null {
  return locale === "en" ? en.newyear.explain : null;
}

/** 문구가 없으면 빈 글을 주고 `KitFigure` 가 개발 때 던진다. */
export function kitAlt(locale: NewyearLocale, role: KitSlotRole, asset: KitAsset): string {
  let node: unknown = locale === "en" ? enKit : koKit;
  for (const key of kitAltKey(role, asset).split(".")) {
    node = typeof node === "object" && node !== null ? (node as Record<string, unknown>)[key] : undefined;
  }
  return typeof node === "string" ? node : "";
}

/** `{name}`·`{month}` 자리를 채운다. */
export function fillCopy(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}
