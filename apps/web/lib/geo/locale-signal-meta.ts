/**
 * 언어 신호를 HTML 응답의 `<head>` 끝에 meta 한 줄로 싣는다(ADR-0074 6절).
 * `worker.ts` 는 빌드 산출물을 import 해 시험이 부르지 못하므로 함수를 여기 둔다.
 */
import { LOCALE_SIGNAL_META_NAME, encodeSignalMeta, type LocaleSignal } from "../../i18n/locale-route";

/** Workers 런타임에만 있는 전역이다. 쓰는 만큼만 타입을 적는다. */
type HeadRewriter = {
  on(selector: string, handlers: { element(head: { append(html: string, options: { html: boolean }): void }): void }): HeadRewriter;
  transform(response: Response): Response;
};

/** HTML 이 아니거나 신호가 null 이면 받은 응답 그대로다. 자동 판정 신호는 이동 주소의 조각에 실리므로 여기서 싣지 않는다. */
export function injectLocaleSignalMeta(response: Response, signal: LocaleSignal | null): Response {
  if (signal === null || signal.kind === "auto_route" || response.body === null) return response;
  if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("text/html")) return response;

  // 값은 정해진 언어 이름과 점뿐이라 HTML 이스케이프가 필요 없다.
  const meta = `<meta name="${LOCALE_SIGNAL_META_NAME}" content="${encodeSignalMeta(signal)}">`;
  const headers = new Headers(response.headers);
  // 본문이 길어지므로 원래 길이를 지운다.
  headers.delete("content-length");
  const init = { status: response.status, statusText: response.statusText, headers };

  const Rewriter = (globalThis as { HTMLRewriter?: new () => HeadRewriter }).HTMLRewriter;
  if (Rewriter) {
    return new Rewriter()
      .on("head", { element: (head) => head.append(meta, { html: true }) })
      .transform(new Response(response.body, init));
  }
  return new Response(insertBeforeHeadEnd(response, meta), init);
}

/** `HTMLRewriter` 가 없는 Node 시험이 쓰는 길이다. 본문을 다 읽은 뒤 첫 `</head>` 앞에 넣는다. */
function insertBeforeHeadEnd(response: Response, meta: string): ReadableStream<Uint8Array> {
  return new ReadableStream({
    async start(controller) {
      const html = await response.text();
      controller.enqueue(new TextEncoder().encode(html.replace("</head>", () => `${meta}</head>`)));
      controller.close();
    },
  });
}
