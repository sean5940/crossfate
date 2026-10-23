import type { MatchProfile } from "@crossfate/narrate";

import type { UiMessages } from "@/i18n/messages";

type T = UiMessages["match"];

/**
 * 궁합 점수와 총평. 궁합에서 사람들이 제일 먼저 보는 것이다.
 *
 * 점수 숫자와 게이지는 궁합 유료 항목이라 `scoreVisible` 이 거짓이면 그리지 않는다.
 * 제목·등급·총평은 값에 상관없이 그린다.
 */
export function MatchHero({
  profile,
  t,
  scoreVisible = true,
}: {
  profile: MatchProfile;
  t: T;
  scoreVisible?: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-[var(--color-line)] bg-gradient-to-b from-[var(--color-card)] to-[var(--color-ink-soft)]">
      <div className="p-7 text-center">
        <p className="font-display text-[11px] tracking-[0.35em] text-[var(--color-gold)]/70">
          {t.heroEyebrow}
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold text-[var(--color-gold-soft)]">
          {profile.title}
        </h2>

        {scoreVisible && (
          <div className="mt-6 flex items-baseline justify-center gap-1">
            <span className="font-display text-6xl font-bold tabular-nums text-[var(--color-gold)]">
              {profile.score}
            </span>
            <span className="text-[15px] text-[var(--color-muted)]">{t.points}</span>
          </div>
        )}
        <p className="mt-2 font-display text-[17px] font-bold">{profile.grade}</p>

        {scoreVisible && (
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-[var(--color-line)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--color-split)] via-[var(--color-majority)] to-[var(--color-consensus)]"
              style={{ width: `${profile.score}%` }}
            />
          </div>
        )}
      </div>

      <div className="border-t border-[var(--color-line)] px-6 py-5">
        <p className="text-[15px] leading-relaxed">{profile.summary}</p>
      </div>
    </section>
  );
}

/**
 * 결제 전의 궁합 상단.
 *
 * 궁합은 점수부터 유료라 숫자를 비워 둔다. 자리를 그대로 남겨 두어야 여기에
 * 무엇이 올지 짐작이 된다. 계산은 이미 끝났으므로 값을 흐리게 그려 두는
 * 식으로 새지 않게, 아무 값도 넘기지 않는다.
 */
export function LockedMatchHero({ t }: { t: T }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-[var(--color-line)] bg-gradient-to-b from-[var(--color-card)] to-[var(--color-ink-soft)]">
      <div className="p-7 text-center">
        <p className="font-display text-[11px] tracking-[0.35em] text-[var(--color-gold)]/70">
          {t.lockedEyebrow}
        </p>
        <div className="mt-6 flex items-baseline justify-center gap-1">
          <span className="font-display text-6xl font-bold text-[var(--color-gold)]/40">
            ??
          </span>
          <span className="text-[15px] text-[var(--color-muted)]">{t.points}</span>
        </div>
        <p className="mt-2 text-[14px] text-[var(--color-muted)]">{t.lockedNote}</p>
        <div className="mt-5 h-2 rounded-full bg-[var(--color-line)]" />
      </div>
    </section>
  );
}

/** 두 사람이 각각 어떤 사람인지 나란히 보여준다. */
export function PeopleStrip({ profile }: { profile: MatchProfile }) {
  return (
    <section className="mt-6 grid grid-cols-2 gap-3">
      {profile.people.map((p) => (
        <div
          key={p.name}
          className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
        >
          <p className="text-[12px] text-[var(--color-muted)]">{p.name}</p>
          <p className="mt-1 font-display text-[17px] font-bold text-[var(--color-gold-soft)]">
            {p.typeName}
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-text)]/85">
            {p.line}
          </p>
        </div>
      ))}
    </section>
  );
}

/** 관계를 오래 끌고 가기 위한 조언만 모아둔다. */
export function AdvicePanel({ items, t }: { items: string[]; t: T }) {
  if (items.length === 0) return null;

  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold">{t.adviceTitle}</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.adviceIntro}
      </p>
      <ol className="mt-4 space-y-2.5">
        {items.map((a, i) => (
          <li
            key={a}
            className="flex gap-3 rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 px-4 py-3.5"
          >
            <span className="font-display text-[15px] font-bold text-[var(--color-gold)]">
              {i + 1}
            </span>
            <span className="text-[14px] leading-relaxed">{a}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
