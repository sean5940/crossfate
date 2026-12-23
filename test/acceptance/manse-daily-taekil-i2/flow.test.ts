// @vitest-environment node
/** 세 화면을 잇는 흐름과 그때 나가는 것의 인수 시험이다. */
import { expect, it, vi } from "vitest";

import { seedRecords } from "../crossfate-s3-design-md/support/seed";
import { GA_HOSTS, sleep, visit } from "../epic-20261220/support/kit";
import { B1, B6 } from "./fixtures/births";
import { expectNothingSent, openWithConsent, settledSent } from "./support/analytics";
import {
  expectedIljin,
  expectedManse,
  expectedTaekil,
  monthLabel,
  readIljin,
  readManse,
  readTaekil,
  shows,
  taekilOf,
  toggleStates,
} from "./support/results";
import {
  BASE_TODAY,
  chooseMonth,
  fillBirth,
  isPressed,
  press,
  read,
  readForm,
  reopenBlank,
  settle,
  submitBirth,
  TOOLS,
  waitStatus,
} from "./support/screen";
import { useBrowser, useWeb } from "./support/suite";
import { countRecords, findTraces, gaPayload, needlesOf } from "./support/traces";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

const server = useWeb();
const chrome = useBrowser();

const MONTH = "2027-01";

it("TC-manse-daily-taekil-i2-006 한 번 넣은 출생 입력으로 세 결과를 보고 주소·분석 요청·서버 저장소에 그 값이 없으며 새 탭은 비어 있다", async () => {
  const { baseUrl, dataDir } = server.web;
  seedRecords(dataDir);
  const before = countRecords(dataDir);
  expect(Object.values(before).reduce((sum, count) => sum + count, 0), "시작할 때 저장된 기록").toBeGreaterThan(0);

  const opened = await openWithConsent(chrome.browser, baseUrl, "accept");
  try {
    const { context, page } = opened;
    await reopenBlank(page, baseUrl, "manse");
    expect(await shows(page, "manse", "year_field"), "만세력에 태어난 해를 넣는 칸이 보인다").toBe(true);

    await submitBirth(page, "manse", B1);
    const manse = expectedManse(B1);
    expect(await settle(() => readManse(page), manse), "만세력이 B1 의 결과를 보인다").toEqual(manse);

    expect(await press(page, "manse", "link_iljin"), "일진으로 가는 링크를 누른다").toBe(true);
    expect(await waitStatus(page, "iljin", "result"), "일진은 다시 묻지 않고 결과를 보인다").toBe("result");
    const iljin = expectedIljin(B1, BASE_TODAY);
    expect(await settle(() => readIljin(page), iljin), "일진이 B1 의 결과를 보인다").toEqual(iljin);

    expect(await press(page, "iljin", "link_taekil"), "택일로 가는 링크를 누른다").toBe(true);
    expect(await shows(page, "taekil", "input_summary"), "택일에 넣은 값 요약이 보인다").toBe(true);
    const summary = await read(page, "taekil", "input_summary");
    for (const part of [B1.year, B1.place]) expect(summary, "택일의 요약에 B1 이 채워져 있다").toContain(part);
    if (!(await isPressed(page, "taekil", "purpose_move"))) await press(page, "taekil", "purpose_move");
    await chooseMonth(page, monthLabel(MONTH));
    await press(page, "taekil", "submit");
    const taekil = expectedTaekil(B1, "move", MONTH);
    expect(await settle(() => readTaekil(page), taekil), "택일이 B1 의 결과를 보인다").toEqual(taekil);
    expect(await press(page, "taekil", "reason_toggle"), "까닭 하나를 펼친다").toBe(true);
    expect((await toggleStates(page))[0], "까닭이 펼쳐진다").toBe("true");

    expect(await press(page, "taekil", "edit_input"), "택일에서 「고치기」 를 누른다").toBe(true);
    await fillBirth(page, "taekil", B6);
    await press(page, "taekil", "submit");
    const edited = expectedTaekil(B6, "move", MONTH);
    expect(await settle(() => readTaekil(page), edited), "고친 뒤 택일이 B6 의 결과를 보인다").toEqual(edited);
    expect(await press(page, "taekil", "link_manse"), "만세력으로 가는 링크를 누른다").toBe(true);
    const editedManse = expectedManse(B6);
    expect(await settle(() => readManse(page), editedManse), "고친 뒤 만세력이 B6 의 결과를 보인다").toEqual(editedManse);

    const tab = await context.newPage();
    for (const tool of TOOLS) {
      expect(await visit(tab, `${baseUrl}/${tool}`), `새 탭의 ${tool}`).toBe(200);
      expect(await waitStatus(tab, tool, "input"), `새 탭의 ${tool} 상태`).toBe("input");
      await sleep(500);
      expect(await readForm(tab, tool), `새 탭의 ${tool} 입력 칸이 비어 있다`).toEqual({
        year: "",
        month: "",
        day: "",
        time: "",
        place: "",
        gender: "",
      });
    }
    await sleep(1000);

    const extras = opened.visited.map((url) => new URL(url)).filter((url) => url.search !== "" || url.hash !== "");
    expect(extras.map(String), "질의나 조각이 붙은 쪽 주소").toEqual([]);

    const picked = [B1, B6].flatMap((birth) => taekilOf(birth, "move", MONTH).picks.map((pick) => pick.date));
    const needles = needlesOf([B1, B6], picked);
    const own = opened.requests.filter((request) => request.url.startsWith(baseUrl));
    expect(own.filter((request) => request.method !== "GET").map((r) => `${r.method} ${r.url}`), "자기 서버로 간 GET 이 아닌 요청").toEqual([]);
    const ownPaths = own.map((request) => request.url.slice(baseUrl.length)).filter((path) => !path.startsWith("/_next/static/"));
    expect(ownPaths.length, "모은 자기 서버 요청").toBeGreaterThan(0);
    expect(findTraces(ownPaths, needles), "자기 서버 요청 주소에 남은 입력").toEqual([]);

    // gtag('js', 시각) 은 부른 때를 적을 뿐이라 뺀다. 포트 숫자가 출생 해와 겹치지 않게 자기 주소도 지운다.
    const calls = opened.gtag.filter((call) => call[0] !== "js").map((call) => JSON.stringify(call).replaceAll(baseUrl, ""));
    expect(calls.length, "gtag 기록").toBeGreaterThan(0);
    expect(findTraces(calls, needles), "gtag 매개변수에 남은 입력").toEqual([]);
    const collected = opened.requests
      .filter((request) => GA_HOSTS.test(request.url))
      .flatMap((request) => gaPayload(request.url, request.body))
      .map((text) => decodeURIComponent(text).replaceAll(baseUrl, ""));
    expect(findTraces(collected, needles), "GA 요청에 남은 입력").toEqual([]);

    expect(countRecords(dataDir), "끝난 뒤 저장된 기록 수").toEqual(before);
  } finally {
    await opened.close();
  }
});

