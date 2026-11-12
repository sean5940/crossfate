// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { TYPE_KEYS, type TypeKey } from "@crossfate/axes";

import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { ResultViewTracker } from "../ResultViewTracker";

const typeKey = TYPE_KEYS[0] as TypeKey;
let probe: ReturnType<typeof installGtagProbe> | null = null;

const resultViews = () => (probe?.calls ?? []).filter((call) => call.name === "result_view");

afterEach(() => {
  cleanup();
  probe?.restore();
  probe = null;
  resetAnalyticsForTest();
  resetConsentForTest();
  window.localStorage.clear();
});

describe("ResultViewTracker", () => {
  it("동의한 상태에서 StrictMode 로 효과가 두 번 돌아도 result_view 는 한 번만 나간다", () => {
    probe = installGtagProbe({ consent: "granted" });
    render(
      <StrictMode>
        <ResultViewTracker typeKey={typeKey} />
      </StrictMode>,
    );
    expect(resultViews()).toHaveLength(1);
  });

  it("거부한 채 결과를 보다가 허용으로 바꾸면 그때 result_view 가 한 번 나간다", () => {
    probe = installGtagProbe({ consent: "denied" });
    render(<ResultViewTracker typeKey={typeKey} />);
    expect(resultViews(), "거부 상태의 수").toHaveLength(0);

    probe.grantConsent();
    expect(resultViews(), "허용한 뒤 수").toHaveLength(1);
    expect(resultViews()[0]?.params?.type_key).toBe(typeKey);
  });
});
