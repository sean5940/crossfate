import type { Metadata } from "next";

import { createReading } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { CalcStartTracker } from "@/components/analytics/CalcStartTracker";
import { PrivacyNotice, PrivacySummary, formUxKey, getFormPrivacyMessages, privacyPolicyHref } from "@/components/forms/PrivacySummary";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { BirthIntentNotice } from "@/components/start-intent/BirthIntentNotice";
import { StartIntentField } from "@/components/start-intent/StartIntentField";
import { getStartIntentMessages } from "@/components/start-intent/messages";
import { KR_BODY, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch } from "@/components/ui/Patch";
import { MatchEntry } from "@/components/zodiac-match/MatchEntry";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { isGlobalLaunchEnabled, localePath } from "@/i18n/config";
import { pageContext } from "@/i18n/server";
import { visitorCountry } from "@/lib/geo/visitor";
import { birthMatchHref } from "@/lib/pair-match/href";
import { asAppLocale, parseStartIntent, START_INTENT_PARAM } from "@/lib/start-intent";
import { minAgeFor } from "@/server/age-gate/age-gate-config";
import { getAgeGateConfig } from "@/server/age-gate/age-gate-source";
import { underAgeNoticeText } from "@/server/age-gate/notice";
import { birthSharePreview } from "@/server/seo/share-cards";

type Params = { params: Promise<{ locale: string }> };
type PageProps = Params & {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const KEY = "ux.epic_20261102.02";

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  const { metaTitle: title, metaDescription: description } = ui.birth;
  const path = localePath(locale, "/birth");
  // 첫 화면이 `?start=group` 처럼 시작 표시를 붙여 잇는다. 검색에는 표시가 없는 주소 하나만 남긴다.
  return { title, description, alternates: { canonical: path }, ...birthSharePreview(locale, description, path) };
}

export default async function BirthPage({ params, searchParams }: PageProps) {
  const { locale, ui } = await pageContext(params);
  const t = ui.birth;
  const country = await visitorCountry(locale);
  const query = await searchParams;
  const app = asAppLocale(locale);
  const intent = app === null ? null : parseStartIntent(query?.[START_INTENT_PARAM], app);
  // 이미 궁합으로 시작한 사람에게는 그리지 않는다.
  const matchLink = app === null || intent === "match" ? null : birthMatchHref(app);
  const start = app === null || intent === null ? null : getStartIntentMessages(app, intent);
  // 궁합으로 시작한 사람은 결과가 아니라 보낼 링크를 받으러 간다.
  const matchStart = start && "submit" in start ? start : null;
  const privacy = getFormPrivacyMessages(app ?? "en");
  const consentCopy = birthConsentCopy(locale);
  // 기준 나이는 요청마다 읽는다. 위 `visitorCountry` 가 요청 헤더를 읽어 이 페이지는 요청 때 그린다.
  const minAge = minAgeFor(locale, getAgeGateConfig());

  return (
    <PageFrame locale={locale} pathname="/birth">
      <div className="max-w-2xl pt-4">
        <Patch tone="kr-saemosi" weave>
          <h1 className={KR_HEADLINE}>{t.title}</h1>
          <p className={`mt-2 ${KR_BODY} text-(--kr-text-muted)`}>{t.lead}</p>
          <CalcStartTracker />

          <div data-ux-key={`${KEY}.intent_form`} className="mt-6 space-y-6">
            {start && <BirthIntentNotice messages={start} />}

            {/* 옛 Key 는 한 요소에 둘을 달 수 없어 폼을 감싼 div 에 둔다. 새 Key 는 form 자체에 단다. */}
            <div data-ux-key={uxKeyGL("01", "birth_form")}>
              <BirthForm
                action={createReading}
                submitLabel={matchStart?.submit ?? t.submit}
                nicknameHint={matchStart?.nicknameHint}
                waitHint={matchStart?.waitHint}
                defaultCountry={country}
                uxKeys={{
                  form: formUxKey("02", "birth_form"),
                  field: formUxKey("02", "birth_field"),
                  date: uxKeyGL("01", "birth_date_input"),
                  place: uxKeyGL("01", "birth_place_input"),
                  submit: formUxKey("02", "submit_button"),
                  submitText: uxKeyGL("01", "submit_button"),
                }}
                minAge={minAge}
                underAgeNotice={minAge === null ? undefined : underAgeNoticeText(minAge, ui.errors)}
                extraFields={<StartIntentField intent={intent} />}
                carriesNewyear
                // 받는 항목과 목적과 보관 기간과 해외 보관 사실을 넣기 전에 알린다.
                summary={
                  <PrivacySummary
                    screen="02"
                    text={privacy.summary}
                    linkLabel={privacy.policyLink}
                    href={privacyPolicyHref(app ?? "en")}
                  />
                }
                notice={<PrivacyNotice screen="02" text={t.privacyNote} />}
                consent={consentCopy && { copy: consentCopy, policyHref: privacyPolicyHref(app ?? "en") }}
              />
            </div>
          </div>
        </Patch>

        {/* 두 생일 궁합 화면으로 간다. 그 화면이 없는 언어는 이 화면을 궁합 시작 표시(start=match)와 함께 다시 연다.
            이미 궁합으로 시작했거나 시작 표시를 받지 않는 로캘이면 갈 곳이 없어 그리지 않는다.
            스위치를 끈 화면은 global-launch 에픽 전과 같아야 해서 켰을 때만 그린다. */}
        {isGlobalLaunchEnabled() && matchLink !== null && (
          <div className="mt-4 text-center">
            <Button variant="link" href={matchLink} uxKey={uxKeyGL("01", "match_link")}>
              {ui.result.matchCta}
            </Button>
          </div>
        )}
        <div className="mt-2 text-center">
          <MatchEntry locale={locale} uxKey="ux.zodiac_match.01.birth_entry" />
        </div>
      </div>
    </PageFrame>
  );
}
