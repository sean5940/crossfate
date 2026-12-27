/**
 * 태어난 해 하나의 나이와 띠를 보는 쪽이다(`/age/<해>`). 답은 스크립트 없이 읽힌다.
 * 어느 해나 같은 문장에는 `data-cf-template` 을 단다. 시험이 나머지 문단이 여든 쪽에서 겹치지 않는지 본다.
 */
import type { JSX } from "react";

import { LinkActions } from "@/components/fortune-calendar/LinkActions";
import { LINK_ACTION_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { kitAlt } from "@/components/newyear/newyear-copy";
import { NewyearHeadPanel } from "@/components/newyear/NewyearHead";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { HWANGAP_ENTRY } from "@/content/hwangap/entry";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { AGE_PATH, ageYearPath, SAMJAE_PATH } from "@/lib/birth-year/years";
import { HWANGAP_PATH } from "@/lib/hwangap/paths";
import { birthMatchPath } from "@/lib/pair-match/href";
import { ageYearView } from "@/server/birth-year/age-year";
import { birthYearPack } from "@/server/birth-year/packs";
import { signFacts, turnRow } from "@/server/birth-year/view";
import { DDI_HANJA, ddiSlugOf, NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

import { AgeYearTool } from "./AgeYearTool";
import { BirthYearFrame, MoreLinks } from "./BirthYearFrame";
import { LifeScreen } from "./LifeScreen";

const key = (name: string) => `ux.birth_year.05.${name}`;

export function AgeYearSheet({ locale, year, now }: { locale: BirthYearLocale; year: number; now: Date }): JSX.Element {
  const view = ageYearView(locale, year, now);
  const { copy, rules } = birthYearPack(locale);
  const { ageYear } = copy;
  const { screen, care, same, korea, share } = view;
  const asset = kitAssetOfBranch(view.branch);
  const path = ageYearPath(year);
  return (
    <BirthYearFrame locale={locale} path={path}>
      <div data-cf-body="" className="grid grid-cols-[minmax(0,1fr)] gap-10">
        <div className="grid gap-[2px]">
          <NewyearHeadPanel
            title={view.title}
            subtitle={view.lead}
            asset={asset}
            alt={kitAlt(locale, "ddi", asset)}
            hanja={DDI_HANJA[view.branch] ?? ""}
            kind="ddi"
          />
          <h2 className="sr-only">{ageYear.agesTitle}</h2>
          <div data-ux-key={key("ages")} className="grid grid-cols-2 gap-[2px] outline-2 outline-(--kr-seam-line)">
            {view.ages.map((age, index) => (
              <Patch key={age.year} tone={index === 0 ? "kr-yeonchija" : "kr-saemosi"} weave className="px-4! pt-7!">
                <h3 className={KR_LABEL}>
                  {age.badge} {age.label}
                </h3>
                <div className={`${KR_DISPLAY} mt-1 tabular-nums`}>{age.full}</div>
                <div className={`${KR_LABEL} mt-1`}>{age.before}</div>
                <div className={`${KR_LABEL} mt-3 grid gap-1 border-t border-(--kr-seam-line) pt-3`}>
                  {[
                    [ageYear.counting, age.counting],
                    [ageYear.yearAge, age.yearAge],
                  ].map(([name, value]) => (
                    <div key={name} className="flex justify-between gap-2">
                      <span>{name}</span> <span className="font-bold tabular-nums">{value}</span>
                    </div>
                  ))}
                </div>
              </Patch>
            ))}
          </div>
          <dl
            data-ux-key={key("facts")}
            className="grid gap-[2px] outline-2 outline-(--kr-seam-line) min-[600px]:grid-cols-3"
          >
            {view.facts.map(({ key: name, name: label, value, note }) => (
              <Patch key={name} tone="kr-saemosi">
                <dt className={`${KR_LABEL} text-(--kr-text-muted)`}>{label}</dt>
                <dd>
                  <span className={`${KR_HEADLINE} block tabular-nums`}>{value}</span>{" "}
                  <span className={`${KR_BODY} mt-1 block`}>{note}</span>
                </dd>
              </Patch>
            ))}
          </dl>
        </div>

        <AgeYearTool
          locale={locale}
          title={ageYear.toolTitle}
          turn={view.turn}
          row={turnRow(locale, year)}
          signs={signFacts(locale, view.clock.thisYear)}
          offsetMinutes={rules.offsetMinutes}
          copy={{ tool: copy.tool, ribbon: copy.ribbon, weekdays: copy.weekdays, stageOrder: copy.stageOrder }}
        />

        <section aria-labelledby="age-screen">
          <h2 id="age-screen" className={KR_HEADLINE}>
            {screen.title}
          </h2>
          <p data-cf-template="" className={`${KR_BODY} mt-2 mb-5 max-w-[640px]`}>
            {ageYear.screen.lead}
          </p>
          <LifeScreen folds={screen.folds} asset={asset} alt={kitAlt(locale, "grid", asset)} uxKey={key("screen")} />
        </section>

        <PatchGrid columns={1}>
          <Patch tone="kr-yeonjjok" weave>
            <h2 className={KR_HEADLINE}>{care.title}</h2>
            <dl data-ux-key={key("care")} className="mt-3 grid gap-4 min-[1100px]:grid-cols-2">
              {care.items.map(({ key: name, name: label, text }) => (
                <div key={name}>
                  <dt className={KR_BRAND}>{label}</dt>
                  <dd className={`${KR_BODY} mt-1`}>{text}</dd>
                  {name === "checkup" ? (
                    <dd data-cf-template="" className={`${KR_CAPTION} mt-1`}>
                      {ageYear.care.checkupNote}
                    </dd>
                  ) : null}
                </div>
              ))}
            </dl>
          </Patch>
        </PatchGrid>

        <section aria-labelledby="age-same">
          <h2 id="age-same" className={KR_HEADLINE}>
            {same.title}
          </h2>
          <p data-ux-key={key("same_text")} className={`${KR_BODY} mt-2 mb-4 max-w-[640px]`}>
            {same.text}
          </p>
          <ul data-ux-key={key("same")} className="border-t-2 border-(--kr-text) tabular-nums">
            {same.rows.map(({ year: other, label, gap, age, linked }) => (
              <li key={other} className="grid min-h-12 grid-cols-[96px_1fr_auto] items-center gap-3 border-b border-(--kr-seam-line)">
                {linked ? (
                  <Link
                    href={publicPath(locale, ageYearPath(other))}
                    prefetch={false}
                    data-ux-key={key("to_same")}
                    className={`${KR_BRAND} flex min-h-12 items-center whitespace-nowrap underline decoration-1 underline-offset-4`}
                  >
                    {label}
                  </Link>
                ) : (
                  <span className={`${KR_BRAND} whitespace-nowrap`}>{label}</span>
                )}{" "}
                <span className={KR_LABEL}>{gap}</span> <span className={KR_LABEL}>{age}</span>
              </li>
            ))}
          </ul>
        </section>

        <PatchGrid columns={1}>
          <Patch tone="kr-saemosi" weave>
            <h2 className={KR_HEADLINE}>{korea.title}</h2>
            <ul data-ux-key={key("korea")} className="mt-3 grid gap-2">
              {korea.events.map((event) => (
                <li key={event} className={KR_BODY}>
                  {event}
                </li>
              ))}
            </ul>
            {korea.births === null ? null : (
              <>
                <p className={`${KR_BODY} mt-4 border-t border-(--kr-seam-line) pt-4 font-bold`}>{korea.births}</p>
                <p data-cf-template="" className={KR_CAPTION}>
                  <a
                    href={korea.sourceUrl}
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4"
                  >
                    {ageYear.korea.source}
                  </a>
                </p>
              </>
            )}
          </Patch>
        </PatchGrid>

        <section aria-labelledby="age-share" className="max-w-[560px]">
          <h2 id="age-share" className={KR_HEADLINE}>
            {share.title}
          </h2>
          <LinkActions
            path={publicPath(locale, path)}
            shareText={share.text}
            messages={{
              ...LINK_ACTION_MESSAGES_KO,
              share: ageYear.share.share,
              copy: ageYear.share.copy,
              copied: ageYear.share.copied,
              shareTitle: view.title,
            }}
          />
        </section>
      </div>

      <MoreLinks
        locale={locale}
        title={copy.nav.more}
        uxKey={key}
        first={{
          key: "ddi",
          href: `/newyear/ddi/${ddiSlugOf(view.branch)}`,
          label: fmt(copy.nav.ddi, { year: NEWYEAR_TARGET_YEAR, name: view.sign }),
        }}
        rest={[
          ...view.neighbors.map(({ year: other, label }) => ({
            key: other < year ? "previous" : "next",
            href: ageYearPath(other),
            label,
          })),
          { key: "age", href: AGE_PATH, label: copy.nav.age },
          { key: "hwangap", href: HWANGAP_PATH, label: HWANGAP_ENTRY.fromAge },
          { key: "samjae", href: SAMJAE_PATH, label: fmt(copy.nav.samjae, { year: view.clock.titleYear }) },
          { key: "birth", href: "/birth", label: copy.nav.birth },
          { key: "match", href: birthMatchPath(locale), label: copy.nav.match },
        ]}
      />
    </BirthYearFrame>
  );
}