it("TC-manse-daily-taekil-i2-007 만세력과 일진 화면이 열 때와 결과를 볼 때 이벤트를 한 번씩 보내고 동의가 없으면 보내지 않는다", async () => {
  const { baseUrl } = server.web;
  for (const tool of ["manse", "iljin"] as const) {
    for (const choice of ["accept", "reject"] as const) {
      const label = `${tool} ${choice}`;
      const accepted = choice === "accept";
      const opened = await openWithConsent(chrome.browser, baseUrl, choice);
      try {
        const { page } = opened;
        const expectResult = async (birth: typeof B1) => {
          const [readNow, expected] =
            tool === "manse"
              ? [() => readManse(page), expectedManse(birth)]
              : [() => readIljin(page), expectedIljin(birth, BASE_TODAY)];
          expect(await settle<unknown>(readNow, expected), `${label}: ${birth.name} 의 결과`).toEqual(expected);
        };
        await reopenBlank(page, baseUrl, tool);
        if (accepted) expect(await settledSent(opened, "date_tool_open"), `${label}: 화면을 열 때`).toEqual([{ tool }]);
        await press(page, tool, "submit");
        expect(await waitStatus(page, tool, "input_error"), `${label}: 빈 생년월일`).toBe("input_error");
        if (accepted) expect(await settledSent(opened, "date_tool_result", 0), `${label}: 입력 오류 때`).toEqual([]);
        await submitBirth(page, tool, B1);
        await expectResult(B1);
        if (accepted) expect(await settledSent(opened, "date_tool_result"), `${label}: 결과를 볼 때`).toEqual([{ tool }]);
        await submitBirth(page, tool, B6);
        await expectResult(B6);
        if (accepted) {
          expect(await settledSent(opened, "date_tool_result"), `${label}: 고쳐서 다시 볼 때`).toEqual([{ tool }]);
          expect(await settledSent(opened, "date_tool_open"), `${label}: 열기는 한 번이다`).toEqual([{ tool }]);
        } else {
          await expectNothingSent(opened, label);
        }
      } finally {
        await opened.close();
      }
    }
  }
});
