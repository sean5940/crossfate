/**
 * 공유 페이지가 404 일 때 그리는 화면이다 (ADR-0041 2.3·6절). 없는 공유 ID 와 한국어가 아닌 요청이 여기로 온다.
 */

import type { JSX } from "react";

import { OMIKUJI_SHARED_COPY_KO } from "@/components/omikuji/copy";
import { OmikujiShareNotFound } from "@/components/omikuji/OmikujiShareNotFound";
import { omikujiPath } from "@/server/omikuji/paths";

export default function NotFound(): JSX.Element {
  return (
    <div data-calm="true">
      <OmikujiShareNotFound copy={OMIKUJI_SHARED_COPY_KO} drawHref={omikujiPath()} />
    </div>
  );
}
