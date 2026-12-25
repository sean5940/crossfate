// `/calendar` 를 지금 여는 해의 달력으로 넘기는 규칙이다. next.config 가 읽는 모듈이라 상대 import 만 쓴다.
import { enabledLocales } from "../../i18n/config";
import { publicPath } from "../../i18n/public-path";
import { CALENDAR_PATH } from "./paths";

/** 다음 해에는 다른 달력으로 넘겨야 해서 영구 이동(308)이 아니라 307 이다. */
export function calendarRedirects(env?: Readonly<Record<string, string | undefined>>): { source: string; destination: string; permanent: false }[] {
  return enabledLocales(env).map((locale) => ({
    source: publicPath(locale, "/calendar"),
    destination: publicPath(locale, CALENDAR_PATH),
    permanent: false,
  }));
}
