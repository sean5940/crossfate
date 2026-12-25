/** 산통 뽑기 화면 맨 아래의 읽을 글이다. 서버가 그려서 뽑기 화면이 받는 스크립트가 늘지 않는다. */
import type { JSX } from "react";

import { NameMatchLink } from "@/components/name-match/NameMatchLink";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KrPiece } from "@/components/newyear/kr-ui";
import { santongExpressions } from "@/content/expressions";
import { OMIKUJI_SLIP_GRADE_LABELS_V2 } from "@/content/omikuji/slips-v2.ko";
import type { SantongLocale } from "@/i18n/santong-locales";
import guideByLocale from "@/i18n/santong-guide.json";
import { OMIKUJI_SLIP_GRADE_VALUES, type OmikujiSlipGradeValue } from "@/server/omikuji/grades";

const key = (name: string) => `ux.santong_guide.01.${name}`;

interface TextBlock {
  title: string;
  text: string;
}

interface SantongGuideCopy {
  what: { title: string; paragraphs: readonly string[] };
  /** 그 나라에 닮은 풍속이 있는 언어에만 있다. */
  compare?: TextBlock;
  saying: TextBlock;
  /** `meanings` 는 한국어에만 있다. 다른 언어는 결과 화면의 등급 설명을 읽는다. */
  grades: { title: string; columns: { name: string; meaning: string }; meanings?: Readonly<Record<OmikujiSlipGradeValue, string>> };
}

const COPY: Readonly<Record<SantongLocale, SantongGuideCopy>> = guideByLocale;

/** 등급 이름은 결과 화면과 같은 자료에서 읽는다. */
function gradeRows(locale: SantongLocale): { grade: string; name: string; hanja: string | null; meaning: string }[] {
  if (locale === "ko") {
    const { meanings } = COPY.ko.grades;
    return OMIKUJI_SLIP_GRADE_VALUES.map((grade) => {
      const { ko, hanja } = OMIKUJI_SLIP_GRADE_LABELS_V2[grade];
      return { grade, name: ko, hanja, meaning: meanings?.[grade] ?? "" };
    });
  }
  const { grades } = santongExpressions(locale);
  return OMIKUJI_SLIP_GRADE_VALUES.map((grade) => ({ grade, name: grades[grade].name.value, hanja: null, meaning: grades[grade].description }));
}

export function SantongGuide({ locale }: { locale: SantongLocale }): JSX.Element {
  const { what, compare, saying, grades } = COPY[locale];
  return (
    <div className="mt-10 grid gap-0.5 min-[1100px]:grid-cols-2">
      <KrPiece>
        <h2 className={KR_HEADLINE}>{what.title}</h2>
        <div data-ux-key={key("what")} className="mt-2 space-y-3">
          {what.paragraphs.map((text) => (
            <p key={text} className={KR_BODY}>
              {text}
            </p>
          ))}
        </div>
        {[compare, saying].map((block) =>
          block === undefined ? null : (
            <div key={block.title} className="mt-6">
              <h3 className={KR_BRAND}>{block.title}</h3>
              <p className={`${KR_BODY} mt-1`}>{block.text}</p>
            </div>
          ),
        )}
      </KrPiece>
      <KrPiece tone="ssuk">
        <h2 className={KR_HEADLINE}>{grades.title}</h2>
        <table data-ux-key={key("grades")} className="mt-2 w-full border-collapse text-left">
          <thead>
            <tr>
              {[grades.columns.name, grades.columns.meaning].map((name) => (
                <th key={name} scope="col" className={`${KR_CAPTION} border-b-2 border-(--kr-text) py-2 pr-3 font-bold`}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {gradeRows(locale).map(({ grade, name, hanja, meaning }) => (
              <tr key={grade}>
                <th scope="row" className={`${KR_LABEL} w-[36%] border-b border-(--kr-seam-line) py-2.5 pr-3 align-top font-bold!`}>
                  {name}
                  {hanja === null ? null : (
                    <span lang="zh-Hant" className={`${KR_CAPTION} block font-normal`}>
                      {hanja}
                    </span>
                  )}
                </th>
                <td className={`${KR_LABEL} border-b border-(--kr-seam-line) py-2.5 align-top font-normal!`}>{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </KrPiece>
      <NameMatchLink locale={locale} uxKey={key("to_name_match")} className="mt-6 min-[1100px]:col-span-2" />
    </div>
  );
}
