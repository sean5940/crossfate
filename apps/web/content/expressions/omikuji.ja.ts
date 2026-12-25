/**
 * 일본어 산통 뽑기 표현 자료다. 글은 `i18n/ja/santong-slips.json` 에 있다. 한국어 쪽지를 옮기지 않고 일본어로 새로 지었다.
 *
 * 한국 산통의 글이다. 일본 뽑기의 이름과 등급 이름, 그 쪽지의 말씨를 쓰지 않는다(`check.ts` 가 낱말을 본다).
 * 등급 이름은 한국어 등급 이름을 한자로 적었다. 길흉상반·선흉후길·평은 일본에서 낯선 이름이라 설명에 뜻을 푼다.
 * 시는 폭 360 화면에서 한 줄에 들게 줄마다 열다섯 자를 넘기지 않는다. 흉 등급의 글은 겁주지 않고 할 일로 끝낸다.
 */
import texts from "../../i18n/ja/santong-slips.json";

import { santongPackFrom } from "./santong-pack";
import type { OmikujiExpressionPackV2 } from "./types";

export const OMIKUJI_EXPRESSIONS_JA: OmikujiExpressionPackV2 = santongPackFrom("ja", texts);
