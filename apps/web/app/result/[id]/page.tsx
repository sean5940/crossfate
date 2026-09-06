import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DOMAINS, axesOfDomain, crossRead, sortByInterest } from "@crossfate/axes";
import { SYSTEM_LABELS, computeAll } from "@crossfate/engines";

import { AxisCard } from "@/components/AxisCard";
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
  const ranked = sortByInterest(cross.verdicts);

  const who = stored.nickname ? `${stored.nickname}님` : "당신";

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        CROSSFATE
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold">
        {who}을 네 체계가 이렇게 읽습니다
      </h1>

      {/* 각 체계가 무엇을 봤는지부터 밝힌다. 근거 없이 판정만 내밀지 않는다. */}
      <section className="mt-6 space-y-2">
        {(["saju", "thai", "western", "numerology"] as const).map((s) => (
          <div
            key={s}
            className="flex items-baseline gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-2.5"
          >
            <span className="w-20 shrink-0 text-[12px] text-[var(--color-muted)]">
              {SYSTEM_LABELS[s]}
            </span>
            <span className="text-[13px] text-[var(--color-text)]">
              {readings[s].summary}
            </span>
          </div>
        ))}
      </section>

      {!stored.input.time && (
        <p className="mt-4 rounded-xl border border-[var(--color-majority)]/30 bg-[var(--color-majority)]/10 px-4 py-3 text-[12px] leading-relaxed text-[var(--color-majority)]">
          태어난 시간을 넣지 않아 상승궁과 시주가 빠졌습니다. 그만큼 판정의
          근거가 얕습니다.
        </p>
      )}

      {/* 갈림이 이 서비스가 팔려는 것이다. 맨 위에 세운다. */}
      {cross.splits.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">
            여기서 갈립니다
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            {cross.splits.length}개 축에서 체계들의 판단이 엇갈렸습니다. 어느 쪽이
            맞다고 말하지 않고, 무엇이 어떻게 갈렸는지 그대로 보여드립니다.
          </p>
          <div className="mt-5 space-y-3">
            {cross.splits.map((v) => (
              <AxisCard key={v.axis.id} verdict={v} />
            ))}
          </div>
        </section>
      )}

      {cross.consensus.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">
            네 체계가 같은 말을 합니다
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            서로 다른 전통에서 출발했는데 같은 결론에 닿은 {cross.consensus.length}개
            축입니다.
          </p>
          <div className="mt-5 space-y-3">
            {cross.consensus.map((v) => (
              <AxisCard key={v.axis.id} verdict={v} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">영역별로 보기</h2>
        {DOMAINS.map((domain) => {
          const ids = new Set(axesOfDomain(domain.id).map((a) => a.id));
          const verdicts = ranked.filter((v) => ids.has(v.axis.id));
          if (verdicts.length === 0) return null;

          return (
            <div key={domain.id} className="mt-8">
              <h3 className="font-display text-xl font-bold text-[var(--color-gold-soft)]">
                {domain.label}
              </h3>
              <p className="mt-1 text-[13px] text-[var(--color-muted)]">
                {domain.blurb}
              </p>
              <div className="mt-4 space-y-3">
                {verdicts.map((v) => (
                  <AxisCard key={v.axis.id} verdict={v} />
                ))}
              </div>
            </div>
          );
        })}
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
