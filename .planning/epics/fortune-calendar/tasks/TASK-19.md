<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-24
last-reviewed: 2026-10-24
status: done
epic-key: fortune-calendar
task-id: TASK-19
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: low
authors: [TC-fortune-calendar-010]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
related:
  - .planning/epics/fortune-calendar/tasks/TASK-0b.md
  - .planning/epics/fortune-calendar/tasks/TASK-6.md
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-19-1418070d1eee
---

# TASK-19: Q-fortune-calendar-57 답대로 고친 테스트 계획에 맞춰 TC-fortune-calendar-010 의 스냅숏 단언을 숫자 배열 꼴로 고치고 TC-fortune-calendar-013 을 대조한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획의 바뀐 곳(`context/TASK-0b.md` 의 TC-fortune-calendar-010·013 관측 결과, N절 15). S4b TASK-6 워커가 `needs_human` 으로 멈췄다. TC-fortune-calendar-010 의 인수 테스트가 스냅숏 JSON 안에서 화면 로또 글자(`3 · 11 · …`)를 찾는데, 설계는 스냅숏에 로또를 `LottoLine` 숫자 배열로 담고 화면 글자는 `DeepBody` 가 `formatLottoLine` 으로 그린다(ADR-0006 2절 스냅숏 꼴). `[S3]` 표지 질문 Q-fortune-calendar-57 답(테스트 계획을 고치고 설계는 그대로)에 맞춰 TASK-0b 가 머지한 인수 테스트를 고치는 QA task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-6 이 ADR-0006 의 스냅숏 꼴을 그대로 구현했을 때 TC-fortune-calendar-010 이 그 구현으로 green 이 될 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/fortune-calendar/week-past-weeks.test.ts`(TC-fortune-calendar-010): 열기 직후 스냅숏 단언(지금 131행의 `for (const text of recorded) expect(snapshot…).toContain(text)`)을 테스트 계획 원문대로 바꾼다. 스냅숏 문자열을 `JSON.parse` 해 `product` 가 `week-deep`, `sections.reading`·`sections.dateCourse.text` 가 기록한 상세 풀이·데이트 코스 문자열과 같고, `sections.lotto` 가 숫자 여섯씩 다섯 줄이며 각 줄의 `formatLottoLine` 이 기록한 `lotto_line` 다섯 글과 순서까지 같고 `lottoLines('m-fc-x', '2026-10-12')` 와 숫자까지 같다고 단언한다. 스냅숏 JSON 안에서 화면 글자를 찾는 단언을 남기지 않는다. 기록 문자열 묶음(`recorded`)에서 상세 풀이·데이트 코스·로또 다섯 줄을 가려 읽는 도우미가 필요하면 이 파일 안이나 `integration_test/acceptance/fortune-calendar/support/` 아래에 둔다.
  - 둘째·셋째 렌더 단언(지난 주 목록, 고른 자리의 문자열이 기록과 같음, `aria-current`, `listBoughtPastPeriods`, 사지 않은 주·월요일 아닌 주)은 테스트 계획 원문과 같아 바꾸지 않는다.
  - `integration_test/acceptance/fortune-calendar/lotto-stable.test.ts`(TC-fortune-calendar-013): 바뀐 원문("함수 값(숫자 배열)의 각 줄을 `formatLottoLine` 한 글자와 같다")과 대조한다. 지금 파일은 이미 `lottoLines(…).map(formatLottoLine)` 과 렌더 글을 견주므로 고칠 것이 없을 것으로 본다. 다르면 그 단언만 고친다.
- 명시적 제외 (non-goals): `apps/web/**`(TASK-6 의 구현), 테스트 계획에 없는 TC 를 더하거나 다른 TC 의 관측 결과를 바꾸기, `vitest.config.ts`·공유 설정 파일, `scripts/**`·CI·`ultra.config.json`, open-to-unlock 인수 테스트와 지원 모듈.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0d·18 의 `env:` 도우미 시험, 이미 green 인 TC(TASK-1~5·10·18 이 green 으로 만든 TC 와 baseline TC-fortune-calendar-025·050), CIC-0001 이 인수 테스트 경로를 돌리지 않는 것.

