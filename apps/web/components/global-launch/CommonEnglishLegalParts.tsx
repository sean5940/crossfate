// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0014 6절 그대로.
import type { JSX, ReactNode } from "react";

export function LegalBody(props: { children: ReactNode }): JSX.Element {
  void props;
  return <></>;
}

export function RefundSameCurrencySentence(props: { text: string }): JSX.Element {
  void props;
  return <></>;
}

export function GoverningLawClause(props: { heading: string; text: string }): JSX.Element {
  void props;
  return <></>;
}
