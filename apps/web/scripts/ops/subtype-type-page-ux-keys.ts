/**
 * 유형 페이지를 렌더해 `data-ux-key` 값을 나온 순서대로 뽑는다(`dump-subtype-regression.ts` 만 쓴다).
 * 기존 `subtype-plain-renderer.ts` 는 기준 가드 허용 경로 밖이라 고치지 않고 이 파일이 그 렌더러를 감싼다.
 * 페이지 모듈은 hook 이 걸린 뒤에 읽혀야 해서 함수 안에서 동적으로 가져온다.
 */

import { Writable } from "node:stream";

import type { RegressionRenderer } from "../../test-support/subtype-regression.ts";

/** HTML 에서 `data-ux-key` 속성 값을 나온 순서대로 낸다. 같은 값이 여러 번 나오면 그대로 여러 번 낸다. */
export function uxKeysOfHtml(html: string): string[] {
  return [...html.matchAll(/\sdata-ux-key="([^"]*)"/g)].map((match) => match[1]!);
}

/** 렌더 HTML 을 끝까지 모아 문자열로 낸다. `subtype-plain-renderer.ts` 의 같은 이름 함수와 같은 경로다. */
async function renderToHtml(element: unknown): Promise<string> {
  const { renderToPipeableStream } = await import("react-dom/server");
  return new Promise<string>((done, fail) => {
    const chunks: Buffer[] = [];
    const sink = new Writable({
      write(chunk: Buffer, _encoding, callback) {
        chunks.push(Buffer.from(chunk));
        callback();
      },
    });
    sink.on("finish", () => done(Buffer.concat(chunks).toString("utf8")));
    const stream = renderToPipeableStream(element as Parameters<typeof renderToPipeableStream>[0], {
      onAllReady() {
        stream.pipe(sink);
      },
      onShellError: fail,
      onError: fail,
    });
  });
}

/** `renderer` 에 `typePageUxKeys` 메서드를 얹은 새 렌더러를 낸다. 반드시 hook 이 걸리고 `plainNodeRenderer` 가 끝난 뒤에 부른다. */
export async function withTypePageUxKeys(renderer: RegressionRenderer): Promise<RegressionRenderer> {
  const { withI18nProvider } = await import("../../components/open-step/refund-policy-page.tsx");
  const { default: TypePage } = await import("../../app/[locale]/type/[slug]/page.tsx");
  const { typeNames } = await import("@crossfate/narrate");
  const { toSlug } = await import("../../lib/typeSlug.ts");

  return {
    ...renderer,
    typePageUxKeys: async (typeKey, locale) => {
      const name = typeNames(locale)[typeKey]?.name;
      if (name === undefined) throw new Error(`유형 ${typeKey} 의 ${locale} 이름이 없다`);
      const page = await TypePage({ params: Promise.resolve({ locale, slug: toSlug(name) }) });
      return uxKeysOfHtml(await renderToHtml(withI18nProvider(locale, page)));
    },
  };
}
