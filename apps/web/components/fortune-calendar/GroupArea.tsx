"use client";

/**
 * 결과 페이지 그룹 자리(05)다 (ADR-0007 6절 `GroupArea`).
 * 지금 든 그룹이 있으면 링크 목록을 그리고, 그룹 만들기 버튼을 누르면 `fetch(endpoint, { method: "POST", ... })` 로 `{ resultId, requestId, locale }` 를 한 번 보낸다.
 * 요청 id 는 처음 그릴 때 하나를 만들어 실패 뒤 다시 보낼 때도 그대로 쓴다. 성공하면 같은 자리의 소개와 버튼을 그룹 주소와 초대 링크로 바꾼다.
 */

import { useState, type JSX } from "react";

import type { ResultGroupLink } from "@/server/groups/result-group-area";

import { useGroupAction } from "./group-action-state";
import { GROUP_AREA_MESSAGES_KO } from "./group-messages";
import type { GroupAreaMessages } from "./group-messages";
import { fcKeyAttr } from "./ux-key";

export interface GroupAreaProps {
  resultId: string;
  locale: string;
  links: readonly ResultGroupLink[];
  /** 생략하면 한국어 상수를 쓴다. 서버 컴포넌트는 함수 칸이 있는 이 객체를 넘길 수 없어 생략한다. */
  messages?: GroupAreaMessages;
  /** 기본값은 '/api/groups' 이다. */
  endpoint?: string;
}

const LINK_CLASS = "break-all font-semibold text-[var(--color-gold)] underline underline-offset-2";

export function GroupArea(props: GroupAreaProps): JSX.Element {
  const messages = props.messages ?? GROUP_AREA_MESSAGES_KO;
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
    <section className="mt-10" {...fcKeyAttr("05", "group_area")}>
      <h2 className="font-display text-xl font-bold break-keep" {...fcKeyAttr("05", "group_title")}>
        {messages.title}
      </h2>
      {props.links.length > 0 ? (
        <div className="mt-4" {...fcKeyAttr("05", "group_links")}>
          <h3 className="text-[15px] font-semibold" {...fcKeyAttr("05", "group_links_heading")}>
            {messages.linksHeading}
          </h3>
          <ul className="mt-2 space-y-2">
            {props.links.map((link) => (
              <li key={link.groupId} className="flex flex-wrap items-center gap-x-2">
                <a href={link.groupPath} className={LINK_CLASS} {...fcKeyAttr("05", "group_link_item")}>
                  {messages.linkLabel(link.createdAt)}
                </a>
                <span className="text-[13px] text-[var(--color-muted)]" {...fcKeyAttr("05", "group_link_role")}>
                  {link.role === "creator" ? messages.roleCreator : messages.roleInvited}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {created === null ? (
        <>
          <p className="mt-4 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("05", "group_intro")}>
            {messages.intro}
          </p>
          <button
            type="button"
            disabled={loading}
            aria-busy={loading ? true : undefined}
            onClick={create}
            className="mt-4 flex h-14 w-full touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-gold)] text-lg font-bold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-50"
            {...fcKeyAttr("05", "create_button")}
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
          </button>
          {state.phase === "error" || state.phase === "offline" ? (
            <p role="alert" className="mt-3 text-[14px] leading-relaxed font-semibold break-keep text-[var(--color-split)]" {...fcKeyAttr("05", "create_error")}>
              {state.phase === "error" ? messages.errorServer : messages.errorOffline}
            </p>
          ) : null}
        </>
      ) : (
        <>
          <p role="status" className="mt-4 text-[15px] leading-relaxed font-semibold break-keep" {...fcKeyAttr("05", "created_notice")}>
            {messages.created}
          </p>
          <p className="mt-3 text-[13px] text-[var(--color-muted)]" {...fcKeyAttr("05", "group_link_label")}>
            {messages.groupLinkLabel}
          </p>
          <a href={created.groupPath} className={LINK_CLASS} {...fcKeyAttr("05", "group_link")}>
            {window.location.origin + created.groupPath}
          </a>
          <p className="mt-3 text-[13px] text-[var(--color-muted)]" {...fcKeyAttr("05", "invite_link_label")}>
            {messages.inviteLinkLabel}
          </p>
          <a href={created.invitePath} className={LINK_CLASS} {...fcKeyAttr("05", "invite_link")}>
            {window.location.origin + created.invitePath}
          </a>
        </>
      )}
    </section>
  );
}
