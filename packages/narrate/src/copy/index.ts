/**
 * 축별 서술문을 한 권으로 모은다.
 *
 * 문장은 언어별 locales/<언어>/axes.json 에 있다. 축마다 about·positive·
 * negative·split·splitTitle 을 둔다. 쓰는 원칙은 types.ts 의 AxisCopy 주석에 있다.
 */

import type { Locale } from "../locale";
import { pack } from "../packs";
import type { AxisCopyBook } from "../types";

export function copyBook(locale: Locale): AxisCopyBook {
  return pack(locale).axes as AxisCopyBook;
}
