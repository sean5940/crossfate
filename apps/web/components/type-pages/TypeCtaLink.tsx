"use client";

// 「내 유형 확인하기」 버튼. 누르면 클릭 이벤트를 보낸 뒤 이동한다. TASK-1 이 채운다. 지금은 아무것도 그리지 않는 스텁이다.
import type { TypeKey } from "@crossfate/axes";
import type { JSX } from "react";

import type { TypeCtaPosition } from "@/server/type-pages/ux-key";

export function TypeCtaLink(props: {
  typeKey: TypeKey;
  position: TypeCtaPosition;
  href: string;
  variant: "primary" | "outline";
}): JSX.Element | null {
  void props;
  return null;
}
