/**
 * 그룹 동료 간단판 목록(07)이다 (ADR-0007 6절 `GroupPeerList`).
 * 머리말(`member_list_heading`) 아래에 동료마다 카드(`member_card`)를 하나씩 그리고, 카드에는 동료 표시·종합 점수·그해 한 줄이 든다.
 * 동료가 없으면 목록(`member_list`) 대신 혼자인 그룹 안내(`solo_notice`)와 바로 아래 초대 링크를 그린다.
 * 동료가 있을 때의 아래쪽 초대 링크는 부르는 페이지가 `GroupInviteLink` 로 따로 둔다.
 */

import type { GroupPeerCard } from "@/server/groups/group-view";

import type { GroupPageMessages } from "./group-messages";
import { GroupInviteLink } from "./GroupInviteLink";
import { fcKeyAttr } from "./ux-key";

export interface GroupPeerListProps {
  peers: readonly GroupPeerCard[];
  invitePath: string;
  messages: GroupPageMessages;
}

export function GroupPeerList({ peers, invitePath, messages }: GroupPeerListProps) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-xl font-bold break-keep" {...fcKeyAttr("07", "member_list_heading")}>
        {messages.peersHeading}
      </h2>
      {peers.length === 0 ? (
        <>
          <p className="mt-4 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("07", "solo_notice")}>
            {messages.solo}
          </p>
          <GroupInviteLink invitePath={invitePath} label={messages.inviteLinkLabel} />
        </>
      ) : (
        <ul className="mt-4 space-y-3" {...fcKeyAttr("07", "member_list")}>
          {peers.map((peer) => (
            <li
              key={peer.memberNo}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
              {...fcKeyAttr("07", "member_card")}
            >
              <p className="font-display text-lg font-bold" {...fcKeyAttr("07", "member_label")}>
                {messages.memberLabel(peer.memberNo)}
              </p>
              <p className="mt-1 text-[15px] font-semibold" {...fcKeyAttr("07", "overall_score")}>
                {messages.overallScore(peer.overallScore)}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("07", "year_line")}>
                {messages.yearLine(peer.year, peer.yearLine)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
