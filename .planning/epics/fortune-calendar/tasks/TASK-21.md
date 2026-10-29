<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: fortune-calendar
task-id: TASK-21
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-fortune-calendar-032, TC-fortune-calendar-088]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
related:
  - .planning/epics/fortune-calendar/tasks/TASK-0b.md
  - .planning/epics/fortune-calendar/tasks/TASK-0d.md
  - .planning/epics/fortune-calendar/tasks/TASK-11.md
  - .planning/epics/fortune-calendar/tasks/TASK-22.md
supersedes: null
superseded-by: null
---

# TASK-21: Q-fortune-calendar-59 답대로 고친 테스트 계획에 맞춰 그룹 픽스처를 소축 원값으로 바꾸고 TC-fortune-calendar-032 를 고치며 TC-fortune-calendar-088 을 쓴다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획의 바뀐 곳(`context/TASK-0b.md` 의 1절 그룹 픽스처 문단과 표, TC-fortune-calendar-032, 새 TC-fortune-calendar-088, N절 2·4·17). S4b TASK-11 PR #130 워커가 개인 소축 값이 -2~+2 실수라는 것을 찾아 멈췄고, `[S3]` 표지 질문 Q-fortune-calendar-59 답("0~100 으로 옮김")으로 `SubAxisValues` 가 소축 원값을 담고 `subAxisPercent` 가 옮기게 바뀌었다. TASK-0b·0d 가 머지한 인수 테스트와 그룹 픽스처를 바뀐 원문에 맞추고 새 TC 를 쓰는 QA task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-11 이 ADR-0007 2절 「소축 값 옮기기」 대로 구현했을 때 TC-fortune-calendar-032 와 그룹 픽스처를 쓰는 그룹 TC 가 그 구현으로 green 이 될 수 있고, TASK-22 가 `PersonSource.subAxes` 몸체를 채웠을 때 TC-fortune-calendar-088 이 모듈 대체 없이 운영 경로의 그룹 점수를 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/fortune-calendar/support/groups.ts`: `GROUP_RESULTS` 네 사람의 축마다 소축 원값을 1절 표대로 둔다(A 1.2·−0.6·0.4·0, B 0.2·1.6·0.4·−0.36, C −1.2·0·1·0.64, D −0.2 넷). `subAxisValuesOf` 는 `WORK_AXES` 의 묶인 소축 id 마다 그 원값을 채운다. 표 괄호 안의 옮긴 축 값(A 80·35·60·50 등)은 기대값 상수로 따로 남겨 TC 가 견줄 수 있게 한다. 지금 이름(`axes` 칸 등)을 바꾸면 그것을 쓰는 파일(`support/b17-group-env.ts`, `group-deep-year-axes.test.ts` 등)을 함께 고친다.
  - `integration_test/acceptance/fortune-calendar/support-groups.test.ts`: 도우미 자체 시험을 원값 꼴로 고친다(`subAxisValuesOf` 가 묶인 id 마다 원값을 채우는지, 값이 −2~2 인지).
  - `integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts`(TC-fortune-calendar-032): 원문 동작·관측 결과대로 다시 쓴다. 네 사람의 축 값, `subAxisPercent` 의 다섯 값과 범위 밖·`NaN`·`Infinity` 넷의 `SubAxisRangeError`(`subAxis`·`value`), `SUB_AXIS_RAW_MIN`·`SUB_AXIS_RAW_MAX`, 원값 0.016·0.016·0.056 시험용 축의 `workAxisValue` 51, 소축을 뺀 `MissingSubAxisError`, 원값 2.5 소축의 `SubAxisRangeError`, 점수 75·45·100·91·종합 78, 대칭. 이전 0~100 시험용 값(80·81, 10·10·11)과 그 기대값(81·10)은 뺀다. 아직 스텁에 없는 심볼(`subAxisPercent`·`SubAxisRangeError`·`SUB_AXIS_RAW_MIN`·`SUB_AXIS_RAW_MAX`)은 모듈 네임스페이스 import 로 읽고 먼저 그 심볼이 있는지 `expect` 로 단언해, 스텁에서 실패가 import·`TypeError` 가 아닌 assertion 실패가 되게 한다.
  - 새 파일 `integration_test/acceptance/fortune-calendar/sub-axes-real-source.test.ts`(TC-fortune-calendar-088, `// @vitest-environment node`): `person-source` 를 모듈 대체하지 않는다. 기존 결과 저장의 시험 대역 자리에 그룹 픽스처 A·B·C 의 생년월일로 기존 결과 계산을 거친 결과 셋을 만들고, 실제 `getPersonSource().subAxes` 값을 기존 결과 계산이 낸 소축 원값과 id 마다 견준다(`context/TASK-0a.md` 5절 행 27 의 함수). 점수 호출, 두 기준 시각(2026-12-31 23:59:59 KST·2027-01-01 00:00:00 KST)의 그룹 페이지 렌더 카드 종합 점수, 없는 결과·지운 결과의 null 을 원문대로 단언한다. 행 27 의 함수와 결과 저장 대역 자리를 Source 에서 찾아 PR 본문에 적는다.
  - 결과 저장 대역에 기존 결과 계산을 거친 결과를 넣는 도우미가 필요하면 `integration_test/acceptance/fortune-calendar/support/` 아래에만 둔다.
