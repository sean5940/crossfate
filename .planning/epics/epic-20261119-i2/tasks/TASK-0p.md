<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: todo
epic-key: epic-20261119-i2
task-id: TASK-0p
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: TC-epic-20261119-i2-001, TC-epic-20261119-i2-002, TC-epic-20261119-i2-003, TC-epic-20261119-i2-004, TC-epic-20261119-i2-005, TC-epic-20261119-i2-006, TC-epic-20261119-i2-007, TC-epic-20261119-i2-008, TC-epic-20261119-i2-009, TC-epic-20261119-i2-010, TC-epic-20261119-i2-011, TC-epic-20261119-i2-012, TC-epic-20261119-i2-013, TC-epic-20261119-i2-014, TC-epic-20261119-i2-015, TC-epic-20261119-i2-016, TC-epic-20261119-i2-017
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0p: 인수 테스트 (QA)

## 1. 목적

테스트 계획의 자동 TC 열일곱(001~017)을 `test/acceptance/epic-20261119-i2/` 에 인수 테스트로 쓰고, 앞 증분 인수 시험의 옛 Key·옛 기대값을 승인된 요구가 뒤집는 만큼만 고친다(ADR-0050 2.6). `test/acceptance/` 는 qa 소유라 엔지니어 task 가 쓰지 못해 lite 의 「TASK-0a 가 인수 테스트도 쓴다」 를 이 QA task 로 갈랐다(앞 에픽과 같은 갈래). TASK-0b 는 만들지 않는다.

- 연결되는 brief 능력: REQ-epic-20261119-i2-001~005 의 시험 근거(AC-001~005)
- 끝나면: 인수 테스트가 TASK-0a 스텁 대상으로 컴파일되고 assertion 으로 실패한다(`baseline: green` 인 TC-004·007·010·013 은 green 이어도 된다. TC-014 는 새 Key 가 코드에 달리기 전이라 red 여도 되고 green 이어도 된다). 앞 증분 인수 시험에 옛 Key 문자열이 0건이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 인수 시험: `test/acceptance/epic-20261119-i2/` 아래(TC 열일곱, 파일은 TC 별로 나눠도 된다). 앞 증분 시험(`test/acceptance/epic-20261119/` 등)의 도우미는 import 로 읽어 재사용하고 그 파일 본문은 아래 둘째 항목 밖에서는 고치지 않는다.
  - 앞 증분 인수 시험 정리: `test/acceptance/` 아래 옛 Key(`ux.epic_20261119.<NN>.<element>` 32개, 레지스트리에 없는 요소의 앞 Key 는 제외)를 `ux.epic_20261119_i2.<NN>.<element>` 로 이름만 바꾼다. 그 밖에 앞 증분 값(옛 확률표·응답 직후 `router.replace`·흉 결과의 본편 길)을 기대하는 단언이 남았으면 ADR-0050 2.6 의 네 갈래(확률표, Key, 이동 시점, 흉 결과 본편 길 0개)만 고친다. 먼저 `grep -rnE "ux\.epic_20261119\." test/ integration_test/` 로 대상 파일을 찾는다. 네 갈래 밖의 이유로 red 인 시험은 고치지 않고 PR 발견 목록에 적는다.
  - 시험 도우미: `apps/web/test-support/omikuji.ts` 에 `stubVibrate()`(`{ calls: number[][]; restore(): void }`)를 더한다. 이미 있는 `stubAudio`(`plays: string[]`)·`stubGtag`·`rollFor`·`randomForRoll`·`stubMatchMedia` 는 바꾸지 않는다. 이 경로가 qa 소유가 아니면(S4b 검증이 foreign_owned 로 막으면) 도우미를 시험 파일 안에 두고 발견 목록에 적는다.
- 명시적 제외 (non-goals): 앱 코드(스텁 포함), 필수 게이트 시험 일곱(구현 task 몫), 폭 375·1280 실측(S5), 실기기 서명 TC(이 계획에 없다).
- 건드리면 회귀 나는 것: 기존 시험 도우미의 시그니처. 새 도우미만 더한다.

## 3. 의존성

- 선행 task: TASK-0a(스텁이 있어야 인수 테스트가 컴파일된다)
- 외부 자원·결정: `context/TASK-0p.md`(TC 열일곱 원문과 시험 환경 규칙, 테스트 계획 해시 96368e3e). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm typecheck` 가 오류 0건이다. 인수 테스트가 스텁 대상으로 컴파일된다(게이트 층: static).
- [ ] V2: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 기존 시험이 모두 그대로 선다(게이트 층: unit).
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261119-i2` 를 돌리면 TC-001·002·003·005·006·008·009·011·012·015·016·017 이 assertion 으로 실패한다(red-first, 컴파일·`import` 오류가 아니다). 승인된 테스트 계획이 `baseline: green` 을 단 TC-004·007·010·013 은 green 이다. TC-014 는 새 Key 를 찾지 못해 assertion 으로 실패해도 되고 green 이어도 된다(`baseline: green`)(게이트 층: integration·widget).
- [ ] V4: TC 열일곱의 `it` 이름이 모두 `TC-epic-20261119-i2-<NNN>` 로 시작하고 `authors` 줄의 TC 와 일대일이다. 파일 머리 환경 주석은 integration TC(001·008·011·012·013)가 `// @vitest-environment node`, widget TC 가 `// @vitest-environment jsdom` 이다.
- [ ] V5: `grep -rnE "ux\.epic_20261119\." test/ integration_test/` 가 0건이다(이 에픽 시험은 옛 Key 를 조각 이어 붙이기로만 만든다. 앞 증분 시험의 옛 Key 도 같은 커밋에서 이름을 바꿨다).
- [ ] V6: `git diff --name-only epic/epic-20261119-i2` 의 경로가 `test/` 와 `apps/web/test-support/` 아래에만 있다(앱 코드 변경 없음).

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- 남은 위험: TC-003·005·006 은 결과 화면 Key(`e.02.*`)를 레지스트리 글자째 찾아 쓰는 시점에 red 다. TC-014 는 baseline 이지만 새 Key 에 기대 red 일 수 있다. `baseline: green` 표지가 없는 TC 가 green 으로 나오면 task 글로 풀지 않고 `needs_human` 으로 멈춘다(검증은 S3 승인본의 칸만 읽는다).
- 앞 증분 시험 열두 파일 가운데 최근 머지(PR #791, 커밋 3f324808)가 확률표·이동 시점을 이미 고쳤을 수 있다. 그 갈래는 이미 고쳐졌으면 건드리지 않는다.
- 테스트 계획 N절 「엔지니어 확인 요청」 여덟 가운데 시험 쪽 항목(1·2·3·4·5·6)은 TASK-0a 가 N절에 적은 값을 쓴다. 그 값과 다르면 시험 쪽이 머지본을 따른다.
