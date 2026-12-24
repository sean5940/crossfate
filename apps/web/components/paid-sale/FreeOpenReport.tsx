/**
 * 결제 없이 여는 상세 리포트 자리다 (UX-epic-20261220-03, UXDR-0064).
 *
 * 리포트 머리·무료 안내·절을 모두 펼친다. 접힘·흐림·자물쇠·가격·구매 버튼·결제 링크가 없다.
 * 산 사람과 사지 않은 사람이 같은 내용을 본다(구매 여부 표시 없음).
 * 절이 없으면 머리 아래에 불러오기 오류와 외곽선 「다시 불러오기」 를 둔다. 결제 안내로 바꾸지 않는다.
 * 한국어 화면은 맨 아래에 뽑기 화면으로 가는 글자 링크를 둔다. 이 자리에는 주 버튼이 없다.
 * Key 는 열기 단계 리포트(`ux.open_to_unlock.01.*`)를 이어 쓰고 새 요소만 `ux.epic_20261220.03.*` 다.
 * 궁합 상세도 같은 Key `01` 을 쓴다(시험이 화면 셋을 같은 Key 로 센다).
 */

import Link from "next/link";
import type { JSX } from "react";

import { ROW_CLASS, ROW_TITLE_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import type { AppLocale } from "@/i18n/config";
import { localeScreens } from "@/i18n/locale-screens";
import { omikujiPath } from "@/server/omikuji/paths";

export interface FreeOpenSection {
  title: string;
  body: string;
}

export interface FreeOpenReportCopy {
  defaultTitle: string;
  freeNote: string;
  loadError: string;
  reloadButton: string;
  omikujiLink: string;
}

export const FREE_OPEN_REPORT_COPY_KO: FreeOpenReportCopy = {
  defaultTitle: "인생 흐름 상세",
  freeNote: "모든 풀이를 결제 없이 볼 수 있어요.",
  loadError: "상세 풀이를 불러오지 못했어요.",
  reloadButton: "다시 불러오기",
  omikujiLink: "흔들어 오늘의 운세 뽑기",
};

export const FREE_OPEN_REPORT_COPY_EN: FreeOpenReportCopy = {
  defaultTitle: "Your reading in detail",
  freeNote: "Every reading is open to you at no cost.",
  loadError: "We couldn't load the detailed reading.",
  reloadButton: "Try again",
  omikujiLink: "Shake for today's fortune",
};

export function freeOpenReportCopy(locale: AppLocale): FreeOpenReportCopy {
  if (locale === "ko") return FREE_OPEN_REPORT_COPY_KO;
  // 뽑기 링크는 한국어 화면에만 그려 번역 파일에 두지 않는다.
  return { ...FREE_OPEN_REPORT_COPY_EN, ...localeScreens(locale)?.freeOpen };
}

export interface FreeOpenReportProps {
  locale: AppLocale;
  /** 리포트가 없으면 null 이고 기본 제목을 쓴다. */
  title: string | null;
  sections: readonly FreeOpenSection[];
  /** 「다시 불러오기」 가 다시 여는 주소다. 지금 화면 주소를 넘긴다. */
  reloadHref: string;
  className?: string;
}

const OPEN_KEY = (el: string) => ({ "data-ux-key": `ux.open_to_unlock.01.${el}` });
const FREE_KEY = (el: string) => ({ "data-ux-key": `ux.epic_20261220.03.${el}` });

export function FreeOpenReport(props: FreeOpenReportProps): JSX.Element {
  const copy = freeOpenReportCopy(props.locale);
  const sections = props.sections.filter((section) => section.body.trim() !== "");

  return (
    <section data-ui="patch" className={`${patchClass("kr-saemosi")} ${props.className ?? ""}`} {...OPEN_KEY("report_area")}>
      <h2 className={`${KR_BRAND} break-keep`} {...OPEN_KEY("report_title")}>
        {props.title ?? copy.defaultTitle}
      </h2>
      <p className={`${KR_CAPTION} mt-2 break-keep text-(--kr-text-muted)`} {...FREE_KEY("free_note")}>
        {copy.freeNote}
      </p>
      {sections.length > 0 ? (
        sections.map((section, index) => (
          <article key={`${index}-${section.title}`} className={ROW_CLASS}>
            <h3 className={ROW_TITLE_CLASS} {...OPEN_KEY("section_title")}>
              {section.title}
            </h3>
            <p className={`${KR_BODY} mt-2 whitespace-pre-line break-keep`} {...OPEN_KEY("section_body")}>
              {section.body}
            </p>
          </article>
        ))
      ) : (
        <div className="mt-4" role="alert">
          <p className={`${KR_BODY} break-keep`} {...FREE_KEY("load_error")}>
            {copy.loadError}
          </p>
          <a
            href={props.reloadHref}
            data-ui="button-secondary"
            className={`${KR_SECONDARY_BUTTON} mt-3`}
            {...FREE_KEY("reload_button")}
          >
            {copy.reloadButton}
          </a>
        </div>
      )}
      {props.locale === "ko" ? (
        <p className="mt-4">
          <Link
            href={omikujiPath()}
            className={`${KR_LABEL} inline-flex min-h-12 items-center font-bold! underline underline-offset-4`}
            {...FREE_KEY("omikuji_link")}
          >
            {copy.omikujiLink}
          </Link>
        </p>
      ) : null}
    </section>
  );
}
