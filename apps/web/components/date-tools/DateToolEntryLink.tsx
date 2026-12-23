"use client";

/**
 * 첫 화면과 결과 화면이 함께 쓰는 날짜 도구 입구 조각이다. `HomeOmikujiEntryLink` 와 같은 꼴이다.
 * 보통 누름은 이벤트를 보낸 뒤 이동한다. 새 탭으로 여는 누름은 브라우저에 맡기고 세기만 한다.
 */
import { useEffect, useRef, type JSX, type MouseEvent } from "react";

import { KR_BODY, KR_CAPTION, KrWeave } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import { trackEvent, trackEventThen } from "@/lib/analytics/client";
import type { DateTool, DateToolPlace } from "@/lib/date-tools/entries";

const PATCH_CLASS = `${patchClass("kr-yeonssuk")} min-h-14`;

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
  const leaving = useRef(false);

  // 뒤로 가기로 페이지가 캐시에서 되살아나면 ref 도 그대로라 링크가 먹통이 된다. 다시 보일 때 풀어 준다.
  useEffect(() => {
    const reset = () => {
      leaving.current = false;
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      trackEvent("date_tool_entry_click", { place, tool });
      return;
    }
    event.preventDefault();
    if (leaving.current) return;
    leaving.current = true;
    trackEventThen("date_tool_entry_click", { place, tool }, () => window.location.assign(href));
  };

  // 가운데 단추는 click 이 아니라 auxclick 으로 온다.
  const onAuxClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button === 1) trackEvent("date_tool_entry_click", { place, tool });
  };

  return (
    <a
      href={href}
      onClick={onClick}
      onAuxClick={onAuxClick}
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
    </a>
  );
}
