import type { ComponentProps, JSX } from "react";

import type { Locale } from "@crossfate/narrate";

import { appLocaleOf } from "@/i18n/config";
import { openLocales } from "@/i18n/locale-route";

import { ScreenFrame } from "./ScreenFrame";

/** 열린 언어를 스스로 읽는 `ScreenFrame` 이다. 화면 파일마다 같은 두 줄을 되풀이하지 않으려고 둔다. */
export function PageFrame({
  locale,
  ...rest
}: Omit<ComponentProps<typeof ScreenFrame>, "locale" | "open"> & { locale: Locale }): JSX.Element {
  // 열린 언어는 빌드 때 박히므로 환경변수 이름을 글자 그대로 적는다.
  const open = openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES });
  return <ScreenFrame locale={appLocaleOf(locale)} open={open} {...rest} />;
}
