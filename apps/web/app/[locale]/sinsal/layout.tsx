import type { ReactNode } from "react";

import { krGanji } from "@/components/date-tools/ganji-font";

/** 나무 활자에 새긴 한자 글꼴이다. 네 기둥을 보이는 화면만 단다. */
export default function SinsalLayout({ children }: { children: ReactNode }) {
  return <div className={krGanji.variable}>{children}</div>;
}
