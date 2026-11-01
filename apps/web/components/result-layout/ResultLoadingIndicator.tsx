"use client";

// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import type { JSX } from "react";

import type { ResultLayoutMessages } from "./messages";

export interface ResultLoadingIndicatorProps {
  messages?: ResultLayoutMessages;
}

export function ResultLoadingIndicator(_props: ResultLoadingIndicatorProps): JSX.Element {
  return <></>;
}
