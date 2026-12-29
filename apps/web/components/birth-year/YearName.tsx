/** 해 이름의 뜻, 띠 동물 이야기, 지난 같은 이름의 해다. 해 소개 쪽(`/year`)의 한국어 판에만 있다. */
import type { JSX } from "react";

import { krGanji } from "@/components/date-tools/ganji-font";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { YearNameView } from "@/server/birth-year/year-name";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "./AgeIndex";

const TEXT = `${KR_BODY} max-w-[640px]`;
const LINK = `${KR_LABEL} inline-flex min-h-11 items-center underline decoration-1 underline-offset-4`;

/** 나무, 불, 흙, 쇠, 물 차례의 색이다. */
const SWATCHES = ["--kr-jjok", "--kr-hongwha", "--kr-chija", "--kr-mosi", "--kr-ottchil"] as const;
const CURRENT = "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)";

export function YearMeaning({ meaning, uxKey }: { meaning: YearNameView["meaning"]; uxKey: string }): JSX.Element {
  const { digits } = meaning;
  return (
    <section aria-labelledby="year-meaning" data-ux-key={uxKey} className={krGanji.variable}>
      <h2 id="year-meaning" className={KR_HEADLINE}>
        {meaning.title}
      </h2>
      <p data-cf-template="" className={`${TEXT} mt-2 mb-4`}>
        {meaning.lead}
      </p>
      <PatchGrid columns={1} className="min-[840px]:grid-cols-[repeat(2,minmax(0,1fr))]!">
        {meaning.letters.map(({ key, glyph, sound, label, text }) => (
          <Patch key={key} tone={key === "front" ? "kr-yeonchija" : "kr-yeonssuk"} weave>
            <div className="flex items-start gap-4">
              <span
                lang="zh-Hant"
                aria-hidden="true"
                className="w-[72px] shrink-0 text-center font-[family-name:var(--kr-font-ganji)] text-[64px] leading-[72px] font-bold"
              >
                {glyph}
              </span>
              <div className="min-w-0">
                <h3 className={KR_BRAND}>
                  <span className={`${KR_LABEL} mr-2 text-(--kr-text-muted)`}>{label}</span>
                  {sound}
                </h3>
                <p className={`${KR_BODY} mt-1`}>{text}</p>
              </div>
            </div>
          </Patch>
        ))}
      </PatchGrid>

      <h3 id="year-digits" className={`${KR_BRAND} mt-8`}>
        {digits.title}
      </h3>
      <p className={`${TEXT} mt-1 mb-3`}>{digits.text}</p>
      <table aria-labelledby="year-digits" className={`${TABLE_CLASS} max-w-[640px] table-fixed`}>
        <thead>
          <tr>
            <th scope="col" className={HEAD_CELL}>
              {digits.rows.color}
            </th>
            {digits.columns.map(({ name, current }, index) => (
              <th key={name} scope="col" className={`${HEAD_CELL} ${current ? CURRENT : ""}`}>
                <span
                  aria-hidden="true"
                  className="mb-1.5 block h-7 border border-(--kr-seam-line) dark:border-(--kr-ink-muted)"
                  style={{ backgroundColor: `var(${SWATCHES[index] ?? ""})` }}
                />
                {name}색
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(["digits", "stems"] as const).map((row) => (
            <tr key={row}>
              <th scope="row" className={BODY_CELL}>
                {digits.rows[row]}
              </th>
              {digits.columns.map((column) => (
                <td key={column.name} className={`${BODY_CELL} ${column.current ? `${CURRENT} font-bold!` : ""}`}>
                  {column[row].join("·")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${TEXT} mt-4`}>{meaning.pair}</p>
      {meaning.colorNote === null ? null : <p className={`${TEXT} mt-2`}>{meaning.colorNote}</p>}
    </section>
  );
}

/** 양에서 뿔 두 획과 꼬리를 떼면 왕이 남는다. 남는 획은 두 그림에서 자리까지 같다. */
const STAYING = ["M20 28H80", "M24 48H76", "M12 70H88", "M50 28V70"];
const FALLING = ["M34 8L42 22", "M66 8L58 22", "M50 76V98"];

function Strokes({ falling }: { falling: boolean }): JSX.Element {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" fill="none" strokeWidth="7" className="block h-auto w-full">
      {STAYING.map((d) => (
        <path key={d} d={d} stroke="var(--kr-text)" />
      ))}
      {falling ? FALLING.map((d) => <path key={d} d={d} stroke="var(--kr-hongwha)" strokeDasharray="5 3" />) : null}
    </svg>
  );
}

export function YearTale({ tale, uxKey }: { tale: NonNullable<YearNameView["tale"]>; uxKey: string }): JSX.Element {
  const { figure } = tale;
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-yeonssuk" weave uxKey={uxKey}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-5 min-[840px]:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 className={KR_HEADLINE}>{tale.title}</h2>
            <p className={`${TEXT} mt-2`}>{tale.text}</p>
          </div>
          <figure className="min-[840px]:row-span-2 min-[840px]:self-center">
            <div role="img" aria-label={figure.alt} className="flex items-start gap-3">
              {[figure.from, figure.to].map((name, index) => (
                <div key={name} className="contents">
                  {index === 0 ? null : <KrIcon name="next" size={24} className="mt-10 shrink-0" />}
                  <div className="w-[104px] min-w-0 text-center">
                    <Strokes falling={index === 0} />
                    <span className={`${KR_LABEL} mt-1 block`}>{name}</span>
                  </div>
                </div>
              ))}
            </div>
            <figcaption className={`${KR_LABEL} mt-2 text-(--kr-text-muted)`}>{figure.note}</figcaption>
          </figure>
          <p className={TEXT}>{tale.aside}</p>
        </div>
      </Patch>
    </PatchGrid>
  );
}

export function YearPast({ past, uxKey }: { past: NonNullable<YearNameView["past"]>; uxKey: string }): JSX.Element {
  return (
    <section aria-labelledby="year-past">
      <h2 id="year-past" className={KR_HEADLINE}>
        {past.title}
      </h2>
      <p className={`${TEXT} mt-2 mb-4`}>{past.lead}</p>
      <ol data-ux-key={uxKey} className="border-t-2 border-(--kr-text)">
        {past.years.map(({ year, events }) => (
          <li
            key={year}
            className="grid grid-cols-[76px_minmax(0,1fr)] gap-x-3 border-b border-(--kr-seam-line) py-4 dark:border-(--kr-ink-muted) min-[840px]:grid-cols-[120px_minmax(0,1fr)]"
          >
            <h3 className={`${KR_BRAND} whitespace-nowrap tabular-nums`}>{year}년</h3>
            <div className="grid gap-3">
              {events.map(({ name, text, links }) => (
                <div key={text}>
                  {name === undefined ? null : <h4 className={`${KR_BODY} font-bold`}>{name}</h4>}
                  <p className={TEXT}>{text}</p>
                  {links.map(({ label, href }) => (
                    <a key={href} href={href} target="_blank" rel="noopener" className={LINK}>
                      {label}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function YearSources({ sources, uxKey }: { sources: YearNameView["sources"]; uxKey: string }): JSX.Element {
  return (
    <section aria-labelledby="year-sources">
      <h2 id="year-sources" className={KR_BRAND}>
        {sources.title}
      </h2>
      <ul data-ux-key={uxKey} className="mt-1 flex flex-wrap gap-x-5">
        {sources.links.map(({ label, href }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener" className={LINK}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
