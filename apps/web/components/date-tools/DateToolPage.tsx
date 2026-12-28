// 서버가 그리는 제목·안내와 배치다. 상태는 브라우저의 `DateToolScreen` 만 알므로 `data-status` 를 보고 CSS 로 물린다.
import type { JSX } from "react";

import { CalendarEntry } from "@/components/calendar/CalendarEntry";
import { LunarEntry } from "@/components/lunar/LunarEntry";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { manseDayCopy } from "@/content/date-tools/manse/day";
import type { Stem } from "@/content/date-tools/codes";
import { frameCopy } from "@/components/ui/frame-copy";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolCopy, dateToolScreenCopy, type DateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { dateToolHref, type DateTool } from "@/lib/date-tools/entries";
import { sonnalHref } from "@/lib/date-tools/sonnal";
import { nowInKorea } from "@/server/date-tools/first-look";

import { DateToolScreen } from "./DateToolScreen";
import { AlmanacFigure } from "./figures";
import { ReceivedCard } from "./DayMaster";
import { IljinByStem, IljinToday, IljinWeek } from "./IljinToday";
import { ManseExample } from "./ManseExample";
import { ManseGuide } from "./ManseGuide";
import { dateToolKey } from "./messages";
import { TaekilRules, TaekilSample } from "./TaekilLook";

const WIDE_COLUMNS = "min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)]";

const LAYOUT: Readonly<Record<DateTool, string>> = {
  /** 화면 부품이 스스로 두 단을 짠다. */
  manse: "",
  iljin:
    `${WIDE_COLUMNS} min-[1100px]:grid-rows-[auto_auto_1fr] ` +
    "min-[1100px]:has-[[data-status=result]]:grid-cols-[minmax(0,336fr)_minmax(0,560fr)] " +
    "min-[1100px]:has-[[data-status=loading]]:grid-cols-[minmax(0,336fr)_minmax(0,560fr)]",
  taekil: WIDE_COLUMNS,
};

/** 일력이 주인공인 동안 일진의 제목 조각은 색을 빼고 물러난다. */
const HERO_BACK =
  "group-has-[[data-status=result]]/tool:bg-transparent group-has-[[data-status=result]]/tool:p-0 " +
  "group-has-[[data-status=loading]]/tool:bg-transparent group-has-[[data-status=loading]]/tool:p-0 " +
  "group-has-[[data-status=result]]/tool:*:aria-hidden:hidden group-has-[[data-status=loading]]/tool:*:aria-hidden:hidden";

const HERO_BACK_PLACE =
  "group-has-[[data-status=result]]/tool:block group-has-[[data-status=loading]]/tool:block " +
  "min-[1100px]:group-has-[[data-status=result]]/tool:[grid-column:2] " +
  "min-[1100px]:group-has-[[data-status=loading]]/tool:[grid-column:2]";

/** 제목 조각 양옆에 이어 붙인 자투리다. */
const SCRAPS = [
  "[grid-area:l1] bg-(--kr-yeonchija) dark:bg-(--kr-jjok-night)",
  "[grid-area:l2] bg-(--kr-chija-mid) dark:bg-(--kr-ssuk-night)",
  "[grid-area:l3] bg-(--kr-yeonjjok) dark:bg-(--kr-jagae-deep)",
  "[grid-area:r1] bg-(--kr-yeonssuk) dark:bg-(--kr-jagae-deep)",
  "[grid-area:r2] bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)",
  "[grid-area:r3] bg-(--kr-chija-mid) dark:bg-(--kr-jjok-night)",
];

/** 만세력은 단추까지 첫 화면에 들어야 해서 옆 조각 없이 낮은 제목 한 장만 둔다. */
function LowHero({ tool, copy }: { tool: DateTool; copy: DateToolCopy }) {
  const { name, lead } = copy.tools[tool];
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_12px_12px] gap-[2px] bg-(--kr-seam-line) p-[2px]">
      <Patch tone="kr-chija" weave className="max-[599px]:px-4 max-[599px]:py-3">
        <h1 data-ux-key={dateToolKey(tool, "page_title")} className={`${KR_HEADLINE} min-[600px]:text-[32px] min-[600px]:leading-[40px]`}>
          {name}
        </h1>
        <p data-ux-key={dateToolKey(tool, "page_lead")} className={`${KR_LABEL} mt-1`}>
          {lead}
        </p>
      </Patch>
      <span aria-hidden="true" className="bg-(--kr-yeonssuk) dark:bg-(--kr-jagae-deep)" />
      <span aria-hidden="true" className="bg-(--kr-yeonjjok) dark:bg-(--kr-ssuk-night)" />
    </div>
  );
}

