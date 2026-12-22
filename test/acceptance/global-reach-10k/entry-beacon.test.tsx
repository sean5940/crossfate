// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 유입 비콘이 세션마다 한 번만 보내고 동의가 정해질 때까지 기다리는지 본다. TC-global-reach-10k-015·016.
 */

import { act, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { ENTRY_VIEW_SESSION_KEY, entryBeaconStep } from "@/lib/analytics/entry-source";

import { MEASUREMENT_ID, customParams, eventCalls, type Ga4Probe } from "../epic-20261104/support/shared";
import { entryRow, newStorage, openDocument } from "./support/entry-scene";

vi.setConfig({ testTimeout: 60_000 });

const SCENARIOS = ["E01", "E03", "E07", "E09"] as const;
const NEXT_PATH = { href: "https://crossfate.app/ko/type", referrer: "" };
const NEXT_DOCUMENT = "https://crossfate.app/ko/guides";

const probes: Ga4Probe[] = [];

function placeProbe(consent: "granted" | null): Ga4Probe {
  const probe = installGtagProbe({ consent, measurementId: MEASUREMENT_ID });
  probes.push(probe);
  return probe;
}

function closeAll(): void {
  cleanup();
  for (const probe of probes.splice(0).reverse()) probe.restore();
}

afterEach(closeAll);

const entryViews = (probe: Ga4Probe) => eventCalls(probe).filter((call) => call.name === "entry_view").map(customParams);

describe("유입 비콘", () => {
  it("TC-global-reach-10k-015 동의한 새 세션의 네 들어옴마다 entry_view 가 1건이고 같은 세션의 다음 페이지에서는 늘지 않는다", async () => {
    let total = 0;
    for (const row of SCENARIOS) {
      const { expected, ...landing } = entryRow(row);
      const probe = placeProbe("granted");
      const session = newStorage();

      const first = await openDocument(landing, session.storage);
      expect.soft(entryViews(probe), `${row} 첫 화면`).toEqual([expected]);
      expect.soft(session.read(ENTRY_VIEW_SESSION_KEY), `${row} 세션 표시`).not.toBeNull();

      await first.moveTo(NEXT_PATH);
      expect.soft(entryViews(probe), `${row} 화면 안 이동 뒤 건수`).toHaveLength(1);
      first.close();

      for (const referrer of ["https://crossfate.app/ko", "https://example.org/"]) {
        const next = await openDocument({ href: NEXT_DOCUMENT, referrer }, session.storage);
        expect.soft(entryViews(probe), `${row} ${referrer} 에서 새 문서를 연 뒤 건수`).toHaveLength(1);
        next.close();
      }
      total += entryViews(probe).length;
      closeAll();
    }
    expect.soft(total, "네 시나리오 합").toBe(4);
  });

  it("TC-global-reach-10k-015 세션 저장소에 쓰지 못해도 그 문서에서는 한 번만 보낸다", async () => {
    for (const row of SCENARIOS) {
      const { expected, ...landing } = entryRow(row);
      const probe = placeProbe("granted");
      const page = await openDocument(landing, newStorage(true).storage);
      expect.soft(entryViews(probe), `${row} 첫 화면`).toEqual([expected]);
      await page.moveTo(NEXT_PATH);
      expect.soft(entryViews(probe), `${row} 화면 안 이동 뒤 건수`).toHaveLength(1);
      closeAll();
    }
  });

  it("TC-global-reach-10k-016 동의가 정해지지 않으면 기다렸다가 동의한 뒤 첫 화면 값으로 한 번 보낸다", async () => {
    const { expected, ...landing } = entryRow("E03");
    expect(expected).toEqual({ entry: "search", lang: "ko", page_type: "home" });
    const probe = placeProbe(null);
    const session = newStorage();

    const page = await openDocument(landing, session.storage);
    await page.moveTo({ href: "https://crossfate.app/ko/guides", referrer: landing.referrer });
    expect.soft(entryViews(probe), "동의 전 건수").toEqual([]);
    expect.soft(session.calls, "동의 전 저장소를 부른 수").toEqual({ get: 0, set: 0 });

    await act(async () => {
      probe.grantConsent();
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    expect.soft(entryViews(probe), "동의 뒤 보낸 값").toEqual([expected]);
    expect.soft(session.read(ENTRY_VIEW_SESSION_KEY), "동의 뒤 세션 표시").not.toBeNull();
  });

  it("TC-global-reach-10k-016 entryBeaconStep 이 동의와 보냄 여부에 따라 기다림·버림·보냄을 고른다", () => {
    const params = { entry: "search", lang: "ko", page_type: "home" } as const;
    expect.soft(entryBeaconStep({ consent: null, alreadySent: false, params }), "동의 전").toBe("wait");
    expect.soft(entryBeaconStep({ consent: "granted", alreadySent: true, params }), "이미 보냄").toBe("drop");
    expect.soft(entryBeaconStep({ consent: "granted", alreadySent: false, params: null }), "보낼 값 없음").toBe("drop");
    expect.soft(entryBeaconStep({ consent: "granted", alreadySent: false, params }), "처음 보냄").toBe("send");
  });
});
