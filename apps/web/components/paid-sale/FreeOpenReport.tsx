/**
 * 결제 없이 여는 상세 리포트 자리다 (UX-epic-20261220-03, UXDR-0064).
 *
 * 절마다 제목을 두고 지금 구간(없으면 첫 절)만 펼쳐 둔다. 나머지는 누르면 열린다. 흐림·자물쇠·가격·구매 버튼·결제 링크가 없다.
 * 산 사람과 사지 않은 사람이 같은 내용을 본다(구매 여부 표시 없음).
 * 절이 없으면 머리 아래에 불러오기 오류와 외곽선 「다시 불러오기」 를 둔다. 결제 안내로 바꾸지 않는다.
 * 한국어 화면은 맨 아래에 뽑기 화면으로 가는 글자 링크를 둔다. 이 자리에는 주 버튼이 없다.
 * Key 는 열기 단계 리포트(`ux.open_to_unlock.01.*`)를 이어 쓰고 새 요소만 `ux.epic_20261220.03.*` 다.
 * 궁합 상세도 같은 Key `01` 을 쓴다(시험이 화면 셋을 같은 Key 로 센다).
 */

import type { JSX } from "react";

import { ROW_TITLE_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { homeOmikujiEntryCopy } from "@/components/home/omikuji-entry";
import { Link } from "@/components/ui/Link";
import { patchClass } from "@/components/ui/Patch";
import type { AppLocale } from "@/i18n/config";
import { localeScreens } from "@/i18n/locale-screens";
import { isOmikujiLocale, omikujiPath } from "@/server/omikuji/paths";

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
  omikujiLink: "Shake a Korean fortune stick",
};

export function freeOpenReportCopy(locale: AppLocale): FreeOpenReportCopy {
  if (locale === "ko") return FREE_OPEN_REPORT_COPY_KO;
  if (locale === "en") return FREE_OPEN_REPORT_COPY_EN;
  // 뽑기 링크는 산통 화면이 있는 언어에만 그린다. 글은 첫 화면 입구와 같다.
  const omikujiLink = isOmikujiLocale(locale) ? { omikujiLink: homeOmikujiEntryCopy(locale).link } : {};
  return { ...FREE_OPEN_REPORT_COPY_EN, ...localeScreens(locale)?.freeOpen, ...omikujiLink };
}

export interface FreeOpenReportProps {
  locale: AppLocale;
  /** 리포트가 없으면 null 이고 기본 제목을 쓴다. */
  title: string | null;
  sections: readonly FreeOpenSection[];
  /** 지금 구간 본문의 첫 줄에 오는 표시(`ui.fortune.now`)다. 그 절을 펼치고 이 줄을 제목 옆 배지로 옮긴다. */
  currentLabel?: string;
  /** 「다시 불러오기」 가 다시 여는 주소다. 지금 화면 주소를 넘긴다. */
  reloadHref: string;
  className?: string;
}

const OPEN_KEY = (el: string) => ({ "data-ux-key": `ux.open_to_unlock.01.${el}` });
const FREE_KEY = (el: string) => ({ "data-ux-key": `ux.epic_20261220.03.${el}` });

/** 「관계: …」 처럼 이름표로 시작하는 줄이다. 문장 속 쌍점은 이름표로 보지 않는다. */
const LABELED_LINE = /^([^:.!?"\u201c\u3002]{1,30}): (.+)$/;

/** 번체는 이름표 뒤에 빈칸 없는 전각 쌍점을 쓴다. */
function BodyLine({ line, locale }: { line: string; locale: AppLocale }): JSX.Element {
  const [, label, text] = LABELED_LINE.exec(line) ?? [];
  if (label === undefined) return <span className="block">{line}</span>;
  if (locale === "zh-hant") {
    return (
      <span className="mt-2 block">
        <b>{`${label}\uff1a`}</b>
        {text}
      </span>
    );
  }
  return (
    <span className="mt-2 block">
      <b>{label}:</b> {text}
    </span>
  );
}

export function FreeOpenReport(props: FreeOpenReportProps): JSX.Element {
  const copy = freeOpenReportCopy(props.locale);
  const sections = props.sections.filter((section) => section.body.trim() !== "");
  const isCurrent = (section: FreeOpenSection) =>
    props.currentLabel !== undefined && section.body.startsWith(`${props.currentLabel}\n`);
  const openIndex = Math.max(0, sections.findIndex(isCurrent));

  return (
    <section data-ui="patch" className={`${patchClass("kr-saemosi")} ${props.className ?? ""}`} {...OPEN_KEY("report_area")}>
      <h2 className={`${KR_BRAND} break-keep`} {...OPEN_KEY("report_title")}>
        {props.title ?? copy.defaultTitle}
      </h2>
      <p className={`${KR_CAPTION} mt-2 break-keep text-(--kr-text-muted)`} {...FREE_KEY("free_note")}>
        {copy.freeNote}
      </p>
      {sections.length > 0 ? (
        sections.map((section, index) => {
          const current = isCurrent(section);
          const lines = section.body.split("\n").slice(current ? 1 : 0);
          return (
            <details key={`${index}-${section.title}`} open={index === openIndex} className="group mt-4 border-t border-(--kr-seam-line)">
              <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 pt-3 pb-2 [&::-webkit-details-marker]:hidden">
                <h3 className={ROW_TITLE_CLASS} {...OPEN_KEY("section_title")}>
                  {section.title}
                </h3>
                {current ? <span className={`${KR_CAPTION} bg-(--kr-yeonchija) px-2 text-(--kr-text) dark:bg-(--kr-ottchil-raised) font-bold`}>{props.currentLabel}</span> : null}
                <svg
                  role="presentation"
                  focusable="false"
                  viewBox="0 0 24 24"
                  className="ml-auto h-5 w-5 shrink-0 group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <p className={`${KR_BODY} pb-2 break-keep`} {...OPEN_KEY("section_body")}>
                {lines.map((line, at) => (
                  <BodyLine key={at} line={line} locale={props.locale} />
                ))}
              </p>
            </details>
          );
        })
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
      {isOmikujiLocale(props.locale) ? (
        <p className="mt-4">
          <Link
            href={omikujiPath(props.locale)}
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