- 명시적 제외 (non-goals): `apps/web/**`(TASK-11 의 `work-axes.ts`, TASK-22 의 `person-source.ts` 몸체), 테스트 계획에 없는 TC 를 더하거나 다른 TC 의 관측 결과를 바꾸기, `vitest.config.ts`·공유 설정 파일, `scripts/**`·CI·`ultra.config.json`, open-to-unlock 인수 테스트와 지원 모듈.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 그룹 픽스처를 쓰는 다른 TC 의 기대값(축 점수·종합 점수 78·71·82·74 는 옮긴 축 값이 같아 그대로다), TASK-0d·18·19·20 의 도우미 시험, 이미 green 인 TC(TASK-1~8·10·18·19·20 이 green 으로 만든 TC 와 baseline TC-fortune-calendar-025·050), `support-dates-pairs.test.ts` 의 `subAxes` null 단언(짝 픽스처는 소축을 내지 않는다), CIC-0001 이 인수 테스트 경로를 돌리지 않는 것.

## 3. 의존성

- 선행 task: TASK-0m(TASK-0b·0d 가 둔 인수 테스트와 그룹 픽스처가 epic root 에 있다)
- 외부 자원·결정: Q-fortune-calendar-59 답(소축 원값을 `(v + 2) × 25` 로 옮김, `PersonSource.subAxes` 를 채우는 task 를 더함). 테스트 계획 원문과 `context/TASK-0b.md` 사본이 다르면 원문이 이긴다. 심볼 꼴은 `context/TASK-0a.md` 3.1(`SubAxisValues`)·3.3(`work-axes.ts`)이다. 행 27 의 함수가 TASK-22 가 쓰는 함수와 다르면 TASK-22 PR 에서 맞춘다.

## 4. 검증 기준

- [ ] V1 [integration] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 task 의 착수 커밋(TASK-11·22 머지 전 epic root) 위에서 이 task 의 고침을 얹어 돌리면 모듈 import·수집·변환 오류가 0건이고, TC-fortune-calendar-032·088 이 실패하며 그 사유가 assertion 실패(`AssertionError`·`expect` 불일치)다. 승인된 테스트 계획은 두 TC 에 `baseline: green` 을 달지 않았으므로 green 은 받지 않는다. vitest 요약과 두 TC 의 첫 실패 줄을 PR 본문에 싣는다(TC-fortune-calendar-032 는 새 심볼 존재 단언이나 축 값 단언, TC-fortune-calendar-088 은 `subAxes` 가 null 이 아니라는 단언이어야 한다).
- [ ] V2 [static]: `rg -n "subAxisPercent|SubAxisRangeError|SUB_AXIS_RAW_M(IN|AX)" integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts` 와 `rg -n "vi.mock\(.*person-source" integration_test/acceptance/fortune-calendar/sub-axes-real-source.test.ts` 결과를 PR 본문에 싣는다. 앞 것은 네 심볼이 모두 나오고, 뒤 것은 0줄이다. 두 파일의 테스트 이름 앞머리에 각 TC-ID 가 있다. `support/groups.ts` 의 소축 원값이 1절 표 열여섯 칸과 같고 모두 −2 이상 2 이하라는 것을 `support-groups.test.ts` 가 단언하고 그 파일이 green 이다.
- [ ] V3 [static]: 바뀐 원문 문장(1절 그룹 픽스처 문단·표, TC-fortune-calendar-032 동작·관측 결과, TC-fortune-calendar-088 전제·동작·관측 결과)과 고친 단언을 한 줄씩 견준 대조표를 PR 본문에 싣는다. `git diff epic/fortune-calendar -- integration_test/acceptance/fortune-calendar/` 에서 그룹 픽스처를 쓰는 다른 TC 파일의 바뀐 줄이 픽스처 이름·꼴 맞춤뿐이고 기대값 숫자 변경이 0이다. 행 27 의 함수·모듈과 결과 저장 대역 자리를 PR 본문에 적는다.
- [ ] V4 [static]: `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖의 경로를 담지 않는다. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고 종료 코드 0 이며, `corepack pnpm typecheck` 가 종료 코드 0 이다. 같은 CIC-0002 실행에서 이 task 가 손대기 전 green 이던 TC 수가 줄지 않는다(착수 커밋과 이 task 머리의 통과 TC 목록을 PR 본문에 나란히 싣는다).

## N. Notes

- 이 task 는 TASK-0b·0d 를 다시 열지 않고 따로 둔다. 둘은 머지되어 done 이고 TASK-0m 게이트도 지났으므로, 바뀐 테스트 계획을 따르는 고침을 게이트 뒤 QA task 로 받는다(TASK-18·19·20 과 같은 꼴). `authors` 는 다시 쓰는 TC-fortune-calendar-032 와 새 TC-fortune-calendar-088 이다. 그룹 픽스처를 쓰는 다른 TC 는 기대값이 그대로라 `authors` 에 넣지 않았다.
- TASK-11 은 이 task 에 의존한다(TC-fortune-calendar-032 가 그 task 의 V1). TC-fortune-calendar-088 은 TASK-22 의 V 이고 TASK-22 는 TASK-15 를 거쳐 이 task 뒤에 선다.
- 그룹 TC 는 TASK-11 머지 전 모두 red 라서 픽스처를 원값으로 바꿔도 green 이던 TC 가 red 로 바뀌지 않는다. 바뀌면 V4 에 걸리므로 PR 본문에 그 TC 와 사유를 적는다.
