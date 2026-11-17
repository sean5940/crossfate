<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: epic-20261115-i2
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261115-i2-002, REQ-epic-20261115-i2-003, REQ-epic-20261115-i2-004, REQ-epic-20261115-i2-005, REQ-epic-20261115-i2-006]
tested-by: [TC-epic-20261115-i2-002, TC-epic-20261115-i2-003, TC-epic-20261115-i2-004, TC-epic-20261115-i2-005, TC-epic-20261115-i2-006, TC-epic-20261115-i2-007, TC-epic-20261115-i2-008, TC-epic-20261115-i2-009]
decided-by: [ADR-0040, UXDR-0026]
input-docs:
  - .planning/epics/epic-20261115-i2/brief.md
  - .planning/epics/epic-20261115-i2/context/TASK-2.md
  - .planning/epics/epic-20261115-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 대조표의 `mismatch` 판정만 출처 규칙으로 고치고 뜻이 반대인 문장을 `after` 로 바꿔 쓰며, 고치지 않은 판정과 구조가 그대로인지 확인한다

## 1. 목적

REQ-epic-20261115-i2-002·003(대상 판정을 출처 규칙에 맞춘다), 004(바꾸기 전 결과도 다시 계산한 문장), 005·006(결정성·구조·고치지 않은 판정 지키기)을 구현한다(ADR-0040 2.4·2.6·2.8, UXDR-0026). 무엇을 고칠지는 TASK-0a 가 커밋한 `JUDGMENT_AUDIT` 한 곳에서 읽는다.

- 연결되는 brief 능력 (Capability): 출처를 정한 성격·재물·사업 판정이 그 문헌 규칙과 같은 값을 내고 그 값과 뜻이 반대인 문장이 어느 언어 판에도 없다. 출처 없음 판정은 바꾸기 전 규칙과 문장 그대로다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 이 증분 전에 만든 결과 링크를 다시 열어도 고친 판정의 성격 특징 문장·재물·사업 문장과 출처 줄을 본다. 결과를 만든 브라우저에서는 그 특징 문장 앞 3~4개에 맞다·아니다로 답한다(이벤트 정의는 그대로).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 판정 함수: 대조표 `mismatch` 행(`FIXED_SYSTEMS` 에서 기둥을 뺀 것)의 판정 함수만 그 행의 `sourceRule` 대로 고친다. 자리는 행의 `codeRule`(파일·심볼)이 가리킨다(`packages/axes/src/*`·`packages/narrate/src/*` 로 추정). 기둥 계산 파일(`packages/engines/src/solarTerms.ts`·`pillars.ts`·`solar-term-table.generated.ts`·`saju/ganzhi.ts`·`saju/index.ts`)은 고치지 않는다. 고칠 규칙이 그 파일 안에 있으면 멈추고(`BLOCK_REASON=spec_gap`) 사유에 그 행을 적는다. `match`·`unverifiable` 행과 범위 밖 판정의 코드, 그리고 `codeRule` 이 가리키는 출처 없음 행의 심볼 원문은 공백·주석까지 고치지 않는다(규칙 원문 기준이 글자로 견준다).
  - 문장 데이터: `packages/narrate`(`domainCopy.ts`·`copy/`·`locales/*`)와 앱 i18n 의 문장 표에서 `oppositeSentences(JUDGMENT_AUDIT)` 의 `before` 를 `after` 로 바꾼다. 한국어·영어를 함께 고치고 빼지 않는다. 판정 값 집합이 바뀌면 새 값과 문장을 `values` 대로 더한다(`ITEM_KEY_PATTERN` 꼴). 유형 페이지 문구(`apps/web/content/type-pages/*` 로 추정)가 같은 `before` 글을 쓰면 그 글만 `after` 로 바꾼다(주소·제목·설명 메타 그대로).
  - 단위 시험 하나를 더한다: `packages/narrate/src/__tests__/judgment-audit-sentences.test.ts`(6절 `sentence data equals audit after`: 대조표 `values` 의 `after` 가 문장 데이터와 같다).
  - ADR-0019 문장 고르기 골든 `apps/web/server/results/__fixtures__/selection-base.json` 을 이 PR 에서 다시 뽑는다(`node apps/web/scripts/ops/dump-selection.ts --out apps/web/server/results/__fixtures__/selection-base.json`). 차이가 고친 판정·`DEPENDENT_SYSTEMS`·고친 문장 밖에 없는지 PR 본문에 적는다.
  - 판정이 바뀌어 기대 문장·유형이 달라진 기존 비인수 시험 단언(엔지니어 소유)은 대조표의 고친 판정·고친 문장에서 나온 차이만 다시 뽑는다(ADR-0040 2.8).
