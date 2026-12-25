/**
 * 옛 일곱 단계 판 뽑기 결과 본문이다 (ADR-0042 2.4·6절, UX-omikuji-draw-i3-02). 서버 컴포넌트다.
 *
 * 회차 줄 → 단계 이름 → 화선지 판 → 풀이 → 오늘 해 볼 일 → 저장·링크 상자 → 다시 뽑기 → 구분선 아래 본편 안내 차례로 그린다.
 * 화선지 판 안은 시조 세 줄 → 낙관 → 수묵화 차례다. 공유 페이지는 첫 화면에 주 버튼을 넣으려고 수묵화를 위에 낮게 두지만
 * 결과 화면에는 그 제약이 없다. 다시 뽑기는 오늘 남은 횟수가 1·2 일 때만 테두리 버튼으로 둔다.
 * 흉 단계면 구분선과 본편 안내·본편 길 묶음을 그리지 않는다(ADR-0050 6절 `showsMainPath`).
 * 막 뽑은 그 탭에서 넘어오면 화선지 판이 접힌 채 시작해 펼쳐지고 풀이 이하는 펼침 끝에 나타난다(ADR-0056 2.4).
 * 회차 줄·단계 이름은 펼침 묶음 밖이라 처음부터 보인다. 공통 틀은 라우트가 두른다.
 * 클라이언트 컴포넌트에는 문자열·숫자와 문자열만 든 객체만 넘긴다. 함수가 든 문구 묶음을 넘기면 운영 렌더가 실패해서
 * 저장 버튼·링크 상자에는 화면 언어의 글만 넘긴다(`omikujiActionTexts`).
 */

import type { JSX } from "react";

import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_READING } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { OMIKUJI_GRADE_NAMES_KO, showsMainPath } from "@/server/omikuji/grades";
import { omikujiResultPath, type OmikujiLocale } from "@/server/omikuji/paths";
import type { OmikujiResultView } from "@/server/omikuji/result-view";

import type { OmikujiResultCopy } from "./copy";
import { omikujiActionTexts } from "./client-texts-by-locale";
import { omikujiCopy, omikujiForeignCopy } from "./copy-by-locale";
import { OmikujiDrawTracker } from "./OmikujiDrawTracker";
import { OmikujiResultActions } from "./OmikujiResultActions";
import { OmikujiPaperFigure, OmikujiRevealGroup, OmikujiRevealProvider } from "./OmikujiReveal";
import { OmikujiSajuCta } from "./OmikujiSajuCta";
import { INK_ART_GROUND_CLASS, LEGACY_PAPER_CLASS, LEGACY_SEAL_CLASS } from "./legacy-paper";
import { buildShareImageSpec } from "./share-image";
import { UX_KEY_MAIN_PATH_GUIDE, uxKeyE20261119I2, uxKeyI3, uxKeyI4, type EpicKeyElement } from "./ux-key";

/** 레지스트리에 없어 앞 증분 Key 를 그대로 쓰는 요소(시조 줄)다. */
const key = (element: string) => uxKeyI3("02", element);
/** 레지스트리에 없어 앞 증분(i4) Key 를 그대로 쓰는 요소(지난 날짜 뽑기 링크)다. */
const keyI4 = (element: string) => uxKeyI4("02", element);
/** 이 에픽 레지스트리 요소의 Key 다 (ADR-0050 6절). */
const keyE = (element: EpicKeyElement<"02">) => uxKeyE20261119I2("02", element);

/** 다시 뽑기에 보일 남은 횟수다. 1·2 밖의 값(다 쓴 0 포함)이면 null 이라 버튼을 그리지 않는다. */
function redrawCount(remainingToday: number): 1 | 2 | null {
  return remainingToday === 1 || remainingToday === 2 ? remainingToday : null;
}

