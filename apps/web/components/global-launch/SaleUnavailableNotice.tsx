// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { JSX } from "react";

export interface SaleUnavailableNoticeProps {
  screen: "02" | "03" | "04";
  message: string;
}

export function SaleUnavailableNotice(props: SaleUnavailableNoticeProps): JSX.Element {
  void props;
  return <></>;
}
