/** `/jesa/jibang` 의 언어별 글이다. 언어를 다 싣고 있으므로 서버에서만 부르고 브라우저에는 한 언어의 `tool` 만 넘긴다. */
import type { JibangLocale } from "@/i18n/jesa-locales";
import { screenMessages } from "@/lib/i18n/stretch";

import en from "./en.json";
import ja from "./ja.json";
import { ko } from "./ko";
import th from "./th.json";
import type { JibangCopy } from "./types";
import zhHant from "./zh-hant.json";

export type { JibangCopy, JibangToolCopy } from "./types";

const COPY: Readonly<Record<JibangLocale, JibangCopy>> = screenMessages<Record<JibangLocale, JibangCopy>>({ ko, en, ja, "zh-hant": zhHant, th });

export const jibangCopy = (locale: JibangLocale): JibangCopy => COPY[locale];
