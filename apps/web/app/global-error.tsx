"use client";

import { usePathname } from "next/navigation";

import { stayWhenOffline, useReopen, type ErrorScreenProps } from "@/components/error-screen/reopen";
import { ERROR_SCREEN_COPY, errorLocaleOf } from "@/i18n/error-screen";

/**
 * 전역 CSS 와 글꼴이 실리지 않아 `[locale]/error.tsx` 와 같은 모양을 기기 글꼴로 다시 적는다.
 * 모든 쪽에 실리므로 색 표(`lib/design/kr-tokens.ts`)를 부르지 않고 쓰는 값만 옮겨 적는다. 값이 같은지는 `error-screens.test.tsx` 가 본다.
 * 변수는 차례로 바탕·조각·솔기·글자 색이다.
 */
const CSS = `
:root{color-scheme:light dark;--b:#e7e2d3;--p:#fcfbf6;--s:#9c8f78;--t:#1c1714}
@media (prefers-color-scheme:dark){:root{--b:#1c1714;--p:#2a221d;--s:#120e0c;--t:#efe6d8}}
*{box-sizing:border-box}
body{margin:0;background:var(--b);color:var(--t);font:16px/26px sans-serif}
main{max-width:640px;margin:0 auto;padding:56px 16px 40px}
div{border:2px solid var(--s);background:var(--p);padding:20px}
h1{margin:0;font-size:24px;line-height:32px;text-wrap:balance}
p{margin:16px 0 24px}
:lang(ko){word-break:keep-all}
button{width:100%;min-height:56px;border:0;border-radius:4px;padding:12px 20px;background:#b8546a;color:white;font:inherit;font-weight:700}
button[aria-disabled]{opacity:.6}
a{display:block;width:fit-content;margin:8px auto 0;padding:11px 0;color:inherit;font-size:15px;font-weight:500;text-underline-offset:4px}
:focus-visible{outline:2px solid var(--t);outline-offset:2px}
[tabindex]{outline:none}
`;

/** 언어 레이아웃이 던졌을 때 뜬다. 레이아웃이 없어 문서를 통째로 그리고 언어는 주소에서 고른다. */
export default function GlobalErrorScreen(props: ErrorScreenProps) {
  const locale = errorLocaleOf(usePathname() ?? "/");
  const t = ERROR_SCREEN_COPY[locale];
  const [opening, reopen, heading] = useReopen(props);

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <head>
        <title>{t.title}</title>
        <meta name="viewport" content="width=device-width" />
        <style>{CSS}</style>
      </head>
      <body>
        <main>
          <div>
            <h1 ref={heading} tabIndex={-1}>
              {t.title}
            </h1>
            <p>{t.body}</p>
            <button type="button" onClick={reopen} aria-disabled={opening || undefined}>
              {t.retry}
            </button>
            {/* 라우터도 믿을 수 없는 자리라 문서를 새로 여는 링크를 쓴다. */}
            <a href={locale === "ko" ? "/" : `/${locale}`} onClick={stayWhenOffline}>
              {t.home}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
