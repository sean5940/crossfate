"use client";

import { usePathname } from "next/navigation";

import { stayWhenOffline, useReopen, type ErrorScreenProps } from "@/components/error-screen/reopen";
import { LOCALE_SETTINGS, localePath } from "@/i18n/config";
import { ERROR_SCREEN_COPY, errorLocaleOf } from "@/i18n/error-screen";
import { KR_TOKENS } from "@/lib/design/kr-tokens";

const { light, dark } = KR_TOKENS;

/** 전역 CSS 와 글꼴이 실리지 않아 `[locale]/error.tsx` 와 같은 모양을 기기 글꼴로 다시 적는다. */
const CSS = `
:root{color-scheme:light dark;--bg:${light["kr-changho"]};--piece:${light["kr-saemosi"]};--seam:${light["kr-seam-day"]};--text:${light["kr-ottchil"]}}
@media (prefers-color-scheme:dark){:root{--bg:${dark["kr-ottchil"]};--piece:${dark["kr-ottchil-raised"]};--seam:${dark["kr-seam-night"]};--text:${dark["kr-mosi"]}}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:16px/26px sans-serif}
main{max-width:640px;margin:0 auto;padding:56px 16px 40px}
div{border:2px solid var(--seam);background:var(--piece);padding:20px}
h1{margin:0;font:700 24px/32px serif;text-wrap:balance}
p{margin:16px 0 24px}
:lang(ko){word-break:keep-all}
button{display:block;width:100%;min-height:56px;border:0;border-radius:4px;padding:12px 20px;background:${light["kr-hongwha"]};color:white;font:700 16px/26px sans-serif;cursor:pointer}
button:disabled{opacity:.6}
a{display:flex;align-items:center;width:fit-content;min-height:48px;margin:8px auto 0;color:inherit;font:500 15px/22px sans-serif;text-underline-offset:4px}
:focus-visible{outline:2px solid var(--text);outline-offset:2px}
`;

/** 언어 레이아웃이 던졌을 때 뜬다. 레이아웃이 없어 문서를 통째로 그리고 언어는 주소에서 고른다. */
export default function GlobalErrorScreen(props: ErrorScreenProps) {
  const locale = errorLocaleOf(usePathname() ?? "/");
  const t = ERROR_SCREEN_COPY[locale];
  const { lang, dir } = LOCALE_SETTINGS[locale];
  const [opening, reopen] = useReopen(props);

  return (
    <html lang={lang} dir={dir}>
      <head>
        <title>{t.title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{CSS}</style>
      </head>
      <body>
        <main>
          <div>
            <h1>{t.title}</h1>
            <p>{t.body}</p>
            <button type="button" onClick={reopen} disabled={opening}>
              {t.retry}
            </button>
            {/* 라우터도 믿을 수 없는 자리라 문서를 새로 여는 링크를 쓴다. */}
            <a href={localePath(locale, "/")} onClick={stayWhenOffline}>
              {t.home}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