## 3. 의존성

- 선행 task: TASK-0m(TASK-0b 가 둔 인수 테스트가 epic root 에 있다)
- 외부 자원·결정: Q-fortune-calendar-57 답(테스트 계획을 고침, 설계 그대로). 테스트 계획 원문과 `context/TASK-0b.md` 사본이 다르면 원문이 이긴다.

## 4. 검증 기준

- [ ] V1 [integration] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 task 의 착수 커밋(TASK-6 머지 전 epic root) 위에서 이 task 의 고침을 얹어 돌리면 모듈 import·수집·변환 오류가 0건이고, TC-fortune-calendar-010 이 실패하며 그 사유가 assertion 실패(`AssertionError`·`expect` 불일치)다. 승인된 테스트 계획은 TC-fortune-calendar-010 에 `baseline: green` 을 달지 않았으므로 이 TC 의 green 은 받지 않는다. vitest 요약과 TC-fortune-calendar-010 의 실패 줄을 PR 본문에 싣는다.
- [ ] V2 [static]: `rg -n "JSON.parse|sections.lotto|formatLottoLine|lottoLines|toContain" integration_test/acceptance/fortune-calendar/week-past-weeks.test.ts` 결과를 PR 본문에 싣고, 그 결과에 스냅숏 `JSON.parse`·`sections.lotto` 숫자 단언·`formatLottoLine` 견줌·`lottoLines('m-fc-x', '2026-10-12')` 견줌이 있으며 스냅숏 문자열에 대한 `toContain`(화면 글자 찾기)이 0줄이다. 테스트 이름 앞머리 TC-ID 는 그대로다.
- [ ] V3 [static]: `git diff epic/fortune-calendar -- integration_test/acceptance/fortune-calendar/week-past-weeks.test.ts` 가 열기 직후 스냅숏 단언 부분(과 그 도우미)만 바꾸고 둘째·셋째 렌더 단언 줄 변경이 0이다. TC-fortune-calendar-013 은 바뀐 원문과 단언을 한 줄씩 견준 대조 결과(고친 줄 또는 "고칠 것 없음" 과 근거 줄 번호)를 PR 본문에 싣는다.
- [ ] V4 [static]: `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖의 경로를 담지 않는다. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고 종료 코드 0 이며, `corepack pnpm typecheck` 가 종료 코드 0 이다. 같은 CIC-0002 실행에서 이 task 가 손대기 전 green 이던 TC 수가 줄지 않는다(착수 커밋과 이 task 머리의 통과 TC 목록을 PR 본문에 나란히 싣는다).

## N. Notes

- 이 task 는 TASK-0b 를 다시 열지 않고 따로 둔다. TASK-0b 는 머지되어 done 이고 TASK-0m 게이트도 지났으므로, 바뀐 테스트 계획을 따르는 고침을 게이트 뒤 QA task 로 받는다(TASK-18 과 같은 꼴). `authors` 는 다시 쓰는 TC-fortune-calendar-010 하나다. TC-fortune-calendar-013 은 파일이 이미 바뀐 원문과 같다고 보아 TASK-0b 의 `authors` 에 남긴다. 대조에서 고칠 줄이 나와도 단언 꼴만 맞추는 것이라 `authors` 를 바꾸지 않는다.
- TASK-6 은 이 task 에 의존한다. TASK-6 V2 가 고친 TC-fortune-calendar-010 으로 돈다.
- 스냅숏 꼴의 근거는 `context/TASK-0a.md` 2.2 열람 스냅숏의 「스냅숏 꼴」 항목과 3.2 의 `getDeepSnapshot`·`putDeepSnapshot`·`DeepBody` 주석이다.
