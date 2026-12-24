// @vitest-environment node
import { describe, expect, it } from "vitest";

import { decideEntry } from "../geo/entry-gate";

const ENV = { ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" };
const CHROME = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36";

function entryOf(path: string, headers: Record<string, string>) {
  return decideEntry(new Request(`https://crossfate.app${path}`, { headers: { accept: "text/html", ...headers } }), undefined, ENV);
}

const PATHS = ["/", "/newyear", "/system/saju"];

describe("로봇의 언어 이동", () => {
  it.each([
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)",
    "facebookexternalhit/1.1; kakaotalk-scrap/1.0; +https://devtalk.kakao.com/t/scrap/33984",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  ])("영어를 밝힌 로봇도 적힌 주소를 그대로 받는다: %s", (agent) => {
    for (const path of PATHS) expect(entryOf(path, { "user-agent": agent, "accept-language": "en-US,en;q=0.9" }).kind, path).toBe("forward");
  });

  it("아무 언어나 좋다는 요청은 옮기지 않는다", () => {
    for (const path of PATHS) expect(entryOf(path, { "user-agent": "node", "accept-language": "*" }).kind, path).toBe("forward");
  });

  it("영어 브라우저는 지금처럼 영어 주소로 간다. 이름에 bot 이 든 휴대폰과 카카오톡 안 브라우저도 사람이다", () => {
    for (const agent of [CHROME, CHROME.replace("Android 13", "Android 13; CUBOT KINGKONG 9"), `${CHROME} KAKAOTALK 10.4.5`, "HeadlessChrome/141.0.0.0"]) {
      for (const path of PATHS) expect(entryOf(path, { "user-agent": agent, "accept-language": "en-US" }).kind, `${agent} ${path}`).toBe("respond");
    }
  });
});
