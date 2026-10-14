// @vitest-environment node
/**
 * 세션 도우미(sessions.ts)가 약속한 대로 동작하는지 확인하는 파일이다.
 * 소유자 쿠키 값의 계산 방식, 세션 P 가 갖는 쿠키, 세션을 고르지 않았을 때의 기본 세션을 본다.
 * useSession 이 OWNER_SECRET 을 시험 열쇠로 두는지, resetSession 이 세션과 OWNER_SECRET 을 되돌리는지도 본다.
 * 두 세션이 렌더한 HTML 의 리포트 영역을 뽑아 견주는 도우미(report-area.ts)도 여기서 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { reportAreaHtml, sameReportArea } from "./support/report-area";
import {
  nextHeadersSessionModule,
  ownerCookieValue,
  OWNER_SECRET_FOR_TESTS,
  resetSession,
  SESSION_O,
  sessionP,
  useSession,
} from "./support/sessions";

// 먼저 resetSession 이 OWNER_SECRET 을 시험이 stubEnv 로 둔 값으로 되돌리고 그다음 unstubAllEnvs 가 프로세스의 처음 값으로 되돌린다.
// 순서를 바꾸면 stubEnv 로 둔 값이 프로세스에 남는다.
afterEach(() => {
  resetSession();
  vi.unstubAllEnvs();
});

describe("env: 소유자 쿠키 값", () => {
  it("env: 결과 아이디가 다르면 쿠키 값이 다르다", () => {
    expect(ownerCookieValue("luck-subject-a")).not.toBe(ownerCookieValue("luck-subject-b"));
  });

  it("env: 열쇠가 다르면 같은 결과 아이디라도 쿠키 값이 다르다", () => {
    expect(ownerCookieValue("luck-subject-a", "열쇠 하나")).not.toBe(ownerCookieValue("luck-subject-a", "열쇠 둘"));
  });

  // HMAC-SHA256(열쇠 "key", 메시지 "The quick brown fox jumps over the lazy dog") 의 알려진 값을 base64url 로 옮긴 문자열이다. 일반 base64 라면 + 와 = 가 든다.
  it("env: 알려진 HMAC-SHA256 예시의 쿠키 값은 패딩 없는 base64url 문자열이다", () => {
    const value = ownerCookieValue("The quick brown fox jumps over the lazy dog", "key");

    expect(value).toBe("97yD9DBThCSxMpjmqm-xQ-9NWaFJRhdZl0edvC0aPNg");
  });
});

describe("env: 세션 P·O 기본값", () => {
  it("env: sessionP() 를 인자 없이 부르면 픽스처 subjectId 여섯 모두의 소유자 쿠키를 갖는다", () => {
    const names = [...sessionP().cookies.keys()];

    expect(names).toEqual([
      "own_luck-subject-a",
      "own_luck-subject-b",
      "own_luck-subject-c",
      "own_match-subject-a",
      "own_match-subject-b",
      "own_match-subject-c",
    ]);
  });

  it("env: sessionP 에 subjectId 를 넘기면 그 결과의 쿠키만 갖는다", () => {
    const names = [...sessionP(["match-subject-b"]).cookies.keys()];

    expect(names).toEqual(["own_match-subject-b"]);
  });

  it("env: 세션을 고르지 않으면 cookies() 와 headers() 에 소유자 쿠키가 없다", async () => {
    vi.resetModules();
    const { nextHeadersSessionModule } = await import("./support/sessions");

    const cookie = (await nextHeadersSessionModule.cookies()).get("own_luck-subject-a");
    const header = (await nextHeadersSessionModule.headers()).get("cookie");

    expect(cookie).toBeUndefined();
    expect(header).toBeNull();
  });
});

describe("env: useSession 이 두는 소유자 열쇠", () => {
  it("env: OWNER_SECRET 이 다른 값이어도 useSession 으로 세션 P 를 고르면 OWNER_SECRET 이 시험 열쇠가 된다", () => {
    vi.stubEnv("OWNER_SECRET", "시험 열쇠가 아닌 다른 값");

    useSession(sessionP());

    expect(process.env.OWNER_SECRET).toBe(OWNER_SECRET_FOR_TESTS);
  });

  it("env: OWNER_SECRET 이 다른 값이어도 useSession 으로 세션 O 를 고르면 OWNER_SECRET 이 시험 열쇠가 된다", () => {
    vi.stubEnv("OWNER_SECRET", "시험 열쇠가 아닌 다른 값");

    useSession(SESSION_O);

    expect(process.env.OWNER_SECRET).toBe(OWNER_SECRET_FOR_TESTS);
  });
});

describe("env: resetSession 으로 되돌리기", () => {
  it("env: 세션 P 를 고른 뒤 resetSession 을 부르면 cookies() 와 headers() 에 소유자 쿠키가 없다", async () => {
    useSession(sessionP());
    const cookieOfP = (await nextHeadersSessionModule.cookies()).get("own_luck-subject-a");

    resetSession();
    const cookie = (await nextHeadersSessionModule.cookies()).get("own_luck-subject-a");
    const header = (await nextHeadersSessionModule.headers()).get("cookie");

    expect(cookieOfP).toBeDefined();
    expect(cookie).toBeUndefined();
    expect(header).toBeNull();
  });

  it("env: useSession 전에 OWNER_SECRET 이 있었으면 resetSession 을 부를 때 그 값으로 돌아온다", () => {
    vi.stubEnv("OWNER_SECRET", "useSession 전의 열쇠");
    useSession(sessionP());

    resetSession();

    expect(process.env.OWNER_SECRET).toBe("useSession 전의 열쇠");
  });

  it("env: useSession 전에 OWNER_SECRET 이 없었으면 resetSession 을 부를 때 키가 지워지고 문자열 undefined 로 남지 않는다", () => {
    vi.stubEnv("OWNER_SECRET", undefined);
    useSession(sessionP());

    resetSession();

    expect("OWNER_SECRET" in process.env).toBe(false);
  });

  it("env: useSession 을 두 번 부른 뒤 resetSession 을 부르면 OWNER_SECRET 이 첫 useSession 전의 값으로 돌아온다", () => {
    vi.stubEnv("OWNER_SECRET", "useSession 전의 열쇠");
    useSession(sessionP());
    useSession(SESSION_O);

    resetSession();

    expect(process.env.OWNER_SECRET).toBe("useSession 전의 열쇠");
  });
});

// brief.md 5.1~5.2 의 UX Key 표에서 옮긴 값이다. report-area.ts 의 상수와 따로 적어 서로 대조한다.
const AREA_KEY_01 = "ux.open_to_unlock.01.report_area";
const AREA_KEY_02 = "ux.open_to_unlock.02.report_area";

function areaElement(key: string, inner: string): string {
  return `<div data-ux-key="${key}">${inner}</div>`;
}

describe("env: 리포트 영역 견주기", () => {
  it("env: 화면 번호 01 과 02 를 넘기면 reportAreaHtml 이 각각 그 번호 Key 의 요소 HTML 을 돌려준다", () => {
    const area01 = areaElement(AREA_KEY_01, "<p>일 번 화면 본문</p>");
    const area02 = areaElement(AREA_KEY_02, "<p>이 번 화면 본문</p>");
    const html = `<body>${area01}${area02}</body>`;

    expect(reportAreaHtml(html, "01")).toBe(area01);
    expect(reportAreaHtml(html, "02")).toBe(area02);
  });

  it("env: 다른 화면 번호의 영역만 있거나 영역이 없는 HTML 에서 reportAreaHtml 은 null 을 돌려준다", () => {
    const onlyArea02 = `<body>${areaElement(AREA_KEY_02, "<p>이 번 화면 본문</p>")}</body>`;
    const noArea = "<body><p>영역이 없는 화면</p></body>";

    expect(reportAreaHtml(onlyArea02, "01")).toBeNull();
    expect(reportAreaHtml(noArea, "01")).toBeNull();
  });

  it("env: 영역 안이 같고 영역 밖만 다른 두 HTML 에서 sameReportArea 는 true 다", () => {
    const area = areaElement(AREA_KEY_01, "<p>같은 본문</p>");
    const htmlP = `<body><header>결제한 브라우저</header>${area}</body>`;
    const htmlO = `<body><header>결제하지 않은 브라우저</header>${area}</body>`;

    expect(sameReportArea(htmlP, htmlO, "01")).toBe(true);
  });

  it("env: 영역 밖은 같고 영역 안 문구만 다르면 sameReportArea 는 false 다", () => {
    const htmlP = `<body><header>같은 머리</header>${areaElement(AREA_KEY_02, "<p>열린 뒤 본문</p>")}</body>`;
    const htmlO = `<body><header>같은 머리</header>${areaElement(AREA_KEY_02, "<p>열기 전 안내</p>")}</body>`;

    expect(sameReportArea(htmlP, htmlO, "02")).toBe(false);
  });

  it("env: 한쪽 HTML 에만 영역이 있거나 어느 쪽에도 없으면 sameReportArea 는 false 다", () => {
    const withArea = `<body>${areaElement(AREA_KEY_01, "<p>본문</p>")}</body>`;
    const noArea = "<body><p>영역이 없는 화면</p></body>";

    expect(sameReportArea(withArea, noArea, "01")).toBe(false);
    expect(sameReportArea(noArea, withArea, "01")).toBe(false);
    expect(sameReportArea(noArea, noArea, "01")).toBe(false);
  });
});
