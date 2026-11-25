// @vitest-environment node

/**
 * 저장소 규칙 문서 인수 테스트(TC-auto-deploy-s6-008, oracle: integration).
 * 저장소 루트 AGENTS.md 에서 2026-09-25 규칙 문장이 빠지고 배포 결정과 규칙들이 들어갔는지 본다.
 * 2026-11-26 운영 승인 관문에 맞춰 결정일과 규칙 문장을 고쳤다(2026-11-18 의 네 문장이 여섯이 됐다).
 * 파일 머리 단언은 상수만 견준다. `runRelease` 는 견주지 않는다.
 * AGENTS.md 는 테스트 파일 위치에서 저장소 루트로 올라가 읽는다(`process.cwd()` 에 기대지 않는다).
 */

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  AGENTS_RELEASE_RULES,
  AGENTS_RETIRED_RULE,
  AGENTS_RULES_DECIDED_ON,
  checkAgentsRules,
} from "@/scripts/release/agents-rules";

const DECIDED_ON = "2026-11-26";

/** 운영 승인 관문에 맞춘 규칙 여섯 문장이다. 상수와 글자가 같은지 머리에서 견준다. */
const RULE_TEXTS = [
  "운영 승인 관문(release.promote_gate)을 켠 동안에는 사람이 승인한 뒤에 하네스 프로젝트 실행이 운영 D1 이관과 운영 배포를 잇는다. 에픽 S6 는 스스로 배포하지 않는다.",
  "관문을 켠 동안에는 release:run·cf:deploy·opennextjs-cloudflare deploy 를 손이나 감시 세션이 직접 돌리지 않는다. 사람 승인을 건너뛰고 운영에 올라가기 때문이다.",
  "관문을 끈 동안에는 release.json target 이 cloudflare-workers 인 에픽을 main 병합 뒤 S6 가 사용자 승인 없이 운영 D1 이관과 운영 배포로 잇는다.",
  "S6 와 프로젝트 실행 밖에서 손으로 도는 d1:remote 는 사용자 승인 뒤에만 한다. 관문을 끈 동안의 손 cf:deploy 도 같다.",
  "관문을 켠 뒤에도 새로 여는 에픽의 release.json 은 target 을 cloudflare-workers 로 적고 이관이 있으면 db_migrations 에 적는다.",
  "조기 중단 때는 release.json target 을 none 으로 돌려 사용자 승인 배포로 돌아간다.",
];

const fold = (text: string): string => text.replace(/\s+/g, " ").trim();

/** 문장 가운데에서 줄을 바꾸고 공백을 여럿 넣는다. */
const scatter = (sentence: string): string => sentence.replace(/ /g, "\n    ");

describe("TC-auto-deploy-s6-008 저장소 루트 AGENTS.md 의 배포 규칙", () => {
  it("TC-auto-deploy-s6-008 AGENTS.md 에 2026-09-25 규칙 문장이 없고 2026-11-26 결정과 규칙 여섯이 있다", () => {
    expect(AGENTS_RULES_DECIDED_ON, "머리: 결정일").toBe(DECIDED_ON);
    expect([...AGENTS_RELEASE_RULES], "머리: 규칙 여섯 문장").toEqual(RULE_TEXTS);
    expect(AGENTS_RETIRED_RULE.trim(), "머리: 옛 규칙 문장이 빈 글이 아니다").not.toBe("");

    const text = readFileSync(new URL("../../../AGENTS.md", import.meta.url), "utf8");
    const flat = fold(text);
    const r = checkAgentsRules(text);

    expect(r).toEqual({ retiredPresent: false, datePresent: true, missingRules: [] });
    expect(flat).toContain(DECIDED_ON);
    for (const rule of RULE_TEXTS) expect(flat, `규칙 문장 ${rule.slice(0, 20)}`).toContain(rule);
    expect(flat, "옛 규칙 문장").not.toContain(fold(AGENTS_RETIRED_RULE));
  });

  it("TC-auto-deploy-s6-008 대조 (가): 옛 규칙 문단뿐인 글은 옛 규칙이 있고 결정일이 없고 규칙 여섯이 모두 빠진다", () => {
    expect(AGENTS_RULES_DECIDED_ON, "머리: 결정일").toBe(DECIDED_ON);
    expect([...AGENTS_RELEASE_RULES], "머리: 규칙 여섯 문장").toEqual(RULE_TEXTS);

    const r = checkAgentsRules(AGENTS_RETIRED_RULE);

    expect(r.retiredPresent).toBe(true);
    expect(r.datePresent).toBe(false);
    expect(r.missingRules).toHaveLength(RULE_TEXTS.length);
  });

  it("TC-auto-deploy-s6-008 대조 (나): 줄이 바뀌고 공백이 여럿이어도 공백을 접어 견주므로 규칙이 모두 있다", () => {
    expect(AGENTS_RULES_DECIDED_ON, "머리: 결정일").toBe(DECIDED_ON);
    expect([...AGENTS_RELEASE_RULES], "머리: 규칙 여섯 문장").toEqual(RULE_TEXTS);

    const scattered = [`${DECIDED_ON}   결정`, ...RULE_TEXTS.map(scatter)].join("\n\n");
    const r = checkAgentsRules(scattered);

    expect(r).toEqual({ retiredPresent: false, datePresent: true, missingRules: [] });
  });

  it("TC-auto-deploy-s6-008 대조 (다): 셋째 규칙만 빠진 글은 빠진 규칙 하나를 색인으로 알려 준다", () => {
    expect(AGENTS_RULES_DECIDED_ON, "머리: 결정일").toBe(DECIDED_ON);
    expect([...AGENTS_RELEASE_RULES], "머리: 규칙 여섯 문장").toEqual(RULE_TEXTS);

    const without = [`${DECIDED_ON}   결정`, ...RULE_TEXTS.filter((_, i) => i !== 2).map(scatter)].join("\n\n");
    const r = checkAgentsRules(without);

    expect(r.missingRules).toHaveLength(1);
    expect(AGENTS_RELEASE_RULES[r.missingRules[0] ?? -1]).toBe(RULE_TEXTS[2]);
  });
});
