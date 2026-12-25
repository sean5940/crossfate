import type { ReactNode } from "react";

import { krGanji } from "@/components/date-tools/ganji-font";

/** 나무 활자에 새긴 한자 글꼴은 이 화면만 단다. 다른 화면이 쓰지 않는 글꼴을 받지 않는다. */
export default function ManseLayout({ children }: { children: ReactNode }) {
  return <div className={krGanji.variable}>{children}</div>;
}
