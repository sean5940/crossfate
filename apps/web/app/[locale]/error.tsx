"use client";

import Link from "next/link";

import { stayWhenOffline, useReopen, type ErrorScreenProps } from "@/components/error-screen/reopen";
import { useI18n } from "@/i18n/client";
import { localePath } from "@/i18n/config";

const SANS = "font-[family-name:var(--kr-font-sans)]";

/**
 * 화면을 그리다 던졌을 때 뜬다. 이 파일이 없으면 Next 의 영어 기본 화면이 떴다.
 * 오류의 까닭과 번호는 적지 않는다. 서버 로그에는 Next 가 남긴다.
 *
 * 끊긴 뒤에는 받을 수 없어 모든 쪽에 미리 실린다. 그래서 `Button`·`Patch`·`kr-ui` 를 부르지 않고 같은 클래스를 바로 적는다.
 * 그 부품의 모양을 바꾸면 여기도 바꾼다(`error-screens.test.tsx` 가 견준다).
 */
export default function ErrorScreen(props: ErrorScreenProps) {
  const { locale, t: messages } = useI18n();
  const t = messages.errorScreen;
  const [opening, reopen] = useReopen(props);

  return (
    <main className="mx-auto w-full max-w-[640px] px-4 pt-14 pb-10 text-(--kr-text)">
      <div className="bg-(--kr-seam-line) p-[2px]">
        <div data-ui="patch" className="bg-(--kr-saemosi) p-5 dark:bg-(--kr-ottchil-raised)">
          {/* 주소가 그대로인 채 화면만 바뀌므로 화면 낭독기에 알린다. */}
          <div role="alert">
            <h1 className="font-[family-name:var(--kr-font-serif)] text-[24px] leading-[32px] font-bold text-balance">{t.title}</h1>
            <p className={`${SANS} text-[16px] leading-[26px] mt-4 ${locale === "ko" ? "break-keep" : ""}`}>{t.body}</p>
          </div>
          <div className="mt-6 flex flex-col items-center gap-2">
            <button
              type="button"
              data-ui="button-primary"
              onClick={reopen}
              disabled={opening}
              className={`${SANS} flex min-h-14 w-full items-center justify-center gap-2 rounded-[4px] bg-(--kr-hongwha) px-5 py-3 text-center text-[16px] leading-[26px] font-bold text-white disabled:opacity-60`}
            >
              {t.retry}
            </button>
            <Link
              href={localePath(locale, "/")}
              prefetch={false}
              data-ui="button-link"
              onClick={stayWhenOffline}
              className={`${SANS} text-[15px] leading-[22px] font-medium inline-flex min-h-12 items-center rounded-[4px] text-(--kr-text) underline decoration-1 underline-offset-4`}
            >
              {t.home}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
