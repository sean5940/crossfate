<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: done
epic-key: copy-followups
task-id: TASK-2
deps: []
input-docs:
  - .planning/epics/copy-followups/brief.md
related: []
supersedes: null
superseded-by: null
issue: 20
---

# TASK-2: 궁합 근거를 펼치면 축 코드 대신 항목 이름이 나온다

## 1. 목적

- 연결되는 brief 능력 (Capability): C2, C5
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 이용자는 궁합 카드의 "어떻게 이런 판단이 나왔나요"를 펼쳤을 때 "C4 -2 대 -1 · C1 0 대 2" 대신 "필요한 거리 -2 대 -1 · 빠져드는 속도 0 대 2"처럼 항목 이름을 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/evidence.ts` 의 `match.pairs` 근거 조립 — `p.axis`(축 아이디)를 그 언어의 축 이름(`names.json` 의 `axes.<아이디>.label`)으로 바꿔 넣는다.
  - 필요하면 `locales/<언어>/basis.json` 의 `matchPair` 틀. 자리 표시 이름을 바꾸면 9개 언어 모두 바꾼다.
  - 새 검사는 `packages/narrate/src/__tests__/` 아래 새 파일에 둔다.
- 명시적 제외 (non-goals): 개인 결과 근거의 전문어("식상 1, 비겁 1") — 접힘 안이라 규약상 둔다. 궁합 점수 계산.
- 건드리면 회귀 나는 것: 궁합 체계별 한 줄("사주는 잘 맞는 쪽으로 조금 기울어요"), 개인 결과 근거.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: 표본 짝 여러 개로 궁합 근거 문자열을 만든 테스트에서 `/\b[A-E][1-4]\b/` 에 걸리는 것이 하나도 없고 각 문자열에 한국어 축 이름이 하나 이상 들어 있다.
- [ ] V2: 9개 언어 모두에서 같은 검사를 돌려 축 아이디가 나오지 않는다.
- [ ] V3: 연기 테스트(`scripts/smoke.mjs`)에 궁합 화면의 접힘을 모두 펼친 글에서 `/[A-E][1-4] -?\d/` 가 나오지 않는 검사를 더한다. 무인 워커는 검사 코드를 넣고 `node --check scripts/smoke.mjs` 로 문법만 확인한다. dev 서버를 띄운 실제 통과 확인은 사람이 PR 정독 때 한다(2026-10-09 사용자 결정). PR 본문에 "smoke 실행은 사람 몫"을 적는다.

## N. Notes

- 2026-09-26 운영 궁합 화면에서 "C4 -2 대 -1 · C1 0 대 2"를 확인했다.
