/**
 * 비교 쪽에 붙는 같은 사람의 두 답, 자주 헷갈리는 것, 읽은 자료다. 꼴과 그리는 부품은 체계 해설과 같고
 * 글은 언어마다 `content/compares/<언어>.json` 에 있다. 보기의 값과 비율은 `__tests__/examples` 가 엔진으로 다시 셈해 견준다.
 */
import en from "@/content/compares/en.json";
import ja from "@/content/compares/ja.json";
import ko from "@/content/compares/ko.json";
import th from "@/content/compares/th.json";
import zhHant from "@/content/compares/zh-hant.json";

import { depthReader } from "./system-depth";

export const compareDepth = depthReader({ ko, en, ja, "zh-hant": zhHant, th });
