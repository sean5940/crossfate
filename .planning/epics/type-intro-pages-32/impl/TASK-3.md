<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: type-intro-pages-32
task-id: TASK-3
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
  - .planning/epics/type-intro-pages-32/context/TASK-2.md
  - .planning/epics/type-intro-pages-32/context/TASK-0a.md
  - .planning/epics/type-intro-pages-32/tasks/TASK-3.md
related:
  - .planning/epics/type-intro-pages-32/tasks/TASK-2.md
supersedes: null
superseded-by: null
---

# Impl: TASK-3 TC-005 허브 유형 링크 경로 집합의 기대값을 테스트 계획 경로 규칙대로 고친다(시험 수정)

## 판정 요약

- 만드는 것: `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts` 의 기대 경로 집합 한 줄만 고친다. 구현 코드·테스트 계획·다른 TC 는 건드리지 않는다.
- 원인: 시험의 `pathOf` 는 계획 1절대로 `decodeURI` 를 거쳐 한글 경로를 내는데 기대 집합 `typePaths` 는 퍼센트 인코딩 형 slug(`TYPE_SLUGS.ko`)를 그대로 이어 붙였다. 같은 주소인데 글자 꼴이 달라 어떤 구현으로도 green 이 될 수 없었다.
- 지금 판정할 것: 없음. 고친 꼴은 계획 1절 「주소는 `pathOf` 값이 글자 그대로 같은지로 견준다」 를 기대값 쪽에도 그대로 적용한 것이라 계획을 바꾸지 않는다.
- 남은 위험: 없음. 골든 파일은 이 시험에 없다.

## 1. 가정·전제

- A1 QA 역할이라 구현 코드를 읽지 않는다. 시험·계획 사본·시험 도우미만 읽었다.
- A2 worktree 는 TASK-2 PR 가지 `origin/feat/type-intro-pages-32-TASK-2`(0f9874f7) 위에서 잘랐고 PR base 도 그 가지다(task frontmatter `test-fix-base`).

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts` | 91행 `typePaths` 를 `pathOf('/type/' + slug)` 로 만든다(주석 한 줄 추가) |
| `.planning/epics/type-intro-pages-32/impl/TASK-3.md` | 이 문서 |

## 3. Commit 로드맵

- 커밋 1: 시험 한 줄 수정과 이 구현 문서.

## 4. 검증 매핑

| V | 방법 | 결과 |
|---|---|---|
| V1 | 바꾼 줄과 계획 원문 줄을 6절 표에 적는다 | 6절 |
| V2 | 게이트 래퍼 `--only` 로 이 시험 실행, 마지막에 전체 게이트 | 6절 |
| V3 | `git diff --stat origin/feat/type-intro-pages-32-TASK-2` 가 두 파일뿐 | 6절 |

## 5. 리스크·트레이드오프

- 기대값을 `decodeURI` 대신 시험 도우미 `pathOf` 로 만든 까닭: 계획이 정한 비교 규칙이 `pathOf` 값끼리의 글자 비교라 기대 쪽도 같은 함수를 지나게 하면 끝 `/` 처리까지 한 규칙으로 맞는다. task 2절이 말한 「decodeURI 로 풀면 green」 과 결과가 같다(slug 에 끝 `/` 가 없다).

## 6. 자가검증 기록

### 바꾼 줄과 따른 계획 원문

| 바꾼 줄 | 따른 계획 원문(사본 위치) |
|---|---|
| `task2-hub.test.ts:91-92` `const typePaths = TYPE_SLUGS.ko.map((slug) => pathOf(\`/type/${slug}\`));` | `context/TASK-0a.md:238` 「경로: `pathOf(href)` 는 `decodeURI(new URL(href, PROD_ORIGIN).pathname)` 이고 끝 `/` 하나를 뗀다. 주소는 `pathOf` 값이 글자 그대로 같은지로 견주고」 와 `context/TASK-2.md:49·52` 「기대 경로 집합 `TYPE_PATHS` = `TYPE_SLUGS` 마다 `'/type/' + slug`」·「그 `href` 의 `pathOf` 집합이 `TYPE_PATHS` 와 같으며」 |

- 결정 기록: 계획은 `TYPE_PATHS` 를 slug 로 만들라고만 하고 slug 의 인코딩 꼴은 정하지 않았다. 반면 비교는 `pathOf` 값끼리라고 못 박았다. 그래서 기대 쪽에 `pathOf` 를 씌우는 것이 두 원문을 함께 지키는 유일한 읽기다. 계획을 바꾸지 않는다.

### 실행 결과

| 명령 | 결과 |
|---|---|
| `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/type-intro-pages-32-TASK-2 --only integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts` | `GATE_PARTIAL_RESULT=green checks=1 sha=0f9874f7 files=1` (TC-005·006 두 시험 통과) |
| `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/type-intro-pages-32-TASK-2` | 아래 「전체 게이트」 |

- 고치기 전 red 근거: TASK-2 워커 보고(task 파일 N절)와 task 2절 「91행 기대값을 decodeURI 로 풀면 green」.
- 골든: 이 시험은 골든을 쓰지 않아 다시 뽑을 것이 없다.

### 전체 게이트

- `GATE_VERIFY_RESULT=green checks=5 sha=0f9874f7 tree=617727bbc733077aea6ae6f53d980d31b49747ed tests=unset` (설치·단위 시험·타입 검사·린트·빌드 다섯 모두 ok)
- V3: 변경 파일은 2절 표의 두 파일뿐이다(커밋 뒤 `git diff --stat` 로 확인).

## N. Notes

- 원 task: TASK-2(PR #575). 이 PR 이 그 가지에 머지되면 TASK-2 의 다시 돈 검증이 V 를 판정한다.
