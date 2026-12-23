import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SANTONG_FILES, checkSantongOutputs, glbNodeNames, importSantongKit } from "./import-santong-kit.mjs";

const PUBLIC_DIR = fileURLToPath(new URL("../apps/web/public/omikuji/", import.meta.url));

function copyOfOutputs() {
  const dir = mkdtempSync(join(tmpdir(), "santong-kit-"));
  for (const part of ["santong", "grade"]) cpSync(join(PUBLIC_DIR, part), join(dir, part), { recursive: true });
  return dir;
}

describe("산통 소재 반입", () => {
  it("저장소에 든 파일이 매니페스트와 같다", () => {
    expect(checkSantongOutputs(PUBLIC_DIR)).toEqual({ ok: true, problems: [] });
  });

  it("모델에 장면이 찾는 통과 산가지 노드가 있다", () => {
    const names = glbNodeNames(readFileSync(join(PUBLIC_DIR, "santong/santong.glb")));
    expect(names).toContain("Santong");
    expect(names).toContain("Stick");
  });

  it("파일 하나가 바뀌면 그 파일 이름을 짚는다", () => {
    const dir = copyOfOutputs();
    writeFileSync(join(dir, "santong/sangaji.webp"), "다른 그림");
    expect(checkSantongOutputs(dir).problems).toEqual(["파일이 매니페스트와 다르다: santong/sangaji.webp"]);
  });

  it("원본에 닿지 못하면 원본마다 문제로 센다", () => {
    const empty = mkdtempSync(join(tmpdir(), "santong-source-"));
    expect(checkSantongOutputs(PUBLIC_DIR, empty).problems).toHaveLength(SANTONG_FILES.length);
  });

  it("원본이 빠져 있으면 아무것도 쓰지 않고 던진다", () => {
    const empty = mkdtempSync(join(tmpdir(), "santong-source-"));
    const target = mkdtempSync(join(tmpdir(), "santong-target-"));
    expect(() => importSantongKit(empty, target)).toThrow();
    expect(checkSantongOutputs(target).problems).toEqual(["santong/manifest.json 을 읽지 못했다"]);
  });
});
