/**
 * 메인 대시보드. 지금은 몸체 없는 스텁이라 아무것도 그리지 않는다.
 */
import type { AppLocale } from "@/i18n/config";
import type { HomeMessages } from "./messages";

export interface HomeDashboardProps {
  locale: AppLocale;
  messages: HomeMessages;
  readingCount: number | null;
}

export function HomeDashboard(props: HomeDashboardProps) {
  void props;
  return <></>;
}
