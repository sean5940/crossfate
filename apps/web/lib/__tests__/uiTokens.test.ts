import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { buttonPrimary, card, cardAccent, choice, field } from "@/components/ui";

const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** 화면 소스 전부. `components/ui.ts` 는 조합을 정의하는 곳이라 뺀다. */
function screenSources(): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".tsx")) out.push({ path, text: readFileSync(path, "utf8") });
    }
  };
  walk(join(WEB_ROOT, "components"));
  walk(join(WEB_ROOT, "app"));
  return out;
}

/**
 * `components/ui.ts` 로 모은 조합. 화면에 같은 문자열이 다시 적히면
 * 한쪽만 고쳐지는 일이 되풀이된다.
 */
const SHARED = {
  card: "rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)]",
  cardAccent: "rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8",
  buttonPrimary: "h-14 items-center justify-center rounded-full bg-[var(--color-gold)]",
  field: "h-12 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]",
  choice: "border-(--kr-text) bg-(--kr-piece-2) text-(--kr-text)",
};

describe("공용 클래스 조합", () => {
  it("화면 소스가 공용 조합을 직접 적지 않는다", () => {
    const repeats = screenSources().flatMap(({ path, text }) =>
      Object.entries(SHARED)
        .filter(([, combo]) => text.includes(combo))
        .map(([name]) => `${path.slice(WEB_ROOT.length)} → ${name}`),
    );
    expect(repeats, "components/ui.ts 의 이름으로 바꿔 쓴다").toEqual([]);
  });

  it("정의한 조합이 위 감시 문자열을 담고 있다", () => {
    // 감시 문자열과 실제 정의가 따로 놀면 위 검사가 아무것도 잡지 못한다.
    expect(card).toContain(SHARED.card);
    expect(cardAccent).toContain(SHARED.cardAccent);
    expect(buttonPrimary).toContain("h-14");
    expect(buttonPrimary).toContain("justify-center");
    expect(field).toContain(SHARED.field);
    expect(choice(true)).toContain(SHARED.choice);
  });

  it("고른 칸과 안 고른 칸은 색이 다르다", () => {
    expect(choice(true)).not.toBe(choice(false));
    expect(choice(false)).not.toContain("bg-(--kr-piece-2)");
  });

  it("입력칸은 오류 표시와 초점 표시를 함께 갖는다", () => {
    expect(field).toContain("aria-[invalid=true]:");
    expect(field).toContain("focus-visible:outline-2");
    // outline-none 은 --tw-outline-style 을 none 으로 만들어 위 외곽선을 지운다.
    expect(field.split(" ")).not.toContain("outline-none");
  });
});
