import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { narrateMatch } from "@crossfate/narrate";

import { MatchCard } from "@/components/MatchCard";
import { getMatch, getReading } from "@/lib/store";

export const metadata: Metadata = {
  title: "궁합 결과 - 교차운세",
  robots: { index: false, follow: false },
};

/** 종합 점수를 한 줄 문장으로 옮긴다. */
function overallLine(score: number, splitCount: number): string {
  if (splitCount > 0) {
    return `${splitCount}개 축에서 체계들의 판단이 엇갈렸습니다`;
  }
  if (score >= 1) return "체계들이 대체로 잘 맞는다고 봅니다";
  if (score <= -1) return "체계들이 대체로 조심하라고 봅니다";
  return "체계들이 무난하다고 봅니다";
}

export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const match = await getMatch(id);
  if (!match) notFound();

  const [a, b] = await Promise.all([getReading(match.a), getReading(match.b)]);
  if (!a || !b) notFound();

  const crossA = crossRead(computeAll(a.input));
  const crossB = crossRead(computeAll(b.input));
  const result = matchRead(crossA, crossB);

  const nameA = a.nickname ?? "먼저 본 사람";
  const nameB = b.nickname ?? "나중에 본 사람";

  const scored = result.verdicts.filter((v) => v.scored);
  const contextual = result.verdicts.filter((v) => !v.scored);

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        교차 궁합
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold">
        {nameA} <span className="text-[var(--color-muted)]">x</span> {nameB}
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-text)]">
        {overallLine(result.overall, result.splits.length)}
      </p>

      {result.splits.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">여기서 갈립니다</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            체계마다 다르게 보는 지점입니다. 어느 쪽이 맞다고 말하지 않습니다.
          </p>
          <div className="mt-5 space-y-3">
            {result.splits.map((v) => (
              <MatchCard key={v.def.id} item={narrateMatch(v)} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">여섯 축으로 보기</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
          기질은 서로 달라야 좋고, 가치관은 같아야 좋습니다. 축마다 그 기준이
          다르다는 걸 함께 적었습니다.
        </p>
        <div className="mt-5 space-y-3">
          {scored.map((v) => (
            <MatchCard key={v.def.id} item={narrateMatch(v)} />
          ))}
        </div>
      </section>

      {contextual.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">
            좋고 나쁨을 말하지 않는 축
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            점수를 매기는 대신 두 사람이 어떤 모양으로 같이 가는지만 보여드립니다.
          </p>
          <div className="mt-5 space-y-3">
            {contextual.map((v) => (
              <MatchCard key={v.def.id} item={narrateMatch(v)} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-14 flex gap-2">
        <Link
          href={`/result/${match.a}`}
          className="flex h-12 flex-1 items-center justify-center rounded-full border border-[var(--color-line)] text-[14px] font-semibold"
        >
          {nameA} 결과
        </Link>
        <Link
          href={`/result/${match.b}`}
          className="flex h-12 flex-1 items-center justify-center rounded-full border border-[var(--color-line)] text-[14px] font-semibold"
        >
          {nameB} 결과
        </Link>
      </div>
    </main>
  );
}
