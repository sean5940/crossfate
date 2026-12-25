import type { ReactNode } from "react";

import { krGanji } from "@/components/date-tools/ganji-font";

/** 오늘의 간지를 만세력과 같은 나무 활자로 새긴다. */
export default function IljinLayout({ children }: { children: ReactNode }) {
  return <div className={krGanji.variable}>{children}</div>;
}
