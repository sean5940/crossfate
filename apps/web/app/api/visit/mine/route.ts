/**
 * 운영자가 자기 기기를 방문 수에서 빼는 주소다. 화면 어디에도 잇지 않는다.
 * 여는 것만으로 이 브라우저에 쿠키를 두고 `?off=1` 이면 지운다. 저장소에는 아무것도 적지 않는다.
 */
import { OWN_DEVICE_COOKIE } from "@/server/landing/visit";

export const dynamic = "force-dynamic";

const YEAR_SECONDS = 31_536_000;

function page(title: string, body: string, link: { href: string; label: string }): string {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="color-scheme" content="light dark"><title>${title}</title></head><body style="font:18px/1.6 system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1.25rem"><h1 style="font-size:1.4rem">${title}</h1><p>${body}</p><p><a href="${link.href}" style="display:inline-block;padding:.6rem 0">${link.label}</a></p></body></html>`;
}

const ON_PAGE = page(
  "이 기기는 방문 수에서 빼요",
  "이 브라우저로 여는 화면은 앞으로 1년 동안 세지 않아요. 카카오톡처럼 앱 안에서 여는 브라우저는 따로라서 그 안에서 이 주소를 한 번 더 열어야 해요.",
  { href: "/api/visit/mine?off=1", label: "다시 세기" },
);
const OFF_PAGE = page("이 기기도 방문 수에 넣어요", "이 브라우저로 여는 화면을 다시 세요.", {
  href: "/api/visit/mine",
  label: "방문 수에서 빼기",
});

export function GET(request: Request): Response {
  const off = new URL(request.url).searchParams.get("off") === "1";
  return new Response(off ? OFF_PAGE : ON_PAGE, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "Set-Cookie": `${OWN_DEVICE_COOKIE}=${off ? "" : "1"}; Max-Age=${off ? 0 : YEAR_SECONDS}; Path=/; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}
