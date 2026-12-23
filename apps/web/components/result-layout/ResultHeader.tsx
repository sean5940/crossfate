/**
 * 결과 화면 머리 제목 (ADR-0029 6절). 서버 컴포넌트다.
 * 화면에 하나뿐인 `h1` 이다. 제목 위·옆에 영문 눈썹 라벨을 두지 않는다(DESIGN.md 화면 규칙 4).
 */
import type { JSX } from "react";

import { epicUxKey } from "@/components/checkout/ux-key";
import { KR_HEADLINE } from "@/components/newyear/kr-ui";

export function ResultHeader(props: { title: string }): JSX.Element {
  return (
    <header className="mb-6 pt-4">
      <h1
        data-ux-key={epicUxKey("03", "result_title")}
        className={`${KR_HEADLINE} break-keep`}
      >
        {props.title}
      </h1>
    </header>
  );
}
