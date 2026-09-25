import type {
  LifeChapter,
  LuckChapter,
  LuckyItems,
  Profile,
} from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";
import { rich } from "@/i18n/rich";

import { TypeArt } from "./TypeArt";

type T = UiMessages["fortune"];

/** 결과의 첫 화면. 정체성과 타고난 기운을 먼저 준다. */
export function ProfileHero({
  profile,
  lucky,
  artAvailable,
  t,
}: {
  profile: Profile;
  lucky: LuckyItems;
  artAvailable: boolean;
  t: T;
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-[var(--color-line)] bg-gradient-to-b from-[var(--color-card)] to-[var(--color-ink-soft)]">
      <div className="p-7">
        <p className="font-display text-[11px] tracking-[0.35em] text-[var(--color-gold)]/70">
          {t.heroEyebrow}
        </p>

        {/* 문양은 축 조합에서 나온다. 같은 유형이면 언제나 같은 모양이다. */}
        <div className="mt-5 flex justify-center">
          <TypeArt
            art={profile.typeArt}
            spec={profile.emblem}
            name={profile.typeName}
            size={170}
            available={artAvailable}
          />
        </div>

        <h2 className="mt-4 text-center font-display text-4xl font-bold leading-tight text-[var(--color-gold-soft)]">
          {profile.typeName}
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed">{profile.typeLine}</p>
      </div>

      {/* 태어난 요일과 지배 행성은 태국 점성술의 출발점이라 앞에 둔다. */}
      <div className="grid grid-cols-3 divide-x divide-[var(--color-line)] border-t border-[var(--color-line)]">
        <div className="px-4 py-4 text-center">
          <p className="text-[11px] text-[var(--color-muted)]">{t.birthDay}</p>
          <p className="mt-1 font-display text-[15px] font-bold">
            {lucky.dayLabel}
          </p>
        </div>
        <div className="px-4 py-4 text-center">
          <p className="text-[11px] text-[var(--color-muted)]">{t.planet}</p>
          <p className="mt-1 font-display text-[15px] font-bold">{lucky.planet}</p>
        </div>
        <div className="px-4 py-4 text-center">
          <p className="text-[11px] text-[var(--color-muted)]">{t.keyword}</p>
          <p className="mt-1 font-display text-[15px] font-bold">
            {lucky.keyword}
          </p>
        </div>
      </div>
    </section>
  );
}

/** 영역마다 성향이 얼마나 한쪽으로 뚜렷한지. */
export function StatBoard({ profile, t }: { profile: Profile; t: T }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-bold">{t.statsTitle}</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.statsIntro}
      </p>

      <ul className="mt-5 space-y-3">
        {profile.stats.map((s) => (
          <li
            key={s.domain}
            className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-[16px] font-bold">
                {s.label}
              </span>
              {s.mixed && (
                <span className="rounded-full bg-[var(--color-gold)]/12 px-2 py-0.5 text-[11px] text-[var(--color-gold)]">
                  {t.mixed}
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--color-line)]">
              <div
                className="h-full rounded-full bg-[var(--color-gold)]"
                style={{ width: `${Math.max(s.intensity, 4)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 사람들이 보는 나와 진짜 나. */
export function SeenVsReal({ profile, t }: { profile: Profile; t: T }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold">{t.seenRealTitle}</h2>
      <div className="mt-5 space-y-3">
        <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--color-muted)]">
            {t.seen}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed">{profile.seen}</p>
        </div>
        <div className="rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 p-5">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--color-gold)]">
            {t.real}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed">{profile.real}</p>
        </div>
      </div>
    </section>
  );
}

/** 인생을 네 구간으로 나눠 보여준다. */
export function LifeFlow({ chapters, t }: { chapters: LifeChapter[]; t: T }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold">{t.lifeTitle}</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.lifeIntro}
      </p>
      <ol className="mt-5 space-y-3">
        {chapters.map((c) => (
          <li
            key={c.stage}
            className="relative rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5 pl-6"
          >
            <span className="absolute left-0 top-5 bottom-5 w-[3px] rounded-full bg-[var(--color-gold)]/50" />
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[17px] font-bold text-[var(--color-gold-soft)]">
                {c.stage}
              </span>
              <span className="text-[11px] text-[var(--color-muted)]">
                {c.years}
              </span>
            </div>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed">
              {c.headline}
            </p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--color-text)]/85">
              {c.copy}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * 대운. 열 해 단위로 바뀌는 운의 흐름이다.
 *
 * 성별을 받았을 때만 나온다. 없으면 이 자리에 무엇이 빠졌는지 대신 적는다.
 */
export function LuckFlow({ chapters, t }: { chapters: LuckChapter[]; t: T }) {
  if (chapters.length === 0) {
    return (
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">{t.luckTitle}</h2>
        <p className="mt-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-4 text-[14px] leading-relaxed text-[var(--color-muted)]">
          {t.luckNoGender}
        </p>
      </section>
    );
  }

  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold">{t.luckTitle}</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.luckIntro}
      </p>
      <ol className="mt-5 space-y-2.5">
        {chapters.map((c) => (
          <li
            key={c.fromAge}
            className={`rounded-2xl border p-5 ${
              c.current
                ? "border-[var(--color-gold)]/40 bg-[var(--color-gold)]/8"
                : "border-[var(--color-line)] bg-[var(--color-card)]"
            }`}
          >
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[15px] font-bold tabular-nums text-[var(--color-gold-soft)]">
                {fmt(t.ageRange, { from: c.fromAge, to: c.toAge })}
              </span>
              {c.current && (
                <span className="rounded-full bg-[var(--color-gold)]/20 px-2 py-0.5 text-[11px] font-semibold text-[var(--color-gold)]">
                  {t.now}
                </span>
              )}
            </div>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed">
              {c.headline}
            </p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--color-text)]/85">
              {c.copy}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** 행운 요소. 운세에서 사람들이 실제로 챙겨가는 부분이다. */
export function LuckyPanel({ lucky, t }: { lucky: LuckyItems; t: T }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold">{t.luckyTitle}</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.luckyIntro}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[11px] text-[var(--color-muted)]">{t.luckyColor}</p>
          <div className="mt-2 flex items-center gap-2.5">
            <span
              className="h-6 w-6 shrink-0 rounded-full border border-white/15"
              style={{ background: lucky.colorHex }}
            />
            <span className="font-display text-[18px] font-bold">
              {lucky.color}
            </span>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[11px] text-[var(--color-muted)]">{t.avoidColor}</p>
          <p className="mt-2 font-display text-[18px] font-bold text-[var(--color-muted)]">
            {lucky.avoidColor}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[11px] text-[var(--color-muted)]">{t.luckyDirection}</p>
          <p className="mt-2 font-display text-[18px] font-bold">
            {lucky.direction}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[11px] text-[var(--color-muted)]">{t.luckyNumber}</p>
          <p className="mt-2 font-display text-[18px] font-bold tabular-nums">
            {lucky.number}
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
        <p className="text-[11px] text-[var(--color-muted)]">
          {fmt(t.thaiZodiac, { year: lucky.buddhistYear })}
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">
          {rich(fmt(t.thaiZodiacLine, { zodiac: lucky.zodiac, copy: lucky.zodiacCopy }), {
            b: (c) => (
              <span className="font-display font-bold text-[var(--color-gold-soft)]">{c}</span>
            ),
          })}
        </p>
      </div>
    </section>
  );
}
