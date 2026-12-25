/**
 * 초대한 사람에게 보이는 링크 보내기 상자 (ADR-0029 6절). 서버 컴포넌트다.
 * 단추 한 쌍, 보낼 주소, 누가 무엇을 보는지 적은 안내 순이다. 단추는 `InviteLink` 를 children 으로 받는다.
 */
import type { JSX, ReactNode } from "react";

import { LINK_LINE_CLASS } from "@/components/fortune-calendar/area-style";
import { formUxKey } from "@/components/forms/PrivacySummary";
import { KR_LABEL } from "@/components/newyear/kr-ui";
import { shareUxKey } from "@/components/share-ux-key";
import { patchClass } from "@/components/ui/Patch";
import { withShareMarker, type ShareSurface } from "@/lib/share/share-marker";

export function SendLinkBox({
  title,
  url,
  children,
  note,
  surface,
}: {
  /** 화면에는 적지 않고 화면을 읽어 주는 도구에만 알리는 상자 이름이다. */
  title: string;
  url: string;
  children: ReactNode;
  note?: string;
  /** 보이는 주소에 붙일 화면 표지(ADR-0076 6절). 초대 화면은 네 공유 화면이 아니라 넘기지 않는다. */
  surface?: ShareSurface;
}): JSX.Element {
  return (
    <section data-ui="patch" data-ux-key={formUxKey("06", "send_link_box")} aria-label={title} className={patchClass("kr-yeonchija")}>
      {children}
      <p data-ux-key={shareUxKey("02", "invite_url")} className={`${LINK_LINE_CLASS} mt-3!`}>
        {surface === undefined ? url : withShareMarker(url, surface)}
      </p>
      {note === undefined ? null : <p className={`${KR_LABEL} mt-2 break-keep`}>{note}</p>}
    </section>
  );
}
