"use client";

/**
 * 그룹 초대 링크(07)다 (ADR-0007 6절 `GroupInviteLink`).
 * 이름(`invite_link_label`) 바로 뒤에 링크(`invite_link`)를 둔다. 링크의 `href` 는 받은 경로 그대로다.
 * 보이는 글도 받은 경로이고 `surface` 를 받으면 화면 표지를 붙인다(ADR-0076 2.4).
 * 링크 아래에 공유·복사 버튼을 붙여 길게 눌러 복사하지 않아도 되게 한다. 버튼은 누를 때 지금 주소의 origin 을 붙인다.
 * 한 페이지에 하나만 둔다. 혼자인 그룹에서는 `GroupPeerList` 가 안내 문구 아래에 이 컴포넌트를 그린다.
 * 서버 컴포넌트가 만든 요소는 `ShareViewTracker` 가 관찰하지 못해 클라이언트 컴포넌트로 둔다.
 */

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { shareUxKey } from "@/components/share-ux-key";
import { markedShareUrl } from "@/components/share/share-surface";
import { ShareViewTracker } from "@/components/share/ShareViewTracker";
import type { ShareSurface } from "@/lib/share/share-marker";

import { LINK_ACTION_MESSAGES_KO, type LinkActionMessages } from "./group-messages";
import { LINK_LINE_CLASS } from "./area-style";
import { LinkActions } from "./LinkActions";
import { fcKeyAttr } from "./ux-key";

export interface GroupInviteLinkProps {
  invitePath: string;
  label: string;
  /** 공유·복사 버튼 문구다. 생략하면 한국어다. */
  linkMessages?: LinkActionMessages;
  /** 공유 링크에 붙일 화면 표지(ADR-0076 2.4). 있으면 `share_view`·`share_click` 도 보낸다. */
  surface?: ShareSurface;
}

export function GroupInviteLink({ invitePath, label, linkMessages = LINK_ACTION_MESSAGES_KO, surface }: GroupInviteLinkProps) {
  const box = (
    <div data-ux-key={shareUxKey("03", "invite_box")}>
      <p className={KR_LABEL} {...fcKeyAttr("07", "invite_link_label")}>
        {label}
      </p>
      <a href={invitePath} className={LINK_LINE_CLASS} {...fcKeyAttr("07", "invite_link")}>
        {markedShareUrl(invitePath, surface)}
      </a>
      <LinkActions path={invitePath} shareText={linkMessages.inviteShareText} messages={linkMessages} surface={surface} primary />
    </div>
  );
  return surface === undefined ? box : <ShareViewTracker surface={surface}>{box}</ShareViewTracker>;
}
