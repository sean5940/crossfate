"use client";

import { KR_BODY, KR_CAPTION, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { useI18n } from "@/i18n/client";
import { localePath } from "@/i18n/config";

/**
 * 찾을 수 없는 화면의 표시 부분.
 *
 * 언어 레이아웃 안쪽이라 화면 언어 문구를 쓸 수 있다. not-found 는 params 를 받지 못해서
 * 레이아웃이 넘긴 문구(I18nProvider)를 읽는다. 라우트마다 uxKey 만 다르게 넘겨 쓴다.
 * 공통 틀(`ScreenFrame`)은 두르지 않는다. 브라우저에서 도는 부품이라 언어 짝 등록표가 번들에 딸려 온다.
 */
export function NotFoundScreen({ uxKey }: { uxKey: string }) {
  const { locale, t: messages } = useI18n();
  const t = messages.notFound;

  return (
    <main data-ux-key={uxKey} className="mx-auto w-full max-w-[640px] px-4 pt-14 pb-10 text-(--kr-text)">
      <PatchGrid columns={1}>
        <Patch tone="kr-saemosi">
          <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>404</p>
          <h1 className={`${KR_HEADLINE} mt-2 break-keep`}>{t.title}</h1>
          <p className={`${KR_BODY} mt-4 break-keep`}>{t.body}</p>
          <div className="mt-6 flex flex-col gap-3">
            <Button variant="secondary" href={localePath(locale, "/")}>
              {t.home}
            </Button>
            <Button href={localePath(locale, "/birth")}>{t.birth}</Button>
          </div>
        </Patch>
      </PatchGrid>
    </main>
  );
}
