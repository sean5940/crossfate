/**
 * 사지 않은 상세 자리 표시다 (ADR-0006 6절 `NotBoughtBlock`).
 * 문서 순서는 `deep_intro` -> `contents`(ul) > `contents_item`(li) -> `buy_button`(a, href = buyHref) 이다.
 * 제목(`deep_title`)은 부모 `PeriodDeepArea` 가 그린다. 담긴 것 목록은 누를 수 없고 구매 링크만 누를 수 있다.
 */

import { isFreeOpen } from "@/server/paid-sale/free-open";

import { card } from "../ui";
import type { NotBoughtMessages } from "./messages";
import { fcKeyAttr } from "./ux-key";

export interface NotBoughtBlockProps {
  screen: "01" | "03" | "07";
  messages: NotBoughtMessages;
  buyHref: string;
}

export function NotBoughtBlock({ screen, messages, buyHref }: NotBoughtBlockProps) {
  // 무료 열기 동안은 구매 자리를 그리지 않는다(ADR-0069 2.8).
  if (isFreeOpen()) return null;
  return (
    <>
      <p className="mt-3 text-[15px] leading-relaxed break-keep" {...fcKeyAttr(screen, "deep_intro")}>
        {messages.intro}
      </p>
      <ul className="mt-4 list-disc space-y-2" {...fcKeyAttr(screen, "contents")}>
        {messages.contents.map((item) => (
          <li
            key={item}
            className={`ml-5 ${card} px-4 py-3 text-[15px] break-keep`}
            {...fcKeyAttr(screen, "contents_item")}
          >
            {item}
          </li>
        ))}
      </ul>
      <a
        href={buyHref}
        className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-bold text-[var(--color-ink)]"
        {...fcKeyAttr(screen, "buy_button")}
      >
        {messages.buyButton}
      </a>
    </>
  );
}
