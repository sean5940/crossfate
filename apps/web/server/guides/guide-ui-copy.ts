// TASK-0a 스텁, 고정 문구는 TASK-4 가 채운다.
import type { GuideLang } from "./guide-types";

export interface GuideUiCopy {
  indexTitle: string;
  homeLink: string;
  compareHeading: string;
  compareBasedOn: string;
  compareLooksAt: string;
  startLead: string;
  startLink: string;
}

const EMPTY_COPY: GuideUiCopy = {
  indexTitle: "",
  homeLink: "",
  compareHeading: "",
  compareBasedOn: "",
  compareLooksAt: "",
  startLead: "",
  startLink: "",
};

export const GUIDE_UI_COPY: Readonly<Record<GuideLang, GuideUiCopy>> = {
  ko: EMPTY_COPY,
  en: EMPTY_COPY,
};
