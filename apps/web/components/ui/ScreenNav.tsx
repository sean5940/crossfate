import Link from "next/link";
import type { JSX } from "react";

import { JagaeBand } from "@/components/newyear/JagaeBand";
import { KR_BRAND, KR_CAPTION, KrIcon } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { ACTIVE_PATCH, ACTIVE_PATCH_WIDE, navItems, type NavKey } from "@/components/ui/nav-items";
import type { AppLocale } from "@/i18n/config";

/** 화면 첫 마디가 내비의 어느 갈래에 드는지다. 없는 화면은 아무 항목도 고르지 않는다. */
const NAV_SECTIONS: Readonly<Record<string, NavKey>> = {
  "": "home",
  birth: "birth",
  santong: "omikuji",
  guides: "guide",
  system: "guide",
  compare: "guide",
  type: "types",
  manse: "birth",
  iljin: "birth",
  taekil: "birth",
};

/** 공통 틀의 내비게이션이다. 좁은 폭은 바닥에 붙는 막대, 폭 840 부터 왼쪽 서랍이다. `path` 에는 언어 접두가 없다.
 * `showBrand` 가 거짓이면 서랍에 서비스 이름을 두지 않는다. 머리줄이 이름을 보이는 화면이 쓴다. */
export function ScreenNav({
  locale,
  path,
  showBrand = true,
}: {
  locale: AppLocale;
  path: string;
  showBrand?: boolean;
}): JSX.Element {
  const { nav, brand } = frameCopy(locale);
  const segments = path.split("/").filter(Boolean);
  const section = NAV_SECTIONS[segments[0] ?? ""];
  return (
    <nav
      data-frame-chrome=""
      aria-label={nav.label}
      className={
        "sticky bottom-(--consent-banner-h,0px) z-20 border-t border-(--kr-jagae-deep) bg-(--kr-nav-bg) " +
        "min-[840px]:top-0 min-[840px]:bottom-auto min-[840px]:order-first min-[840px]:h-dvh min-[840px]:self-start " +
        "min-[840px]:border-t-0 min-[840px]:border-r"
      }
    >
      <div className="hidden min-[840px]:block">
        <JagaeBand />
        {showBrand ? <p className={`${KR_BRAND} px-7 pt-6 pb-4`}>{brand}</p> : <div className="h-6" />}
      </div>
      <ul className="flex h-20 items-stretch min-[840px]:h-auto min-[840px]:flex-col min-[840px]:gap-1 min-[840px]:px-3">
        {navItems(locale).map(({ key, href }) => {
          const active = key === section;
          // 같은 갈래의 아래 쪽은 고른 모양만 하고 「지금 쪽」이라고 읽지 않는다.
          const here =
            active &&
            segments.length <= 1 &&
            (key !== "guide" || segments[0] === "guides") &&
            (key !== "birth" || segments[0] === "birth");
          return (
            <li key={key} className="min-w-0 flex-1 min-[840px]:flex-none">
              <Link
                href={href}
                prefetch={false}
                aria-current={here ? "page" : undefined}
                className={
                  `${KR_CAPTION} flex h-full flex-col items-center justify-center gap-1 text-center ` +
                  "min-[840px]:h-auto min-[840px]:min-h-12 min-[840px]:flex-row min-[840px]:justify-start " +
                  "min-[840px]:gap-3 min-[840px]:px-4 min-[840px]:text-[15px] min-[840px]:leading-[22px] " +
                  (active ? `font-bold ${ACTIVE_PATCH_WIDE}` : "")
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
