<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-12
last-reviewed: 2026-11-12
status: draft
epic-key: epic-20261104
task-id: TASK-0b
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 결제 화면·법 고지·영수증과 생년월일·초대 폼의 자동 TC 열다섯과 골든 넷을 인수 테스트로 쓰고 TASK-0a 스텁 위에서 baseline green 넷 밖은 assertion 으로 실패하는지 확인한다

## 판정 요약

- 만드는 것: 시험 파일 여섯(TC 열다섯)과 골든 JSON 넷. 골든 추출 스크립트 셋과 보조 파일 다섯. 쓰기 범위는 `test/acceptance/epic-20261104/**`·`integration_test/acceptance/epic-20261104/**`·이 문서뿐이다. 지원 모듈(TASK-0d)은 고치지 않을 계획이다.
- 지금 판정할 것(task V·context 와 다르게 가는 것):
  1. 문구 머리 단언(`assertLegalCopy`·`assertGuideCardCopy`·`assertInviteCopy`)을 `context/TASK-0b.md` 2절 표의 「파일 머리」가 아니라 그 문구를 읽는 TC 의 `it` 첫머리에서 부른다(TASK-0d `copy-heads.ts` 머리 주석 규칙).
  2. TASK-0b N절은 `birthPageElement`·`invitePageElement` 를 빈 렌더 스텁이라 했으나 실제 둘은 옛 운영 페이지를 그린다(`forms.ts`). 빈 렌더는 `checkoutPageElement` 하나뿐이다. TC-022~025 의 실패 까닭은 「새 Key 가 아직 없다」이고 TC-020·021 의 화면 쪽만 「빈 렌더 스텁」 때문이다.
  3. `baseline: green` TC-026·027 은 새 Key(`02.birth_form` 등)에 기대면 TASK-2 전에는 서지 못한다. Key 가 있으면 Key 로 찾고 없으면 옛 위치(첫 `form`·`button[type=submit]`)로 찾는다(A5).
  4. TC-027 「view 에 오류 표시 요소가 있다」: `forms.ts` 의 `view` 는 상태 없이 다시 그린 정적 페이지라 오류 표시가 안 실릴 수 있다. 골든 `view_error_display` 를 같은 방식으로 뽑아 견주므로 null 대 null 이면 표시 단언이 약해진다(미결 b).
  5. 골든은 원천 커밋만 꺼낸 비교용 작업트리(`git worktree add --detach … 7eb59099…`)에서 추출 스크립트를 돌려 뽑고 이 작업트리의 `__golden__/` 로 옮긴다. 이 세션에서는 `git checkout <ref> -- <경로>`·`restore`·`reset` 이 권한 거부라 앱 코드를 바꿔 뽑는 방식(앞 에픽 4acae5c3 추출)을 쓰지 못했다. 에픽 작업트리의 `apps/web`·`packages` 는 바뀌지 않는다. 뽑은 값이 원천 커밋 값임은 비교용 작업트리의 HEAD 가 원천 커밋인지 보는 가드(`golden-write.ts`)가 기계로 보증한다.
