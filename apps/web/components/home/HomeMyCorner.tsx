/** 첫 화면에서 자기가 모은 궁합이나 전에 본 결과로 돌아가는 한 줄이다. 서버 컴포넌트다. 카드 셋과 섞이지 않게 카드 목록 밖에 둔다. */
import type { JSX } from "react";

import { friendBoardUxKey } from "@/components/invite/ux-key";
import { KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { Patch } from "@/components/ui/Patch";
import { localePath, type AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { friendBoardCopy } from "@/i18n/friend-board";
import type { MyCorner } from "@/server/home/my-corner";

export function HomeMyCorner({ locale, corner }: { locale: AppLocale; corner: MyCorner }): JSX.Element {
  const copy = friendBoardCopy(locale).home;
  const isFriends = corner.kind === "friends";
  return (
    // 아래 솔기는 이어지는 카드 목록의 가장자리가 맡는다.
    <div className="bg-(--kr-seam-line) px-[2px] pt-[2px]">
      <Patch
        tone="kr-yeonchija"
        href={localePath(locale, `/${isFriends ? "invite" : "result"}/${corner.id}`)}
        uxKey={friendBoardUxKey("03", isFriends ? "home_friends" : "home_result")}
        className="py-2"
      >
        <span className="flex min-h-10 flex-col justify-center">
          <span className={`${KR_BRAND} underline underline-offset-4`}>{copy[corner.kind].title}</span>
          <span className={KR_LABEL}>{isFriends ? fmt(copy.friends.desc, { count: corner.count }) : copy.result.desc}</span>
        </span>
      </Patch>
    </div>
  );
}
