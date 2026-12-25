import Link from "next/link";

import { NewyearBirthYearLinks } from "@/components/birth-year/NewyearBirthYear";
import { KitFigure } from "@/components/newyear/KitFigure";
import {
  KR_BODY,
  KR_BRAND,
  KR_CAPTION,
  KR_HEADLINE,
  KR_LABEL,
  KR_READING,
  KrPiece,
} from "@/components/newyear/kr-ui";
import { fillCopy, kitAlt, newyearCopy, newyearDdiCopy, type NewyearDdiCopy } from "@/components/newyear/newyear-copy";
import { NewyearDdiCta } from "@/components/newyear/NewyearDdiCta";
import { NewyearExplain } from "@/components/newyear/NewyearExplain";
import { NewyearBar, NewyearHeadPanel } from "@/components/newyear/NewyearHead";
import { publicPath } from "@/i18n/public-path";
import {
  ageInTargetYear,
  DDI_HANJA,
  DDI_SLUGS,
  ddiBirthYears,
  NEWYEAR_TARGET_YEAR,
  targetYearStage,
  type DdiSlug,
} from "@/server/newyear/constants";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { newyearDdiPagePath } from "@/server/newyear/paths";
import { newyearTexts, type NewyearLocale } from "@/server/newyear/texts";
import { newyearDdiPageHeading } from "@/server/seo/page-seo";

const uxKey = (name: string) => `ux.newyear_screens.03.${name}`;

/**
 * 띠 하나의 2027 공개 쪽이다. 누구에게나 같은 글이라 입력도 저장도 없다.
 * 넓은 폭은 왼쪽 576 에 글, 오른쪽 336 에 버튼과 열두 띠를 둬 첫 화면 안에 모두 들어온다.
 */
export function NewyearDdiSheet({ locale, slug }: { locale: NewyearLocale; slug: DdiSlug }) {
  const branch = DDI_SLUGS.indexOf(slug);
  const copy = newyearCopy(locale);
  const ddi = newyearDdiCopy(locale);
  const texts = newyearTexts(locale);
  const stage = targetYearStage(branch);
  const reading = texts.ddiYearReading(branch, NEWYEAR_TARGET_YEAR, stage, false);
  if (!reading.ok) throw new Error(`${NEWYEAR_TARGET_YEAR}년 띠 글이 없다: ${slug}`);

  const asset = kitAssetOfBranch(branch);
  const name = texts.ddiName(branch);
  // 영어 이름은 `Rat (Jwi)` 꼴이다. 소제목에는 괄호 앞만 쓴다.
  const shortName = name.replace(/ \(.*\)$/, "");
  const home = publicPath(locale, "");

  return (
    <div className="relative">
      <NewyearBar locale={locale} backHref={home} backUxKey={uxKey("back")} />
      {/* 넓은 폭은 머리줄의 뒤로 가기 옆으로 올려 열두 띠와 출생 해가 첫 화면 안에 들어오게 한다. */}
      <nav aria-label={ddi.crumbLabel} className="min-[1100px]:absolute min-[1100px]:top-1.5 min-[1100px]:left-28">
        <ol className={`${KR_CAPTION} flex flex-wrap items-center gap-x-2 text-(--kr-text-muted)`}>
          <li>
            <Link href={home} prefetch={false} className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4">
              {copy.nav.home}
            </Link>
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true">/</span>
            {ddi.crumbList}
          </li>
          <li className="flex gap-2 text-(--kr-text)">
            <span aria-hidden="true">/</span>
            {fillCopy(copy.result.ddiName, { name })}
          </li>
        </ol>
      </nav>

      <div className="grid gap-0.5 min-[1100px]:max-w-[936px] min-[1100px]:grid-cols-[minmax(0,576fr)_minmax(0,336fr)] min-[1100px]:gap-x-6">
        <div className="grid min-w-0 content-start gap-0.5">
          <NewyearHeadPanel
            title={newyearDdiPageHeading(slug, locale)}
            subtitle={copy.subtitle}
            asset={asset}
            alt={kitAlt(locale, "ddi", asset)}
            hanja={DDI_HANJA[branch] ?? ""}
            kind="ddi"
          />
          <KrPiece className="max-[1099px]:pt-8">
            <h2 className={KR_HEADLINE}>{fillCopy(ddi.readingTitle, { name: shortName })}</h2>
            <p className={`${KR_READING} mt-3`}>{reading.yearText}</p>
          </KrPiece>
          <KrPiece>
            <DdiAgeTable ddi={ddi} branch={branch} name={shortName} />
          </KrPiece>
          <KrPiece tone="jjok">
            <h2 className={KR_BRAND}>{ddi.samjaeTitle}</h2>
            <p className="mt-2">
              <span
                data-ux-key={uxKey("samjae_chip")}
                className={`${KR_LABEL} inline-block bg-(--kr-jjok) px-3 py-1 font-bold! text-(--kr-mosi) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)`}
              >
                {stage === "none" ? copy.result.samjaeNone : copy.result.samjaeOut}
              </span>
            </p>
            <p className={`${KR_LABEL} mt-2`}>{ddi.samjaeNote}</p>
          </KrPiece>
        </div>

        <div className="grid min-w-0 content-start gap-0.5">
          <KrPiece as="div" tone="ssuk">
            <NewyearDdiCta locale={locale} label={ddi.myReading} />
          </KrPiece>
          <KrPiece>
            <h2 className={KR_BRAND}>{ddi.gridTitle}</h2>
            <DdiGrid locale={locale} current={branch} />
          </KrPiece>
          <NewyearBirthYearLinks locale={locale} />
        </div>
      </div>

      <footer className="mt-0.5 min-[1100px]:max-w-[936px]">
        <NewyearExplain locale={locale} />
        <p className={`${KR_CAPTION} px-5 pt-5`}>{reading.disclaimer}</p>
      </footer>
    </div>
  );
}

