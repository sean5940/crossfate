import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { expect, it } from "vitest";

import { OMIKUJI_SLIP_GRADE_LABELS, type OmikujiSlipGrade } from "@/content/omikuji/slips.ko";

import { OMIKUJI_GRADE_PREVIEW_SIZE, omikujiGradePreviewPath } from "../paths";

const PUBLIC_DIR = fileURLToPath(new URL("../../../public", import.meta.url));
const GRADES = Object.keys(OMIKUJI_SLIP_GRADE_LABELS) as OmikujiSlipGrade[];

it("열 등급마다 서로 다른 미리보기 PNG 가 정한 크기로 있다", () => {
  const files = GRADES.map((grade) => readFileSync(path.join(PUBLIC_DIR, omikujiGradePreviewPath(grade))));
  expect(files).toHaveLength(10);
  for (const file of files) {
    expect(file.toString("latin1", 1, 4)).toBe("PNG");
    expect({ width: file.readUInt32BE(16), height: file.readUInt32BE(20) }).toEqual(OMIKUJI_GRADE_PREVIEW_SIZE);
  }
  expect(new Set(files.map((file) => file.toString("base64"))).size).toBe(10);
});
