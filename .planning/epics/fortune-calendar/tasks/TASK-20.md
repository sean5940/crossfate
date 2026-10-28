<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-24
last-reviewed: 2026-10-24
status: done
epic-key: fortune-calendar
task-id: TASK-20
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: low
authors: [TC-fortune-calendar-017, TC-fortune-calendar-055, TC-fortune-calendar-075]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
related:
  - .planning/epics/fortune-calendar/tasks/TASK-0b.md
  - .planning/epics/fortune-calendar/tasks/TASK-7.md
  - .planning/epics/fortune-calendar/tasks/TASK-16.md
  - .planning/epics/fortune-calendar/tasks/TASK-17.md
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-20-785f312973be
---

# TASK-20: Q-fortune-calendar-58 답대로 고친 테스트 계획에 맞춰 TC-fortune-calendar-017·055·075 가 세 상품 `confirmPayment` 의 `redirectTo` 를 보게 고친다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획의 바뀐 곳(`context/TASK-0b.md` 의 TC-fortune-calendar-017 (나), TC-fortune-calendar-055 (마), TC-fortune-calendar-075 (가), 5절 서버 액션 줄, N절 4·16). S4b TASK-7 독립 검토가 PC 팝업 결제 뒤 결제 화면에 머무는 결함(REQ-fortune-calendar-042)을 차단했고, 고친 구현(세 상품 `confirmPayment` 가 성공 때 `{ redirectTo }` 를 돌려줌)은 TC-fortune-calendar-017 (나)의 `toEqual({})` 단언에 걸린다. `[S3]` 표지 질문 Q-fortune-calendar-58 답(성공 반환값에 복귀 주소를 싣고 테스트 계획을 고침)에 맞춰 TASK-0b 가 머지한 인수 테스트를 고치는 QA task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-7 이 ADR-0006 2절 「결제 확인 서버 액션의 복귀 주소」 대로 구현했을 때 TC-fortune-calendar-017 이 그 구현으로 green 이 될 수 있고, TASK-16·17 이 그룹 갈래를 붙였을 때 TC-fortune-calendar-055·075 가 서버 액션 길까지 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/fortune-calendar/week-duplicate-start.test.ts`(TC-fortune-calendar-017): (나)의 서버 액션 첫 호출 단언(지금 217행 `toEqual({})`)을 원문대로 바꾼다. 첫 반환값이 키 `redirectTo` 하나인 객체이고 값이 `/ko/match/m-fc-x?paid=week:2026-10-12` 이며, 같은 시각·같은 행으로 부른 `periodConfirmRedirect({ purchase, locale: 'ko', now })`·`periodReturnPath` 값과 같고, `/` 로 시작하며 `//`·스킴·호스트·1절 본문 금지 목록·픽스처 생년월일 숫자 꼴이 없다. 둘째 호출(`already_settled`) 반환값은 기존 결제 실패 길 꼴이고 `redirectTo` 키가 없다. 두 호출의 기준 시각·`Clock`(10:01:00·10:01:30 KST)과 폼 칸 `locale: 'ko'` 를 원문 동작대로 맞춘다.
  - `integration_test/acceptance/fortune-calendar/period-return-notice.test.ts`(TC-fortune-calendar-055): (마)를 더한다. 새 저장소에서 (가)~(다)의 시작을 다시 하고 확인을 기존 `confirmPayment` 로 같은 확인 시각에 한 뒤, 세 반환값이 키 `redirectTo` 하나이고 차례로 (가)·(나)·(다) 복귀 주소와 글자 그대로 같으며 `periodConfirmRedirect` 값과 같은지, 그 인자로 렌더한 페이지가 (가)·(나) 인자 렌더와 같은 자리에 `paid_notice` 를 하나 보이는지 단언한다.
  - `integration_test/acceptance/fortune-calendar/kept-after-leave-unconfirmed.test.ts`(TC-fortune-calendar-075): (가)에 `periodConfirmRedirect({ purchase, locale: 'ko', now }, { groups })` 와, 새 저장소에서 같은 차례(시작 → A 가 지움)로 만든 구매를 `confirmPayment` 로 확인한 반환값의 `redirectTo` 가 모두 `/ko/result/r-b?paid=kept:G1:2027` 이고 다른 키가 없다는 단언을 더한다.
  - 서버 액션을 끝까지 부르는 데 필요한 승인 대역·포트원 설정 도우미는 기존 `integration_test/acceptance/fortune-calendar/support/approval.ts` 를 쓰고, 고쳐야 하면 `support/` 아래에서만 고친다.
