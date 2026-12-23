// 한국어 유형 페이지와 홈에서 32가지 유형 목록 페이지로 가는 테두리 버튼.
import type { JSX } from "react";

import { Button } from "@/components/ui/Button";
import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { typeIndexPath } from "@/server/type-pages/type-page-content";

export function TypeIndexLink({ uxKey }: { uxKey: string }): JSX.Element {
  return (
    <Button variant="secondary" href={typeIndexPath()} uxKey={uxKey} className="mt-6">
      {TYPE_PAGE_UI_COPY_KO.hubLink}
    </Button>
  );
}
