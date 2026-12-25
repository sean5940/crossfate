/** 띠에서 생일 궁합으로 넘어가는 자리다. */
import type { JSX } from "react";

import { KR_BODY } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { birthMatchHref } from "@/lib/pair-match/href";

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
      <Button href={birthMatchHref(locale)} variant={quiet ? "secondary" : "primary"} uxKey={uxKey} className="mt-3">
        {label}
      </Button>
    </div>
  );
}