- 명시적 제외 (non-goals): `apps/web/**`(TASK-7·16·17 의 구현), 결제 화면 클라이언트의 `window.location.assign` 이동 widget TC(테스트 계획 N절 4 가 6절 심볼이 적힐 때까지 두지 않음), 테스트 계획에 없는 TC 를 더하거나 다른 TC 의 관측 결과를 바꾸기, `vitest.config.ts`·공유 설정 파일, `scripts/**`·CI·`ultra.config.json`, open-to-unlock 인수 테스트와 지원 모듈.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-fortune-calendar-017 (가)·(다)·(라)와 (나)의 precheck·확인·승인 대역 호출 수 단언, TC-fortune-calendar-055 (가)~(라)와 TC-fortune-calendar-075 (나)~(라) 단언, TASK-0d·18·19 의 도우미 시험, 이미 green 인 TC(TASK-1~6·10·18·19 가 green 으로 만든 TC 와 baseline TC-fortune-calendar-025·050), `lotto-copy-ban.test.ts` 의 `@/app/actions` 모듈 대체, CIC-0001 이 인수 테스트 경로를 돌리지 않는 것.

## 3. 의존성

- 선행 task: TASK-0m(TASK-0b 가 둔 인수 테스트가 epic root 에 있다)
- 외부 자원·결정: Q-fortune-calendar-58 답(테스트 계획을 고침, 복귀 주소 반환). 테스트 계획 원문과 `context/TASK-0b.md` 사본이 다르면 원문이 이긴다. 기대 주소 꼴은 `context/TASK-0a.md` 3.2 의 `periodReturnPath`·`periodConfirmRedirect` 주석이다.

## 4. 검증 기준

- [ ] V1 [integration] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 task 의 착수 커밋(TASK-7 머지 전 epic root) 위에서 이 task 의 고침을 얹어 돌리면 모듈 import·수집·변환 오류가 0건이고, TC-fortune-calendar-017·055·075 가 실패하며 그 사유가 assertion 실패(`AssertionError`·`expect` 불일치)다. 승인된 테스트 계획은 세 TC 에 `baseline: green` 을 달지 않았으므로 green 은 받지 않는다. vitest 요약과 세 TC 의 실패 줄을 PR 본문에 싣고, TC-fortune-calendar-017 의 실패 줄이 `redirectTo` 단언임을 적는다.
- [ ] V2 [static]: `rg -n "redirectTo|periodConfirmRedirect|toEqual\(\{\}\)" integration_test/acceptance/fortune-calendar/week-duplicate-start.test.ts integration_test/acceptance/fortune-calendar/period-return-notice.test.ts integration_test/acceptance/fortune-calendar/kept-after-leave-unconfirmed.test.ts` 결과를 PR 본문에 싣고, 세 파일 모두에 `redirectTo` 와 `periodConfirmRedirect` 견줌이 있으며 `week-duplicate-start.test.ts` 의 서버 액션 첫 호출에 대한 `toEqual({})` 가 0줄이다. 둘째 호출의 `redirectTo` 키 없음 단언이 있다. 테스트 이름 앞머리 TC-ID 는 그대로다.
- [ ] V3 [static]: `git diff epic/fortune-calendar -- integration_test/acceptance/fortune-calendar/` 가 TC-fortune-calendar-017 (나)의 서버 액션 부분, TC-fortune-calendar-055 의 새 (마), TC-fortune-calendar-075 (가)의 `periodConfirmRedirect`·서버 액션 부분(과 그 도우미)만 바꾸고 각 TC 의 다른 동작 단언 줄 변경이 0이다. 바뀐 원문의 문장과 고친 단언을 한 줄씩 견준 대조표를 PR 본문에 싣는다.
- [ ] V4 [static]: `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖의 경로를 담지 않는다. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고 종료 코드 0 이며, `corepack pnpm typecheck` 가 종료 코드 0 이다. 같은 CIC-0002 실행에서 이 task 가 손대기 전 green 이던 TC 수가 줄지 않는다(착수 커밋과 이 task 머리의 통과 TC 목록을 PR 본문에 나란히 싣는다).

## N. Notes

- 이 task 는 TASK-0b 를 다시 열지 않고 따로 둔다. TASK-0b 는 머지되어 done 이고 TASK-0m 게이트도 지났으므로, 바뀐 테스트 계획을 따르는 고침을 게이트 뒤 QA task 로 받는다(TASK-18·19 와 같은 꼴). `authors` 는 다시 쓰는 세 TC 다.
- TASK-7 은 이 task 에 의존한다(TC-fortune-calendar-017 이 그 task 의 V3). TC-fortune-calendar-055·075 는 TASK-16·17 의 V 이고 두 task 는 TASK-7 을 거쳐 이 task 뒤에 선다.
- TASK-7 PR #139 는 이미 `redirectTo` 를 돌려주는 구현을 올렸고 `tc_mismatch` 로 멈췄다. 이 task 의 red-first 는 TASK-7 머지 전 epic root 에서 잰다.
