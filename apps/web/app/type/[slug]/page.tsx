import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { TYPE_NAMES, domainCopy, emblemFor } from "@crossfate/narrate";

import { TypeArt } from "@/components/TypeArt";
import { hasTypeArt } from "@/lib/typeArt";

/** 이름을 주소에 넣을 수 있는 형태로 바꾼다. */
function toSlug(name: string): string {
  return encodeURIComponent(name.replace(/\s+/g, "-"));
}

function fromSlug(slug: string): string {
  return decodeURIComponent(slug).replace(/-/g, " ");
}

/** 이름으로 축 조합을 되찾는다. */
function findByName(name: string) {
  const entry = Object.entries(TYPE_NAMES).find(([, t]) => t.name === name);
  if (!entry) return null;

  const [key, type] = entry;
  const [temperament, wealth, relation, work, timing] = key.split("-");
  return { key, type, temperament, wealth, relation, work, timing };
}

export function generateStaticParams() {
  return Object.values(TYPE_NAMES).map((t) => ({ slug: toSlug(t.name) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const found = findByName(fromSlug(slug));
  if (!found) return { title: "찾을 수 없는 유형 - 교차운세" };

  return {
    title: `${found.type.name} - 교차운세 유형`,
    description: `${found.type.blurb}. ${found.type.name} 유형의 성격과 재물운, 애정운, 직업운을 정리했습니다.`,
  };
}

const DOMAIN_ORDER = [
  { id: "A" as const, pick: "temperament" as const, positive: "발산" },
  { id: "B" as const, pick: "wealth" as const, positive: "순환" },
  { id: "C" as const, pick: "relation" as const, positive: "속전" },
  { id: "D" as const, pick: "work" as const, positive: "확장" },
  { id: "E" as const, pick: "timing" as const, positive: "만기" },
];

export default async function TypePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const found = findByName(fromSlug(slug));
  if (!found) notFound();

  // 축 방향이 정해져 있으므로 그 유형이 받게 될 문단을 그대로 보여준다.
  const sections = DOMAIN_ORDER.map((d) => {
    const side = found[d.pick] === d.positive ? 1 : -1;
    return { id: d.id, copy: domainCopy(d.id, side) };
  });

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <Link
        href="/"
        className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70"
      >
        CROSSFATE
      </Link>

      <p className="mt-4 text-[13px] text-[var(--color-muted)]">교차운세 유형</p>

      <div className="mt-5 flex justify-center">
        <TypeArt
          art={found.type.art}
          spec={emblemFor(found.key)}
          name={found.type.name}
          size={180}
          available={hasTypeArt(found.type.art)}
        />
      </div>

      <h1 className="mt-4 text-center font-display text-4xl font-bold text-[var(--color-gold-soft)]">
        {found.type.name}
      </h1>
      <p className="mt-3 text-center text-[16px] leading-relaxed">{found.type.blurb}</p>
      {/* 한 줄 설명만으로는 어떤 사람인지 잘 안 떠오른다. 장면을 붙인다. */}
      <p className="mt-2 text-center text-[14px] leading-relaxed text-[var(--color-muted)]">
        {found.type.scene}
      </p>

      {sections.map((s) => (
        <section key={s.id} className="mt-12">
          <h2 className="font-display text-2xl font-bold text-[var(--color-gold-soft)]">
            {s.copy.title}
          </h2>
          <p className="mt-4 text-[17px] font-semibold leading-relaxed">
            {s.copy.headline}
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-text)]/90">
            {s.copy.copy}
          </p>
          <ul className="mt-5 space-y-2.5">
            {s.copy.points.map((p) => (
              <li
                key={p}
                className="flex gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3"
              >
                <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
                <span className="text-[14px] leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {/* 이 페이지는 유형의 큰 틀만 보여준다. 개인 결과는 훨씬 잘게 갈린다. */}
      <section className="mt-12 rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 p-5">
        <p className="text-[15px] leading-relaxed">
          여기 적힌 것은 {found.type.name} 유형의 큰 틀입니다. 생년월일을 넣으면
          같은 유형 안에서도 사람마다 다르게 갈리는 부분까지 나옵니다. 인생의
          흐름과 행운의 색도 함께 봅니다.
        </p>
        <Link
          href="/birth"
          className="mt-4 flex h-12 items-center justify-center rounded-full bg-[var(--color-gold)] text-[15px] font-semibold text-[var(--color-ink)]"
        >
          내 유형 확인하기
        </Link>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">다른 유형</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {Object.values(TYPE_NAMES)
            .filter((t) => t.name !== found.type.name)
            .slice(0, 8)
            .map((t) => (
              <li key={t.name}>
                <Link
                  href={`/type/${toSlug(t.name)}`}
                  className="block h-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
                >
                  <p className="font-display text-[14px] font-bold text-[var(--color-gold-soft)]">
                    {t.name}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--color-muted)]">
                    {t.blurb}
                  </p>
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </main>
  );
}
