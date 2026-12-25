// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { MatchProfile } from "@crossfate/narrate";

import { PeopleStrip } from "../MatchPanels";

afterEach(cleanup);

it("두 사람의 이름이 같아도 키가 겹치지 않고 두 칸이 나온다", () => {
  // React 는 겹친 키를 브라우저에서만 콘솔 오류로 알린다.
  const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const people = ["먼저 움직여요.", "오래 살펴요."].map((line) => ({ name: "지민", typeName: "돌벌 유형", line }));
  const { container } = render(<PeopleStrip profile={{ people } as unknown as MatchProfile} />);
  expect(container.querySelectorAll('[data-ui="patch"]')).toHaveLength(2);
  expect(error).not.toHaveBeenCalled();
  error.mockRestore();
});
