// 세 결과가 같이 쓰는 작은 조각들이다.
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import type { DateTool } from "@/lib/date-tools/entries";

import { dateToolKey } from "./messages";

export const RESULT_TITLE_ID = "date-tool-result-title";

export function RuleList({
  tool,
  title,
  rules,
}: {
  tool: DateTool;
  title: string;
  rules: readonly { key: string; text: string }[];
}): JSX.Element {
  return (
    <>
      <h3 className={KR_BRAND}>{title}</h3>
      <ul className="mt-3 space-y-3 border-t border-(--kr-seam-line) pt-3">
        {rules.map(({ key, text }) => (
          <li key={key} data-ux-key={dateToolKey(tool, `rule_${key}`)} className={KR_BODY}>
            {text}
          </li>
        ))}
      </ul>
    </>
  );
}

export function Disclaimer({ tool, text }: { tool: DateTool; text: string }): JSX.Element {
  return (
    <p data-ux-key={dateToolKey(tool, "disclaimer")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
      {text}
    </p>
  );
}
