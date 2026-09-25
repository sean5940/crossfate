import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { withJosa } from "@crossfate/narrate";

import {
  COMPARE_GUIDES,
  compareNames,
  findCompare,
} from "@/lib/compareGuide";

export function generateStaticParams() {
  return COMPARE_GUIDES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = findCompare(slug);
  if (!guide) return { title: "찾을 수 없는 페이지 - 교차운세" };

  const { left, right } = compareNames(guide);
  // "태국 점성술와", "수비학가"가 나오지 않게 받침을 보고 조사를 고른다.
  return {
    title: `${withJosa(left, "과")} ${right}, 무엇이 다른가 - 교차운세`,
    description: `${guide.tagline}. ${withJosa(left, "과")} ${withJosa(right, "이")} 각각 무엇을 잘 보고 무엇을 못 보는지, 함께 보면 무엇이 나오는지 적었어요.`,
  };
}

export default async function ComparePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = findCompare(slug);
  if (!guide) notFound();

  const { left, right } = compareNames(guide);

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <Link
        href="/"
        className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70"
      >
        CROSSFATE
      </Link>

      <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">
        {withJosa(left, "과")} {right},
        <span className="mt-1 block">무엇이 다른가</span>
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
        {guide.tagline}
      </p>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">근본적인 차이</h2>
        <div className="mt-4 space-y-3">
          {guide.difference.map((p) => (
            <p key={p} className="text-[15px] leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">한눈에 견주기</h2>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--color-line)]">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="bg-[var(--color-ink-soft)]">
              <tr>
                <th className="px-3 py-2.5 font-semibold" />
                <th className="px-3 py-2.5 font-semibold text-[var(--color-gold-soft)]">
                  {left}
                </th>
                <th className="px-3 py-2.5 font-semibold text-[var(--color-gold-soft)]">
                  {right}
                </th>
              </tr>
            </thead>
            <tbody>
              {guide.table.map((row) => (
                <tr key={row.aspect} className="border-t border-[var(--color-line)]">
                  <td className="px-3 py-2.5 font-medium">{row.aspect}</td>
                  <td className="px-3 py-2.5 text-[var(--color-muted)]">
                    {row.left}
                  </td>
                  <td className="px-3 py-2.5 text-[var(--color-muted)]">
                    {row.right}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">언제 어느 쪽인가</h2>
        <div className="mt-5 space-y-3">
          <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
            <p className="font-display text-[16px] font-bold text-[var(--color-gold-soft)]">
              {left}
            </p>
            <p className="mt-2 text-[14px] leading-relaxed">{guide.whenLeft}</p>
            <Link
              href={`/system/${guide.left}`}
              className="mt-2.5 inline-block text-[12px] font-semibold text-[var(--color-gold)]"
            >
              {left} 자세히 보기
            </Link>
          </div>
          <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
            <p className="font-display text-[16px] font-bold text-[var(--color-gold-soft)]">
              {right}
            </p>
            <p className="mt-2 text-[14px] leading-relaxed">{guide.whenRight}</p>
            <Link
              href={`/system/${guide.right}`}
              className="mt-2.5 inline-block text-[12px] font-semibold text-[var(--color-gold)]"
            >
              {right} 자세히 보기
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 p-5">
        <p className="text-[11px] font-semibold tracking-wider text-[var(--color-gold)]">
          함께 보면
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">{guide.together}</p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">다른 비교도 보기</h2>
        <ul className="mt-4 space-y-2.5">
          {COMPARE_GUIDES.filter((c) => c.slug !== slug).map((c) => {
            const n = compareNames(c);
            return (
              <li key={c.slug}>
                <Link
                  href={`/compare/${c.slug}`}
                  className="block rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
                >
                  <p className="font-display text-[15px] font-bold text-[var(--color-gold-soft)]">
                    {n.left} vs {n.right}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]">
                    {c.tagline}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <Link
        href="/birth"
        className="mt-12 flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
      >
        네 가지로 한 번에 보기
      </Link>
    </main>
  );
}
