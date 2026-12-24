// 손 없는 날 쪽 둘이 함께 쓰는 틀과 글이다. 서버가 다 그리고 브라우저 코드는 없다.
import Link from "next/link";
import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_BRAND, KR_DISPLAY } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolHref } from "@/lib/date-tools/entries";
import { SON_RULE_TEXT } from "@/server/date-tools/sonnal";

import { dateToolKey } from "./messages";
import { Disclaimer } from "./result-parts";

const NAME = "손 없는 날";

export function SonnalFrame({
  pathname,
  title,
  lead,
  children,
}: {
  pathname: string;
  title: string;
  lead: string;
  children: ReactNode;
}): JSX.Element {
  const [before = "", after = ""] = title.split(NAME);
  return (
    <PageFrame
      locale="ko"
      pathname={pathname}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link href="/" prefetch={false} className="flex min-h-12 items-center min-[840px]:hidden">
          교차운세
        </Link>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)]">
        <PatchGrid columns={1} className="min-[1100px]:col-span-2">
          <Patch tone="kr-chija" weave>
            <h1 data-ux-key={dateToolKey("taekil", "sonnal_title")} className={`${KR_DISPLAY} text-balance`}>
              {before}
              {/* 좁은 폭에서 이 말이 두 줄로 갈리지 않게 묶는다. */}
              <span className="whitespace-nowrap">{NAME}</span>
              {after}
            </h1>
            <p data-ux-key={dateToolKey("taekil", "sonnal_lead")} className={`${KR_BODY} mt-2`}>
              {lead}
            </p>
          </Patch>
        </PatchGrid>
        {children}
      </div>
    </PageFrame>
  );
}

/** 손 없는 날이 무엇인지와 택일로 가는 버튼이다. */
export function SonnalGuide(): JSX.Element {
  return (
    <>
      <PatchGrid columns={1}>
        <Patch tone="kr-yeonjjok" weave>
          <h2 className={KR_BRAND}>손 없는 날이란</h2>
          <p data-ux-key={dateToolKey("taekil", "sonnal_rule")} className={`${KR_BODY} mt-3`}>
            {SON_RULE_TEXT}
          </p>
          <p className={`${KR_BODY} mt-3`}>
            옛사람들은 날짜에 따라 방향을 옮겨 다니며 사람 일을 방해하는 ‘손’이 있다고 여겼어요. 이날은 손이 어느 방향에도 없다고
            보아 이사나 혼인 날로 골랐어요.
          </p>
        </Patch>
      </PatchGrid>
      <div className="space-y-3">
        <p className={KR_BODY}>택일에 생년월일을 넣으면 이 가운데 내 사주에 맞는 날을 골라 볼 수 있어요.</p>
        <Button href={dateToolHref("taekil")} uxKey={dateToolKey("taekil", "sonnal_to_taekil")}>
          내 사주로 날 고르기
        </Button>
        <Disclaimer tool="taekil" text="옛 풍습이니 재미로 참고해 주세요. 날짜는 실제 사정을 보고 정해 주세요." />
      </div>
    </>
  );
}
