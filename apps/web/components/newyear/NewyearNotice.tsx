import type { ReactNode } from "react";

import { KR_CAPTION, KR_HEADLINE, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { NewyearBar, NewyearHead } from "@/components/newyear/NewyearHead";
import { newyearInputPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 결과를 펼치지 못했을 때의 화면이다. 까닭은 위 가장자리 색과 아이콘, 글로 함께 알린다. */
export function NewyearNotice({
  locale,
  state,
  action,
}: {
  locale: NewyearLocale;
  state: "error" | "offline";
  /** 주 버튼이다. */
  action: ReactNode;
}) {
  const copy = newyearCopy(locale);
  const offline = state === "offline";
  return (
    <div data-newyear-state={state}>
      <NewyearBar locale={locale} backHref={newyearInputPath(locale)} backUxKey="ux.newyear_screens.02.back" />
      <div className="grid gap-0.5 min-[1100px]:max-w-[576px]">
        <NewyearHead locale={locale} kind="notice" />
        <KrPiece className={`border-t-4 pt-7 ${offline ? "border-(--kr-jjok)" : "border-(--kr-somok)"}`}>
          <h2 className={`${KR_HEADLINE} flex items-start gap-2`}>
            <KrIcon name={offline ? "offline" : "warning"} className="mt-1" />
            {offline ? copy.state.offlineTitle : copy.state.errorTitle}
          </h2>
          <p className="mt-2 mb-5">{offline ? copy.state.offlineBody : copy.state.errorBody}</p>
          {action}
        </KrPiece>
        <p className={`${KR_CAPTION} px-5 pt-5`}>{copy.disclaimer}</p>
      </div>
    </div>
  );
}
