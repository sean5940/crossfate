/** 토정비결 괘 글 144개의 번체 중국어 판이다. 원문은 `packages/narrate/src/newyear/tojeong-<상괘>.ts` 다. */
import type { TojeongReading } from "@crossfate/narrate";

import gua1 from "./1.json";
import gua2 from "./2.json";
import gua3 from "./3.json";
import gua4 from "./4.json";
import gua5 from "./5.json";
import gua6 from "./6.json";
import gua7 from "./7.json";
import gua8 from "./8.json";

// JSON 의 배열은 길이가 타입에 남지 않는다. 열두 달이 다 있는지는 시험이 본다.
const READINGS = {
  ...gua1,
  ...gua2,
  ...gua3,
  ...gua4,
  ...gua5,
  ...gua6,
  ...gua7,
  ...gua8,
} as unknown as Readonly<Record<string, TojeongReading>>;

export default READINGS;