/** 그 띠에 드는 해와 보려는 해의 나이를 함께 보인다. 「토끼띠 나이」 를 찾아온 사람이 셈하지 않고 답을 본다. */
function DdiAgeTable({ ddi, branch, name }: { ddi: NewyearDdiCopy; branch: number; name: string }) {
  const titleId = "ddi-ages";
  return (
    <>
      <h2 id={titleId} className={KR_BRAND}>
        {fillCopy(ddi.ageTitle, { name })}
      </h2>
      <table aria-labelledby={titleId} className="mt-2 w-full border-collapse text-left">
        <thead>
          <tr className={KR_CAPTION}>
            <th scope="col" className="py-2 pr-2 font-medium">
              {ddi.ageBorn}
            </th>
            <th scope="col" className="py-2 pr-2 text-right font-medium">
              {ddi.ageFull}
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              {ddi.ageCounted}
            </th>
          </tr>
        </thead>
        <tbody data-ux-key={uxKey("birth_years")} className={`${KR_BODY} tabular-nums`}>
          {ddiBirthYears(branch).map((year) => {
            const age = ageInTargetYear(year);
            return (
              <tr key={year} className="border-t border-(--kr-seam-line)">
                <th scope="row" className="py-2 pr-2 font-bold">
                  {fillCopy(ddi.ageRow, { year: String(year) })}
                </th>
                <td className="py-2 pr-2 text-right font-bold">{fillCopy(ddi.ageValue, { age: String(age.full) })}</td>
                <td className="py-2 text-right text-(--kr-text-muted)">
                  {fillCopy(ddi.ageValue, { age: String(age.counted) })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={`${KR_LABEL} mt-3`}>{ddi.ageNote}</p>
      <p className={`${KR_LABEL} mt-2`}>{ddi.birthNote}</p>
    </>
  );
}

/** 열두 띠 쪽으로 가는 목록이다. 지금 띠는 테두리와 굵은 이름으로 알린다. 입력 화면처럼 지금 띠가 없으면 null 을 준다. */
export function DdiGrid({ locale, current }: { locale: NewyearLocale; current: number | null }) {
  const texts = newyearTexts(locale);
  const { result } = newyearCopy(locale);
  return (
    <ul data-ux-key={uxKey("ddi_grid")} className={`mt-3 grid grid-cols-4 ${current === null ? "min-[1100px]:grid-cols-6" : "min-[1100px]:grid-cols-3"}`}>
      {DDI_SLUGS.map((slug, branch) => {
        const asset = kitAssetOfBranch(branch);
        const here = branch === current;
        return (
          <li key={slug} className="grid min-w-0">
            <Link
              href={newyearDdiPagePath(locale, slug)}
              prefetch={false}
              aria-current={here ? "page" : undefined}
              className={`${KR_CAPTION} flex min-w-0 flex-col items-center gap-1 border-2 py-1 text-center ${
                here ? "border-(--kr-hongwha) font-bold dark:border-(--kr-jagae)" : "border-transparent"
              }`}
            >
              <KitFigure
                asset={asset}
                size={160}
                box={52}
                alt={kitAlt(locale, "grid", asset)}
                className="min-[1100px]:size-[72px]!"
              />
              {fillCopy(result.ddiName, { name: texts.ddiName(branch) })}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
