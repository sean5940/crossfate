import Link from "next/link";

const SYSTEMS = [
  { name: "사주", detail: "간지와 십신으로 영역별 힘을 봅니다" },
  { name: "태국 점성술", detail: "태어난 요일과 타크사 여덟 궁으로 봅니다" },
  { name: "서양 점성술", detail: "태양과 달, 상승궁 세 요소로 봅니다" },
  { name: "수비학", detail: "생명수와 재능수로 봅니다" },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col px-6 pt-16 sm:px-8 sm:pt-24">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        CROSSFATE
      </p>

      <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
        교차운세
        <span className="mt-3 block text-lg font-medium leading-snug text-[var(--color-muted)] sm:text-xl">
          네 체계가 한 사람을 읽습니다
        </span>
      </h1>

      <p className="mt-6 text-[17px] font-medium leading-relaxed">
        운세 사이트는 자기 체계가 틀렸다고 말하지 못합니다.
      </p>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
        태국 점성술 사이트가 &ldquo;사주로 보면 반대입니다&rdquo;라고 하면 자기 상품을
        부정하는 셈이니까요. 교차운세는 어느 체계에도 속하지 않아서 그 말을 할 수
        있습니다.
      </p>

      {/* 제품의 핵심을 문장이 아니라 구조로 먼저 보여준다. */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)]">
        <div className="border-b border-[var(--color-line)] px-5 py-3">
          <p className="text-[11px] tracking-widest text-[var(--color-muted)]">
            결과는 이렇게 나옵니다
          </p>
        </div>
        <div className="space-y-3 px-5 py-4 text-[13px]">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[var(--color-consensus)]/15 px-2 py-0.5 text-[11px] font-semibold text-[var(--color-consensus)]">
              일치
            </span>
            <span className="text-[var(--color-muted)]">
              에너지 방향 &mdash; 네 체계가 같은 말을 합니다
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[var(--color-split)]/15 px-2 py-0.5 text-[11px] font-semibold text-[var(--color-split)]">
              갈림
            </span>
            <span className="text-[var(--color-text)]">
              위험 감수 &mdash; 여기서 갈립니다
            </span>
          </div>
          <p className="pl-1 text-[12px] leading-relaxed text-[var(--color-muted)]/80">
            사주는 말리고 태국 점성술은 밀어줍니다. 왜 갈리는지, 각 체계가 무엇을
            근거로 그렇게 보는지 함께 보여드립니다.
          </p>
        </div>
      </div>

      <Link
        href="/birth"
        className="mt-8 flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
      >
        무료로 내 결과 보기
      </Link>
      <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
        회원가입 없이 바로 확인할 수 있어요
      </p>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold">어떤 체계를 쓰나요</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
          계산이 결정론적이고 외부 데이터 없이 검증할 수 있는 체계만 골랐습니다.
        </p>
        <ul className="mt-4 space-y-2.5">
          {SYSTEMS.map((s) => (
            <li
              key={s.name}
              className="rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3"
            >
              <p className="text-[15px] font-semibold">{s.name}</p>
              <p className="mt-0.5 text-[13px] text-[var(--color-muted)]">
                {s.detail}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">
          체계마다 잘 보는 영역이 다릅니다
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
          어떤 축은 네 체계가 다 말하지만, 어떤 축은 셋만 말합니다. 서양 점성술은
          태양과 달, 상승궁만으로는 시점을 말할 수 없어 시기 축에서 빠집니다.
          수비학은 수 하나로 갈등 대응을 가를 근거가 없어 그 축에서 빠집니다.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
          모든 축에 네 체계가 다 답을 내놓으면 그게 더 수상합니다. 그래서 어느
          체계가 침묵하는지도 화면에 그대로 적습니다.
        </p>
      </section>

      <Link
        href="/birth"
        className="mt-12 flex h-14 items-center justify-center rounded-full border border-[var(--color-gold)]/40 text-lg font-semibold text-[var(--color-gold)] transition-transform active:scale-[0.98]"
      >
        시작하기
      </Link>
    </main>
  );
}
