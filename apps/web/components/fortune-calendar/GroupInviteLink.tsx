/**
 * 그룹 초대 링크(07)다 (ADR-0007 6절 `GroupInviteLink`).
 * 이름(`invite_link_label`) 바로 뒤에 링크(`invite_link`)를 둔다. 링크의 글과 `href` 는 모두 받은 경로 그대로다.
 * 링크 아래에 공유·복사 버튼을 붙여 길게 눌러 복사하지 않아도 되게 한다. 버튼은 누를 때 지금 주소의 origin 을 붙인다.
 * 한 페이지에 하나만 둔다. 혼자인 그룹에서는 `GroupPeerList` 가 안내 문구 아래에 이 컴포넌트를 그린다.
 */

import { shareUxKey } from "@/components/share-ux-key";

import { LINK_ACTION_MESSAGES_KO } from "./group-messages";
import { LINK_BOX_CLASS, LINK_LINE_CLASS } from "./link-box";
import { LinkActions } from "./LinkActions";
import { fcKeyAttr } from "./ux-key";

export interface GroupInviteLinkProps {
  invitePath: string;
  label: string;
}

export function GroupInviteLink({ invitePath, label }: GroupInviteLinkProps) {
  return (
    <div data-ux-key={shareUxKey("03", "invite_box")} className={`${LINK_BOX_CLASS} mt-6`}>
      <p className="text-[13px] text-[var(--color-muted)]" {...fcKeyAttr("07", "invite_link_label")}>
        {label}
      </p>
      <a href={invitePath} className={LINK_LINE_CLASS} {...fcKeyAttr("07", "invite_link")}>
        {invitePath}
      </a>
      <LinkActions path={invitePath} shareText={LINK_ACTION_MESSAGES_KO.inviteShareText} />
    </div>
  );
}
