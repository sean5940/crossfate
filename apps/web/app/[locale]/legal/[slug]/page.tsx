import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BUSINESS, LEGAL_DOCS, businessReady, findLegal } from "@/lib/legal";

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = findLegal(slug);
  if (!doc) return { title: "찾을 수 없는 페이지 - 교차운세" };

  return { title: `${doc.title} - 교차운세`, description: doc.description };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = findLegal(slug);
  if (!doc) notFound();

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <Link
        href="/"
        className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70"
      >
        CROSSFATE
      </Link>

      <h1 className="mt-4 font-display text-3xl font-bold">{doc.title}</h1>
      <p className="mt-2 text-[12px] text-[var(--color-muted)]">
        마지막 개정 {doc.updatedAt}
      </p>
      <p className="mt-5 text-[15px] leading-relaxed">{doc.intro}</p>

      <div className="mt-10 space-y-8">
        {doc.sections.map((s, i) => (
          <section key={s.heading}>
            <h2 className="font-display text-xl font-bold text-[var(--color-gold-soft)]">
              {i + 1}. {s.heading}
            </h2>
            <div className="mt-3 space-y-2.5">
              {s.paragraphs.map((p) => (
                <p
                  key={p}
                  className="text-[14px] leading-relaxed text-[var(--color-text)]/85"
                >
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* 사업자 정보가 아직 없다는 것을 숨기지 않는다. */}
      <section className="mt-12 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
        <h2 className="font-display text-[15px] font-bold">사업자 정보</h2>
        {businessReady() ? (
          <dl className="mt-3 space-y-1.5 text-[13px]">
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-[var(--color-muted)]">상호</dt>
              <dd>{BUSINESS.company}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-[var(--color-muted)]">대표</dt>
              <dd>{BUSINESS.representative}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-[var(--color-muted)]">
                사업자등록번호
              </dt>
              <dd>{BUSINESS.registrationNumber}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-[var(--color-muted)]">주소</dt>
              <dd>{BUSINESS.address}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-[var(--color-muted)]">문의</dt>
              <dd>{BUSINESS.email}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-3 text-[13px] leading-relaxed text-[var(--color-muted)]">
            아직 사업자 등록과 결제대행사 계약을 마치지 않았습니다. 그때까지는
            유료 리포트에 값을 받지 않고, 등록이 끝나면 이 자리에 상호와
            사업자등록번호와 문의 창구를 적습니다.
          </p>
        )}
      </section>

      <nav className="mt-10 flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
        {LEGAL_DOCS.filter((d) => d.slug !== slug).map((d) => (
          <Link
            key={d.slug}
            href={`/legal/${d.slug}`}
            className="text-[var(--color-gold)] underline underline-offset-4"
          >
            {d.title}
          </Link>
        ))}
      </nav>
    </main>
  );
}
