"use client";

import { stayWhenOffline, useReopen, type ErrorScreenProps } from "@/components/error-screen/reopen";
import { KR_BODY, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { useI18n } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { ERROR_SCREEN_COPY } from "@/i18n/error-screen";

/**
 * 화면을 그리다 던졌을 때 뜬다. 이 파일이 없으면 Next 의 영어 기본 화면이 떴다.
 * 오류의 까닭과 번호는 적지 않는다. 서버 로그에는 Next 가 남긴다.
 */
export default function ErrorScreen(props: ErrorScreenProps) {
  const { locale } = useI18n();
  const t = ERROR_SCREEN_COPY[locale];
  const [opening, reopen] = useReopen(props);

  return (
    <main className="mx-auto w-full max-w-[640px] px-4 pt-14 pb-10 text-(--kr-text)">
      <PatchGrid columns={1}>
        <Patch tone="kr-saemosi">
          {/* 주소가 그대로인 채 화면만 바뀌므로 화면 낭독기에 알린다. */}
          <div role="alert">
            <h1 className={`${KR_HEADLINE} text-balance`}>{t.title}</h1>
            <p className={`${KR_BODY} mt-4 ${locale === "ko" ? "break-keep" : ""}`}>{t.body}</p>
          </div>
          <div className="mt-6 flex flex-col items-center gap-2">
            <Button onClick={reopen} disabled={opening}>
              {t.retry}
            </Button>
            <Button variant="link" href={localePath(locale, "/")} onClick={stayWhenOffline}>
              {t.home}
            </Button>
          </div>
        </Patch>
      </PatchGrid>
    </main>
  );
}
