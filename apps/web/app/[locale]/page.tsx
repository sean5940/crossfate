import type { Metadata } from "next";
import Link from "next/link";

import { FAQ, faqJsonLd } from "@/lib/faq";
import { SYSTEM_GUIDES } from "@/lib/systemGuide";

export const metadata: Metadata = {
  title: "교차운세 - 생년월일로 보는 무료 운세",
  description:
    "사주, 태국 점성술, 서양 점성술, 수비학 네 가지로 함께 봅니다. 타고난 성격과 재물운, 애정운, 직업운, 인생의 흐름과 행운의 색까지. 회원가입 없이 무료로 확인하세요.",
  openGraph: {
    title: "교차운세 - 생년월일로 보는 무료 운세",
    description:
      "사주만 보면 놓치는 게 있어요. 네 가지를 겹쳐 보는 무료 운세.",
    type: "website",
  },
};

/** 결과에서 무엇을 받는지 먼저 보여준다. */
const WHAT_YOU_GET = [
  { title: "타고난 성격", detail: "사람들 앞에서와 혼자 있을 때 어떤지" },
  { title: "재물운", detail: "돈을 어떻게 벌고 어디서 새는지" },
  { title: "애정운", detail: "연애할 때 어느 정도 거리가 편한지" },
  { title: "직업운", detail: "어떤 일에서 인정받는지" },
  { title: "인생의 흐름", detail: "초년부터 말년까지 열 해 단위로" },
  { title: "행운의 색과 방향", detail: "면접이나 첫 만남 날 챙길 것" },
];

/**
 * 체계 소개는 해설 페이지와 같은 곳에서 가져온다. 두 벌로 두면 한쪽만
 * 고치는 일이 생긴다. 랜딩에는 첫 문단만 싣는다.
 */
const SYSTEMS = SYSTEM_GUIDES.map((g) => ({
  slug: g.slug,
  name: g.name,
  origin: g.origin,
  detail: g.intro[0]!,
}));

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col px-6 pt-16 sm:px-8 sm:pt-24">
      {/* 검색엔진이 문답을 그대로 읽을 수 있게 구조화해 둔다. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd()) }}
      />

      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        CROSSFATE
      </p>

      <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
        교차운세
        <span className="mt-3 block text-lg font-medium leading-snug text-[var(--color-muted)] sm:text-xl">
          생년월일로 보는 무료 운세
        </span>
      </h1>

      <p className="mt-6 text-[17px] font-medium leading-relaxed">
        사주만 보면 놓치는 게 있어요.
      </p>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
        사주는 때를 잘 보고 별자리는 겉모습을 잘 봐요. 교차운세는 사주·태국
        점성술·서양 점성술·수비학 네 가지를 한 번에 계산해서 겹쳐 봐요.
      </p>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">무엇을 알려주나요</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {WHAT_YOU_GET.map((item) => (
            <li
              key={item.title}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
            >
              <p className="font-display text-[15px] font-bold text-[var(--color-gold-soft)]">
                {item.title}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <Link
        href="/birth"
        className="mt-8 flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
      >
        무료로 내 운세 보기
      </Link>
      <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
        회원가입 없이 바로 확인할 수 있어요
      </p>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold">
          왜 네 가지로 보나요
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
          운세 사이트는 대개 한 가지 방식만 써요. 그런데 방식마다 잘 보는 게
          달라요. 사주는 언제 무슨 일이 생기는지를 자세히 보고 태국 점성술은
          타고난 기질과 당장 쓸 수 있는 조언에 강해요. 서양 점성술은 남들 눈에
          비치는 모습을 잘 짚고 수비학은 인생의 큰 방향을 봐요.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
          네 가지가 같은 말을 하면 그건 확실한 성향이에요. 말이 엇갈리면
          상황에 따라 다르게 나오는 면이고요. 교차운세는 엇갈리는 것까지 결과에
          그대로 보여 줘요.
        </p>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">어떤 체계를 쓰나요</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
          계산 방법이 정해져 있어서 근거를 보여 줄 수 있는 것만 골랐어요.
        </p>
        <ul className="mt-5 space-y-3">
          {SYSTEMS.map((s) => (
            <li key={s.name}>
              <Link
                href={`/system/${s.slug}`}
                className="block rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
              >
                <div className="flex items-baseline gap-2">
                  <p className="font-display text-[17px] font-bold text-[var(--color-gold-soft)]">
                    {s.name}
                  </p>
                  <span className="text-[11px] text-[var(--color-muted)]">
                    {s.origin}
                  </span>
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-text)]/85">
                  {s.detail}
                </p>
                <p className="mt-2.5 text-[12px] font-semibold text-[var(--color-gold)]">
                  {s.name} 자세히 보기
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">연인 궁합도 봅니다</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
          내 결과를 본 뒤 링크를 보내면 상대는 생년월일만 넣으면 돼요. 궁합
          점수와 잘 맞는 데, 부딪히는 데까지 1,000원이에요. 한 사람이 열면 같은
          링크로 둘 다 볼 수 있어요.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
          궁합은 무조건 비슷하다고 좋은 게 아니에요. 누가 앞에 설지는 서로
          달라야 편하고 돈 쓰는 기준은 같아야 편해요. 궁합 결과에는 항목마다
          같을수록 좋은 건지 다를수록 좋은 건지 함께 적어 둬요.
        </p>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">자주 묻는 질문</h2>
        <div className="mt-4 space-y-2.5">
          {FAQ.map((item) => (
            <details
              key={item.q}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
            >
              <summary className="cursor-pointer list-none text-[15px] font-semibold">
                {item.q}
              </summary>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--color-text)]/85">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <Link
        href="/birth"
        className="mt-14 flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
      >
        내 운세 무료로 보기
      </Link>
    </main>
  );
}