function Hero({ tool, copy }: { tool: DateTool; copy: DateToolCopy }) {
  const { name, lead } = copy.tools[tool];
  const receding = tool === "iljin";
  return (
    <div
      className={
        "grid min-w-0 grid-cols-[36px_minmax(0,1fr)_36px] grid-rows-[20fr_24fr_38fr_18fr] gap-[2px] " +
        "bg-(--kr-seam-line) p-[2px] [grid-template-areas:'l1_c_r1'_'l2_c_r2'_'l2_c_r3'_'l3_c_r3'] " +
        "min-[1100px]:col-span-2 min-[1100px]:row-start-1 " +
        (receding ? `${HERO_BACK} ${HERO_BACK_PLACE}` : "")
      }
    >
      {SCRAPS.map((scrap) => (
        <span key={scrap} aria-hidden="true" className={scrap} />
      ))}
      <Patch tone="kr-chija" weave className={`[grid-area:c] ${receding ? HERO_BACK : ""}`}>
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 data-ux-key={dateToolKey(tool, "page_title")} className={KR_DISPLAY}>
              {name}
            </h1>
            <p data-ux-key={dateToolKey(tool, "page_lead")} className={`${KR_BODY} mt-2`}>
              {lead}
            </p>
          </div>
          {tool === "taekil" ? (
            <AlmanacFigure label={copy.page.almanacAlt} className="size-[104px] shrink-0 min-[1100px]:size-[152px]" />
          ) : null}
        </div>
      </Patch>
    </div>
  );
}

function Guide({ tool, copy }: { tool: DateTool; copy: DateToolCopy }) {
  return (
    <PatchGrid
      columns={1}
      className={
        "self-start group-has-[[data-status=result]]/tool:hidden " +
        (tool === "iljin" ? "group-has-[[data-status=loading]]/tool:hidden" : "")
      }
    >
      <Patch tone="kr-yeonjjok" weave>
        <h2 data-ux-key={dateToolKey(tool, "guide_title")} className={KR_BRAND}>
          {copy.page.guideTitle}
        </h2>
        <ul className="mt-3 space-y-3">
          {Object.entries(copy.tools[tool].guides).map(([name, text]) => (
            <li key={name} data-ux-key={dateToolKey(tool, name)} className={KR_BODY}>
              {text}
            </li>
          ))}
        </ul>
      </Patch>
    </PatchGrid>
  );
}

/** 생년월일을 넣지 않아도 볼 수 있는 손 없는 날 달력의 입구다. 결과가 나온 뒤에도 남는다. */
function SonnalEntry({ locale, copy }: { locale: AppLocale; copy: DateToolCopy }) {
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-yeonssuk" weave href={sonnalHref(locale, null)} uxKey={dateToolKey("taekil", "link_sonnal")}>
        <span className={`${KR_BRAND} block`}>{copy.sonnal.entryTitle}</span>
        <span className={`${KR_CAPTION} mt-1 block`}>{copy.sonnal.entryNote}</span>
      </Patch>
    </PatchGrid>
  );
}

export function DateToolPage({
  tool,
  locale,
  defaultCountry,
  received = null,
}: {
  tool: DateTool;
  locale: AppLocale;
  /** 출생지에서 처음 골라 둘 나라다. */
  defaultCountry: string;
  /** 누가 보낸 일간 카드로 열었을 때의 글자다. 만세력에서만 쓴다. */
  received?: Stem | null;
}): JSX.Element {
  const copy = dateToolCopy(locale);
  const today = nowInKorea();
  return (
    <PageFrame
      locale={locale}
      pathname={dateToolHref(tool, locale)}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link
          href={publicPath(locale, "")}
          prefetch={false}
          data-ux-key={dateToolKey(tool, "home_link")}
          className="flex min-h-12 items-center min-[840px]:hidden"
        >
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <div className={`group/tool grid grid-cols-[minmax(0,1fr)] ${tool === "manse" ? "gap-3 min-[600px]:gap-6" : "gap-6"} ${LAYOUT[tool]}`}>
        {tool === "manse" ? <LowHero tool={tool} copy={copy} /> : <Hero tool={tool} copy={copy} />}
        {received === null ? null : (
          <ReceivedCard copy={dateToolScreenCopy(locale)} day={manseDayCopy(locale)} stem={received} />
        )}
        {tool === "iljin" ? (
          <IljinToday locale={locale} today={today} className="min-[1100px]:col-start-2 min-[1100px]:row-start-2" />
        ) : null}
        <DateToolScreen
          tool={tool}
          copy={dateToolScreenCopy(locale)}
          defaultCountry={defaultCountry}
          example={tool === "manse" ? <ManseExample locale={locale} /> : undefined}
          guide={tool === "manse" ? <ManseGuide locale={locale} /> : undefined}
        />
        {tool === "taekil" ? (
          // 결과는 두 단을 다 쓰므로 그때는 결과 아래 줄로 내린다.
          <div
            className={
              "grid content-start gap-6 min-[1100px]:col-start-1 min-[1100px]:row-start-2 " +
              "min-[1100px]:group-has-[[data-status=result]]/tool:row-start-3"
            }
          >
            <Guide tool={tool} copy={copy} />
            <SonnalEntry locale={locale} copy={copy} />
            <CalendarEntry locale={locale} uxKey={dateToolKey("taekil", "link_calendar")} />
          </div>
        ) : null}
        {tool === "taekil" ? (
          <div className="mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-10 min-[1100px]:col-span-2">
            <TaekilRules locale={locale} />
            <TaekilSample locale={locale} today={today} />
          </div>
        ) : null}
        {tool === "iljin" ? (
          <div className="mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-10 min-[1100px]:col-span-2">
            <IljinByStem locale={locale} today={today} />
            <IljinWeek locale={locale} today={today} />
            <Guide tool={tool} copy={copy} />
            <LunarEntry locale={locale} uxKey={dateToolKey("iljin", "link_lunar")} />
          </div>
        ) : null}
        {tool === "manse" ? <LunarEntry locale={locale} uxKey={dateToolKey("manse", "link_lunar")} /> : null}
      </div>
    </PageFrame>
  );
}
