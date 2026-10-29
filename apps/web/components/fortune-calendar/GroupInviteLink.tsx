/**
 * 그룹 초대 링크(07)다 (ADR-0007 6절 `GroupInviteLink`).
 * 이름(`invite_link_label`) 바로 뒤에 링크(`invite_link`)를 둔다. 링크의 글과 `href` 는 모두 받은 경로 그대로다.
 * 한 페이지에 하나만 둔다. 혼자인 그룹에서는 `GroupPeerList` 가 안내 문구 아래에 이 컴포넌트를 그린다.
 */

import { fcKeyAttr } from "./ux-key";

export interface GroupInviteLinkProps {
  invitePath: string;
  label: string;
}

export function GroupInviteLink({ invitePath, label }: GroupInviteLinkProps) {
  return (
    <div className="mt-6">
      <p className="text-[13px] text-[var(--color-muted)]" {...fcKeyAttr("07", "invite_link_label")}>
        {label}
      </p>
      <a
        href={invitePath}
        className="break-all font-semibold text-[var(--color-gold)] underline underline-offset-2"
        {...fcKeyAttr("07", "invite_link")}
      >
        {invitePath}
      </a>
    </div>
  );
}
