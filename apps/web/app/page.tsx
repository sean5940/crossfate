import type { Metadata } from "next";
import Link from "next/link";

import { FAQ, faqJsonLd } from "@/lib/faq";

export const metadata: Metadata = {
  title: "교차운세 - 생년월일로 보는 무료 운세",
  description:
    "사주, 태국 점성술, 서양 점성술, 수비학 네 가지로 함께 봅니다. 타고난 성격과 재물운, 애정운, 직업운, 인생의 흐름과 행운의 색까지. 회원가입 없이 무료로 확인하세요.",
  openGraph: {
    title: "교차운세 - 생년월일로 보는 무료 운세",
    description:
      "한 가지로만 보면 놓치는 게 있습니다. 네 가지 전통으로 함께 보는 무료 운세.",
    type: "website",
  },
};

/** 결과에서 무엇을 받는지 먼저 보여준다. */
const WHAT_YOU_GET = [
  { title: "타고난 성격", detail: "기운이 어느 쪽으로 기울어 있는지" },
  { title: "재물운", detail: "돈이 어떻게 들어오고 어떻게 남는지" },
  { title: "애정운", detail: "사람과 어떤 거리에서 편안한지" },
  { title: "직업운", detail: "어떤 자리에서 실력이 제값을 받는지" },
  { title: "인생의 흐름", detail: "초년부터 말년까지, 열 해 단위로" },
  { title: "행운의 색과 방향", detail: "중요한 날에 참고할 것들" },
];

const SYSTEMS = [
  {
    name: "사주",
    origin: "한국과 중국",
    detail:
      "태어난 연월일시를 여덟 글자로 바꿔 봅니다. 그 글자들이 서로 돕고 누르는 관계에서 성격과 재물과 관계의 결이 나옵니다. 열 해 단위로 바뀌는 운의 흐름도 여기서 읽습니다.",
  },
  {
    name: "태국 점성술",
    origin: "태국",
    detail:
      "태어난 요일이 출발점입니다. 요일마다 지키는 별과 색과 방향이 정해져 있고, 여덟 자리에 그 요일들을 배치해 재물과 명예와 사람 관계를 봅니다. 수요일은 낮과 밤을 나눠 여덟 요일로 셉니다.",
  },
  {
    name: "서양 점성술",
    origin: "서양",
    detail:
      "태어난 순간 하늘에서 해와 달이 어디 있었는지, 동쪽 지평선에 무엇이 떠오르고 있었는지를 봅니다. 흔히 말하는 별자리는 이 중 해의 자리 하나입니다.",
  },
  {
    name: "수비학",
    origin: "서양",
    detail:
      "생년월일의 숫자를 모두 더해 한 자리로 줄입니다. 그 수가 인생의 방향을, 태어난 날의 수가 타고난 재능을 뜻한다고 봅니다.",
  },
];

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
        한 가지로만 보면 놓치는 게 있습니다.
      </p>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
        사주는 사주가 잘 보는 자리가 있고, 별자리는 별자리가 잘 보는 자리가
        있습니다. 교차운세는 네 가지 전통을 함께 돌려 겹쳐 읽습니다.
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
          운세 사이트는 대개 한 가지 방식만 씁니다. 그런데 체계마다 잘 보는
          영역이 다릅니다. 사주는 시기를 세밀하게 보고, 태국 점성술은 타고난
          기질과 실용적인 조언에 강합니다. 서양 점성술은 겉으로 드러나는 모습을
          잘 짚고, 수비학은 인생의 큰 방향을 봅니다.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
          네 가지가 같은 말을 하는 자리는 그만큼 뚜렷한 성향입니다. 엇갈리는
          자리는 상황에 따라 다른 얼굴이 나오는 부분이고요. 교차운세는 그
          차이까지 결과에 담습니다.
        </p>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">어떤 체계를 쓰나요</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
          계산이 분명하고 근거를 밝힐 수 있는 체계만 골랐습니다.
        </p>
        <ul className="mt-5 space-y-3">
          {SYSTEMS.map((s) => (
            <li
              key={s.name}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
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
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">연인 궁합도 봅니다</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
          내 결과를 본 뒤 링크를 보내면, 상대는 생년월일만 넣으면 됩니다. 두
          사람의 궁합이 점수와 함께 나오고, 잘 맞는 자리와 부딪히는 자리를
          나눠서 보여드립니다.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
          궁합에는 규칙이 하나 있습니다. 기질은 서로 달라야 좋고 가치관은 같아야
          좋습니다. 그 둘을 구분하지 않으면 판단이 통째로 어긋나요. 축마다 어느
          기준으로 봤는지 함께 적습니다.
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
