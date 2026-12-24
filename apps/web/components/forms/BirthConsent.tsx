"use client";

import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { BirthConsentCopy } from "@/i18n/birth-consent";
import type { BirthConsentField } from "@/lib/birth-consent";

const NOTICE_ID = "birth-consent-notice";
const ERROR_ID = "birth-consent-error";

export interface BirthConsentProps {
  copy: BirthConsentCopy;
  policyHref: string;
  /** 체크하지 않은 채 제출한 칸이다. 비어 있으면 오류를 그리지 않는다. */
  missing: readonly BirthConsentField[];
  onCheck: (field: BirthConsentField) => void;
}

/**
 * 생년월일을 보내기 전에 받는 동의 칸이다. 칸은 늘 빈 채로 그린다.
 * `required` 를 달지 않는다. 달면 브라우저가 제 언어의 말풍선을 띄우고 이 화면의 오류 글은 나오지 않는다.
 */
export function BirthConsent({ copy, policyHref, missing, onCheck }: BirthConsentProps): JSX.Element {
  return (
    <div className="space-y-1">
      <p id={NOTICE_ID} className={`${KR_LABEL} text-(--kr-text-muted)`}>
        {copy.notice}{" "}
        {/* 새 창으로 연다. 같은 창에서 열면 넣던 생년월일이 지워진다. */}
        <a
          href={policyHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center font-bold text-(--kr-text) underline underline-offset-4"
        >
          {copy.policyLink}
        </a>
      </p>
      {copy.items.map(({ field, label }) => {
        const invalid = missing.includes(field);
        return (
          <label
            key={field}
            className={`flex min-h-12 cursor-pointer items-center gap-3 py-1 ${KR_LABEL} ${
              invalid ? "font-bold text-(--kr-somok) dark:text-(--kr-text)" : ""
            }`}
          >
            <input
              type="checkbox"
              name={field}
              onChange={() => onCheck(field)}
              aria-required="true"
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? `${ERROR_ID} ${NOTICE_ID}` : NOTICE_ID}
              className="size-5 shrink-0 accent-(--kr-text)"
            />
            <span>{label}</span>
          </label>
        );
      })}
      {missing.length > 0 && (
        <p id={ERROR_ID} role="alert" className={FIELD_ERROR_CLASS}>
          {copy.error}
        </p>
      )}
    </div>
  );
}
