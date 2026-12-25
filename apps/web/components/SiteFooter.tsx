import Link from "next/link";
import type { JSX, ReactNode } from "react";

import type { Locale } from "@crossfate/narrate";

import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import { getConsentMessages } from "@/components/analytics/messages";
import { frameCopy } from "@/components/ui/frame-copy";
import { appLocaleOf, localePath } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { legalPath } from "@/i18n/public-path";
import { BUSINESS, BUSINESS_EN, CONTACT_EMAIL, businessFooterFields, businessReady, ftcBusinessLookupUrl, ftcLookupReady } from "@/lib/legal";
import { footerLinks } from "@/server/seo/footer-links";

/** 링크 하나의 높이는 32px 이다. 휴대폰에서 이웃 링크를 잘못 누르지 않게 한다. */
const LINK = "inline-flex min-h-8 items-center hover:text-[var(--color-gold)]";

/** 바닥글 링크 한 묶음이다. 좁은 폭은 한 줄로 흐르고 폭 600 부터 세로로 늘어놓는다. */
function FooterGroup({ id, title, children }: { id: string; title: string; children: ReactNode }): JSX.Element {
  return (
    <nav aria-labelledby={id}>
      <span id={id} className="block text-xs font-bold text-[var(--color-text)]">
        {title}
      </span>
      <ul className="mt-1 flex flex-wrap gap-x-4 text-[13px] text-[var(--color-muted)] min-[600px]:flex-col">{children}</ul>
    </nav>
  );
}

function FooterItem({ href, strong = false, children }: { href: string; strong?: boolean; children: ReactNode }): JSX.Element {
  return (
    <li>
      {/* 모든 화면에 열 개 넘게 있어 미리 받지 않는다. 화면마다 서버를 열 번 더 부르게 된다. */}
      <Link href={href} prefetch={false} className={strong ? `${LINK} font-bold text-[var(--color-text)]` : LINK}>
        {children}
      </Link>
    </li>
  );
}

/**
 * 모든 페이지 본문 아래에 그리는 사이트 바닥이다. `[locale]/layout.tsx` 와 시험 진입점 `renderSiteChrome` 이 함께 쓴다.
 */
export function SiteFooter({ locale }: { locale: Locale }): JSX.Element {
  const { ui } = getMessages(locale);
  const appLocale = appLocaleOf(locale);
  const { brand, footer } = frameCopy(appLocale);
  const { tools, reading } = footerLinks(appLocale);
  const href = (path: string) => localePath(locale, path);
  // 전자상거래법 사업자 표시. 영어 화면에서도 한국 접속자에게 판매가 일어나므로 영문 값으로 같은 자리에 보인다.
  const footerBusiness = locale === "ko" ? BUSINESS : BUSINESS_EN;

  return (
    <footer data-frame-chrome="" className="mx-auto mt-16 max-w-2xl px-6 pb-12">
      <div className="thin-rule mb-6" />
      <div className="space-y-4 min-[600px]:grid min-[600px]:grid-cols-3 min-[600px]:gap-6 min-[600px]:space-y-0">
        <FooterGroup id="footer-tools" title={footer.tools}>
          <FooterItem href={href("/birth")}>{ui.footer.birth}</FooterItem>
          {tools.map((link) => (
            <FooterItem key={link.key} href={link.href}>
              {link.label}
            </FooterItem>
          ))}
        </FooterGroup>
        {reading.length === 0 ? null : (
          <FooterGroup id="footer-reading" title={footer.reading}>
            {reading.map((link) => (
              <FooterItem key={link.key} href={link.href}>
                {link.label}
              </FooterItem>
            ))}
          </FooterGroup>
        )}
        <FooterGroup id="footer-site" title={brand}>
          <FooterItem href={href("/")}>{ui.footer.home}</FooterItem>
          <FooterItem href={legalPath(locale, "terms")}>{ui.footer.terms}</FooterItem>
          {/* 개인정보처리방침은 다른 안내와 구분되게 보여야 한다. */}
          <FooterItem href={legalPath(locale, "privacy")} strong>
            {ui.footer.privacy}
          </FooterItem>
          <FooterItem href={legalPath(locale, "refund")}>{ui.footer.refund}</FooterItem>
        </FooterGroup>
      </div>
      <p className="mt-6 text-center text-[11px] leading-relaxed text-[var(--color-muted)]">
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
        <CookieSettingsButton label={getConsentMessages(appLocale).cookieSettings} />
      </p>
    </footer>
  );
}
