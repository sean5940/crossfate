import Link from "next/link";
import type { JSX, ReactNode } from "react";

import { PageFrame } from "@/components/ui/PageFrame";
import type { SinsalLocale } from "@/i18n/sinsal-locales";
import { SINSAL_PATH } from "@/lib/sinsal/paths";

/** 열세 쪽의 틀이다. 뜻 쪽에서는 머리줄이 신살 찾기로 돌아가는 길이다. */
export function SinsalFrame({ locale, path, children }: { locale: SinsalLocale; path: string; children: ReactNode }): JSX.Element {
  return (
    <PageFrame
      locale={locale}
      pathname={path}
      title={
        <Link href={path === SINSAL_PATH ? "/" : SINSAL_PATH} prefetch={false} className={`flex min-h-12 items-center ${path === SINSAL_PATH ? "min-[840px]:hidden" : ""}`}>
          {path === SINSAL_PATH ? "교차운세" : "신살 찾기"}
        </Link>
      }
    >
      {children}
    </PageFrame>
  );
}
