<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-8
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-result-expectation-gap-018, REQ-result-expectation-gap-017, REQ-result-expectation-gap-019]
tested-by: [TC-result-expectation-gap-025, TC-result-expectation-gap-024, TC-result-expectation-gap-026]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-8-036c887e39ff
---

# TASK-8: 무료 개인 결과 한국어 문장 사전의 글만 짧고 구체적으로 다시 쓰고 문체 규칙 표와 위반 0 단위 시험을 같은 PR 에 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0019 2절 다시 쓰는 곳·문체 규칙·규칙 표 맞추기(`context/TASK-0a.md` 2.4), ADR-0020 7절 머지 순서. REQ-result-expectation-gap-018(금지어·AI 투 없음), 017·019(판정·자리·한국어 밖 글이 그대로).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 결과 문장이 짧고 구체적으로 읽히고, 판정·고른 자리·영어 글은 바꾸기 전과 같다. 앞으로 문장을 더해도 문체 규칙 위반이 필수 게이트에서 막힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 무료 개인 결과 한국어 사전의 값만 고친다(TASK-0a 대응표의 파일, `packages/narrate/src/locales/ko/` 의 결과 문장 파일로 추정). 키, 한 판정에 딸린 문장 목록의 길이와 순서, 고르는 함수는 바꾸지 않는다. 궁합·유료 리포트 사전(`luckReport`·`match`·`matchReport`·`products` 등)과 `locales/en/` 은 건드리지 않는다. 문체는 `docs/conventions.md` 7절 「사용자 노출 문구 규약」을 따른다.
  - `apps/web/server/results/style-rules.ts`: 7절 금지어 표와 AI 투·연결어미 쉼표 규칙을 `STYLE_RULES_KO`(id, `banned_word`·`pattern`, `source` 에 7절 줄 인용)로 옮기고 머리 주석에 `docs/conventions.md` 의 커밋 sha 를 적는다. `findStyleViolations`.
  - `apps/web/server/results/korean-sentences.ts` 의 `listKoreanResultSentences()`: 무료 개인 결과 한국어 사전의 모든 값(궁합·유료 리포트 제외).
  - 비인수 문체 단위 시험(경로에 `acceptance` 없음, TC-ID 없음): `listKoreanResultSentences()` 전체의 위반 글 수가 0. 이 시험은 다시 쓰기 PR 과 같은 PR 에 둔다. 다시 쓰기를 여러 PR 로 나누면 마지막 다시 쓰기 PR 에 둔다(ADR-0020 7절).
  - 회귀: 한국어 문장 글을 기대값으로 담은 기존 시험(`packages/narrate/src/__tests__/narrate.test.ts` 등)을 새 글로 고치고 `en` 기대값과 판정 기대값은 그대로 둔다.
- 명시적 제외 (non-goals): 골든 파일 `selection-base.json`(TASK-1, 이 task 는 바꾸지 않는다), 고르는 규칙·판정 계산, 영어 사전, 결과 페이지 배치(TASK-5), 이달 운세 문장을 새로 만들기(INDEX N절 상류 확인 요청 1).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1 의 골든 단위 시험(판정·`sources`·`en` 글), `narrate.test.ts` 의 기존 금지어·AI 투 검사, 유형 설명 32개의 "사람"·"쪽" 끝맺음 규칙 시험.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(골든 파일과 골든 단위 시험이 먼저 머지돼야 한다. ADR-0019 2절 골든 만드는 순서)
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-025 가 통과한다.
- [ ] V2 [golden]: 같은 명령에서 TC-result-expectation-gap-024·026 이 이 PR 에서도 통과한다(판정·`sources`·`en` 글이 골든과 같다).
- [ ] V3 [integration]: 비인수 문체 단위 시험과 TASK-1 골든 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돌아 통과한다. 다시 쓰기 전 사전에 문체 시험을 돌린 위반 글 수(0 보다 클 수 있음)와 뒤의 0 을 PR 본문에 적는다.
- [ ] V4 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 에 `apps/web/server/results/__fixtures__/selection-base.json`·`packages/narrate/src/locales/en/**`·고르기 코드(`packages/narrate/src/*.ts`)가 없다. 사전 파일 diff 가 값 줄만이고 키·배열 길이가 같다는 확인(예: 바꾸기 전후 JSON 의 키 경로·배열 길이 목록이 같음)을 PR 본문에 적는다. `STYLE_RULES_KO` 머리 주석의 sha 가 `git log -1 --format=%H -- docs/conventions.md` 와 같다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 문체 단위 시험을 문장 다시 쓰기보다 먼저 머지하면 CIC-0001 이 red 가 되어 그 뒤 모든 task PR 이 막힌다(ADR-0020 7절). 그래서 규칙 표·시험·다시 쓰기를 한 task 로 묶었다.
