/**
 * 메인 대시보드. 소개 제목, 안내 한 줄, 결과 수 줄(있을 때만), 기능 카드 목록 순으로 그린다.
 * 한국어면 카드 목록 다음에 오늘의 운세 입구 묶음을 둔다(ADR-0055 2.1).
 */
import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import type { AppLocale } from "@/i18n/config";
import { HOME_CARDS, homeCardHref } from "./home-cards";
import { HomeCardLink } from "./HomeCardLink";
import { HomeOmikujiEntry } from "./HomeOmikujiEntry";
import { formatReadingCountNumber, type HomeMessages } from "./messages";

export interface HomeDashboardProps {
  locale: AppLocale;
  messages: HomeMessages;
  readingCount: number | null;
  /**
   * 그룹 단계(`FORTUNE_CALENDAR_PHASES` 의 group)가 열렸는가. 닫혔으면 그룹 카드를 그리지 않는다.
   * 결과 화면이 같은 표지로 그룹 자리를 숨기므로 카드만 남으면 눌러도 그룹을 시작할 곳이 없다.
   */
  groupOpen?: boolean;
}

const KEY = "ux.epic_20261102.01";

const CARD_LINK_CLASS =
  "flex items-center justify-between gap-4 px-1 py-4 transition-colors hover:bg-[var(--color-card)] focus-visible:bg-[var(--color-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold-soft)]";
const CARD_NAME_CLASS = "font-display text-[17px] font-bold";
const CARD_DESC_CLASS = "mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]";

export function HomeDashboard({ locale, messages, readingCount, groupOpen = true }: HomeDashboardProps) {
  const cards = HOME_CARDS[locale].filter((card) => card !== "group" || groupOpen);
  const [countBefore = "", countAfter = ""] = messages.readingCountTemplate.split("{count}");

  return (
    <div>
      <h1
        data-ux-key={`${KEY}.intro_title`}
        className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl"
      >
        {messages.introTitle}
      </h1>
      <p
        data-ux-key={`${KEY}.intro_lead`}
        className="mt-4 text-[15px] leading-relaxed text-[var(--color-muted)]"
      >
        {messages.introLead}
      </p>
      {readingCount !== null && (
        <p data-ux-key={`${KEY}.reading_count`} className="mt-4 text-[15px] leading-relaxed">
          {countBefore}
          <span className="font-bold tabular-nums text-[var(--color-gold)]">
            {formatReadingCountNumber(readingCount, locale)}
          </span>
          {countAfter}
        </p>
      )}
      <ul
        data-ux-key={`${KEY}.card_list`}
        className="mt-8 border-t border-[var(--color-line)]"
      >
        {cards.map((card) => {
          const copy = messages.cards[card];
          if (!copy) return null;
          return (
            <li key={card} className="border-b border-[var(--color-line)]">
              <HomeCardLink card={card} href={homeCardHref(card, locale)} className={CARD_LINK_CLASS}>
                <div>
                  <h2 data-ux-key={`${KEY}.card_${card}_name`} className={CARD_NAME_CLASS}>
                    {copy.name}
                  </h2>
                  <p data-ux-key={`${KEY}.card_${card}_desc`} className={CARD_DESC_CLASS}>
                    {copy.desc}
                  </p>
                </div>
                <span aria-hidden="true" className="text-[var(--color-muted)]">
                  ›
                </span>
              </HomeCardLink>
            </li>
          );
        })}
      </ul>
      <HomeOmikujiEntry locale={locale} />
      <TrackOnMount event="home_view" params={{ layout: "dashboard" }} />
    </div>
  );
}
