/**
 * 태국어 화면 문구가 태국 약관 초안(`i18n/legal/TH.th.json`)의 해지권·나이와 어긋나지 않는지 본다.
 * 초안은 받은 날부터 7일 안이면 읽은 뒤에도 이유 없이 해지할 수 있고 만 20세 미만은 동의가 있어야 산다고 쓴다.
 */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import thaiLegal from "../legal/TH.th.json";
import thaiUi from "../th/ui.json";

const FOLDERS = ["../th/", "../../../../packages/narrate/src/locales/th/"].map((path) => fileURLToPath(new URL(path, import.meta.url)));

function strings(value: unknown, path: string): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => strings(child, `${path}.${key}`));
}

const COPY = FOLDERS.flatMap((folder) =>
  readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .flatMap((name) => strings(JSON.parse(readFileSync(folder + name, "utf8")), name)),
);

/** 취소나 환불이 안 된다는 말, 열기 전에만 환불한다는 말, 다시 결제해야 한다는 말이다. */
const CONTRADICTIONS = [
  /(?:ยกเลิก|คืนเงิน|บอกเลิก)[^.]{0,40}ไม่ได้/,
  /ไม่(?:สามารถ|รับ|มี)[^.]{0,20}(?:ยกเลิก|คืนเงิน|บอกเลิก)/,
  /เปลี่ยนใจ[^.]{0,20}ไม่ได้/,
  /ก่อนเปิดรายงาน[^.]{0,60}คืนเงิน/,
  /ต้องชำระเงินอีก/,
];

/** 코드에 없는 일이다. 해지한 리포트를 막는 기능이 생기기 전에는 화면에 쓰지 않는다. */
const NOT_BUILT = /ปิดการเข้าถึง/;

const contradicts = (text: string) => CONTRADICTIONS.some((pattern) => pattern.test(text));

describe("태국어 환불·나이 문구", () => {
  it("고치기 전 문구를 모순으로 알아본다", () => {
    const old = [
      "หลังจากเปิดรายงานแล้ว จะขอคืนเงินเพราะเปลี่ยนใจไม่ได้",
      "กรุณาทำเครื่องหมายว่ารับทราบเรื่องการยกเลิกไม่ได้และได้ดูตัวอย่างแล้ว",
      "ก่อนเปิดรายงาน คุณขอคืนเงินเต็มจำนวนได้",
      "จะได้ผลสมพงษ์ชุดใหม่และต้องชำระเงินอีกครั้ง",
    ];
    expect(old.filter((text) => !contradicts(text))).toEqual([]);
  });

  it("어느 문구도 해지권을 부정하거나 다시 결제하라고 하지 않는다", () => {
    expect(COPY.length).toBeGreaterThan(300);
    expect(COPY.filter(([, text]) => contradicts(text))).toEqual([]);
  });

  it("만 나이는 이용 하한 14세와 결제 동의 20세만 쓴다", () => {
    const ages = COPY.flatMap(([path, text]) => [...text.matchAll(/(\d+)\s*ปีบริบูรณ์/g)].map((found) => [path, found[1]]));
    expect(ages.filter(([, age]) => age !== "14" && age !== "20")).toEqual([]);
  });

  it("해지 안내와 미성년 안내가 약관 초안과 같은 기간과 나이를 쓴다", () => {
    const legal = JSON.stringify(thaiLegal);
    for (const shared of ["ภายใน 7 วันนับแต่วันที่ได้รับรายงาน", "โดยไม่ต้องแจ้งเหตุผล"]) {
      expect(legal).toContain(shared);
      expect(thaiUi.paywall.withdrawalNote).toContain(shared);
    }
    expect(legal).toContain("20 ปีบริบูรณ์");
    expect(thaiUi.paywall.minorsNote).toContain("20 ปีบริบูรณ์");
  });

  it("아직 없는 열람 차단을 약속하지 않는다", () => {
    expect(COPY.filter(([, text]) => NOT_BUILT.test(text))).toEqual([]);
  });
});
