import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { crossRead } from "@crossfate/axes";
import { SYSTEM_LABELS, computeAll } from "@crossfate/engines";
import { buildProfile } from "@crossfate/narrate";

import { NarrativeCard } from "@/components/NarrativeCard";
import { ProfileHero, SeenVsReal, StatBoard } from "@/components/ProfileHero";
import { ShareBar } from "@/components/ShareBar";
import { getReading } from "@/lib/store";

/** 개인 결과는 검색에 잡히면 안 된다. 남의 결과가 색인되는 건 사고다. */
export const metadata: Metadata = {
  title: "내 교차 결과 - 교차운세",
  robots: { index: false, follow: false },
};

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stored = await getReading(id);
  if (!stored) notFound();

  const readings = computeAll(stored.input);
  const cross = crossRead(readings);
  const profile = buildProfile(cross, stored.nickname);

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        CROSSFATE
      </p>
      <h1 className="mt-3 mb-7 font-display text-2xl font-bold text-[var(--color-muted)]">
        네 체계가 읽은 결과
      </h1>

      <ProfileHero profile={profile} />

      {!stored.input.time && (
        <p className="mt-4 rounded-xl border border-[var(--color-majority)]/30 bg-[var(--color-majority)]/10 px-4 py-3 text-[12px] leading-relaxed text-[var(--color-majority)]">
          태어난 시간을 넣지 않아 상승궁과 시주가 빠졌습니다. 그만큼 판단의
          근거가 얕습니다.
        </p>
      )}

      <StatBoard profile={profile} />
      <SeenVsReal profile={profile} />

      {/* 갈림이 이 서비스가 파는 것이다. 능력치 다음 자리에 둔다. */}
      {profile.splits.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">여기서 갈립니다</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            {profile.splits.length}개 축에서 체계들의 판단이 엇갈렸습니다. 어느
            쪽이 맞다고 말하지 않고, 무엇이 어떻게 갈렸는지 그대로 보여드립니다.
          </p>
          <div className="mt-5 space-y-3">
            {profile.splits.map((s) => (
              <NarrativeCard key={s.verdict.axis.id} item={s} />
            ))}
          </div>
        </section>
      )}

      {profile.cautions.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">이건 조심하세요</h2>
          <ul className="mt-4 space-y-2.5">
            {profile.cautions.map((c) => (
              <li
                key={c}
                className="rounded-2xl border border-[var(--color-split)]/25 bg-[var(--color-split)]/5 px-4 py-3 text-[14px] leading-relaxed"
              >
                {c}
              </li>
            ))}
          </ul>
        </section>
      )}

      {profile.agreements.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">
            네 체계가 같은 말을 합니다
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            서로 다른 전통에서 출발했는데 같은 결론에 닿은 곳입니다. 여기는
            믿어도 됩니다.
          </p>
          <div className="mt-5 space-y-3">
            {profile.agreements.map((a) => (
              <NarrativeCard key={a.verdict.axis.id} item={a} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">영역별로 자세히</h2>
        {profile.byDomain.map((group) => (
          <div key={group.domain} className="mt-8">
            <h3 className="font-display text-xl font-bold text-[var(--color-gold-soft)]">
              {group.label}
            </h3>
            <p className="mt-1 text-[13px] text-[var(--color-muted)]">
              {group.blurb}
            </p>
            <div className="mt-4 space-y-3">
              {group.items.map((item) => (
                <NarrativeCard key={item.verdict.axis.id} item={item} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* 각 체계가 무엇을 봤는지는 맨 뒤에 둔다. 근거지 읽을거리가 아니다. */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">계산에 쓴 값</h2>
        <p className="mt-2 text-[13px] text-[var(--color-muted)]">
          위의 모든 판단이 이 네 줄에서 나왔습니다.
        </p>
        <div className="mt-4 space-y-2">
          {(["saju", "thai", "western", "numerology"] as const).map((s) => (
            <div
              key={s}
              className="flex items-baseline gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-2.5"
            >
              <span className="w-20 shrink-0 text-[12px] text-[var(--color-muted)]">
                {SYSTEM_LABELS[s]}
              </span>
              <span className="text-[13px]">{readings[s].summary}</span>
            </div>
          ))}
        </div>
      </section>

      <ShareBar readingId={id} />

      <div className="mt-8">
        <Link
          href={`/invite/${id}`}
          className="flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
        >
          궁합 보기
        </Link>
        <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
          링크를 보내면 상대는 생일만 넣으면 됩니다
        </p>
      </div>
    </main>
  );
}
