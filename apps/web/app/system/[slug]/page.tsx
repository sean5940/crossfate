import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { THAI_DAYS } from "@crossfate/engines";
import { withJosa } from "@crossfate/narrate";

import { SYSTEM_GUIDES, findGuide } from "@/lib/systemGuide";

/** 네 체계 모두 미리 만들어 둔다. 검색으로 들어오는 문이다. */
export function generateStaticParams() {
  return SYSTEM_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) return { title: "찾을 수 없는 페이지 - 교차운세" };

  return {
    // "사주이란", "사주을"이 나오지 않게 받침을 보고 조사를 고른다.
    title: `${withJosa(guide.name, "이란")} - 교차운세`,
    description: `${guide.tagline}. ${withJosa(guide.name, "을")} 어떻게 계산하는지, 무엇을 잘 보고 무엇을 못 보는지 적었어요.`,
  };
}

/** 태국 점성술 해설에는 요일 자료를 함께 싣는다. */
const THAI_ORDER = [
  "sun", "mon", "tue", "wed", "wedNight", "thu", "fri", "sat",
] as const;

export default async function SystemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <Link
        href="/"
        className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70"
      >
        CROSSFATE
      </Link>

      <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
        {withJosa(guide.name, "이란")}
      </h1>
      <p className="mt-2 text-[13px] text-[var(--color-muted)]">
        {guide.origin}에서 온 방식
      </p>

      <div className="mt-6 space-y-3">
        {guide.intro.map((p) => (
          <p key={p} className="text-[15px] leading-relaxed">
            {p}
          </p>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">어떻게 계산하나요</h2>
        <ol className="mt-5 space-y-3">
          {guide.how.map((h, i) => (
            <li
              key={h.step}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-[15px] font-bold text-[var(--color-gold)]">
                  {i + 1}
                </span>
                <p className="font-display text-[16px] font-bold text-[var(--color-gold-soft)]">
                  {h.step}
                </p>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-text)]/85">
                {h.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* 태국 점성술은 요일 자료 자체가 읽을거리다. */}
      {slug === "thai" && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">
            요일마다 정해진 것들
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            태국에서는 요일마다 지키는 별·색·방향이 따로 있어요. 중요한 날에
            자기 요일 색을 걸치는 관습도 있어요.
          </p>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--color-line)]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="bg-[var(--color-ink-soft)]">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">요일</th>
                  <th className="px-3 py-2.5 font-semibold">지키는 별</th>
                  <th className="px-3 py-2.5 font-semibold">행운의 색</th>
                  <th className="px-3 py-2.5 font-semibold">방향</th>
                  <th className="px-3 py-2.5 font-semibold">기운</th>
                </tr>
              </thead>
              <tbody>
                {THAI_ORDER.map((key) => {
                  const d = THAI_DAYS[key];
                  return (
                    <tr key={key} className="border-t border-[var(--color-line)]">
                      <td className="px-3 py-2.5 font-medium">{d.ko}</td>
                      <td className="px-3 py-2.5 text-[var(--color-muted)]">
                        {d.planetKo}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border border-white/15"
                            style={{ background: d.colorHex }}
                          />
                          <span className="text-[var(--color-muted)]">
                            {d.color}
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[var(--color-muted)]">
                        {d.direction}
                      </td>
                      <td className="px-3 py-2.5 text-[var(--color-muted)]">
                        {d.keyword}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-[var(--color-muted)]">
            수요일이 둘인 건 낮과 밤을 나눠 보기 때문이에요. 저녁 여섯 시부터
            새벽 여섯 시 사이에 태어났다면 밤 수요일로 봐요.
          </p>
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">잘 보는 것</h2>
        <ul className="mt-4 space-y-2.5">
          {guide.strengths.map((s) => (
            <li
              key={s}
              className="flex gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
            >
              <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
              <span className="text-[14px] leading-relaxed">{s}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 못 보는 것을 밝히지 않으면 과장이 된다. */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">보지 못하는 것</h2>
        <ul className="mt-4 space-y-2.5">
          {guide.limits.map((s) => (
            <li
              key={s}
              className="flex gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3.5"
            >
              <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-muted)]" />
              <span className="text-[14px] leading-relaxed text-[var(--color-text)]/80">
                {s}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 p-5">
        <p className="text-[11px] font-semibold tracking-wider text-[var(--color-gold)]">
          교차운세에서는
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">{guide.usage}</p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">다른 체계도 보기</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {SYSTEM_GUIDES.filter((g) => g.slug !== slug).map((g) => (
            <li key={g.slug}>
              <Link
                href={`/system/${g.slug}`}
                className="block h-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
              >
                <p className="font-display text-[15px] font-bold text-[var(--color-gold-soft)]">
                  {g.name}
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]">
                  {g.tagline}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Link
        href="/birth"
        className="mt-12 flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
      >
        네 가지로 내 운세 보기
      </Link>
    </main>
  );
}
