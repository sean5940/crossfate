<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: local-expressions
task-id: TASK-3
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: low
authors: [TC-local-expressions-006]
decided-by: [ADR-0074]
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: TC-006 의 카이제곱을 서로 다른 요청 키 1,000개의 한국어 결과로 세게 고친다

## 1. 목적

QA task 다. 재승인된 AC-local-expressions-006 과 테스트 계획 TC-006 대로 인수 시험 `expressions-draw.test.ts` 의 등급 빈도 세는 법만 고친다. 세 언어 3,000건을 모으던 것을 한국어 결과 1,000건으로 바꾸고 빈도 합 1,000 양성 대조를 더한다(`context/TASK-3.md` 1·2절). TASK-2 가 이 시험 위에서 이어 간다.

- 연결되는 brief 능력 (Capability): AC-local-expressions-006(재승인 판), questions.md 「AC-local-expressions-006 의 세는 법을 고친다」.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 올바른 뽑기 구현이 TC-006 에서 기각되지 않는다(1,000건 통계량 11.44, 기각값 33.72).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/local-expressions/expressions-draw.test.ts` 의 TC-006 `it` 하나(`context/TASK-3.md` 5절의 세 자리).
  - 구현 문서 `.planning/epics/local-expressions/impl/TASK-3.md`.
- 명시적 제외 (non-goals): 제품 코드(`apps/`·`packages/`), `apps/web/test-support/`(엔지니어 소유), 다른 인수 시험 파일과 `support/`, 시험 이름, 요청 키·기각값·시드 만드는 법, 확률 칸 단언.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1 이 green 으로 만든 TC-001~004·009~014 와 TC-global-launch-035. CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지. TC-006 시험 파일이 epic root 에 있다)
- 외부 자원·결정: 재승인된 PRD AC-006·테스트 계획 TC-006·questions.md 결정(사본 `context/TASK-3.md`).

## 4. 검증 기준

- [ ] V1: red 유지. `corepack pnpm test test/acceptance/local-expressions/expressions-draw.test.ts` 에서 이름이 `TC-local-expressions-006` 으로 시작하는 시험이 하나 있고 assertion(`AssertionError`·`expect(...)` 실패)으로 실패한다. epic root 의 `drawLocalizedSlip` 스텁이 한 등급만 내기 때문이다. import 오류·`TypeError`·제한 시간 초과로 끝나지 않는다. 층: integration.
- [ ] V2: 세는 법. 고친 파일에서 `git grep -n "LOCALES.length" -- test/acceptance/local-expressions/expressions-draw.test.ts` 가 0건이다. 같은 파일에 빈도 합이 1,000 인지 보는 단언(`toBe(1_000)` 이나 `toBe(REQUEST_KEYS.length)`)이 카이제곱 단언보다 앞 줄에 하나 있다. `counts.set` 이 ko 결과에서만 불린다(PR 본문에 고친 `it` 몸체 전문을 싣는다). 층: static.
- [ ] V3: 그대로 둔 것. `git diff epic/local-expressions...HEAD -- test/acceptance/local-expressions/expressions-draw.test.ts` 에서 시험 이름 줄, `CHI_SQUARE_LIMIT = 33.72` 줄, `REQUEST_KEYS` 줄, `drawFieldPaths`·`drawFieldsInSource` 단언 줄이 지운 줄(`-`)로 나오지 않는다. 층: static.
- [ ] V4: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. CIC-0001 다섯 명령이고 인수 시험은 빠진다. 층: static·unit.
- [ ] V5: 변경 범위. `git diff --name-only epic/local-expressions...HEAD` 가 `test/acceptance/local-expressions/expressions-draw.test.ts` 와 `.planning/epics/local-expressions/impl/TASK-3.md` 만 보인다. 층: static.

## N. Notes

- 2026-12-22 S4a 재계획에서 새로 두었다(INDEX N절). TC-006 은 TASK-0d 가 옛 판으로 썼고 TASK-0d 는 done 이라 다시 열지 않는다. 이 task 가 새 원문으로 고쳐 쓴다(e2-e3-54-23 TASK-15 와 같은 꼴). TC-006 을 `tested-by` 로 가진 TASK-2 가 이 task 에 기댄다.
- 기본 갈래: 기대값이 5 미만인 등급 출력(`console.info`)은 1,000 기준 기대값으로 다시 센다. 지우지 않는다(테스트 계획 TC-006 「그 수를 시험 출력에 남긴다」).
- 기본 갈래: 세 언어 고리 모양(`LOCALES.map`)은 그대로 두고 ko 결과만 센다. 고리를 둘로 나눠도 되지만 언어마다 난수기를 새로 만드는 것은 지킨다(테스트 계획 TC-006 「부를 때마다 난수기를 새로 만든다」).
- 남은 위험: 이 task 는 스텁 위에서 green 을 볼 수 없다. 1,000건 통계량 11.44 는 TASK-2 작업 폴더에서 잰 값이다(questions.md). TASK-2 V2 가 green 으로 확인한다.
