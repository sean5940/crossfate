import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import {
  FALLBACK_NAMES,
  PRODUCTS,
  buildMatchProfile,
  buildMatchReport,
  buildProfile,
} from "@crossfate/narrate";

import { unlockReport } from "@/app/actions";

import { MatchCard } from "@/components/MatchCard";
import {
  AdvicePanel,
  LockedMatchHero,
  MatchHero,
  PeopleStrip,
} from "@/components/MatchPanels";
import { Paywall } from "@/components/Paywall";
import { MatchReportView } from "@/components/PremiumReports";
import { findPurchase, paymentAdapter } from "@/lib/purchase";
import { getMatch, getReading } from "@/lib/store";

export const metadata: Metadata = {
  title: "궁합 결과 - 교차운세",
  robots: { index: false, follow: false },
};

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

  const nameA = a.nickname ?? FALLBACK_NAMES.first;
  const nameB = b.nickname ?? FALLBACK_NAMES.second;

  const readingsA = computeAll(a.input);
  const readingsB = computeAll(b.input);
  const crossA = crossRead(readingsA);
  const crossB = crossRead(readingsB);
  const reading = matchRead(crossA, crossB);

  const profile = buildMatchProfile(
    reading,
    { name: nameA, profile: buildProfile(crossA, a.nickname) },
    { name: nameB, profile: buildProfile(crossB, b.nickname) },
  );

  // 궁합은 점수부터 유료다(products.ts). 한 사람이 열면 같은 링크로 둘 다 본다.
  const purchase = await findPurchase("match-deep", id);
  const adapter = paymentAdapter();

  const header = (
    <>
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        교차 궁합
      </p>
      <h1 className="mt-3 mb-7 font-display text-2xl font-bold">
        {nameA} <span className="text-[var(--color-muted)]">x</span> {nameB}
      </h1>
    </>
  );

  const resultLinks = (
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
  );

  // 열기 전에는 두 사람이 각자 어떤 사람인지만 보여준다. 이건 각자의 무료
  // 결과에서 온 것이라 값을 받을 자리가 아니다.
  if (!purchase) {
    return (
      <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
        {header}
        <LockedMatchHero />
        <PeopleStrip profile={profile} />
        <Paywall
          product={PRODUCTS["match-deep"]}
          targetId={id}
          action={unlockReport}
          notice={adapter.notice}
          live={adapter.live}
        />
        {resultLinks}
      </main>
    );
  }

  // 연 뒤에만 상세 리포트를 계산한다. 열기 전 화면에서는 쓰지 않는다.
  const detail = buildMatchReport(
    [...profile.strengths, ...profile.ordinary, ...profile.frictions, ...profile.neutral],
    crossA,
    crossB,
    readingsA,
    readingsB,
    nameA,
    nameB,
  );

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      {header}

      <MatchHero profile={profile} />
      <PeopleStrip profile={profile} />

      {profile.strengths.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">잘 맞는 자리</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            애쓰지 않아도 잘 굴러가는 부분이에요.
          </p>
          <div className="mt-5 space-y-3">
            {profile.strengths.map((n) => (
              <MatchCard key={n.item.def.id} item={n} />
            ))}
          </div>
        </section>
      )}

      {profile.frictions.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">부딪히는 자리</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            둘이 자주 부딪히게 될 부분이에요.
          </p>
          <div className="mt-5 space-y-3">
            {profile.frictions.map((n) => (
              <MatchCard key={n.item.def.id} item={n} />
            ))}
          </div>
        </section>
      )}

      {profile.ordinary.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">
            크게 걸리지 않는 자리
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            당장 문제는 없지만 신경 안 쓰면 조금씩 쌓이는 부분이에요.
          </p>
          <div className="mt-5 space-y-3">
            {profile.ordinary.map((n) => (
              <MatchCard key={n.item.def.id} item={n} />
            ))}
          </div>
        </section>
      )}

      <AdvicePanel items={profile.advice} />

      {profile.neutral.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">
            좋고 나쁨이 없는 자리
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            맞고 안 맞고를 따질 수 없는 부분이에요. 둘이 어떻게 같이 가는지만
            보면 돼요.
          </p>
          <div className="mt-5 space-y-3">
            {profile.neutral.map((n) => (
              <MatchCard key={n.item.def.id} item={n} />
            ))}
          </div>
        </section>
      )}

      <MatchReportView report={detail} settled={purchase.settled} />

      {resultLinks}
    </main>
  );
}