export function OmikujiResult(props: {
  view: OmikujiResultView;
  shareUrl: string;
  sajuHref: string;
  redrawHref: string;
  locale?: OmikujiLocale;
  copy?: OmikujiResultCopy;
}): JSX.Element {
  const { view, shareUrl, sajuHref, redrawHref, locale = "ko" } = props;
  const localeCopy = omikujiCopy(locale);
  const { copy = localeCopy.result } = props;
  // 옛 판의 시조와 풀이는 한국어뿐이다. 다른 언어 화면에서는 원문임을 밝히고 저장·공유를 두지 않는다. 한국어 글만 든 그림이 나가기 때문이다.
  const original = locale === "ko" ? undefined : "ko";
  const { verse } = view;
  const redraw = redrawCount(view.remainingToday);
  return (
    <div className="max-w-140 [overflow-wrap:anywhere]">
      <OmikujiDrawTracker kstDay={view.kstDay} drawIndex={view.drawIndex} grade={view.grade} />
      <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>
        {view.isPast ? localeCopy.pastRoundLine(view.kstDay, view.drawIndex) : copy.ordinal(view.drawIndex)}
      </p>
      <h1 data-ux-key={keyE("grade_name")} className={`mt-1 ${KR_DISPLAY}`}>
        {view.gradeName}
      </h1>
      <OmikujiRevealProvider resultPath={omikujiResultPath(view.kstDay, view.drawIndex, locale)}>
        <OmikujiPaperFigure className={`${LEGACY_PAPER_CLASS} mt-4`}>
          <div lang={original} className={KR_READING}>
            <p data-ux-key={key("sijo_chojang")}>{verse.chojang}</p>
            <p data-ux-key={key("sijo_jungjang")}>{verse.jungjang}</p>
            <p data-ux-key={key("sijo_jongjang")}>{verse.jongjang}</p>
          </div>
          <div className="flex justify-end pt-3">
            <span aria-hidden="true" className={LEGACY_SEAL_CLASS}>
              {OMIKUJI_GRADE_NAMES_KO[view.grade]}
            </span>
          </div>
          {/* 그림 틀은 2:1 이고 너비를 판에 맞춘다. 그림 요청이 실패해도 대체 글이 보이지 않게 글자 크기를 0 으로 둔다. */}
          <div className="mt-3 aspect-[2/1] w-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- 정적 자산 그림이라 이미지 최적화를 쓰지 않는다 */}
            <img
              data-ux-key={keyE("ink_art")}
              src={view.inkSrc}
              alt={view.inkAlt}
              className={`block h-full w-full object-contain ${INK_ART_GROUND_CLASS}`}
              style={{ fontSize: 0, color: "transparent" }}
            />
          </div>
        </OmikujiPaperFigure>
        <OmikujiRevealGroup>
          {locale !== "ko" && <p className={`mt-4 ${KR_CAPTION} text-(--kr-text-muted)`}>{omikujiForeignCopy(locale).legacyNote}</p>}
          <p lang={original} data-ux-key={keyE("reading")} className={`mt-6 ${KR_READING}`}>
            {verse.reading}
          </p>
          <p data-ux-key={keyE("today_task")} className={`mt-3 ${KR_BODY} font-bold`}>
            {original === undefined ? `${copy.todoPrefix}${verse.todo}` : (
              <>
                {copy.todoPrefix}
                <span lang={original}>{verse.todo}</span>
              </>
            )}
          </p>
          {original === undefined && (
            <OmikujiResultActions
              spec={buildShareImageSpec(view, copy)}
              url={shareUrl}
              grade={view.grade}
              texts={omikujiActionTexts(locale, view.gradeName, false)}
            />
          )}
          {view.isPast ? (
            <Button variant="secondary" href={redrawHref} uxKey={keyI4("redraw_past")} className="mt-6">
              {copy.redrawPast}
            </Button>
          ) : (
            redraw !== null && (
              <Button variant="secondary" href={redrawHref} uxKey={keyE("redraw")} className="mt-6">
                {copy.redraw(redraw)}
              </Button>
            )
          )}
          {showsMainPath(view.grade) && (
            <div className="mt-8 border-t border-(--kr-seam-line) pt-5">
              <p data-ux-key={UX_KEY_MAIN_PATH_GUIDE} className={KR_BODY}>
                {copy.sajuLead}
              </p>
              <OmikujiSajuCta grade={view.grade} href={sajuHref} label={copy.sajuCta} />
            </div>
          )}
        </OmikujiRevealGroup>
      </OmikujiRevealProvider>
    </div>
  );
}
