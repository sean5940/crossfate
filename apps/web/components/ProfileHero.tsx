import type { Profile } from "@crossfate/narrate";

/**
 * 결과의 첫 화면.
 *
 * 숫자를 먼저 보여주면 읽는 사람이 막힌다. 정체성과 한 문장을 먼저 주고,
 * 체계들이 얼마나 한목소리인지를 눈에 보이게 한다.
 */
export function ProfileHero({ profile }: { profile: Profile }) {
  return (
    <section className="rounded-3xl border border-[var(--color-line)] bg-gradient-to-b from-[var(--color-card)] to-[var(--color-ink-soft)] p-7">
      <p className="font-display text-[11px] tracking-[0.35em] text-[var(--color-gold)]/70">
        당신의 결
      </p>
      <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-[var(--color-gold-soft)]">
        {profile.typeName}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed">{profile.typeLine}</p>

      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <span className="text-[12px] text-[var(--color-muted)]">
            네 체계가 한목소리인 정도
          </span>
          <span className="font-display text-xl font-bold tabular-nums text-[var(--color-gold)]">
            {profile.agreementScore}
            <span className="ml-0.5 text-[12px] font-normal text-[var(--color-muted)]">
              점
            </span>
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--color-line)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--color-split)] via-[var(--color-majority)] to-[var(--color-consensus)]"
            style={{ width: `${Math.max(profile.agreementScore, 4)}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[var(--color-muted)]">
          점수가 낮을수록 체계들이 서로 다르게 봅니다. 낮다고 나쁜 게 아니라,
          한마디로 정리되지 않는 사람이라는 뜻입니다.
        </p>
      </div>
    </section>
  );
}

/** 대축 다섯 개를 능력치처럼 보여준다. */
export function StatBoard({ profile }: { profile: Profile }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-2xl font-bold">영역별 능력치</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
        막대가 길수록 그 영역에서 네 체계의 말이 모입니다. 짧은 영역이 당신을
        설명하기 어려운 자리예요.
      </p>

      <ul className="mt-5 space-y-3">
        {profile.stats.map((s) => (
          <li
            key={s.domain}
            className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
          >
            <div className="flex items-baseline justify-between">
              <span className="font-display text-[16px] font-bold">{s.label}</span>
              <span className="flex items-baseline gap-2 text-[12px] tabular-nums text-[var(--color-muted)]">
                <span>{s.agreement}점</span>
                {s.splitCount > 0 && (
                  <span className="rounded-full bg-[var(--color-split)]/15 px-2 py-0.5 text-[11px] text-[var(--color-split)]">
                    갈림 {s.splitCount}
                  </span>
                )}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--color-line)]">
              <div
                className="h-full rounded-full bg-[var(--color-gold)]"
                style={{ width: `${Math.max(s.agreement, 3)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--color-muted)]">
              가장 뚜렷한 축: {s.strongest}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 남들이 보는 나와 실제의 나를 나란히 세운다. */
export function SeenVsReal({ profile }: { profile: Profile }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold">
        일관된 나 vs 엇갈리는 나
      </h2>
      <div className="mt-5 space-y-3">
        <div className="rounded-2xl border border-[var(--color-consensus)]/30 bg-[var(--color-consensus)]/8 p-5">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--color-consensus)]">
            네 체계가 입을 모으는 면
          </p>
          <p className="mt-2 text-[15px] leading-relaxed">{profile.seen}</p>
        </div>
        <div className="rounded-2xl border border-[var(--color-split)]/30 bg-[var(--color-split)]/8 p-5">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--color-split)]">
            체계마다 다르게 보는 면
          </p>
          <p className="mt-2 text-[15px] leading-relaxed">{profile.real}</p>
        </div>
      </div>
    </section>
  );
}
