/** 신년 첫 쪽에 서버가 그리는 예시 결과와 읽을 글이다. */
import type { JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL, KR_READING, KrIcon, KrPiece, KrSeal } from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { fillCopy, kitAlt, newyearCopy, newyearMonthLabel } from "@/components/newyear/newyear-copy";
import { Link } from "@/components/ui/Link";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { newyearGuide, type NewyearSample } from "@/server/newyear/guide";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

const key = (name: string) => `ux.newyear_screens.01.${name}`;

/** 지어낸 생일 하나의 실제 결과다. 글은 결과 화면과 같은 자료에서 읽는다. 셈은 쪽이 먼저 마치고 넘긴다. */
export function NewyearSampleResult({ locale, sample }: { locale: NewyearLocale; sample: NewyearSample }): JSX.Element {
  const { title, note, overview, months, view } = sample;
  const { result } = newyearCopy(locale);
  const { ipchun } = view.ddi;
  const asset = kitAssetOfBranch(ipchun.branch);
  return (
    <KrPiece tone="ssuk" as="aside">
      <h2 className={KR_HEADLINE}>{title}</h2>
      <p className={`${KR_LABEL} mt-1`}>{note}</p>
      <h3 className={`${KR_BRAND} mt-4`}>{result.summaryTitle}</h3>
      <p data-ux-key={key("sample_summary")} className={`${KR_READING} mt-1`}>
        {overview}
      </p>
      {months.map((text, index) => (
        <div key={index} className="mt-4">
          <h3 className={KR_BRAND}>{newyearMonthLabel(locale, index + 1)}</h3>
          <p className={`${KR_BODY} mt-1`}>{text}</p>
        </div>
      ))}
      <div className="mt-4 flex items-center gap-4">
        <KitFigure asset={asset} size={160} box={88} alt={kitAlt(locale, "ddi", asset)} />
        <div>
          <p className={`${KR_BRAND} flex flex-wrap items-center gap-2`}>
            {fillCopy(result.ddiName, { name: ipchun.name })}
            <KrSeal hanja={ipchun.hanja} />
          </p>
          <p className={`${KR_LABEL} mt-2`}>{ipchun.stage === "none" ? result.samjaeNone : result.samjaeOut}</p>
        </div>
      </div>
    </KrPiece>
  );
}

/** 「무엇을 보고 셈하나요」 와 「자주 묻는 것」 이다. */
export function NewyearGuide({ locale, className }: { locale: NewyearLocale; className: string }): JSX.Element {
  const { basis, faq } = newyearGuide(locale);
  return (
    <>
      <KrPiece tone="jjok" className={className}>
        <h2 className={KR_HEADLINE}>{basis.title}</h2>
        <div className="mt-3 grid min-[1100px]:grid-cols-3 min-[1100px]:gap-x-6">
          {basis.items.map(({ key: name, name: title, text, link }) => (
            <div key={name} data-ux-key={key(`basis_${name}`)} className="border-t border-(--kr-seam-line) py-4">
              <h3 className={KR_BRAND}>{title}</h3>
              <p className={`${KR_BODY} mt-1`}>{text}</p>
              {link === null ? null : (
                <Link
                  href={link.href}
                  prefetch={false}
                  data-ux-key={key(`basis_${name}_link`)}
                  className={`${KR_LABEL} mt-1 inline-flex min-h-12 items-center gap-1 font-bold underline underline-offset-4`}
                >
                  {link.label}
                  <KrIcon name="next" size={20} />
                </Link>
              )}
            </div>
          ))}
        </div>
      </KrPiece>
      <KrFaq className={className} uxKey={key("faq")} title={faq.title} items={faq.items} />
    </>
  );
}
