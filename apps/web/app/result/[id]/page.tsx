import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { crossRead } from "@crossfate/axes";
import { SYSTEM_LABELS, computeAll } from "@crossfate/engines";
import {
  PRODUCTS,
  buildLuckReport,
  buildProfile,
  lifeChapters,
  luckChapters,
  luckyItems,
  thisYearLine,
} from "@crossfate/narrate";

import { unlockReport } from "@/app/actions";

import { DomainSectionView } from "@/components/DomainSection";
import {
  LifeFlow,
  LuckFlow,
  LuckyPanel,
  ProfileHero,
  SeenVsReal,
  StatBoard,
} from "@/components/FortunePanels";
import { Paywall } from "@/components/Paywall";
import { LuckReportView } from "@/components/PremiumReports";
import { ShareBar } from "@/components/ShareBar";
import { findPurchase, paymentAdapter } from "@/lib/purchase";
import { getReading } from "@/lib/store";
import { hasTypeArt } from "@/lib/typeArt";

/** 개인 결과는 검색에 잡히면 안 된다. 남의 결과가 색인되는 건 사고다. */
export const metadata: Metadata = {
  title: "내 운세 결과 - 교차운세",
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
  const lucky = luckyItems(readings);
  const chapters = lifeChapters(readings);
  const luck = luckChapters(readings);

  // 유료 리포트는 성별을 받아 열 해 흐름을 계산할 수 있을 때만 존재한다.
  const luckReport = buildLuckReport(readings);
  const purchase = await findPurchase("luck-deep", id);
  const unlocked = purchase !== null;
  const adapter = paymentAdapter();

  // 성격, 재물, 애정, 직업 순으로 놓고 시기는 인생 흐름 뒤에 붙인다.
  const ordered = ["A", "B", "C", "D"]
    .map((d) => profile.sections.find((s) => s.domain === d))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const timing = profile.sections.find((s) => s.domain === "E");

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        CROSSFATE
      </p>
      <h1 className="mt-3 mb-7 font-display text-2xl font-bold text-[var(--color-muted)]">
        생년월일로 본 나의 운세
      </h1>

      <ProfileHero
        profile={profile}
        lucky={lucky}
        artAvailable={hasTypeArt(profile.typeArt)}
      />

      {!stored.input.time && (
        <p className="mt-4 rounded-xl border border-[var(--color-majority)]/30 bg-[var(--color-majority)]/10 px-4 py-3 text-[12px] leading-relaxed text-[var(--color-majority)]">
          태어난 시간을 넣지 않아서 일부 풀이가 대략적으로 나와요. 시간을 알면
          더 자세해져요.
        </p>
      )}

      <StatBoard profile={profile} />
      <SeenVsReal profile={profile} />

      {ordered.map((section) => (
        <DomainSectionView key={section.domain} section={section} />
      ))}

      <LifeFlow chapters={chapters} />
      <LuckFlow chapters={luck} />

      <section className="mt-10 rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 p-5">
        <p className="text-[11px] font-semibold tracking-wider text-[var(--color-gold)]">
          올해의 흐름
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">
          {thisYearLine(readings)}
        </p>
      </section>

      {timing && <DomainSectionView section={timing} />}

      {profile.cautions.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">이건 조심하세요</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            상황에 따라 정반대로 나오는 면이에요. 어떤 날은 이쪽이 나오고 어떤
            날은 저쪽이 나와요.
          </p>
          <ul className="mt-4 space-y-2.5">
            {profile.cautions.map((c) => (
              <li
                key={c.title}
                className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
              >
                <p className="text-[14px] font-semibold text-[var(--color-gold-soft)]">
                  {c.title}
                </p>
                <p className="mt-1.5 text-[14px] leading-relaxed">{c.body}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <LuckyPanel lucky={lucky} />

      {/* 열 해 흐름을 계산할 수 있을 때만 상세 리포트를 판다. 성별을 받지
          못했으면 팔 물건 자체가 없다. */}
      {luckReport &&
        (unlocked ? (
          <LuckReportView report={luckReport} settled={purchase?.settled ?? false} />
        ) : (
          <Paywall
            product={PRODUCTS["luck-deep"]}
            targetId={id}
            action={unlockReport}
            notice={adapter.notice}
            live={adapter.live}
          />
        ))}

      {/* 계산 근거는 맨 뒤에 접어둔다. 신뢰를 위한 것이지 읽을거리가 아니다. */}
      <details className="mt-12">
        <summary className="cursor-pointer list-none rounded-full border border-[var(--color-line)] px-4 py-2.5 text-center text-[13px] font-semibold text-[var(--color-muted)]">
          어떤 계산으로 나온 결과인가요
        </summary>
        <div className="mt-4 space-y-2">
          <p className="text-[13px] leading-relaxed text-[var(--color-muted)]">
            사주·태국 점성술·서양 점성술·수비학을 따로 계산해서 겹쳐 봤어요.
            한 가지로만 볼 때보다 한쪽으로 치우친 풀이가 줄어요.
          </p>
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
      </details>

      <ShareBar readingId={id} />

      <div className="mt-8">
        <Link
          href={`/invite/${id}`}
          className="flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
        >
          궁합 보러 가기
        </Link>
        <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
          링크를 보내면 상대는 생일만 넣으면 돼요 · 궁합 풀이 1,000원
        </p>
      </div>
    </main>
  );
}
