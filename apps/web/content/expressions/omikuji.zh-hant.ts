/**
 * 번체 중국어 산통 뽑기 표현 자료다. 글은 `i18n/zh-hant/santong-slips.json` 에 있다. 한국어 쪽지를 옮기지 않고 새로 지었다.
 * 등급 이름은 한국어 등급 이름을 한자로 적었다. 한국 산통의 글이라 대만 사당의 점대와 그 점괘 시의 이름을 쓰지 않는다.
 * 시는 폭 360 화면에서 한 줄에 들게 짧게 쓴다. 흉 등급의 글은 겁주지 않고 할 일로 끝낸다. 낱말은 `check.ts` 가 본다.
 */
import texts from "../../i18n/zh-hant/santong-slips.json";

import { santongPackFrom } from "./santong-pack";
import type { OmikujiExpressionPackV2 } from "./types";

export const OMIKUJI_EXPRESSIONS_ZH_HANT: OmikujiExpressionPackV2 = santongPackFrom("zh-hant", texts);
