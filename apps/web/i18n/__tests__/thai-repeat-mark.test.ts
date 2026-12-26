/** 태국어 반복 부호는 앞말에 붙어 다닌다. 보통 빈칸을 두면 부호만 다음 줄 앞으로 떨어진다. */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, it } from "vitest";

const ROOTS = ["../../i18n/", "../../content/", "../../../../packages/narrate/src/"];
/** 약관과 방침은 정해진 판의 글자를 그대로 둔다. */
const LEGAL = /^legal\//;

it("태국어 반복 부호 앞에는 줄이 바뀌지 않는 빈칸(U+00A0)만 둔다", () => {
  const files = ROOTS.flatMap((root) => {
    const dir = fileURLToPath(new URL(root, import.meta.url));
    return readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".json") && !LEGAL.test(file))
      .map((file) => [file, readFileSync(`${dir}${file}`, "utf8")] as const);
  });
  const marked = files.filter(([, text]) => text.includes("\u0e46"));
  expect(marked.length).toBeGreaterThan(30);
  expect(marked.filter(([, text]) => text.includes(" \u0e46")).map(([file]) => file)).toEqual([]);
});