- 명시적 제외 (non-goals): 대조표 `packages/narrate/src/audit/` 고치기(틀렸다고 보이면 고치지 않고 멈춘다), 바꾸기 전 기준 파일(`apps/web/test-support/__fixtures__/`) 다시 뽑기, 출처 줄·묶음 렌더(TASK-1), 기둥·절기, 이벤트 코드(`apps/web/lib/analytics/`)와 반응 API·결제 화면, 말투·길이 다듬기, 판정이 바뀌었다는 안내. 인수 시험 파일(QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 화면 순서·구획 목록·반응 항목 3~4개 고르기, 궁합 6축·올해·이번 주 운세·재물·사업 밖 분야 항목·E2·E3, `SUB_AXIS_IDS`(19)·`TYPE_KEYS`(32)·`ITEM_KEY_PATTERN`, 네 이벤트, 유료 열람 스냅숏, TASK-1 의 출처 줄·묶음.

## 3. 의존성

- 선행 task: TASK-0m(대조표·판정 골든·바꾸기 전 기준·인수 테스트), TASK-1(TC-epic-20261115-i2-004 가 출처 줄과 묶음 Key 를 함께 단언한다).
- 외부 자원·결정: ADR-0040 2.2·2.4·2.5·2.6·2.8, UXDR-0026(원문은 `context/TASK-2.md`). TASK-0a 확인 기록(`impl/TASK-0a.md`)의 대조표 요약.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261115-i2/personality-judgments.test.ts test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts` 에서 TC-epic-20261115-i2-002·003 이 통과한다(대상 판정이 판정 골든과 같고, 반대 문장이 문장 데이터와 저장소 문구 파일에 0개이며, 출처 없음 판정은 바꾸기 전 규칙·값·문장이다).
- [ ] V2: `corepack pnpm test integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts` 에서 TC-epic-20261115-i2-004 가 통과한다. `corepack pnpm test test/acceptance/epic-20261115-i2/trait-feedback.test.tsx test/acceptance/epic-20261115-i2/checkout-view.test.tsx test/acceptance/epic-20261115-i2/purchase-click.test.tsx` 에서 TC-epic-20261115-i2-007·008·009 가 통과한다.
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261115-i2/regression.test.ts integration_test/acceptance/epic-20261115-i2/structure.test.ts` 에서 TC-epic-20261115-i2-005·006 이 통과한다. 유형이 표본에서 빠지거나(TC-005) 궁합·올해·이번 주·다른 분야·E2·E3 가 바뀌면(TC-006) 기대값을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(ADR-0040 2.4·2.6, PRD N절 CR).
- [ ] V4: `corepack pnpm test packages/narrate apps/web/server/result-view apps/web/components/result-layout apps/web/server/results` 가 통과하고 건너뜀이 0 이다. 그 안의 `sentence data equals audit after` 가 돈다. `git diff --stat epic/epic-20261115-i2 -- packages/narrate/src/audit apps/web/test-support/__fixtures__ apps/web/lib/analytics packages/engines/src/solarTerms.ts packages/engines/src/pillars.ts packages/engines/src/solar-term-table.generated.ts packages/engines/src/saju/ganzhi.ts packages/engines/src/saju/index.ts` 출력이 비어 있다(대조표·기준·이벤트·기둥 계산을 고치지 않는다).
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 앞 에픽 인수 시험(`corepack pnpm test test/acceptance integration_test/acceptance`)을 돌려 이 에픽 밖 실패를 PR 본문에 파일·시험 이름별로 적는다. 렌더 스냅숏이면 TASK-1 N절 「렌더 스냅숏」 과 같이 하고, 스냅숏이 아닌 시험 본문 실패면 고치지 않고 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- `mismatch` 가 0 이면(대상 판정이 모두 `match` 거나 대상 판정이 없으면) 고칠 판정 함수·문장이 없다. 그때 이 task 는 `sentence data equals audit after` 단위 시험을 두고 V1~V5 를 확인하는 것으로 끝낸다. 판정 코드를 바꾸지 않는다.
- 이 task 를 TASK-1 뒤에 둔 까닭: TC-epic-20261115-i2-004 가 고친 판정 문장과 출처 줄을 함께 단언한다. 그래서 TASK-0m 다음 줄에 task 가 하나만 선다(INDEX N절).
- 남은 위험: `mismatch` 행이 많으면 한 워커 세션(3600초)에 끝나지 않을 수 있다. 그때 `needs_human` 으로 멈추고 사람이 성격과 재물·사업 고치기를 나누는 재계획을 정한다(lite 묶음 상한 다섯이 이미 찼다).
