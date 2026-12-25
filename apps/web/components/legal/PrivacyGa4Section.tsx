/**
 * 처리방침의 Google Analytics 항목. 한국어·영어 처리방침 본문 끝에 한 절로 끼운다.
 *
 * 배너의 처리방침 링크(`#google-analytics`)가 이 절 제목으로 온다. 약관 페이지에는 고정 머리가 없어
 * 제목의 `scroll-margin-top` 은 16px 만 둔다.
 * 문구는 `i18n/privacy-ga4.json` 의 로케일별 `privacyGa4.*` 에 있고 보유 기간의 개월 수는 문구가 아니라
 * `GA4_DATA_RETENTION_MONTHS` 에서 채운다. 그래서 문구와 GA4 속성 설정값이 따로 바뀌지 않는다.
 * 2027년 1월 판의 새 글은 `i18n/legal/privacy-2027-sections.json` 에 있고 본문 판의 적용일로 가려 같은 날 바뀐다.
 */
import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import type { CopyLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import privacy2027Sections from "@/i18n/legal/privacy-2027-sections.json";
import privacyGa4Dictionary from "@/i18n/privacy-ga4.json";
import { GA4_DATA_RETENTION_MONTHS, PRIVACY_GA4_EFFECTIVE_DATE } from "@/lib/analytics/settings";
import { PRIVACY_2027_EFFECTIVE_DATE } from "@/lib/legal";

const KEY_PREFIX = "ux.epic_20261102.06.";

export interface PrivacyGa4SectionProps {
  locale: CopyLocale;
  sectionNumber?: string;
  /** 본문으로 보이는 처리방침 판의 적용일이다. 없으면 2027년 1월 판 전의 글이다. */
  updatedAt?: string;
}

export function PrivacyGa4Section({ locale, sectionNumber, updatedAt = PRIVACY_GA4_EFFECTIVE_DATE }: PrivacyGa4SectionProps) {
  const m = privacyGa4Content(locale, updatedAt);
  const heading = sectionNumber ? `${sectionNumber}. ${m.heading}` : m.heading;
  const paragraph = "text-[14px] leading-relaxed text-[var(--color-text)]/85";
  const subheading = "font-display text-[15px] font-bold";
  const transfer = [
    ["transfer_recipient", m.transferRecipientLabel, m.transferRecipient],
    ["transfer_country", m.transferCountryLabel, m.transferCountry],
    ["transfer_items", m.transferItemsLabel, m.transferItems],
    ["transfer_method", m.transferMethodLabel, m.transferMethod],
    ...(m.transferBasis === undefined ? [] : [["transfer_basis", m.transferBasisLabel, m.transferBasis] as const]),
  ] as const;

  return (
    <section data-ux-key={`${KEY_PREFIX}ga4_section`}>
      <h2
        id="google-analytics"
        tabIndex={-1}
        data-ux-key={`${KEY_PREFIX}ga4_heading`}
        className="scroll-mt-4 font-display text-xl font-bold text-[var(--color-gold-soft)]"
      >
        {heading}
      </h2>
      <p data-ux-key={`${KEY_PREFIX}effective_date`} className="mt-2 text-[12px] text-[var(--color-muted)]">
        {privacyGa4EffectiveLine(locale, updatedAt)}
      </p>
      <div className="mt-3 space-y-2.5">
        <h3 className={subheading}>{m.processedItemsHeading}</h3>
        {m.processedItems.length === 1 ? (
          <p data-ux-key={`${KEY_PREFIX}processed_items`} className={paragraph}>
            {m.processedItems[0]}
          </p>
        ) : (
          <div data-ux-key={`${KEY_PREFIX}processed_items`} className="space-y-2.5">
            {m.processedItems.map((item) => (
              <p key={item} className={paragraph}>
                {item}
              </p>
            ))}
          </div>
        )}
        <h3 className={subheading}>{m.purposeHeading}</h3>
        <p data-ux-key={`${KEY_PREFIX}purpose`} className={paragraph}>
          {m.purpose}
        </p>
        <h3 className={subheading}>{m.retentionHeading}</h3>
        <p data-ux-key={`${KEY_PREFIX}retention`} className={paragraph}>
          {privacyGa4Retention(locale, updatedAt)}
        </p>
        <h3 className={subheading}>{m.transferHeading}</h3>
        <dl data-ux-key={`${KEY_PREFIX}transfer`} className="space-y-1.5 text-[14px] leading-relaxed">
          {transfer.map(([key, label, value]) => (
            <div key={key} className="flex gap-3">
              <dt className="w-28 shrink-0 text-[var(--color-muted)]">{label}</dt>
              <dd data-ux-key={`${KEY_PREFIX}${key}`} className="text-[var(--color-text)]/85">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <h3 className={subheading}>{m.withdrawalHeading}</h3>
        <div data-ux-key={`${KEY_PREFIX}withdrawal`} className="space-y-2.5">
          <p data-ux-key={`${KEY_PREFIX}withdrawal_text`} className={paragraph}>
            {m.withdrawal}
          </p>
          <p className="text-[14px]">
            <CookieSettingsButton
              label={m.cookieSettingsLink}
              uxKey={`${KEY_PREFIX}cookie_settings_link`}
              className="text-[var(--color-gold)] underline underline-offset-4"
            />
          </p>
        </div>
      </div>
    </section>
  );
}

export interface PrivacyGa4Messages {
  heading: string;
  effectiveDateTemplate: string;
  processedItemsHeading: string;
  processedItems: string;
  purposeHeading: string;
  purpose: string;
  retentionHeading: string;
  retentionTemplate: string;
  transferHeading: string;
  transferRecipientLabel: string;
  transferRecipient: string;
  transferCountryLabel: string;
  transferCountry: string;
  transferItemsLabel: string;
  transferItems: string;
  transferMethodLabel: string;
  transferMethod: string;
  withdrawalHeading: string;
  withdrawal: string;
  cookieSettingsLink: string;
}

const PRIVACY_GA4_MESSAGES: Record<CopyLocale, PrivacyGa4Messages> = {
  ko: privacyGa4Dictionary.ko.privacyGa4,
  en: privacyGa4Dictionary.en.privacyGa4,
};

export function getPrivacyGa4Messages(locale: CopyLocale): PrivacyGa4Messages {
  return PRIVACY_GA4_MESSAGES[locale];
}

/** 판의 적용일로 고른 글이다. 새 판은 처리 항목이 여러 문단이고 이전 근거가 있다. */
export interface PrivacyGa4Content extends Omit<PrivacyGa4Messages, "processedItems"> {
  processedItems: readonly string[];
  transferBasisLabel?: string;
  transferBasis?: string;
}

export function privacyGa4Content(locale: CopyLocale, updatedAt: string): PrivacyGa4Content {
  if (updatedAt >= PRIVACY_2027_EFFECTIVE_DATE) return privacy2027Sections[locale].privacyGa4;
  const { processedItems, ...rest } = getPrivacyGa4Messages(locale);
  return { ...rest, processedItems: [processedItems] };
}

/** 「개정 시행일」 줄이다. */
export function privacyGa4EffectiveLine(locale: CopyLocale, updatedAt: string): string {
  const date = updatedAt >= PRIVACY_2027_EFFECTIVE_DATE ? PRIVACY_2027_EFFECTIVE_DATE : PRIVACY_GA4_EFFECTIVE_DATE;
  return formatEffectiveDate(date, locale, privacyGa4Content(locale, updatedAt).effectiveDateTemplate);
}

export function privacyGa4Retention(locale: CopyLocale, updatedAt: string): string {
  return fmt(privacyGa4Content(locale, updatedAt).retentionTemplate, { months: String(GA4_DATA_RETENTION_MONTHS) });
}

/** 서버와 브라우저가 같은 글을 내도록 `Intl` 대신 달 이름을 직접 둔다. */
const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/**
 * `YYYY-MM-DD` 를 로케일 틀에 채운다. 틀의 자리는 `<YYYY>`·`<M>`·`<D>`·`<Month>` 다.
 * 꼴이 맞지 않거나 달력에 없는 날은 빈 문자열을 낸다. 잘못된 시행일이 그럴듯한 날짜로 보이지 않게 하려는 것이다.
 */
export function formatEffectiveDate(isoDate: string, locale: CopyLocale, template: string): string {
  void locale;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return "";
  const [, year, month, day] = match;
  const monthNumber = Number(month);
  const dayNumber = Number(day);
  const monthName = EN_MONTHS[monthNumber - 1];
  if (year === undefined || monthName === undefined) return "";
  // 2026-02-31 처럼 달력에 없는 날은 다음 달로 넘어가므로 되짚어 거른다.
  const parsed = new Date(Date.UTC(Number(year), monthNumber - 1, dayNumber));
  if (parsed.getUTCMonth() !== monthNumber - 1 || parsed.getUTCDate() !== dayNumber) return "";
  return template
    .replaceAll("<YYYY>", year)
    .replaceAll("<Month>", monthName)
    .replaceAll("<M>", String(monthNumber))
    .replaceAll("<D>", String(dayNumber));
}

export function formatRetention(locale: CopyLocale, months: number = GA4_DATA_RETENTION_MONTHS): string {
  return fmt(getPrivacyGa4Messages(locale).retentionTemplate, { months: String(months) });
}
