// 유형 페이지와 홈에서 32가지 유형 목록 페이지로 가는 테두리 버튼.
import type { JSX } from "react";

import { Button } from "@/components/ui/Button";
import type { TypePageLocale } from "@/content/type-pages/locales";
import { typeIndexPath } from "@/server/type-pages/type-page-content";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";

export function TypeIndexLink({ uxKey, locale }: { uxKey: string; locale: TypePageLocale }): JSX.Element {
  return (
    <Button variant="secondary" href={typeIndexPath(locale)} uxKey={uxKey} className="mt-6">
      {TYPE_PAGE_PACKS[locale].ui.hubLink}
    </Button>
  );
}
