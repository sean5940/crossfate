/** 띠에서 생일 궁합으로 넘어가는 자리다. 생년월일 입력 화면에 궁합 시작 표시를 붙여 연다. */
import type { JSX } from "react";

import { KR_BODY } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { publicPath } from "@/i18n/public-path";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { withStartIntent } from "@/lib/start-intent";

export function BirthMatchButton({
  locale,
  note,
  label,
  uxKey,
  quiet = false,
}: {
  locale: ZodiacMatchLocale;
  note: string;
  label: string;
  uxKey: string;
  /** 화면에 주 단추가 이미 있으면 참이다. */
  quiet?: boolean;
}): JSX.Element {
  return (
    <div data-cf-template="" className="mt-6 max-w-[480px]">
      <p className={KR_BODY}>{note}</p>
      <Button href={withStartIntent(publicPath(locale, "/birth"), "match")} variant={quiet ? "secondary" : "primary"} uxKey={uxKey} className="mt-3">
        {label}
      </Button>
    </div>
  );
}
