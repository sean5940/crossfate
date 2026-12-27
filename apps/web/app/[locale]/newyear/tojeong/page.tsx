/** 2027년 토정비결 조견표다. 글을 마친 언어(`TOJEONG_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { submitNewyearInput } from "@/app/[locale]/newyear/actions";
import { privacyPolicyHref } from "@/components/forms/PrivacySummary";
import { newyearPageLocale } from "@/components/newyear/newyear-page";
import { NewyearForm } from "@/components/newyear/NewyearForm";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { TojeongHead } from "@/components/newyear/TojeongHead";
import { TojeongGuide, TojeongSheet } from "@/components/newyear/TojeongSheet";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { tojeongCopy } from "@/content/tojeong";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { isTojeongLocale, type TojeongLocale } from "@/i18n/tojeong-locales";
import { newyearInputPath, TOJEONG_PATH } from "@/server/newyear/paths";
import { tojeongPageView } from "@/server/newyear/tojeong-page";
import { tojeongJsonLd, tojeongMetadata } from "@/server/seo/tojeong-head";

type Params = Promise<{ locale: string }>;

async function tojeongLocale(params: Params): Promise<TojeongLocale> {
  const locale = await newyearPageLocale(params);
  if (!isTojeongLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return tojeongMetadata(await tojeongLocale(params));
}

export default async function TojeongPage({ params }: { params: Params }): Promise<JSX.Element> {
  const locale = await tojeongLocale(params);
  const copy = tojeongCopy(locale);
  const view = tojeongPageView();
  const consentCopy = birthConsentCopy(locale, "newyear");
  return (
    <NewyearFrame locale={locale} path={TOJEONG_PATH}>
      {tojeongJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <NewyearForm
        locale={locale}
        submit={submitNewyearInput}
        consent={consentCopy && { copy: consentCopy, policyHref: privacyPolicyHref(locale) }}
        dateOnly
        backHref={newyearInputPath(locale)}
        head={<TojeongHead locale={locale} copy={copy} view={view} />}
        lead={null}
        note={null}
        aside={<TojeongGuide locale={locale} copy={copy} />}
      />
      <TojeongSheet locale={locale} copy={copy} view={view} />
    </NewyearFrame>
  );
}
