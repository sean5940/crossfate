---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-17
created: 2026-11-13
status: done
test-fix-for: TASK-5
base: origin/feat/epic-20261104-TASK-5 (e9140b3d)
---

# TASK-17 구현 문서: TASK-5 를 막은 QA 소유 시험 셋을 테스트 계획대로 고친다

## 판정 요약

- 지금 판정할 것
  - TC-001 의 P3(성별 없이 만든 결과)에서 안내 카드 자리를 뺐다. 테스트 계획 TC-001 원문은 P1·P2·P3 모두 「여덟 요소가 1개씩」 을 말한다. TASK-5 수리 세션 결정 (2)와 이 task 명세 2절이 P3 의 안내 카드 단언을 P1·P2 로 좁히라고 적어 그대로 따랐다. 계획 원문 한 줄이 이 결정과 어긋난 채로 남는다(계획 문서 고치기는 이 task 범위 밖이다).
  - TC-001 의 「만든 브라우저」 렌더에서 `next/headers` 대역 쿠키를 `request-cookie` 대역 헤더와 같게 맞췄다. 결과 페이지의 지우기 요소는 `next/headers` 의 `cookies()` 로 소유를 판정하는데 시험 문맥은 `request-cookie` 대역만 바꿔 왔다. 그래서 만든 브라우저에서도 지우기 요소가 렌더되지 않았다. 한 브라우저는 한 Cookie 헤더를 보내므로 두 대역을 같은 헤더로 두는 것이 계획 1절 「결과를 만든 브라우저」 정의를 그대로 옮긴 것이라고 판단했다. task 명세 2절에는 이 줄이 없다.
- 미결 사안: 없음

## 1. 범위

- 고친 파일
  - `integration_test/acceptance/epic-20261104/task5-result.test.ts` (TC-epic-20261104-001)
  - `integration_test/acceptance/epic-20261104/task5-entry.test.ts` (TC-epic-20261104-014)
  - `test/acceptance/seo-geo-aeo/__golden__/body-text/{ko,en}/type-*.txt` 64개 (TC-seo-geo-aeo-015 골든. 시험 파일 `test/acceptance/seo-geo-aeo/golden-body-text.test.ts` 는 그대로)
  - 이 구현 문서
- 구현 코드·테스트 계획·`support/` 도움 파일·목록 밖 TC 기대값은 바꾸지 않았다.

## 2. 고친 내용

### TC-epic-20261104-001 (`task5-result.test.ts`)

- `DELETE_KEY` 를 import 하지 않고 `expect.soft(DELETE_KEY).not.toBeNull()` 을 뺐다. 「이 결과 지우기」 Key 는 승인된 S3 레지스트리에 없고 이번 증분에 더하지 않는다(다음 증분 발견). `support/keys.ts` 의 `DELETE_KEY = null` 은 그대로 둔다.
- 지우기 요소를 `deleteElements(document, summaryText)` 로 찾는다. `summary` 직계 자식의 글이 ko 로캘 사전(`apps/web/i18n/ko/ui.json`)의 `deleteReading.summary` 값(「이 결과 지우기」)인 `details` 가운데 같은 조건의 다른 `details` 안에 들지 않은 뿌리만 낸다. 문서 순서 단언은 그대로다.
  - 처음에는 `getMessages(locale).deleteReading` 을 읽었는데 그 사전에는 `deleteReading` 이 없어 던졌다. 그래서 로캘 ui 사전을 직접 읽는다.