- 남은 위험: (1) 인수 경로는 typecheck·lint 밖이라 시험 코드의 타입 오류를 게이트가 못 잡는다. (2) 구현이 없어 green 쪽 단언은 TASK-1·2 PR 에서 처음 검증된다. (3) `verify_gate_mapping.py` 가 `skipped` 를 냈다(N절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| b. TC-027 `view` 가 오류 상태를 싣지 않는다(정적 재렌더). 골든 `view_error_display` 도 네 경우 모두 null 이라 그 `view` 단언은 null 대 null 이다. 이 단언의 `it` 이름에는 「정적 재렌더」 를 밝혔다. 실제 표시는 브라우저처럼 그려 제출한 뒤 골든 `client` 칸과 견주는 `it` 을 생년월일·받은 사람 초대 폼의 잘못된 날짜와 저장소 실패에 더해 막았다(리뷰 반영) | 상류 확인 요청 후보(TASK-0a 소유 `forms.ts`) | `view` 가 제출 결과 상태를 싣게 고치면 `view` 단언도 실질 비교가 된다. 이 TC 의 AC 는 `client` 대조가 이미 막는다 |

해소한 것: a(동의 비움 표시는 없고 버튼 비활성뿐이라 `display: null`·`pay_disabled: true`), c(처리방침 제목 ko `개인정보처리방침`·en `Privacy Policy`, 스텁 위 렌더로 확인), d(jsdom 파일에서 `submit*ForTest` 가 돈다), e(`submitCheckoutForTest` 는 동의 시각을 못 읽는다. 그래서 TC-019·020 이 운영 `unlockReport` 를 결제 시작 폼으로 직접 한 번 더 불러 결제 준비(`prepare`)가 받은 동의 시각을 읽는다. 골든 추출기와 같은 방식이다. 019 의 두 행 `columns` 비교는 같은 표를 읽어 늘 참이다. 원문 단언이라 남기고 한계를 주석에 적었다).

## 1. 가정·전제

새 화면을 띄우는 task 가 아니라 시험만 쓴다(컨테이너 대안 해당 없음). 결함 수정도 아니다.

- A1. 읽은 범위: task·context 다섯·지원 모듈·`apps/web/test-support/epic-20261104*`·두 `env` 시험·앞 에픽 추출 스크립트. 구현 코드는 읽지 않았다. 스텁 둘(`StickyBuyBar`·`InviteFormClient`)만 열어 「null/빈 Fragment 를 낸다」를 확인했다.
- A2. 시험 파일 머리. node 파일은 `// @vitest-environment node` 와 `env.test.ts` 의 `vi.mock` 아홉 줄과 `vi.setConfig({ testTimeout: 60_000 })` 를 그대로 둔다. `beforeEach(resetFixtureWorld)` 와 `afterEach(restoreClock · resetEpicContext)` 도 둔다. jsdom 파일은 `env.test.tsx` 머리(jsdom 지시자·`-options` url·classic JSX 지시자·`web-modules` 의 `React`·같은 `vi.mock`·`sqliteD1` 대체·`afterEach(cleanup)`·`afterAll` 정리)를 그대로 복사한다.
- A3. 판매 열린 `ko` 판 TC 는 `it` 첫머리에서 `useSalesOpenKo()` 와 `assertSalesOpenHead()` 를 부른다. 만든 브라우저 문맥은 `useCreatorBrowser(id)` 와 `assertCreatorBrowserHead(id)` 다. 다른 브라우저는 `useOtherBrowser(id kind)`. 초대 owner 는 `useCreatorBrowser` 와 `invitePageElement(… { creatorResultIds })` 를 함께 쓴다. `request-cookie` 대체와 쿠키 단지가 따로라 한쪽만 쓰면 owner 가 guest 로 읽힌다.
- A4. red-first 규칙. (R1) 요소를 찾으면 곧바로 `found(el 이름)` 으로 막은 뒤에 속성을 읽는다(null 속성 읽기 TypeError 방지). (R2) 스텁이 throw 할 수 있는 새 export 호출(`roleOf` 등)은 시험 파일 안 `settle(fn)`(`{ ok: true value }` 또는 `{ ok: false error }`)으로 감싸 값 비교로 넘긴다. (R3) 시계는 `Date` 만 바꾼다(`useFakeDate`). (R4) 누름은 `press`·`fireEvent` 만 쓴다.
- A5. `baseline: green` TC(020·021·026·027)는 새 Key·새 export 에 기대지 않는 앞쪽(요청·서버 칸 이름·결과)과 새 화면에 기대는 뒤쪽(화면 표시)을 `it` 로 나눈다. 앞쪽은 스텁 위에서 통과해야 한다. 폼 요소는 Key 가 있으면 Key 로 없으면 첫 `form` 으로 찾는다(`forms.ts` 의 `renderInDom` 과 같다).
- A6. TC-ID 규칙. V2 의 `rg` 는 `*.test.*` 파일 전체 내용을 훑는다. 시험 파일 어디에도(주석 포함) 자기 몫 열다섯 밖의 TC-ID 를 쓰지 않는다. 다른 TC 는 「다른 TC」 로 적는다. `it` 제목은 `TC-epic-20261104-NNN ` 로 시작하고 반복 생성 `it` 도 앞머리가 같다.
- A7. 골든은 `__golden__/read-golden.ts` 의 `readGolden(name)` 으로 읽는다(경로는 `dirname(fileURLToPath(import.meta.url))` 꼴). 경로 상수 `CHECKOUT_REQUEST_BASELINE_PATH` 는 `apps/web/test-support/epic-20261104/checkout.ts` 에 `FORM_FIELD_BASELINE_PATH` 는 같은 폴더 `forms.ts` 에 있고 값이 `test/acceptance/epic-20261104/__golden__/checkout-request.json` 과 `…/form-fields.json` 이다. 시험은 상수 끝 이름이 골든 파일 이름과 같다고 단언한다. 나머지 둘은 상수가 없어 이름을 시험 안에 둔다.
- A8. 가정: 접힘 본문은 정적 HTML 에 `hidden` 또는 `aria-expanded="false"` 로 들어 있다(TC-015 가 「펼치기 전 `withdrawal_notice` 가 접힌 영역」을 요구한다). 「펼친 판」은 시험 파일 안 `expandFold(doc)`(토글 `aria-expanded="true"` 와 본문 `hidden` 제거)로 만든다.
- A9. 지원 모듈의 `fire` 는 `boundingClientRect` 를 못 싣는다. TC-012 의 「위쪽으로 지나감」은 관찰자 인스턴스의 `callback` 을 `boundingClientRect.top < 0` 이 든 entry 로 직접 불러 만든다. 지원 모듈 수정 0건이 목표다. 필요해지면 TASK-0d 경로 안에서만 더하고 PR 본문에 「TASK-0d 소유 파일 수정」 으로 적는다.

## 2. 영향 파일

전부 신규다. `test/acceptance/epic-20261104/`·`integration_test/acceptance/epic-20261104/` 는 실재한다(두 `env` 시험이 있다). `__golden__/` 만 새 폴더다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/epic-20261104/task1-checkout.test.ts` | 신규 | TC-015·016·017·018·019 (node) | read |
| `test/acceptance/epic-20261104/task1-sticky-buy-bar.test.tsx` | 신규 | TC-012 (jsdom) | read |
| `test/acceptance/epic-20261104/task1-checkout-golden.test.tsx` | 신규 | TC-020·021 baseline green (jsdom) | read |
| `integration_test/acceptance/epic-20261104/task2-forms.test.ts` | 신규 | TC-022·023·024·025 (node) | read |
| `test/acceptance/epic-20261104/task2-forms-golden.test.tsx` | 신규 | TC-026·027 baseline green (jsdom) | read |
| `test/acceptance/epic-20261104/task2-invite-events.test.tsx` | 신규 | TC-041 (jsdom) | read |
| `test/acceptance/epic-20261104/__golden__/checkout-request.json` | 신규 | 상품별 결제 대행 요청 값 | read |
| `test/acceptance/epic-20261104/__golden__/checkout-status.json` | 신규 | 동의 비움·결제 실패 표시 | read |
| `test/acceptance/epic-20261104/__golden__/form-fields.json` | 신규 | 폼 칸 name 집합과 서버가 받은 칸 | read |
| `test/acceptance/epic-20261104/__golden__/form-errors.json` | 신규 | 잘못된 날짜·저장소 오류 뒤 오류 | read |
| `test/acceptance/epic-20261104/__golden__/extract-checkout-request.extract.ts` | 신규 | node. 결제 요청 골든 추출 | read |
| `test/acceptance/epic-20261104/__golden__/extract-checkout-status.extract.tsx` | 신규 | jsdom. 결제 표시 골든 추출 | read |
| `test/acceptance/epic-20261104/__golden__/extract-forms.extract.ts` | 신규 | node. 폼 칸·오류 골든 둘 추출 | read |
| `test/acceptance/epic-20261104/__golden__/golden-write.ts` | 신규 | 머리 두 칸 쓰기와 원천 커밋 가드 | read |
| `test/acceptance/epic-20261104/__golden__/read-golden.ts` | 신규 | `readGolden`·`maskSubject`(대상 아이디를 `<subject>` 로) | read |
| `test/acceptance/epic-20261104/__golden__/display-probe.ts` | 신규 | 표시 요소의 자리·role·aria-live·사전 키를 추출과 시험이 같은 코드로 서술 | read |
| `test/acceptance/epic-20261104/__golden__/vitest.extract.config.ts` | 신규 | 루트 설정 상속 include 를 `*.extract.{ts,tsx}` 로 | read |
| `test/acceptance/epic-20261104/__golden__/summarize-report.mjs` | batch 1 에서 더했다가 뺐다 | 무인 세션에서 `node` 파일 실행이 거부돼 한 번도 돌리지 못했다. V1 집계는 JSON 리포트를 Grep 으로 센다 | - |

**손대지 말 것**: `apps/web/**`(test-support 포함)·`package.json`·두 `support/` 폴더·`env` 시험·앞 에픽 시험. 골든 추출로 바뀐 `apps/web`·`packages` 는 직후 `git checkout HEAD -- apps/web packages` 로 되돌리고 `git status --short apps/web packages` 가 빈 것을 본 뒤에만 커밋한다. 읽기 전용 의존: 지원 모듈 `shared.ts` 묶음(`found`·`byKey`·`allByKey`·`isInFoldedRegion`·`nextElementAfter`·`installGa4`·`eventCalls`·`customParams`·`assertGa4HeadAlive`·`installIntersectionObserverStub`·`installNetworkRecorder`·`installLocationRecorder`·`createEventLog`·`press`)와 node 쪽 `context`·`copy-heads`·`fixtures`·`clock`·`dom`과 `@/test-support/epic-20261104`과 `@/components/legal/privacy-page-element`(`privacyPageElement`).

## 3. Commit 로드맵

시험 파일은 한 파일 한 책임이라 200줄을 넘을 수 있다. 쪼개지 않고 batch 를 파일 단위로 나눈다. 시험이 산출물이라 새 판정 로직(결함 종류 다섯)을 만들지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 골든 도구 | `__golden__/{golden-write,read-golden,display-probe,vitest.extract.config}.ts` `summarize-report.mjs` | `corepack pnpm test test/acceptance/epic-20261104/env.test.tsx --reporter=json --outputFile=/tmp/epic-20261104-0b-b1.json` 이 green 이고 `node …/summarize-report.mjs /tmp/epic-20261104-0b-b1.json` 이 「TC 0건」을 낸다. 커밋 `test: 인수 시험 골든 추출 도구와 결과 요약 스크립트를 둔다` |
| 2 | 결제 골든 | `extract-checkout-request.extract.ts` `extract-checkout-status.extract.tsx` `checkout-request.json` `checkout-status.json` | 아래 「골든 추출 실행」. 두 JSON 에 머리 두 칸과 상품 둘. `git status --short apps/web packages` 빈 출력. 커밋 `test: 결제 요청·결제 표시 골든을 원천 커밋에서 뽑아 둔다` |
| 3 | 폼 골든 | `extract-forms.extract.ts` `form-fields.json` `form-errors.json` | 위와 같다. 커밋 `test: 생년월일·초대 폼의 칸 이름과 오류 골든을 원천 커밋에서 뽑아 둔다` |
| 4 | TASK-1 위젯 시험 | `task1-sticky-buy-bar.test.tsx` `task1-checkout-golden.test.tsx` | 두 파일만 돌려 4절 표대로 012 red. 020·021 앞쪽 green 화면쪽 red. 커밋 `test: 고정 구매 막대와 결제 요청·실패 표시 골든 시험을 쓴다` |
| 5 | TASK-1 결제 화면·법 고지 시험 | `task1-checkout.test.ts` | 015~019 전부 red(AssertionError). 커밋 `test: 결제 화면 순서·법 고지 해요체·영수증·동의 판 시험을 쓴다` |
| 6 | TASK-2 폼 시험 | `task2-forms.test.ts` `task2-forms-golden.test.tsx` | 022~025 red. 026·027 green. 커밋 `test: 초대 역할·개인정보 요약 자리·폼 칸 이름·오류 골든 시험을 쓴다` |
| 7 | TASK-2 초대 이벤트 시험과 전체 확인 | `task2-invite-events.test.tsx` | 041 red. 이어 V1~V5 전체(4절). PR 본문 표 작성. 커밋 `test: 초대 화면 보기·제출 이벤트의 역할 값 시험을 쓴다` |

**골든 추출 실행**(무인 워커가 쓸 수 있는 명령만. 이 세션에서 `git checkout <ref> -- <경로>`·`restore`·`reset` 은 권한 거부라 비교용 작업트리 방식으로 한다. 실제로 돌린 순서다):
1. 비교용 작업트리를 만든다: `git worktree add --detach /Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-epic-20261104-TASK-0b-base 7eb590993818c204759a955237370c9e41740fcd` (이 작업트리에서 그대로 통과).
2. 그 작업트리에 설치한다: `cd <비교용 작업트리> && corepack pnpm install --frozen-lockfile --prefer-offline` (한 호출 안의 `cd … &&` 꼴이 통과했다. `--dir` 꼴은 시도하지 않았다).
3. `__golden__` 의 `*.extract.ts(x)`·`golden-write.ts`·`read-golden.ts`·`display-probe.ts`·`vitest.extract.config.ts` 를 Write 로 비교용 작업트리의 같은 상대 경로에 복사한다. 복사한 뒤 `diff -r` 로 두 `__golden__` 폴더가 같음을 확인했다(골든 JSON 넷은 비교용 쪽에서만 생긴 파일이라 `Only in` 으로 나온다).
4. `cd <비교용 작업트리> && corepack pnpm exec vitest run --config test/acceptance/epic-20261104/__golden__/vitest.extract.config.ts` 를 돌린다(`tsx` 는 lockfile 에 없고 vitest 는 있다. 이름이 `.extract.` 라 일반 `vitest run` 에는 안 잡힌다). 세 파일 세 시험이 통과했고 두 번 돌려도 같은 JSON 이 나왔다.
5. 나온 JSON 넷을 Read 해서 이 작업트리의 `__golden__/` 에 Write 로 옮겼고 `diff -r` 로 같음을 확인했다.
6. 에픽 작업트리에서 `git status --short apps/web packages` 가 빈 것을 보고 커밋했다.
- 비교용 작업트리 정리: 그 쪽에서 `git add`·`git status` 가 권한 거부라 추적 안 된 파일(`test/acceptance/epic-20261104/__golden__/` 아래 열한 개)을 `git rm -f` 로 지우지 못했다. 그래서 `git worktree remove`(`--force` 없이)가 "contains modified or untracked files" 로 거절돼 비교용 작업트리가 남아 있다. 메인이 지운다.
- `source_commit` 은 `7eb590993818c204759a955237370c9e41740fcd`. `git merge-base --is-ancestor` 로 `origin/main` 의 조상임을 확인했고 epic root first-parent 위쪽 셋(67d90e96·91e6463b·d8dd8c90)은 origin/main 에 없다. `extracted_by` 에는 위 순서를 글로 적었다.
- `golden-write.ts` 는 앞 에픽과 같은 가드를 둔다. HEAD 가 원천 커밋이 아니면 `git diff --name-only --diff-filter=MD 7eb5… -- apps/web packages package.json pnpm-lock.yaml` 이 비어야 쓴다. 추가 파일(A)은 허용한다. 비교용 작업트리에서는 HEAD 가 원천 커밋이라 바로 통과한다.
- 스크립트는 원천 커밋에 있는 심볼만 쓴다(`apps/web/test-support/epic-20261104*` 는 그 커밋에 없어 쓰지 않았다). `submitCheckoutForTest`·`submitBirthFormForTest`·`submitInviteFormForTest`·`formFieldNames` 도 그 커밋에 없어 같은 순서의 코드를 스크립트 안에 직접 썼다(`unlockReport`·`unlockReportFormForTest`(`locale-flows`)·`submitReading`·`submitMatch`·`BirthPage`·`InvitePage`·`withI18nProvider`). 원천 판 위에서 같은 값을 낸다는 대조는 batch 4·6 에서 이 함수들이 HEAD 위에서 낸 값이 골든과 같은 것(020·021 앞쪽 026 027)으로 하고 PR 본문에 쓴다.
- 스크립트 파일 이름이 계획과 다른 하나: `extract-forms.extract.ts`(node) → `extract-forms.extract.tsx`(jsdom). 제출 뒤 화면에 실제로 보인 오류 표시(`client`)를 브라우저처럼 그려 읽으려면 DOM 이 필요해서다. 메모리 저장소 대역을 써서 sqlite 와 jsdom 충돌(`jsdom-sqlite` 대체)은 만나지 않았다.
- 화면 표시: `checkoutPageElement` 가 빈 렌더라 쓰지 못한다. `checkoutScreenElement`(`@/components/open-step/__tests__/premium-screens`)가 그리는 `Paywall` 의 `LegacyCheckoutForm`(`initialPhase` 를 받는다. `phase: 'idle'`·`'failed'`)을 골랐다. 이 폼이 운영 `unlockReport` 서버 액션을 `action` 으로 받는 결제 폼이다. 앞 에픽 추출이 쓴 `checkoutFlowScreenElement` 는 `sale` 이 팔 수 있는 상태면 `SaleCheckoutForm` 으로 `startCheckout` 을 불러 결제를 시작하므로 `unlockReport` 와 다른 폼이다. 옛 route 페이지(`app/[locale]/result/[id]/checkout`)는 올해 상세(`year-deep`) 기간 상품 화면이다.
- 계획의 골든 모양에 더한 칸(기계 비교에서는 무시해도 되는 보조 칸이다): `checkout-request.json` 의 `consented.checkout_keys`(결제창 요청 값의 키 이름)·`checkout-status.json` 의 `consent_required.server_message_key`·`failed.server_failure_display`(서버 액션이 결제 준비 실패를 돌려줬을 때 같은 폼이 보인 표시)·`form-fields.json` 의 `invite_owner_same_form_as_guest`·`form-errors.json` 의 `client`(브라우저처럼 그려 제출한 뒤 실제 표시와 오류 경계로 번졌는지).
- 쓰지 못한 값: 생년월일 폼에는 처음 그린 상태에 출생지 숨은 칸(`placeName` 등)이 없다(도시를 고른 뒤에 생긴다). 그래서 골든의 생년월일 입력값은 P1 에서 `placeName` 을 뺀 값이다. HEAD 의 `submitBirthFormForTest` 에 `P1_VALUES`(`placeName` 포함)를 넘기면 "폼에 없는 칸입니다" 로 던진다. batch 6 에서 생년월일 입력값은 `placeName` 없이 쓴다.

**골든 JSON 모양**(머리는 `source_commit`·`extracted_by`. 대상 아이디는 `<subject>`. 목록은 정렬해 둔다)
- `checkout-request.json`: `products[p] = { no_consent: { request_count: 0 shown: "consent_required" } consented: { request_count: 1 request: { product amount order_name custom_data } consent_recorded } }`. 결제 대행 대역 상수(`storeId` 등)는 담지 않는다.
- `checkout-status.json`: `products[p] = { consent_required: { pay_disabled display: D 또는 null } failed: { pay_disabled display: D } }`. `D = { own_key after_key role aria_live message_key }`. 자리는 표시 요소 자신의 `data-ux-key` 이고 없으면 문서 순서로 바로 앞 Key 요소다. `message_key` 는 `display-probe.ts` 의 사전 찾기(`getMessages('ko')` 의 `ui` 트리와 `apps/web/i18n/*.json` 단 `epic-20261104-*.json` 제외)에서 보인 글과 같은 값을 가진 첫 키이고 같은 값 키가 여럿이면 `alt_keys` 에 적는다.
- `form-fields.json`: `forms.{birth invite_guest invite_owner} = { form_fields server_fields }`.
- `form-errors.json`: `{birth invite_guest}.{invalid_date store_fail} = { ok: false errors: [{slot kind message_key}] created: 0 view_error_display: D 또는 null }`. 입력은 ① 날짜 `1990-02-30`(생년월일은 P1 초대는 P2 값) ② P1(초대는 P2) 값과 `store: 'fail'`.

## 4. 검증 매핑

`golden` 은 게이트 값이 아니라 판정 방식이라 `widget`·`integration` 행으로 받는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7 | integration | `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104 --reporter=json --outputFile=/tmp/epic-20261104-0b-report.json` 뒤 `node test/acceptance/epic-20261104/__golden__/summarize-report.mjs /tmp/epic-20261104-0b-report.json`. node 파일의 TC(015~019 022~025)를 `it` 별로 통과·실패와 실패 첫 줄 종류로 센다. 종료 코드 1 조건: 열하나 TC 가운데 실패 종류가 `AssertionError` 가 아닌 `it` 이 있음. 실패하지 않은 TC 가 있음. 파일 수준 실패(import·모듈 없음)가 있음 | `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 를 돌린 결과 표가 PR 본문에 있다. 이 task 가 쓴 TC 열다섯 가운데 `baseline: green` 이 아닌 열하나(012·015~019·022~025·041)가 모두 실패하고, 실패 까닭이 assertion 실패(컴파일·import·모듈 없음·시간 초과가 아님)다. `baseline: green` 넷(020·021·026·027)은 통과하거나, 실패하면 그 까닭이 TASK-0a 스텁(`checkoutPageElement`·`birthPageElement`·`invitePageElement` 빈 렌더) 때문임을 TC 별로 적는다. | <!-- style-exempt: V1 열은 task 원문 인용이라 원문의 쉼표를 그대로 둔다 -->
| V1 | 7 | widget | 같은 명령의 jsdom 파일(012·020·021·026·027·041). 020·021 은 `it` 별로 앞쪽 통과와 화면쪽 실패를 표에 적고 화면쪽 실패 메시지가 `checkoutPageElement` 빈 렌더(요소 부재 단언)인지 본다 | 위와 같다 |
| V2 | 7 | static | `rg -o "TC-epic-20261104-[0-9]{3}" test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104 --glob '*.test.*'` 출력을 중복 없이 모은 집합이 012·015~027·041 열다섯과 같다 | 테스트 이름 앞머리 TC-ID 를 `rg -o "TC-epic-20261104-[0-9]{3}" test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104 --glob '*.test.*'` 로 모은 집합이 이 task 의 `authors` 열다섯과 같다(TASK-0p·0q 가 먼저 머지됐으면 그 몫을 뺀 집합으로 본다). |
| V3 | 2·3 | static | 골든 넷마다 `source_commit`·`extracted_by` 머리 칸과 `git log origin/main --format=%H` 에 그 sha 와 상품 둘(`luck-deep`·`match-deep`) 값을 batch 2·3 검증 명령으로 본다 | 골든 넷에 `source_commit`·`extracted_by` 가 있고 `source_commit` 이 `git log origin/main --format=%H` 출력에 있다. 상품 둘(`luck-deep`·`match-deep`) 모두의 값이 있다. |
| V4 | 7 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104`(CIC-0001 의 `corepack pnpm test --exclude '**/acceptance/**'` 포함)가 종료 코드 0. 실행 파일 목록에 `task1-*`·`task2-*`·`__golden__` 하위가 0개 | `corepack pnpm test --exclude '**/acceptance/**'`(CIC-0001 테스트 명령)이 종료 코드 0 이고 실행 파일 목록에 이 task 가 더한 파일이 0개다. |
| V5 | 1~7 | static | batch 마다 `git diff --name-only origin/epic/epic-20261104...HEAD` 가 2절 파일 열여덟과 이 문서만 담는다 | `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `test/acceptance/epic-20261104/**`·`integration_test/acceptance/epic-20261104/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다. |

**TC 별 파일·`it`·스텁 위 예측.** `it` 제목은 `TC-epic-20261104-NNN ` 로 시작한다. 「red」는 첫 실패 단언이 AssertionError 라는 예측이다. batch 마다 첫 실행의 실제 첫 실패를 6절에 적어 예측과 대조한다.

| TC | 파일(환경) | `it` | 쓰는 함수 | 스텁 위 예측 |
|---|---|---|---|---|
| 012 | task1-sticky-buy-bar (jsdom) | 화면 `03` `07` 한 개씩. 각각 처음 숨김 → 카드 위로 지남 → 보임·클릭 → 다음 행동 들어옴 → 숨김 → 관찰자 지운 뒤 막대 없음 | `assertGuideCardCopy` `installIntersectionObserverStub`(A9) `installNetworkRecorder` `premiumCheckoutPath` `StickyBuyBar` | red. 스텁이 null 을 내서 「지난 뒤 `sticky_buy_bar` 가 있다」 `found` 에서 실패. 「처음엔 숨김」은 통과하지만 같은 `it` 안이다 |
| 015 | task1-checkout (node) | 상품 둘 × `T_OLD`·`T_NEW` 네 개 | `checkoutPageElement` `renderStreamDocument` `allByKey` `nextElementAfter` `isInFoldedRegion` `CHECKOUT_BLOCK_ORDER` | red. 빈 Fragment 라 Key 1개씩 단언에서 실패. 상수 값 단언은 통과 |
| 016 | 같음 | 환불 링크·상자 안 상자·인라인 `style`을 네 렌더와 펼친 판에서 | `boxedNesting` `isBoxedElement` `expandFold` | red. 사전 단언(`restriction_sentence`·`preview_card` 가 상자)의 `found` 에서 실패. `isBoxedElement` 견본 여섯은 `it` 첫머리 |
| 017 | 같음 | 짝 10개와 `before`·`after` / `keep` 규칙·합집합·deliveryMethod 특례 / 상품 둘 × 시각 둘 렌더 글 | `assertLegalCopy` `LEGAL_NOTICE_PAIRS_KO` `CHECKOUT_LEGAL_EDITIONS` `endsWithHaeyo` `findFormalEndings` | red. `assertLegalCopy` 가 새 판 글·짝 행 부재로 AssertionError. 스텁이 이미 해요체면 렌더 `it` 에서 실패 |
| 018 | 같음 | 상품 둘 × `opened` 거짓·참 네 개 | `receiptElement` `seedBoughtResult` `seedOpenedMatch` `OPEN_STEP_RETIRED_PHRASES_KO` `assertLegalCopy` | red. 옛 영수증에 `05.withdrawal_label` 이 없어 개수 단언 실패 |
| 019 | 같음 | 새 판 동의 → `haeyo-2026` / 바꾸기 전 픽스처 → `open-to-unlock` / 판 표 형식 | `useFakeDate` `seedPurchaseForTest` `checkoutPageElement` `submitCheckoutForTest` `readConsentCheckedAtForTest` `consentEditionAt` | red. 첫 단계 `consent_label` 읽기에서 `found` 실패. 판 표 쪽은 스텁 값으로 통과할 수 있다 |
| 020 | task1-checkout-golden (jsdom) | 상품마다 `it` 하나에서 차례로(재작업 뒤) (a) 비움은 요청 0건 채움은 골든과 같은 요청 1건 (b) `phase:'idle'` 표시가 골든과 같음 | `submitCheckoutForTest` `readConsentCheckedAtForTest` `checkoutPageElement` `describeDisplay` `readGolden` `maskSubject` | (a) 통과 예상(옛 `unlockReport` 경로 그대로). (b) 실패: 빈 렌더라 `pay_button` `found` 실패이고 이 까닭은 스텁이다 |
| 021 | 같음 | 상품마다 `it` 하나에서 차례로(재작업 뒤) (a) 실패 → `shown failed` 후 다시 `ok` → 요청 1건 (b) `phase:'failed'` 표시가 골든과 같고 `pay_button` 비활성 아님 | 위와 같음 | (a) 통과 예상. (b) 실패 = 스텁 |
| 022 | task2-forms (node) | 쿠키 없음 / 다른 결과 소유 쿠키 두 개 | `seedInviteForTest` `invitePageElement` `getInviteRoleCheck().roleOf`(`settle`) `isBoxedElement` `assertInviteCopy` | red. 옛 초대 페이지에 `06.invite_form` 이 없어 `found` 실패 |
| 023 | 같음 | owner 배치 / null 쿠키·`isCreator` throw 에서 guest | 위와 `useCreatorBrowser` `vi.spyOn(creator-check 'getCreatorCheck')` | red. `06.send_link_box` `found` 실패 |
| 024 | 같음 | `ko`·`en` × (생년월일 · 생년월일 `start:'match'` · 받은 사람 초대) 여섯 개 | `birthPageElement` `invitePageElement` `getFormPrivacyMessages` `privacyPolicyHref` `privacyPageElement` | red. `NN.privacy_summary` `found` 실패 |
| 025 | 같음 | `ko`·`en` × `start` 없음·`match` 네 개 | `birthPageElement` | red. `02.birth_form` `found` 실패 |
| 026 | task2-forms-golden (jsdom) | 폼 칸 이름 세 폼 / 서버가 받은 칸 세 제출 | `birthPageElement` `invitePageElement` `formFieldNames` `submit*ForTest` | 통과 예상. 폼은 A5 규칙으로 찾는다 |
| 027 | 같음 | 생년월일·받은 사람 초대마다 ① ② ③ | `submit*ForTest` `describeDisplay` `readGolden` | 통과 예상. 제출 버튼은 `NN.submit_button` 이 있으면 그것이고 없으면 `button[type=submit]`. `view` 쪽은 미결 b |
| 041 | task2-invite-events (jsdom) | 받은 사람 흐름 / 만든 사람 화면 | `assertGa4HeadAlive` `installGa4` `eventCalls` `customParams` `installLocationRecorder` `createEventLog` `invitePageElement` `assertInviteCopy` | red. 옛 초대 페이지에 `invite_view` 이벤트가 없어 이벤트 목록 단언(기대 `['invite_view']` 실제 `[]`) 실패 |

단언 설계 메모(원문 순서를 따른다):
- 012: 클릭은 `act(() => { ok = fireEvent.click(el) })` 로 한다. `ok` 가 true 면 `defaultPrevented` 가 거짓이다. 이어 `fetch` 기록과 `requestSubmit`·`submit` 스파이가 0건이다. 07 판의 `href` 는 `premiumCheckoutPath('match-deep' …)`.
- 015: `CHECKOUT_BLOCK_ORDER` 가 AC 순서(`product_info` `preview_card` `notice_fold` `refund_link` `restriction_sentence` `consent_label` `pay_button`)인지 먼저 단언한다. 이어 일곱 Key 가 각 1개이고 `checkout_block` 안이며 순서가 상수와 같다. 제한 사실의 다음 요소와 `nextElementSibling` 이 동의 칸이고 동의 칸의 다음 요소가 결제 버튼이며 부모가 같다.
- 016: `refund_link` 경로(쿼리·해시 제외)로 가는 `a` 가 1개이고 글에 「환불」이 든 `a` 도 그 하나다. 「취소·환불 정책」 `a` 는 0개다. `boxedNesting(document.body)` 가 빈 목록이고 `[style]` 의 border·background 가 0건이다.
- 017·018: 문장 경계는 `(?<=[.!?])\s+` 로 나누고 `endsWithHaeyo(s)` 와 독립 정규식 `/요[.]$/` 를 함께 쓴다. `before` 는 첫 판 메시지 네 칸과 견주고 제한 사실 문장은 렌더 글로 견준다. `after` 는 `CHECKOUT_COPY` 상수와도 견준다(운영 상수끼리만 견주면 함께 틀린다).
- 019: 시계는 `Date` 만 `T_NEW()` 로 두고 `checkoutPageElement` 에도 `now` 를 넘긴다. 픽스처 체크 시각이 `T_OLD()` 와 같고 두 구매의 `columns` 가 같다.
- 022·023: `roleOf` 인자는 `{ inviteId inviterResultId: P1 결과 id }` 와 `readRequestCookieHeader()` 값이다. null 쿠키·`isCreator` throw 는 `settle` 값이 `{ ok: true value: 'guest' }` 인지 본다.
- 024: ko 요약은 `INVITE_COPY.privacySummary` 와도 견준다. 제목 상수는 미결 c.
- 041: 받은 사람 문맥에서 `invite_view` 1건(`guest`)을 본 뒤 잘못된 날짜로 `fireEvent.submit(form)` 하면 `invite_submit` 0건이다. `P2_INVITE_VALUES` 로 제출하면 `waitFor` 로 `invite_submit` 1건(`guest`)과 `location.assign` 1번(만든 궁합 주소)을 본다. `window.gtag` 를 감싸 `log.add('gtag.event')` 로 쌓아 앞뒤를 본다. `customParams` 키는 `['role']` 이다. 대역을 다시 놓고 만든 사람 문맥에서 `invite_view` 1건(`owner`)을 본다.

## 5. 리스크·트레이드오프

- 리스크: 단언이 TASK-1·2 가 만들 값에 기대어 시험 자체의 오류가 구현 task 에서야 드러난다. 대응: 단언 순서를 TC 원문과 맞춘다. 시험이 틀렸다고 보면 구현 task 가 고치지 않고 상류 확인 요청으로 올린다.
- 리스크: 추출 중 바뀐 `apps/web` 가 커밋되면 V5 위반이다. 대응: 추출 직후 되돌리고 `git add` 를 경로 명시로 한다(batch 2·3 검증).
- 리스크: `vi.mock` 아홉 줄 누락과 V2 의 주석 속 TC-ID. 대응: A2·A3·A6.
- fan-in: graphify skip 사유: 신규 시험·추출 파일뿐이고 export 된 공용 심볼 수정이 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
`V 대조`: V별 충족/미충족과 실제로 돌린 게이트. batch 4 이후는 TC 별 `it` 통과·실패와 첫 실패 단언 종류를 적고 예측과 다르면 사유를 적는다.
`테스트`: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:` 줄에 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 골든 도구 5개 파일(`golden-write.ts`·`read-golden.ts`·`display-probe.ts`·`vitest.extract.config.ts`·`summarize-report.mjs`)을 만들었다. 이 batch 에 배정된 V 는 없다(V5 만 batch 마다 해당). V5 충족 · static `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `test/acceptance/epic-20261104/__golden__/` 아래 파일뿐이다. 계획의 검증 명령(`corepack pnpm test … --reporter=json` 뒤 `node summarize-report.mjs`)은 래퍼 규칙으로 바꿨다. `gate_verify.sh --only test/acceptance/epic-20261104/env.test.tsx` 가 `GATE_PARTIAL_RESULT=green` 이다. `node summarize-report.mjs <리포트>` 는 이 세션에서 `node` 직접 실행이 권한 거부라 돌리지 못했다(「TC 0건」 출력은 batch 7 에서 확인한다) | skip: 신규 시험 도구 파일뿐이고 export 된 공용 심볼 수정이 없다 | 안 돌림: 시험 파일이 아니고 결함 종류 다섯을 새로 쓰거나 고치지 않았다 | 테스트: 미작성 — 추출 도구와 요약 스크립트라 TC 가 없다. 요약 스크립트의 오류 종류 가르기는 batch 7 에서 실제 vitest 리포트로 쓰인다(V1)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (`it` 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | 결제 골든 둘(`checkout-request.json`·`checkout-status.json`)과 추출 스크립트 둘을 만들었다. V3 충족(2·3 중 이 batch 몫) · static: 두 JSON 에 `source_commit`(`7eb590993818c204759a955237370c9e41740fcd`)·`extracted_by` 가 있고 `git merge-base --is-ancestor 7eb59099… origin/main` 이 참이다. 상품 둘(`luck-deep`·`match-deep`) 모두의 값이 있다. V5 충족 · static 위와 같다. 추출은 비교용 작업트리에서 `vitest run --config …/vitest.extract.config.ts` 로 돌렸고 세 파일 3건이 통과했다. `git status --short apps/web packages` 가 비었다. 미결 a 확정: 동의 칸을 비운 옛 결제 화면은 버튼만 비활성(`pay_disabled: true`)이고 표시가 없다(`display: null`). 서버에 닿으면 `ui.errors.needConsent` 가 돌아온다(`server_message_key`) | skip: 신규 시험 추출 파일과 골든 JSON 뿐이고 export 된 공용 심볼 수정이 없다 | 안 돌림: 시험 파일이 아니고 결함 종류 다섯을 새로 쓰거나 고치지 않았다 | 테스트: 미작성 — 골든을 뽑는 추출 스크립트라 단언할 TC 가 없다. 골든 값과 HEAD 위 값의 대조는 batch 4(020·021)에서 한다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추출용 `it` 둘은 `checkout-request`·`checkout-status` 파일 이름이다)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 폼 골든 둘(`form-fields.json`·`form-errors.json`)과 추출 스크립트 하나(`extract-forms.extract.tsx`, 계획의 `.ts` 에서 jsdom 때문에 바뀜)를 만들었다. V3 충족(2·3 중 이 batch 몫) · static: 두 JSON 에 `source_commit`·`extracted_by` 가 있고 `origin/main` 조상이다. 상품 둘이 아니라 폼 셋(생년월일·초대 받은 사람·초대 만든 사람)과 화면 둘(생년월일·초대)의 값이 있다(V3 의 상품 둘 조건은 결제 골든 몫). V5 충족 · static 위와 같다. 비교용 작업트리에서 전체 추출 세 파일 3건 통과, 두 번 돌려 같은 JSON. 에픽 작업트리에서 `gate_verify.sh --base origin/epic/epic-20261104` 가 `GATE_VERIFY_RESULT=green checks=5 sha=2ee9823f` 이다(batch 3 뒤 전체 1회). 미결 b 확정: `view_error_display` 는 두 화면 모두 `null` 이라 (제출 결과 상태가 없는 정적 재렌더) TC-027 의 `view` 표시 단언은 null 대 null 이다. 실제 표시는 `client` 칸에 따로 뽑았다(생년월일 `#birth-error` role 없음·옆 Key `ux.global_launch.01.birth_place_input`, 초대 `partner_error` role alert, 둘 다 `ui.errors.badDate`. 저장소 오류는 표시 없이 오류 경계로 번짐) | skip: 신규 시험 추출 파일과 골든 JSON 뿐이고 export 된 공용 심볼 수정이 없다 | 안 돌림: 시험 파일이 아니고 결함 종류 다섯을 새로 쓰거나 고치지 않았다 | 테스트: 미작성 — 골든을 뽑는 추출 스크립트라 단언할 TC 가 없다. 골든과 HEAD 위 값의 대조는 batch 6(026·027)에서 한다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추출용 `it` 하나)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 widget `task1-sticky-buy-bar.test.tsx`·`task1-checkout-golden.test.tsx`. 012 두 건은 `assertGuideCardCopy` 불일치로 AssertionError. 020·021 요청 쪽 넷은 통과하고 화면 쪽 넷은 `결제 버튼: expected null not to be null` 로 실패한다(`checkoutPageElement` 빈 렌더 스텁 까닭). 020 은 골든 `consent_recorded` 를 견주지 않는다(N절 2). V5 충족 | skip: 신규 시험 파일뿐 | 머리 단언을 임시로 걷고 가짜 `StickyBuyBar` 로 몸체 2건 통과를 본 뒤 되돌렸다. 스텁 위에서는 `sticky_buy_bar` 존재 단언에서 멈춘다 | 테스트: 두 파일 ← V1 — 케이스 10개 / 화면 동작 10<br>테스트 이름: 제목 10개 대조, 걸린 것 없음 |
| 5 | V1 integration `task1-checkout.test.ts`. 015·016·017·018·019 의 22건이 모두 AssertionError. 첫 실패는 015 Key 수 `[0,…]`, 016 `restriction_sentence` 없음, 017·018 `assertLegalCopy` 불일치, 019 `consent_label` 없음과 판 `open-to-unlock` | skip: 위와 같다 | 가짜 결제 화면 HTML 로 015·016 몸체 8건 통과를 본 뒤 되돌렸다. 017·018·019 몸체는 구현이 없어 TASK-1 PR 에서 처음 검증된다 | 테스트: `task1-checkout.test.ts` ← V1 — 케이스 22개 / 판정 순서 4·화면 동작 18<br>테스트 이름: 제목 22개 대조, 걸린 것 없음 |
| 6 | V1 integration `task2-forms.test.ts` 14건 모두 AssertionError(022·023 `assertInviteCopy`, 024 `NN.privacy_summary` 없음, 025 `02.birth_form` 없음). 023 역할 판정은 소유 쿠키 owner 양성 대조로 red. widget·golden `task2-forms-golden.test.tsx` 13건 통과(026·027 baseline green). 미결 c·d 해소 | skip: 위와 같다 | 해당 없음(시험만). `assertInviteCopy` 를 임시로 막아 그 뒤 첫 실패도 AssertionError 인 것을 보고 되돌렸다 | 테스트: `task2-forms.test.ts`·`task2-forms-golden.test.tsx` ← V1 — 케이스 27개<br>테스트 이름: 제목 27개 대조, 걸린 것 없음 |
| 7 | V1 widget `task2-invite-events.test.tsx` 2건 AssertionError. 전체 확인: `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104 --reporter=json` 165건 중 통과 121·실패 44·skip 0·todo 0. 실패 44건의 `failureMessages` 가 모두 `AssertionError` 로 시작한다(Grep). 통과는 `env:` 와 020·021 요청 쪽·026·027 뿐. V2 TC-ID 집합 열다섯 일치. V4·V5 는 래퍼 전체와 `git diff --name-only` 로 본다 | skip: 위와 같다 | 해당 없음 | 테스트: `task2-invite-events.test.tsx` ← V1 — 케이스 2개 / 화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 |
| 리뷰 반영 | 리뷰 지적을 고쳤다. (1) TC-020 이 결제 준비가 받은 동의 시각을 직접 읽어 골든 `consent_recorded` 와 견준다(`task1-checkout-golden.test.tsx`). (2) TC-019 가 새 결제의 동의 시각이 있는지와 `consentEditionAt` 이 `haeyo-2026` 인지를 본다. `shown` 과 요청 1건 단언도 남겼다(`task1-checkout.test.ts`). 두 행 `columns` 비교는 같은 표를 읽어 늘 참이라 한계를 주석에 적었다. (3) TC-027 에 브라우저 제출 `it` 넷을 더하고 기존 `view` 단언 이름에 「정적 재렌더」 를 밝혔다(`task2-forms-golden.test.tsx`). (4) 020·021 화면 쪽은 `now: T_NEW()` 를 넘기고 `waitFor` 로 결제 버튼을 기다린다. 스텁 위에서 시간 초과가 아니라 AssertionError 로 실패함을 결과 JSON 으로 확인했다. (6) 026·027 은 Key 로 잡힌 폼이 `FORM` 요소인지 단언하고 표시 범위도 Key 를 앞세웠다. (7) TC-024 처리방침 `href` 를 `/legal/privacy`·`/en/legal/privacy` 독립 값과도 견준다. 운영 코드에 슬러그 상수가 없어 시험 상수로 뒀다. 이 줄은 스텁 위에서 닿지 않아 TASK-2 PR 에서 처음 검증된다. (8) TC-012 는 카드에 `getBoundingClientRect` 를 심고 카드가 화면 아래면 막대가 숨은 채인 대조를 더했다. (9) 문서 순서 단언 옆에 두 요소가 서로를 품지 않는다는 단언을 더했다(`task1-checkout.test.ts`·`task2-forms.test.ts`). (5) 머리 단언을 걷어 돌린 결과 017 은 `notice_fold`·018 은 `05.withdrawal_label`·019 는 `consentEditionAt` 에서 AssertionError 로 멈췄다. 018 시드는 던지지 않았다. 집계: `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104 --reporter=json` 169건 중 통과 125·실패 44·skip 0·todo 0. 실패 44건이 모두 `AssertionError` 로 시작한다(`"failureMessages":\["[^A]` 0건). baseline green 은 020·021 요청 쪽 넷과 026·027 이 통과하고 020·021 화면 쪽 넷만 `checkoutPageElement` 빈 렌더 까닭으로 실패한다 | skip: 신규 시험 파일 수정뿐 | (5) 머리 단언과 019 화면 글 단언을 임시로 걷어 몸체를 돌려 되돌렸다. 012 는 관찰자로 보이고 숨는 가짜 막대로 새 대조 포함 두 건 통과를 본 뒤 되돌렸다. 027 브라우저 제출은 기대값을 임시로 바꿔 실제 값이 골든과 같음을 보고 되돌렸다 | 테스트: 위 여섯 파일 ← V1 — 추가 케이스 4개(027 브라우저 제출) / 화면 동작 4. 나머지는 기존 케이스에 단언을 더했다<br>테스트 이름: 제목 4개 추가와 4개 변경 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개<br>주석 문체: 직역·의인화·자리 0건 |
| red-first 재작업 (2026-11-13) | 검증이 `red_first_missing` 으로 막았다. 원인: TC-020·021 이 상품마다 요청 쪽 `it`(통과)과 화면 쪽 `it`(AssertionError)으로 나뉘어 한 TC 안에 통과와 실패가 섞였다. 판정기 `red_first_check.tc_verdict` 는 `baseline: green` TC 를 모든 시험이 green 일 때만 받아 주고 기준 커밋에 없던 시험의 green 은 막는다. 고침: `task1-checkout-golden.test.tsx` 에서 상품마다 요청 쪽과 화면 쪽을 `it` 하나로 합쳤다. 요청 쪽을 본 뒤 `cleanup`·`resetEpicContext`·`resetFixtureWorld` 로 되돌리고 화면 쪽을 본다. 단언 내용은 바꾸지 않았다. 결과: `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104 --reporter=json` 181건 중 통과 121·실패 60(TASK-0p 몫 포함)·skip 0·todo 0. `"failureMessages":\["[^A]` 0건. 이 task 의 TC 가운데 012·015~019·022~025·041 40건과 020·021 4건이 모두 AssertionError 이고 020·021 의 첫 실패는 요청 쪽을 지난 뒤 `결제 버튼: expected null not to be null`(`checkoutPageElement` 빈 렌더 스텁)이다. 026·027 은 전부 통과. 래퍼 `gate_verify.sh --base origin/epic/epic-20261104` 가 `GATE_VERIFY_RESULT=green checks=5 sha=25a74a04` 다. TC 별 시험 수가 020·021 각 4건에서 2건으로 줄었다 | skip: 시험 파일 하나의 `it` 묶음만 바꿨다 | 해당 없음(단언을 옮기기만 했다) | 테스트: `task1-checkout-golden.test.tsx` ← V1 — 케이스 8개를 4개로 합침 / 화면 동작 4<br>테스트 이름: 제목 4개 변경 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개(상품 둘 × TC 둘) = 케이스 4개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- PR 본문에 적을 것: V1 결과 표(TC 별 `it` 통과·실패와 실패 첫 줄 종류와 020·021 사유)와 골든 추출 대조와 옛 결제 화면 렌더 진입점 선택 까닭과 미결 a~d 확정값과 지원 모듈 수정 여부.
- 단언은 context/TASK-1.md 6절·context/TASK-2.md 4절·context/TASK-0d.md 2·4절 원문에서 옮겼다. 원문과 다르면 원문이 이긴다.
- `verify_gate_mapping.py` 는 `skipped`(V 줄 형식 밖)였다. 4절 표를 task V1~V5 와 손으로 대조했다.
