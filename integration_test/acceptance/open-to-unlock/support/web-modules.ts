/**
 * 루트 시험 파일이 apps/web 의 react 와 react-dom/server 를 쓰게 한다.
 *
 * 루트 node_modules 에는 react 와 react-dom 이 없어서 시험 파일이 이름으로 import 하면 풀리지 않는다.
 * apps/web/package.json 을 기준으로 `createRequire` 를 만들어 apps/web 의 사본을 빌린다.
 * @testing-library/react 도 같은 react 한 벌을 쓰므로, 여기서 만든 요소를 그려도 인스턴스가 갈리지 않는다.
 *
 * 저장소 루트는 이 파일 위치에서 계산한다(절대경로를 적지 않는다).
 * `new URL("상대경로", import.meta.url)` 꼴은 쓰지 않는다. jsdom 환경에서는 vite 가 이 꼴을 http://localhost:3000/@fs/... 로 바꿔
 * fileURLToPath 가 "The URL must be of scheme file" 로 던진다.
 * JSX 대신 `React.createElement` 로 요소를 만든다. `.tsx` 시험은 파일 머리에 classic JSX pragma 를 두고 `React` 를 여기서 가져온다.
 */

import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { ReactElement } from "react";

const webPackageJson = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../apps/web/package.json");

export const requireFromWeb = createRequire(webPackageJson);

export const React = requireFromWeb("react") as typeof import("react");

export const ReactDOMServer = requireFromWeb("react-dom/server") as typeof import("react-dom/server");

/** 요소를 HTML 문자열로 그린다. 하이드레이션용 표시가 없는 `renderToStaticMarkup` 결과다. */
export function renderToHtml(element: ReactElement): string {
  return ReactDOMServer.renderToStaticMarkup(element);
}
