/**
 * 초대한 사람에게 보이는 링크 보내기 상자 (ADR-0029 6절). 서버 컴포넌트다.
 * DESIGN.md 링크 상자 꼴로 이름, 한 줄로 줄인 주소, 공유·복사 버튼 한 쌍 순이다. 버튼은 `InviteLink` 를 children 으로 받는다.
 */
import type { JSX, ReactNode } from "react";

import { LINK_LINE_CLASS } from "@/components/fortune-calendar/area-style";
import { formUxKey } from "@/components/forms/PrivacySummary";
import { shareUxKey } from "@/components/share-ux-key";
import { Patch } from "@/components/ui/Patch";
import { withShareMarker, type ShareSurface } from "@/lib/share/share-marker";

export function SendLinkBox({
  title,
  url,
  children,
  surface,
}: {
  title: string;
  url: string;
  children: ReactNode;
  /** 보이는 주소에 붙일 화면 표지(ADR-0076 6절). 초대 화면은 네 공유 화면이 아니라 넘기지 않는다. */
  surface?: ShareSurface;
}): JSX.Element {
  return (
    <Patch tone="kr-yeonjjok" uxKey={formUxKey("06", "send_link_box")}>
      <p className="text-[16px] leading-[26px] font-bold">{title}</p>
      <p data-ux-key={shareUxKey("02", "invite_url")} className={LINK_LINE_CLASS}>
        {surface === undefined ? url : withShareMarker(url, surface)}
      </p>
      <div className="mt-3 flex gap-2">{children}</div>
    </Patch>
  );
}
