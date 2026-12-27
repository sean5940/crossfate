"use client";

/**
 * 그룹 들어오기 폼(06)이다 (ADR-0007 6절 `JoinForm`).
 * 생년월일 칸 하나와 숨은 `locale`·`unknownTime=on`, 제출 때 붙이는 `requestId` 를 `fetch(endpoint, { method: "POST", body: FormData })` 로 한 번 보낸다.
 * 요청 id 는 처음 그릴 때 하나를 만들어 실패 뒤 다시 보낼 때도 그대로 쓴다. 입력 칸은 비제어라 실패해도 값이 남고 처리 중에는 읽기 전용이다.
 * 성공하면 응답의 `groupPath` 로 이동한다. 가득 참과 그룹 없음은 입력 폼 대신 해당 문구만 보인다.
 */

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type JSX } from "react";

import { KR_BODY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { BirthConsent, type BirthConsentProps } from "@/components/forms/BirthConsent";
import { NOTICE_BOX_CLASS } from "@/components/open-step/notice-style";
import { Button } from "@/components/ui/Button";
import { FIELD_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { missingBirthConsents, type BirthConsentField } from "@/lib/birth-consent";
import { birthDateExample, formatBirthDate, toWesternBirthDate } from "@/lib/inputFormat";
import { isUnderMinAge } from "@/server/age-gate/age";

import { useGroupAction } from "./group-action-state";
import { JOIN_VISIBILITY_NOTICE_KO, type JoinMessages } from "./group-messages";
import { NoGroupNotice } from "./NoGroupNotice";
import { fcKey, fcKeyAttr } from "./ux-key";

export interface JoinFormProps {
  groupId: string;
  locale: string;
  messages: JoinMessages;
  /** `groupExists` 뒤에 붙는 공개 범위 안내다. 생략하면 한국어 `JOIN_VISIBILITY_NOTICE_KO` 다. */
  visibilityNotice?: string;
  /** 생년월일을 보내기 전에 동의를 받는 언어(`lib/birth-consent.ts`)의 문구다. 결과 입력(`BirthForm`)과 같은 칸을 그린다. */
  consent?: Omit<BirthConsentProps, "missing" | "onCheck">;
  /** 서버가 생년월일을 읽지 못했을 때 날짜 칸 아래에 알리는 글이다. 없으면 다시 누르라는 글이 나온다. */
  badDate?: string;
  /** 그 언어판의 기준 나이와 못 미쳤을 때의 글이다. 서버는 나이로 거절해도 틀린 날짜와 같은 코드를 준다. */
  underAge?: { minAge: number; notice: string };
  /** 기본값은 '/api/groups/<groupId>/join' 이다. */
  endpoint?: string;
}

export function JoinForm(props: JoinFormProps): JSX.Element {
  const { messages } = props;
  const router = useRouter();
  const [requestId] = useState(() => crypto.randomUUID());
  const { state, start } = useGroupAction(["joined"]);
  const [missingConsents, setMissingConsents] = useState<readonly BirthConsentField[]>([]);
  const dateRef = useRef<HTMLInputElement>(null);
  const [dateError, setDateError] = useState<string>();
  const busy = state.phase === "loading" || state.phase === "done";

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    // 동의 없이는 생년월일을 보내지 않는다. 서버(`joinGroup`)도 같은 규칙으로 다시 거절한다.
    const missing = props.consent ? missingBirthConsents(props.locale, form) : [];
    setMissingConsents(missing);
    if (missing[0]) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${missing[0]}"]`)?.focus();
      return;
    }
    // 요청 id 는 숨은 칸에 그리지 않는다. 서버 렌더와 브라우저가 각자 만든 값이 달라 하이드레이션이 어긋난다.
    form.set("requestId", requestId);
    form.set("date", toWesternBirthDate(String(form.get("date")), props.locale, new Date()));
    setDateError(undefined);
    const result = await start({ type: "press", action: "join" }, () =>
      fetch(props.endpoint ?? `/api/groups/${props.groupId}/join`, { method: "POST", body: form }),
    );
    // 동의는 보내기 전에 봤으니 남은 까닭은 날짜뿐이다. 같은 값을 다시 눌러도 들어갈 수 없어 칸을 짚어 준다.
    if (props.badDate !== undefined && result?.json?.code === "invalid_input") {
      const born = formatBirthDate(String(form.get("date"))).replaceAll(".", "-");
      const young = props.underAge && /^\d{4}-\d\d-\d\d$/.test(born) && isUnderMinAge(born, props.underAge.minAge, new Date());
      setDateError(young ? props.underAge?.notice : props.badDate);
      dateRef.current?.focus();
      // 자판의 보내기로 냈으면 초점이 이미 이 칸에 있어 저절로 움직이지 않는다.
      dateRef.current?.scrollIntoView?.({ block: "nearest" });
    }
    if (result?.event.type !== "succeeded") return;
    const groupPath = result.json?.groupPath;
    if (typeof groupPath !== "string") return;
    router.replace(groupPath);
    // 들어오면서 결과와 소유 쿠키가 생겼다. 하단 메뉴가 그 전에 받아 둔 첫 화면을 버리고 다시 받는다.
    router.refresh();
  }

  if (state.phase === "no_group") {
    return (
      <div className="max-w-2xl pt-4" {...fcKeyAttr("06", "join_area")}>
        <NoGroupNotice screen="06" text={messages.noGroup} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl pt-4" {...fcKeyAttr("06", "join_area")}>
      <PatchGrid columns={1}>
        <Patch tone="kr-saemosi" weave>
          <h1 className={`${KR_HEADLINE} break-keep`} {...fcKeyAttr("06", "join_title")}>
            {messages.title}
          </h1>
          <p className={`${KR_BODY} mt-4 break-keep`} {...fcKeyAttr("06", "group_exists_notice")}>
            {messages.groupExists}
          </p>
          <p
            className={`${KR_LABEL} mt-2 break-keep text-(--kr-text-muted)`}
            {...fcKeyAttr("06", "visibility_notice")}
          >
            {props.visibilityNotice ?? JOIN_VISIBILITY_NOTICE_KO}
          </p>
          {state.phase === "full" ? (
            <p className={`mt-6 ${NOTICE_BOX_CLASS}`} {...fcKeyAttr("06", "full_notice")}>
              {messages.full}
            </p>
          ) : (
            <>
              <p className={`mt-6 ${NOTICE_BOX_CLASS}`} {...fcKeyAttr("06", "device_notice")}>
                {messages.deviceNotice}
              </p>
              <form onSubmit={join} className="mt-6" {...fcKeyAttr("06", "join_form")}>
                <input type="hidden" name="locale" value={props.locale} />
                <input type="hidden" name="unknownTime" value="on" />
                <label htmlFor="join-date" className={`${KR_LABEL} block`}>
                  {messages.birthLabel}
                </label>
                <input
                  id="join-date"
                  ref={dateRef}
                  name="date"
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={14}
                  autoComplete="off"
                  placeholder={birthDateExample(props.locale)}
                  readOnly={busy}
                  aria-invalid={dateError !== undefined || undefined}
                  aria-describedby={dateError === undefined ? undefined : "join-date-error"}
                  className={`mt-1.5 scroll-mb-40 ${FIELD_CLASS}`}
                  {...fcKeyAttr("06", "birth_input")}
                />
                {dateError !== undefined ? (
                  <p id="join-date-error" role="alert" className={`mt-1.5 break-keep ${FIELD_ERROR_CLASS}`} {...fcKeyAttr("06", "join_error")}>
                    {dateError}
                  </p>
                ) : null}
                {props.consent && (
                  <div className="mt-4">
                    <BirthConsent
                      {...props.consent}
                      missing={missingConsents}
                      onCheck={(field) => setMissingConsents((current) => current.filter((name) => name !== field))}
                    />
                  </div>
                )}
                <Button
                  type="submit"
                  disabled={busy}
                  aria-busy={busy ? true : undefined}
                  className="mt-4"
                  uxKey={fcKey("06", "join_button")}
                >
                  {busy ? (
                    <span role="status" className="inline-flex items-center gap-2" {...fcKeyAttr("06", "join_progress")}>
                      <span
                        aria-hidden="true"
                        className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
                      />
                      {messages.joining}
                    </span>
                  ) : (
                    messages.joinButton
                  )}
                </Button>
                {dateError === undefined && (state.phase === "error" || state.phase === "offline") ? (
                  <p role="alert" className={`mt-3 break-keep ${FIELD_ERROR_CLASS}`} {...fcKeyAttr("06", "join_error")}>
                    {state.phase === "error" ? messages.errorServer : messages.errorOffline}
                  </p>
                ) : null}
              </form>
            </>
          )}
        </Patch>
      </PatchGrid>
    </div>
  );
}
