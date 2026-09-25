"use client";

import { useActionState, useState } from "react";

import type { FormState } from "@/app/actions";

import { LoadingScreen } from "./LoadingScreen";

interface Props {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  /** 궁합 폼일 때 초대한 사람의 아이디를 함께 보낸다. */
  inviterId?: string;
  nicknameLabel?: string;
}

export function BirthForm({
  action,
  submitLabel,
  inviterId,
  nicknameLabel = "닉네임",
}: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    {},
  );
  const [unknownTime, setUnknownTime] = useState(false);
  const [gender, setGender] = useState("");
  const [calendar, setCalendar] = useState("solar");

  return (
    <form action={formAction} className="mt-8 space-y-6">
      {/* 저장하고 결과 페이지로 넘어가 계산이 끝날 때까지 덮어 둔다.
          입력이 잘못돼 되돌아오면 pending 이 풀리며 사라진다. */}
      {pending && <LoadingScreen variant={inviterId ? "match" : "reading"} />}

      {inviterId && <input type="hidden" name="inviterId" value={inviterId} />}

      <div>
        <label
          htmlFor="nickname"
          className="block text-[13px] font-semibold text-[var(--color-text)]"
        >
          {nicknameLabel} <span className="text-[var(--color-muted)]">(선택)</span>
        </label>
        <input
          id="nickname"
          name="nickname"
          type="text"
          maxLength={12}
          autoComplete="off"
          className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-[15px] outline-none focus:border-[var(--color-gold)]/60"
          placeholder="결과 화면에 표시됩니다"
        />
      </div>

      {/*
        성별은 사주의 대운 방향을 정하는 데 쓴다. 밝히고 싶지 않은 사람도
        있으니 고르지 않아도 넘어가게 두고, 대신 무엇이 얕아지는지 적는다.
      */}
      <div>
        <span className="block text-[13px] font-semibold text-[var(--color-text)]">
          성별 <span className="text-[var(--color-muted)]">(선택)</span>
        </span>
        <div className="mt-2 flex gap-2">
          {[
            { value: "male", label: "남성" },
            { value: "female", label: "여성" },
            { value: "", label: "밝히지 않음" },
          ].map((opt) => (
            <label
              key={opt.value || "none"}
              className={`flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border text-[14px] font-semibold transition-colors ${
                gender === opt.value
                  ? "border-[var(--color-gold)] bg-[var(--color-gold)]/12 text-[var(--color-gold)]"
                  : "border-[var(--color-line)] bg-[var(--color-ink-soft)] text-[var(--color-muted)]"
              }`}
            >
              <input
                type="radio"
                name="gender"
                value={opt.value}
                checked={gender === opt.value}
                onChange={() => setGender(opt.value)}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--color-muted)]">
          사주에서 열 해 단위로 바뀌는 운의 흐름은 남녀가 반대로 흐릅니다.
          밝히지 않으면 그 부분을 빼고 봅니다.
        </p>
      </div>

      {/* 음력으로 알고 있는 사람이 적지 않다. 받아서 양력으로 바꾼다. */}
      <div>
        <span className="block text-[13px] font-semibold text-[var(--color-text)]">
          달력
        </span>
        <div className="mt-2 flex gap-2">
          {[
            { value: "solar", label: "양력" },
            { value: "lunar", label: "음력" },
          ].map((opt) => (
            <label
              key={opt.value}
              className={`flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border text-[14px] font-semibold transition-colors ${
                calendar === opt.value
                  ? "border-[var(--color-gold)] bg-[var(--color-gold)]/12 text-[var(--color-gold)]"
                  : "border-[var(--color-line)] bg-[var(--color-ink-soft)] text-[var(--color-muted)]"
              }`}
            >
              <input
                type="radio"
                name="calendar"
                value={opt.value}
                checked={calendar === opt.value}
                onChange={() => setCalendar(opt.value)}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>

        {calendar === "lunar" && (
          <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3">
            <input
              type="checkbox"
              name="leapMonth"
              className="accent-[var(--color-gold)]"
            />
            <span className="text-[13px]">
              윤달에 태어났어요
              <span className="ml-1 text-[var(--color-muted)]">
                (보통은 체크하지 않습니다)
              </span>
            </span>
          </label>
        )}
      </div>

      <div>
        <label
          htmlFor="date"
          className="block text-[13px] font-semibold text-[var(--color-text)]"
        >
          생년월일
        </label>
        <input
          id="date"
          name="date"
          type="text"
          inputMode="numeric"
          required
          maxLength={10}
          autoComplete="off"
          className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-[15px] tracking-wider outline-none focus:border-[var(--color-gold)]/60"
          placeholder="19940315"
        />
        <p className="mt-1.5 text-[12px] text-[var(--color-muted)]">
          숫자 여덟 자리 · {calendar === "lunar" ? "음력" : "양력"} 1994년 3월 15일이면 19940315
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="time"
            className="text-[13px] font-semibold text-[var(--color-text)]"
          >
            태어난 시간
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 text-[12px] text-[var(--color-muted)]">
            <input
              type="checkbox"
              name="unknownTime"
              checked={unknownTime}
              onChange={(e) => setUnknownTime(e.target.checked)}
              className="accent-[var(--color-gold)]"
            />
            시간 모름
          </label>
        </div>
        <input
          id="time"
          name="time"
          type="text"
          inputMode="numeric"
          maxLength={5}
          autoComplete="off"
          disabled={unknownTime}
          className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-[15px] tracking-wider outline-none focus:border-[var(--color-gold)]/60 disabled:opacity-40"
          placeholder="0930"
        />
        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--color-muted)]">
          24시간제 네 자리 · 오전 9시 30분이면 0930
          <br />
          시간을 모르면 상승궁과 시주가 빠지고, 그만큼 말할 수 있는 축이
          줄어듭니다.
        </p>
      </div>

      {state.error && (
        <p className="rounded-xl border border-[var(--color-split)]/40 bg-[var(--color-split)]/10 px-4 py-3 text-[13px] text-[var(--color-split)]">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex h-14 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? "계산하는 중" : submitLabel}
      </button>
    </form>
  );
}
