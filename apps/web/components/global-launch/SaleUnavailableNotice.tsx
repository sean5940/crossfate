// 결제 불가(EU·영국 등) 안내다. 시그니처는 ADR-0012 6절 그대로.
// 02·03 은 구매 버튼 자리에 보이는 글이고 04(결제 화면)만 상태 안내라 role="status" 를 단다.
import type { JSX } from "react";

import { uxKeyGL } from "./ux-key";

export interface SaleUnavailableNoticeProps {
  screen: "02" | "03" | "04";
  message: string;
}

export function SaleUnavailableNotice({ screen, message }: SaleUnavailableNoticeProps): JSX.Element {
  return (
    <p
      role={screen === "04" ? "status" : undefined}
      className="mt-3 text-[15px] leading-relaxed break-keep"
      data-ux-key={uxKeyGL(screen, "eu_unavailable_notice")}
    >
      {message}
    </p>
  );
}
