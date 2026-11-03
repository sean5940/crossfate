/**
 * 처리방침의 GA4 항목. 지금은 몸체 없는 스텁이라 아무것도 그리지 않고 문구는 모두 빈 문자열이다.
 */
import type { AppLocale } from "@/i18n/config";

export interface PrivacyGa4SectionProps {
  locale: AppLocale;
  sectionNumber?: string;
}

export function PrivacyGa4Section(props: PrivacyGa4SectionProps) {
  void props;
  return <></>;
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

export function getPrivacyGa4Messages(locale: AppLocale): PrivacyGa4Messages {
  void locale;
  return {
    heading: "",
    effectiveDateTemplate: "",
    processedItemsHeading: "",
    processedItems: "",
    purposeHeading: "",
    purpose: "",
    retentionHeading: "",
    retentionTemplate: "",
    transferHeading: "",
    transferRecipientLabel: "",
    transferRecipient: "",
    transferCountryLabel: "",
    transferCountry: "",
    transferItemsLabel: "",
    transferItems: "",
    transferMethodLabel: "",
    transferMethod: "",
    withdrawalHeading: "",
    withdrawal: "",
    cookieSettingsLink: "",
  };
}

export function formatEffectiveDate(
  isoDate: string,
  locale: AppLocale,
  template: string,
): string {
  void isoDate;
  void locale;
  void template;
  return "";
}

export function formatRetention(locale: AppLocale, months?: number): string {
  void locale;
  void months;
  return "";
}
