/**
 * 그룹이 없다는 안내다 (ADR-0007 6절 `NoGroupNotice`). 06 과 07 이 같은 문구를 각자의 화면 Key 로 쓴다.
 */

import type { JSX } from "react";

import { NOTICE_BOX_CLASS } from "@/components/open-step/notice-style";

import { fcKeyAttr } from "./ux-key";

export interface NoGroupNoticeProps {
  screen: "06" | "07";
  text: string;
}

export function NoGroupNotice(props: NoGroupNoticeProps): JSX.Element {
  return (
    <p className={`mt-6 ${NOTICE_BOX_CLASS}`} {...fcKeyAttr(props.screen, "no_group_notice")}>
      {props.text}
    </p>
  );
}
