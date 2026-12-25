"use client";

/**
 * 결과 페이지 그룹 자리(05)다 (ADR-0007 6절 `GroupArea`).
 * 지금 든 그룹이 있으면 링크 목록을 그리고, 그룹 만들기 버튼을 누르면 `fetch(endpoint, { method: "POST", ... })` 로 `{ resultId, requestId, locale }` 를 한 번 보낸다.
 * 요청 id 는 처음 그릴 때 하나를 만들어 실패 뒤 다시 보낼 때도 그대로 쓴다. 성공하면 같은 자리의 소개와 버튼을 그룹 주소와 초대 링크로 바꾼다.
 */

import { useState, type JSX } from "react";

import { KR_BODY, KR_CAPTION, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { shareUxKey } from "@/components/share-ux-key";
import { Button } from "@/components/ui/Button";
import { FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { FortuneScreens } from "@/i18n/fortune-calendar-screens";
import type { ResultGroupLink } from "@/server/groups/result-group-area";

import { AREA_CLASS, AREA_TITLE_CLASS, LINK_LINE_CLASS, ROW_CLASS, ROW_TITLE_CLASS } from "./area-style";
import { useGroupAction } from "./group-action-state";
import { groupAreaMessages, linkActionMessages } from "./group-messages";
import { LinkActions } from "./LinkActions";
import type { GroupAreaMessages } from "./group-messages";
import { fcKey, fcKeyAttr } from "./ux-key";

export interface GroupAreaProps {
  resultId: string;
  locale: string;
  links: readonly ResultGroupLink[];
  /** 화면 언어의 문구 자료(`fortuneScreens(locale)`)다. 생략하면 한국어다. */
  copy?: FortuneScreens;
  /** 생략하면 `copy` 로 만든다. 서버 컴포넌트는 함수 칸이 있는 이 객체를 넘길 수 없어 `copy` 를 넘긴다. */
  messages?: GroupAreaMessages;
  /** 기본값은 '/api/groups' 이다. */
  endpoint?: string;
}

const LINK_CLASS = `${KR_LABEL} inline-flex min-h-12 items-center break-all underline underline-offset-4`;

export function GroupArea(props: GroupAreaProps): JSX.Element {
  const messages = props.messages ?? groupAreaMessages(props.copy);
  const linkMessages = linkActionMessages(props.copy);
  const [requestId] = useState(() => crypto.randomUUID());
  const [created, setCreated] = useState<{ groupPath: string; invitePath: string } | null>(null);
  const { state, start } = useGroupAction(["created"]);
  const loading = state.phase === "loading";

  async function create() {
    const result = await start({ type: "press", action: "create" }, () =>
      fetch(props.endpoint ?? "/api/groups", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ resultId: props.resultId, requestId, locale: props.locale }),
      }),
    );
    if (result?.event.type !== "succeeded") return;
    const { groupPath, invitePath } = result.json ?? {};
    if (typeof groupPath === "string" && typeof invitePath === "string") setCreated({ groupPath, invitePath });
  }

  return (
    <section className={AREA_CLASS} {...fcKeyAttr("05", "group_area")}>
      <h2 className={AREA_TITLE_CLASS} {...fcKeyAttr("05", "group_title")}>
        {messages.title}
      </h2>
      {props.links.length > 0 ? (
        <div className="mt-4" {...fcKeyAttr("05", "group_links")}>
          <h3 className={ROW_TITLE_CLASS} {...fcKeyAttr("05", "group_links_heading")}>
            {messages.linksHeading}
          </h3>
          <ul className="mt-1">
            {props.links.map((link) => (
              <li key={link.groupId} className="flex flex-wrap items-center gap-x-2">
                <a href={link.groupPath} className={LINK_CLASS} {...fcKeyAttr("05", "group_link_item")}>
                  {messages.linkLabel(link.createdAt)}
                </a>
                <span className={`${KR_CAPTION} text-(--kr-text-muted)`} {...fcKeyAttr("05", "group_link_role")}>
                  {link.role === "creator" ? messages.roleCreator : messages.roleInvited}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {created === null ? (
        <>
          <p className={`${KR_BODY} mt-3 break-keep`} {...fcKeyAttr("05", "group_intro")}>
            {messages.intro}
          </p>
          <Button
            variant="secondary"
            disabled={loading}
            aria-busy={loading ? true : undefined}
            onClick={create}
            className="mt-4 disabled:opacity-60"
            uxKey={fcKey("05", "create_button")}
          >
            {loading ? (
              <span role="status" className="inline-flex items-center gap-2" {...fcKeyAttr("05", "create_progress")}>
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
                />
                {messages.creating}
              </span>
            ) : (
              messages.createButton
            )}
          </Button>
          {state.phase === "error" || state.phase === "offline" ? (
            <p role="alert" className={`mt-3 break-keep ${FIELD_ERROR_CLASS}`}{...fcKeyAttr("05", "create_error")}>
              {state.phase === "error" ? messages.errorServer : messages.errorOffline}
            </p>
          ) : null}
        </>
      ) : (
        <>
          <p role="status" className={`${KR_BODY} mt-3 font-bold break-keep`} {...fcKeyAttr("05", "created_notice")}>
            {messages.created}
          </p>
          {/* 동료에게 보낼 초대 링크가 이 자리의 주인공이라 먼저 둔다. 그룹 주소는 내가 열어 볼 곳이라 이동 버튼으로 둔다. */}
          <div data-ux-key={shareUxKey("03", "invite_box")} className={ROW_CLASS}>
            <p className={KR_LABEL}{...fcKeyAttr("05", "invite_link_label")}>
              {messages.inviteLinkLabel}
            </p>
            <a href={created.invitePath} className={LINK_LINE_CLASS} {...fcKeyAttr("05", "invite_link")}>
              {window.location.origin + created.invitePath}
            </a>
            <LinkActions path={created.invitePath} shareText={linkMessages.inviteShareText} messages={linkMessages} />
          </div>
          <p className={`${KR_LABEL} mt-6`} {...fcKeyAttr("05", "group_link_label")}>
            {messages.groupLinkLabel}
          </p>
          <a
            href={created.groupPath}
            data-ui="button-secondary"
            className={`mt-2 ${KR_SECONDARY_BUTTON}`}
            {...fcKeyAttr("05", "group_link")}
          >
            {linkMessages.groupOpen}
          </a>
        </>
      )}
    </section>
  );
}