- 슬롯 표를 Key 문자열 대신 「요소 목록을 내는 함수」 로 바꿔 지우기 요소만 Key 없이 찾는다.
- P3 는 안내 카드 슬롯을 순서 목록에서 빼고 `guide_card` 의 `paid_slot` 조상 단언과 `result_body` 직계 자식 단언을 P1·P2 에만 건다(TASK-5 수리 결정 (2)).
- P3 렌더마다 `03.guide_card`·`03.sticky_buy_bar` 가 0개인지 단언한다. 결정 (2)가 되돌아가면 이 TC 가 잡는다(리뷰 반영).
- `renderResult` 가 브라우저 문맥을 고른 뒤 `readRequestCookieHeader()` 값을 `setFixtureCookieHeader` 로 `next/headers` 대역에도 넣는다. 다른 브라우저는 빈 헤더다.
  - 같은 쿠키를 지우기 요소의 소유 판정(`isOwner`)과 결과 페이지의 그룹 자리·남긴 판 읽기(`headers().get("cookie")`)가 함께 읽는다. 그래서 이 맞추기는 같은 파일의 TC-002·004·006·008·013 렌더에도 닿는다. 예전에는 결과를 만들 때 남은 쿠키가 다른 브라우저 렌더에도 남아 있었다. 지금은 계획 1절 정의대로 다른 브라우저가 쿠키 없는 문맥이다. 다섯 TC 는 이 판에서 모두 통과했다.

### TC-epic-20261104-014 (`task5-entry.test.ts`)

- 골든 `noticeKey` 가 `sale.` 으로 시작하면 판매 안내 사전(`apps/web/i18n/sale.json`, 첫 칸이 로캘)에서 읽는다. 그 밖은 `getMessages(locale)` 에서 그 점 경로의 지금 값을 읽는다(`messageAt`). 골든의 `sale.ko.unavailableNotice` 는 `sale.json` 의 `ko.unavailableNotice` 다.
- 키가 있는데 값이 문자열이 아니거나 빈 글이면 그 자리에서 실패하게 단언 둘을 더했다. 예전에는 `String(undefined)` 가 `"undefined"` 와 견주어졌다. 빈 글은 `includes("")` 로 늘 통과하므로 막았다(리뷰 반영).

### TC-seo-geo-aeo-015 골든

- `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u` 로 이 worktree(TASK-5 가지 위)에서 다시 뽑았다. 바뀐 파일은 유형 페이지 64개(ko 32·en 32)뿐이고 파일마다 1줄 차이다.
- 단어 단위 차이는 유형 소개 문장 뒤에 「결과에서는 ~로도 보여요」(en `On result pages, this type can also show up as …`) 한 문장이 더해진 것뿐이다(예: `en/type-Mist-Fox.txt`). 체계 해설·비교 페이지 골든은 바뀌지 않았다.

## 6. 자가검증 기록

### 고친 줄과 따른 테스트 계획 원문 (V1)

| 고친 시험 줄 | 따른 원문 (`context/TASK-5.md` 6절 TC 사본, 그 밖은 표기) |
|---|---|
| TC-001 `DELETE_KEY` soft 단언 삭제, 지우기 요소를 뿌리 `details` 로 찾기 | 원문 「`DELETE_KEY` 요소를 찾아 문서 순서를 읽는다」 와 「여덟 요소가 모두 1개씩 … 다음 행동 → 지우기다」. Key 값이 없어 같은 요소를 글로 찾는다. 「레지스트리에 Key 가 있어야 한다」 는 원문 관측 결과에 없고 계획 N절 2 의 디자이너 요청이다(task 명세 2절) |
| TC-001 P3 의 `guide_card` 슬롯·`paid_slot` 조상·`result_body` 직계 자식 단언을 P1·P2 로 좁힘 | 원문 「전제: P1·P2·P3 결과(사지 않음)」 「`03.guide_card` 는 `paid_slot` 안에 있다」. TASK-5 수리 결정 (2)(`impl/TASK-5.md` 「수리 세션 결정 뒤 고친 것과 확인」 결정 (2) 줄)로 성별 없는 결과에는 안내 카드가 없다. 원문과 다르게 간 곳이라 판정 요약에 적었다 |
| TC-001 `renderResult` 의 `next/headers` 대역 쿠키 맞추기 | `context/TASK-0d.md` 공통 규칙 「「결과를 만든 브라우저」 는 … `readRequestCookieHeader()` 가 `creatorCookieHeader([그 결과 id])` 를 내게 한 문맥, 「다른 브라우저」 는 null 을 내게 한 문맥이다」 <!-- style-exempt: 원문 인용 --> |
| TC-014 `noticeKey` 를 그 키가 사는 사전에서 읽기 | 원문 「`paid_slot` 이 있는지가 골든과 같고, 있으면 그 판매 안내 문장이 골든의 문구 사전 키의 지금 값과 같다」 <!-- style-exempt: 원문 인용 --> |
| TC-seo-geo-aeo-015 유형 골든 64개 다시 뽑기 | 시험 머리 주석 「만들 때는 명령에 `-u` 를 붙인다」 와 task 명세 2절(결정 (1)로 유형 해설 페이지에 한 줄이 더해짐) |

