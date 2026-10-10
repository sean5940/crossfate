<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: done
epic-key: copy-followups
task-id: TASK-1
deps: []
input-docs:
  - .planning/epics/copy-followups/brief.md
related: []
supersedes: null
superseded-by: null
issue: 19
---

# TASK-1: 3~12세 구간에 어른 문장이 나오지 않는다

## 1. 목적

- 연결되는 brief 능력 (Capability): C1, C5
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 이용자는 10년 단위 흐름과 유료 인생 흐름 리포트에서 어린 시절 구간을 읽을 때 직함·연애·연봉 같은 어른의 일이 아니라 학교·가족·친구 장면을 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/fortune.ts` 의 `luckChapters`, `premium/luckReport.ts` 의 구간 풀이 — 구간 끝 나이가 13 미만이면 어린 구간 문장을 고른다(brief Q1 권고).
  - 어린 구간 제목은 `fortune.json` 십신별 새 키 `childHeadline`, 본문은 새 키 `childCopy` 에 둔다. 유료 리포트는 `luckReport.json` 십신별 새 키(`childOverview` 등 여섯 칸에 맞춘 `child` 접두 키)에 둔다. 분기는 `luckChapters`·`luckReport` 에만 넣는다 — `lifeChapters` 는 `headline` 을 같이 쓰므로 건드리지 않는다.
  - `packages/narrate/src/locales/ko/fortune.json`·`luckReport.json` 에 십신별 어린 구간 문장.
  - 새 키는 다른 8개 언어 사전에도 넣는다(`scripts/i18n/check-locale.test.mjs`). 번역은 원어민 검수 전 초안이다.
  - 새 검사는 `packages/narrate/src/__tests__/` 아래 새 파일에 둔다.
- 명시적 제외 (non-goals): 13세 이상 구간 문장, 올해 한 줄(어른만 본다), 인생 흐름(`lifeChapters`) — 숫자 나이 없이 초년·청년·중년·말년 단계만 쓰고 초년이 "스무 살 무렵까지"라 13세 경계를 걸 수 없다. 초년 문장은 그대로 둔다(2026-10-09 사용자 결정).
- 건드리면 회귀 나는 것: 13세 이상 구간의 문장과 순서, 지금 구간 표시, 유료 리포트의 전환점.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: brief Q1(어린 구간 경계).

## 4. 검증 기준

- [ ] V1: 대운 첫 구간이 13세 전에 시작하는 표본 생일 여러 개(성별 포함)로 끝 나이가 13 미만인 구간의 제목·본문·유료 리포트 여섯 칸을 모아서 넓힌 어른 전용어 목록(지금 목록에 "직함", "자격", "사귈", "연애", "연봉", "투자", "빚"을 더한 것)이 하나도 없는 것을 테스트로 확인한다. 표본에 어린 구간이 실제로 있는지도 함께 검사한다.
- [ ] V2: 같은 표본에서 13세 이상 구간의 제목·본문·유료 리포트 문장이 이 task 전과 같은 것을 테스트로 확인한다(사전의 기존 문장을 그대로 고르는지).
- [ ] V3: `corepack pnpm test` 전체와 `corepack pnpm typecheck` 가 통과한다(번역 파일 키 검사 포함).

## N. Notes

- 지금 검사 「구간 풀이에 어른에게만 맞는 말을 쓰지 않는다」는 본문만 본다. 제목("직함이나 자격이 생겨요")은 빠져 있었다.
