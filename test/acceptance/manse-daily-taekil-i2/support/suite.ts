/** 시험 파일마다 운영 빌드 서버 하나와 브라우저 하나를 띄우고 끝나면 닫는다. 빌드는 파일끼리 나눠 쓴다. */
import type { Browser } from "playwright";
import { afterAll, beforeAll } from "vitest";

import { startWeb, type Web } from "../../crossfate-s3-design-md/support/web";
import { launchChromium } from "../../three-js-bucket/web-server";

export function useWeb(): { readonly web: Web } {
  let web: Web | undefined;
  beforeAll(async () => {
    web = await startWeb();
  });
  afterAll(async () => {
    await web?.stop();
  });
  return {
    get web() {
      if (web === undefined) throw new Error("서버가 아직 뜨지 않았다");
      return web;
    },
  };
}

export function useBrowser(): { readonly browser: Browser } {
  let browser: Browser | undefined;
  beforeAll(async () => {
    browser = await launchChromium();
  });
  afterAll(async () => {
    await browser?.close();
  });
  return {
    get browser() {
      if (browser === undefined) throw new Error("브라우저가 아직 뜨지 않았다");
      return browser;
    },
  };
}
