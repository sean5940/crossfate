/** 축별 서술문을 한 권으로 모은다. */

import type { AxisCopyBook } from "../types";
import { TEMPERAMENT_COPY } from "./temperament";
import { WEALTH_COPY } from "./wealth";
import { RELATIONSHIP_COPY } from "./relationship";
import { WORK_COPY } from "./work";
import { TIMING_COPY } from "./timing";

export const COPY_BOOK: AxisCopyBook = {
  ...TEMPERAMENT_COPY,
  ...WEALTH_COPY,
  ...RELATIONSHIP_COPY,
  ...WORK_COPY,
  ...TIMING_COPY,
};
