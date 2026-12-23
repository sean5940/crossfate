// 서버가 그리는 제목·안내와 배치다. 상태는 브라우저의 `DateToolScreen` 만 알므로 `data-status` 를 보고 CSS 로 물린다.
import Link from "next/link";
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_DISPLAY } from "@/components/newyear/kr-ui";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolHref, type DateTool } from "@/lib/date-tools/entries";

import { DateToolScreen } from "./DateToolScreen";
import { AlmanacFigure } from "./figures";
import { dateToolKey } from "./messages";

const WIDE_COLUMNS = "min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)]";

const LAYOUT: Readonly<Record<DateTool, string>> = {
  manse: WIDE_COLUMNS,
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

function Hero({ tool, title, lead }: { tool: DateTool; title: string; lead: string }) {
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
              {title}
            </h1>
            <p data-ux-key={dateToolKey(tool, "page_lead")} className={`${KR_BODY} mt-2`}>
              {lead}
            </p>
          </div>
          {tool === "taekil" ? (
            <AlmanacFigure className="size-[104px] shrink-0 min-[1100px]:size-[152px]" />
          ) : null}
        </div>
      </Patch>
    </div>
  );
}

export function DateToolPage({
  tool,
  title,
  lead,
  guides,
}: {
  tool: DateTool;
  title: string;
  lead: string;
  /** Key 이름과 글의 짝이다. */
  guides: Readonly<Record<string, string>>;
}): JSX.Element {
  return (
    <PageFrame
      locale="ko"
      pathname={dateToolHref(tool)}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link
          href="/"
          prefetch={false}
          data-ux-key={dateToolKey(tool, "home_link")}
          className="flex min-h-12 items-center min-[840px]:hidden"
        >
          교차운세
        </Link>
      }
    >
      <div className={`group/tool grid grid-cols-[minmax(0,1fr)] gap-6 ${LAYOUT[tool]}`}>
        <Hero tool={tool} title={title} lead={lead} />
        <DateToolScreen tool={tool} />
        <PatchGrid
          columns={1}
          className={
            "self-start group-has-[[data-status=result]]/tool:hidden " +
            (tool === "iljin" ? "group-has-[[data-status=loading]]/tool:hidden " : "") +
            (tool === "taekil" ? "min-[1100px]:col-start-1 min-[1100px]:row-start-2" : "")
          }
        >
          <Patch tone="kr-yeonjjok" weave>
            <h2 data-ux-key={dateToolKey(tool, "guide_title")} className={KR_BRAND}>
              이런 것을 볼 수 있어요
            </h2>
            <ul className="mt-3 space-y-3">
              {Object.entries(guides).map(([name, text]) => (
                <li key={name} data-ux-key={dateToolKey(tool, name)} className={KR_BODY}>
                  {text}
                </li>
              ))}
            </ul>
          </Patch>
        </PatchGrid>
      </div>
    </PageFrame>
  );
}