### 실행 기록 (V2)

- 골든 다시 뽑기: `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u` → `Snapshots 64 updated`, `Tests 1 passed (1)`.
- 고친 시험 셋: `corepack pnpm exec vitest run integration_test/acceptance/epic-20261104/task5-result.test.ts integration_test/acceptance/epic-20261104/task5-entry.test.ts test/acceptance/seo-geo-aeo/golden-body-text.test.ts`
  - 첫 실행: TC-001 이 `Cannot read properties of undefined (reading 'summary')` 로 red(`getMessages` 에 `deleteReading` 없음). 로캘 ui 사전을 읽게 고쳤다.
  - 둘째 실행: TC-001 이 `P1 만든 브라우저 delete 수: expected [] to have a length of 1 but got +0` 으로 red. 탐침 출력에서 만든 브라우저 렌더에 `summary` 가 0개였다. 결과 페이지가 지우기 요소를 `next/headers` 쿠키로 판정하는데 그 대역 쿠키가 만든 브라우저 헤더와 달랐다. `renderResult` 에서 두 대역을 맞췄다. 탐침 줄은 지웠다.
  - 리뷰 반영 뒤 마지막 실행: `Test Files 3 passed (3)`, `Tests 12 passed (12)`(task5-entry 5, task5-result 6, golden-body-text 1).

### 리뷰

- 로컬 리뷰(code-reviewer) 결과 차단 없음. 확인필요 둘(P3 안내 카드 0개 단언, 쿠키 맞추기 영향 기록)과 제안 하나(빈 문구 막기)를 반영했다.
- 넘긴 제안: 지우기 `details` 안 `readingId` 값 단언, 다른 브라우저의 지우기 요소 0개 단언(둘 다 계획 원문 밖 강화), TC-014 가 `getSaleMessages` 대신 `sale.json` 을 직접 읽는 것(지금은 같은 값이고 달라지면 시험이 실패한다).

### 게이트

- `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-5` → `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok). 인수 시험 경로는 게이트 범위 밖이라 위 실행 기록으로 따로 봤다.
- 리뷰 반영 뒤 첫 회차는 `apps/web/components/global-launch/__tests__/usd-reference-pages.test.tsx` 2건이 `SyntaxError: Unexpected end of JSON input` 으로 red 였다. 이 시험은 이번에 바꾼 파일을 import 하지 않고 AGENTS.md 가 적은 파일 저장소 간헐 실패와 같은 모양이다. 바로 다시 돌린 회차는 `GATE_VERIFY_RESULT=green checks=5` 였다.

### 범위 (V3)

- `git diff --name-only origin/feat/epic-20261104-TASK-5` 가 위 1절 목록(시험 둘, 골든 64개, 이 문서)만 낸다.

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `integration_test/acceptance/epic-20261104/task5-result.test.ts`, `integration_test/acceptance/epic-20261104/task5-entry.test.ts`, `test/acceptance/seo-geo-aeo/golden-body-text.test.ts` | 12 passed |
