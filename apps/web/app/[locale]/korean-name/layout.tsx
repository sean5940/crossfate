import type { ReactNode } from "react";

import { krGanji } from "@/components/date-tools/ganji-font";
import { krHanja, krName } from "@/components/korean-name/fonts";

/** 이름과 간지의 글꼴은 이 화면들만 단다. 다른 화면이 쓰지 않는 글꼴을 받지 않는다. */
export default function KoreanNameLayout({ children }: { children: ReactNode }) {
  return <div className={`${krGanji.variable} ${krName.variable} ${krHanja.variable}`}>{children}</div>;
}
