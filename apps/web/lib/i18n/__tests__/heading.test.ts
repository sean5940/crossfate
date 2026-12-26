import { expect, it } from "vitest";

import { headingText } from "../heading";

it("태국어 제목의 외래어만 붙들고 다른 언어 제목은 그대로 둔다", () => {
  expect(headingText("ดูปีนักษัตรและซัมแจของทั้งบ้าน", "th")).toBe("ดูปีนักษัตรและซัม\u2060แจของทั้งบ้าน");
  expect(headingText("ดูดวงไม่รู้เวลาเกิด ปาจื้อยังอ่านอะไรได้บ้าง", "th")).toBe("ดูดวงไม่รู้เวลาเกิด ปา\u2060จื้อยังอ่านอะไรได้บ้าง");
  expect(headingText("우리 집 띠와 삼재", "ko")).toBe("우리 집 띠와 삼재");
});
