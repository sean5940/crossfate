import Link from "next/link";

import { JagaeBand } from "@/components/newyear/JagaeBand";
import { KR_BRAND, KR_CAPTION, KrIcon } from "@/components/newyear/kr-ui";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { ACTIVE_PATCH, ACTIVE_PATCH_WIDE, navItems } from "@/components/ui/nav-items";
import type { NewyearLocale } from "@/server/newyear/texts";

/**
 * 신년 화면의 내비게이션이다. 좁은 폭은 틀 바닥에 붙는 막대, 넓은 폭은 왼쪽 서랍이다.
 * 막대는 틀 안에서만 붙어 있어 사이트 바닥글을 가리지 않는다. 서버에서만 그린다.
 */
export function NewyearNav({ locale }: { locale: NewyearLocale }) {
  const { nav, brand } = newyearCopy(locale);
  return (
    <nav
      data-print-hide=""
      aria-label={nav.label}
      className={
        "sticky bottom-(--consent-banner-h,0px) z-20 border-t border-(--kr-jagae-deep) bg-(--kr-nav-bg) " +
        "min-[840px]:top-0 min-[840px]:bottom-auto min-[840px]:order-first min-[840px]:h-dvh min-[840px]:self-start " +
        "min-[840px]:border-t-0 min-[840px]:border-r"
      }
    >
      <div className="hidden min-[840px]:block">
        <JagaeBand />
        <p className={`${KR_BRAND} px-7 pt-6 pb-4`}>{brand}</p>
      </div>
      <ul className="flex h-20 items-stretch min-[840px]:h-auto min-[840px]:flex-col min-[840px]:gap-1 min-[840px]:px-3">
        {navItems(locale).map(({ key, href }) => {
          // 시안의 선택 모양이다. 신년 화면은 다섯 곳 어디도 아니라서 현재 쪽이라고 알리지는 않는다.
          const active = key === "home";
          return (
            <li key={key} className="min-w-0 flex-1 min-[840px]:flex-none">
              <Link
                href={href}
                prefetch={false}
                className={
                  `${KR_CAPTION} flex h-full flex-col items-center justify-center gap-1 text-center ` +
                  "min-[840px]:h-12 min-[840px]:flex-row min-[840px]:justify-start min-[840px]:gap-3 min-[840px]:px-4 " +
                  `min-[840px]:text-[15px] min-[840px]:leading-[22px] ${active ? `font-bold ${ACTIVE_PATCH_WIDE}` : ""}`
                }
              >
                <span
                  className={`flex h-8 w-14 items-center justify-center min-[840px]:w-auto ${
                    active ? `${ACTIVE_PATCH} min-[840px]:contents` : ""
                  }`}
                >
                  <KrIcon name={key} filled={active} />
                </span>
                <span className="max-w-full">{nav[key]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
