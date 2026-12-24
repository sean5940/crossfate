import Link from "next/link";
import type { JSX } from "react";

import type { Locale } from "@crossfate/narrate";

import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import { getConsentMessages } from "@/components/analytics/messages";
import { appLocaleOf, localePath } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { legalPath } from "@/i18n/public-path";
import { BUSINESS, BUSINESS_EN, CONTACT_EMAIL, businessFooterFields, businessReady, ftcBusinessLookupUrl, ftcLookupReady } from "@/lib/legal";

/**
 * 모든 페이지 본문 아래에 그리는 사이트 바닥이다. `[locale]/layout.tsx` 와 시험 진입점 `renderSiteChrome` 이 함께 쓴다.
 */
export function SiteFooter({ locale }: { locale: Locale }): JSX.Element {
  const { ui } = getMessages(locale);
  const href = (path: string) => localePath(locale, path);
  // 전자상거래법 사업자 표시. 영어 화면에서도 한국 접속자에게 판매가 일어나므로 영문 값으로 같은 자리에 보인다.
  const footerBusiness = locale === "ko" ? BUSINESS : BUSINESS_EN;

  return (
    <footer data-frame-chrome="" className="mx-auto mt-16 max-w-2xl px-6 pb-12">
      <div className="thin-rule mb-6" />
      <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-[var(--color-muted)]">
        <Link href={href("/")} className="hover:text-[var(--color-gold)]">
          {ui.footer.home}
        </Link>
        <Link href={href("/birth")} className="hover:text-[var(--color-gold)]">
          {ui.footer.birth}
        </Link>
        <Link href={legalPath(locale, "terms")} className="hover:text-[var(--color-gold)]">
          {ui.footer.terms}
        </Link>
        <Link href={legalPath(locale, "privacy")} className="hover:text-[var(--color-gold)]">
          {ui.footer.privacy}
        </Link>
        <Link href={legalPath(locale, "refund")} className="hover:text-[var(--color-gold)]">
          {ui.footer.refund}
        </Link>
      </nav>
      <p className="mt-4 text-center text-[11px] leading-relaxed text-[var(--color-muted)]">
        {ui.footer.disclaimerLine1}
        <br />
        {ui.footer.disclaimerLine2}
      </p>
      <p className="mt-2 text-center text-[11px] text-[var(--color-muted)]">
        {ui.footer.contact}{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
          {CONTACT_EMAIL}
        </a>
      </p>
      {businessReady(footerBusiness) && (
        <p className="mt-2 text-center text-[11px] leading-relaxed text-[var(--color-muted)]">
          {businessFooterFields(footerBusiness)
            .filter((field) => field.key !== "email")
            .map((field) => `${ui.legalPage[field.key as keyof typeof ui.legalPage]} ${field.value}`)
            .join(" · ")}
          {ftcLookupReady() && (
            <>
              <br />
              <a
                href={ftcBusinessLookupUrl(BUSINESS.registrationNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                {ui.legalPage.ftcLookup}
              </a>
            </>
          )}
        </p>
      )}
      <p className="mt-2 text-center text-[11px] text-[var(--color-muted)]">
        <CookieSettingsButton label={getConsentMessages(appLocaleOf(locale)).cookieSettings} />
      </p>
    </footer>
  );
}
