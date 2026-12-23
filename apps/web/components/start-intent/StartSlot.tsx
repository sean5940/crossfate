/**
 * 결과 화면에서 시작 표시가 가리키는 기존 자리를 감싸는 구획.
 * 첫 자식인 제목이 포커스와 스크롤 대상이다. 안쪽은 기존 자리(그룹 만들기 또는 궁합 초대) 그대로다.
 */
import type { ReactNode } from "react";

import { KR_BRAND } from "@/components/newyear/kr-ui";
import type { StartIntent } from "@/lib/start-intent";
import { StartSlotFocus } from "./StartSlotFocus";

export interface StartSlotProps {
  intent: StartIntent;
  heading: string;
  children: ReactNode;
}

const KEY = "ux.epic_20261102.03";
const HEADING_ID = "start-slot-heading";

export function StartSlot({ heading, children }: StartSlotProps) {
  return (
    <section data-ux-key={`${KEY}.start_slot`} className="mt-8 first:mt-0">
      <h2
        id={HEADING_ID}
        tabIndex={-1}
        data-ux-key={`${KEY}.start_heading`}
        className={`${KR_BRAND} mb-4 scroll-mt-4`}
      >
        {heading}
      </h2>
      {children}
      <StartSlotFocus headingId={HEADING_ID} />
    </section>
  );
}
