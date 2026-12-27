// @vitest-environment jsdom
/** 누름을 세는 링크마다 이벤트 이름과 값이 맞는지, 새 탭으로 여는 누름도 세는지 본다. */
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, expect, it } from "vitest";

import { NewyearCrossLink } from "@/components/newyear/NewyearCrossLink";
import { NewyearDdiCta } from "@/components/newyear/NewyearDdiCta";
import { NewyearEntryLink } from "@/components/newyear/NewyearEntryLink";
import { OmikujiSajuCta } from "@/components/omikuji/OmikujiSajuCta";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { recordLinkMoves } from "@/test-support/link-moves";

let probe: ReturnType<typeof installGtagProbe>;
let moves: string[] = [];
let stopMoves: () => void;

beforeEach(() => {
  moves = [];
  probe = installGtagProbe({ consent: "granted" });
  stopMoves = recordLinkMoves((href) => moves.push(href));
});

afterEach(() => {
  cleanup();
  stopMoves();
  probe.restore();
  resetAnalyticsForTest();
  resetConsentForTest();
});

const entry = (place: "result" | "shared" | "family") => (
  <NewyearEntryLink locale="ja" place={place} uxKey="ux.entry" className="">
    신년 운세
  </NewyearEntryLink>
);

const LINKS: [string, ReactElement, string, Record<string, string>, string][] = [
  ["개인 결과의 신년 입구", entry("result"), "newyear_entry_click", { place: "result", lang: "ja" }, "/ja/newyear"],
  ["가족 화면의 신년 입구", entry("family"), "newyear_entry_click", { place: "family", lang: "ja" }, "/ja/newyear"],
  ["신년 결과의 개인 운세", <NewyearCrossLink key="cross" locale="ko" kind="ddi" />, "newyear_cross_click", { kind: "ddi", lang: "ko" }, "/birth"],
  ["띠 쪽의 버튼", <NewyearDdiCta key="ddi" locale="en" label="My reading" />, "ddi_page_cta_click", { lang: "en" }, "/en/newyear"],
  ["산통 결과의 본편 길", <OmikujiSajuCta key="saju" grade="jungun" href="/birth" label="생년월일로 보기" />, "omikuji_saju_cta_click", { grade: "jungun" }, "/birth"],
];

it.each(LINKS)("%s", (_name, element, event, params, href) => {
  const link = render(element).getByRole("link");
  const sent = () => probe.calls.filter((call) => call.name?.endsWith("_click"));

  fireEvent.click(link, { metaKey: true });
  expect(moves, "새 탭으로 여는 누름은 브라우저에 맡긴다").toEqual([]);
  fireEvent.click(link);
  expect(moves).toEqual([href]);

  expect(sent().map((call) => call.name)).toEqual([event, event]);
  for (const call of sent()) expect(call.params).toMatchObject(params);
});
