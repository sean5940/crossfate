import type { JSX } from "react";

import { EventLink } from "@/components/analytics/EventLink";
import { KR_BODY, KR_CAPTION, KrWeave } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import type { DateTool, DateToolPlace } from "@/lib/date-tools/entries";

const PATCH_CLASS = `${patchClass("kr-yeonssuk")} min-h-14`;

/** 첫 화면과 결과 화면이 함께 쓰는 날짜 도구 입구 조각이다. */
export function DateToolEntryLink({
  tool,
  place,
  href,
  uxKey,
  name,
  description,
}: {
  tool: DateTool;
  place: DateToolPlace;
  href: string;
  uxKey: string;
  name: string;
  description: string;
}): JSX.Element {
  return (
    <EventLink
      event="date_tool_entry_click"
      params={{ place, tool }}
      href={href}
      data-ui="patch"
      data-date-tool-entry={tool}
      data-ux-key={uxKey}
      className={PATCH_CLASS}
    >
      <KrWeave />
      <span data-ux-key={`${uxKey}_name`} className={`${KR_BODY} block font-bold`}>
        {name}
      </span>
      <span data-ux-key={`${uxKey}_desc`} className={`${KR_CAPTION} block`}>
        {description}
      </span>
    </EventLink>
  );
}
