/**
 * 뽑기 결과 라우트의 404 화면이다 (ADR-0042 6절). 본문은 `OmikujiResultNotFound` 가 그리고 TASK-2 가 채운다.
 */

import type { JSX } from "react";

import { OmikujiResultNotFound } from "@/components/omikuji/OmikujiResultNotFound";

export default function NotFound(): JSX.Element {
  return (
    <div data-calm="true">
      <OmikujiResultNotFound />
    </div>
  );
}
