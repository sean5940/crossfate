/**
 * 첫 화면의 주인공 조각과 진입 조각 셋이다(ADR-0078 2.6).
 * 개인 조각이 한 줄을 다 쓰는 유일한 채운 주 행동이고 그룹·궁합이 아래 한 줄을 나눈다.
 */
import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KR_BODY, KR_BRAND_HALF, KR_HEADLINE, KrWeave } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import type { AppLocale } from "@/i18n/config";
import { HOME_LAYOUT } from "@/lib/home/layout";
import type { MyCorner } from "@/server/home/my-corner";
import { HOME_CARDS, homeCardHref } from "./home-cards";
import { HomeCardLink } from "./HomeCardLink";
import { HomeHero } from "./HomeHero";
import { HomeMyCorner } from "./HomeMyCorner";
import type { HomeCardId, HomeMessages } from "./messages";

export interface HomeDashboardProps {
  locale: AppLocale;
  messages: HomeMessages;
  /**
   * 그룹 단계(`FORTUNE_CALENDAR_PHASES` 의 group)가 열렸는가. 닫혔으면 그룹 조각을 그리지 않는다.
   * 결과 화면이 같은 표지로 그룹 자리를 숨기므로 조각만 남으면 눌러도 그룹을 시작할 곳이 없다.
   */
  groupOpen?: boolean;
  /** 이 브라우저가 만든 결과로 돌아가는 줄이다. 처음 온 사람에게는 없다. */
  myCorner?: MyCorner | null;
}

const KEY = "ux.epic_20261102.01";

/** 개인 조각의 글꼴은 주 버튼과 같다. 이름만 제목 글꼴을 쓴다. */
const CARD_CLASS: Readonly<Record<HomeCardId, string>> = {
  personal: `${KR_BODY} relative block min-w-0 rounded-none border-(--kr-seam-line) bg-(--kr-hongwha) p-5 font-bold text-white focus-visible:z-10`,
  group: patchClass("kr-saemosi"),
  match: patchClass("kr-yeonjjok"),
};

/** 다른 언어의 이름은 낱말이 길어 반 줄 조각에서 한 단계 작게 쓴다. */
function nameClass(card: HomeCardId, locale: AppLocale, isWide: boolean): string {
  return card === "personal" || isWide || locale === "ko" ? KR_HEADLINE : KR_BRAND_HALF;
}

export function HomeDashboard({ locale, messages, groupOpen = true, myCorner = null }: HomeDashboardProps) {
  const cards = HOME_CARDS[locale].filter((card) => card !== "group" || groupOpen);
  const hasGroup = cards.includes("group");

  return (
    <div className="min-w-0">
      <HomeHero title={messages.introTitle} lead={messages.introLead} locale={locale} />
      {myCorner && <HomeMyCorner locale={locale} corner={myCorner} />}
      <ul
        data-ux-key={`${KEY}.card_list`}
        className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]"
      >
        {cards.map((card) => {
          const isWide = card === "personal" || !hasGroup;
          return (
            <li key={card} className={`grid min-w-0 ${isWide ? "col-span-2" : ""}`}>
              <HomeCardLink card={card} href={homeCardHref(card, locale)} className={CARD_CLASS[card]}>
                {card === "personal" ? null : <KrWeave faint={card === "group"} />}
                <h2
                  data-ux-key={`${KEY}.card_${card}_name`}
                  className={`${nameClass(card, locale, isWide)} wrap-break-word`}
                >
                  {messages.cards[card].name}
                </h2>
                <p data-ux-key={`${KEY}.card_${card}_desc`} className={`${KR_BODY} mt-1`}>
                  {messages.cards[card].desc}
                </p>
              </HomeCardLink>
            </li>
          );
        })}
      </ul>
      <TrackOnMount event="home_view" params={{ layout: HOME_LAYOUT }} />
    </div>
  );
}
