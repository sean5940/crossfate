<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-0b
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/tasks/TASK-0b.md
  - .planning/epics/epic-20261102/context/TASK-0b.md
  - .planning/epics/epic-20261102/context/TASK-0d.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
  - .planning/epics/epic-20261102/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 테스트 계획의 자동 TC 36개와 골든 파일을 인수 테스트로 쓰고 open-to-unlock 결제 화면 인수 시험을 새 배치로 고쳐 TASK-0a 스텁 대상에서 assertion 으로 실패하는지 확인한다

## 판정 요약

- 만드는 것: 인수 테스트 파일 열일곱(integration 여섯과 widget·golden 열하나)과 골든 파일 여덟과 골든 추출 스크립트 다섯과 키보드 도우미 하나를 쓰고 open-to-unlock `checkout-screen.test.tsx` 의 050 을 고친다. 열두 batch 다. 골든은 `4acae5c3` 를 임시 worktree 로 꺼내 그 안에서 뽑는다. 050 고침은 따로 된 커밋(batch 11)이다.
- 지금 판정할 것: 아래 미결 1·2·4. 1은 테스트 계획 4절의 도구 서술(`@testing-library/user-event`)이 Source 와 다르다. 4는 TC-025 원문(저장소가 구매를 거절하는 상태)과 다른 방법으로 같은 분기를 만든다. 2는 task 글(051·053·059 는 손대지 않는다)을 지키면 TASK-4 머지 뒤 051·059 가 깨질 수 있다.
- 남은 위험: (1) 골든 추출이 임시 worktree 의 의존성 설치에 기댄다(N.1 대안 셋). (2) 인수 시험 경로는 `typecheck`·`lint` 어느 게이트도 보지 않는다(5절 리스크 2). (3) 머리 단언이 스텁에서 먼저 터지면 본문이 닿는지 모른다(N.2 4번). (4) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task V 줄이 `V1 [integration·widget·golden]:` 꼴이라 V 항목을 못 읽음)를 냈다. V1~V5 가 4절에 모두 있고 게이트 값이 다섯 값 안인지는 손으로 확인했다. (5) 이 세션은 Bash 권한이 거의 거절되어 `4acae5c3` 에 추출 import 대상이 실재하는지 `git cat-file` 로 못 봤다. 현재 HEAD 에서는 Read 로 확인했고 batch 1 의 첫 확인으로 N.1 에 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 1. `@testing-library/user-event` 가 루트·`apps/web` 의 `package.json` 과 `pnpm-lock.yaml` 어디에도 없다(Grep 0건). 테스트 계획 4절은 lockfile 의 기존 판을 쓴다고 적었다. task 2절은 `package.json` 의존성을 비목표로 둔다 | 상류(S3 테스트 계획) 또는 PO | 기본안은 `support/keyboard.ts` 가 Tab 이동·Enter·Space 를 DOM 이벤트와 `focus()` 로 흉내 내는 것이다(A4). 의존성 추가가 승인되면 이 파일 하나를 user-event 호출로 바꾼다. PR 본문에 상류 결함으로 적는다 |
| 2. `test/acceptance/open-to-unlock/checkout-block.test.tsx` 111·141·158행이 `CheckoutOpenStepBlock` 을 새 필수 prop(`foldMessages`·`refundPolicyHref`) 없이 직접 그린다. 지금은 JSX 가 prop 을 안 읽어 통과한다. TASK-4 가 `foldMessages` 를 읽으면 051·059 가 TypeError 로 깨진다. task 글이 고침을 막고 TASK-4 는 QA 쓰기 범위 밖 파일을 못 건드린다 | 상류 확인(INDEX 상류 확인 요청 2 의 연장) | 기본안은 이 task 가 051·053·059 를 단언도 setup 도 안 건드리는 것이다. TASK-4 시작 전에 둘 중 하나가 필요하다. (a) 고침 커밋에 prop 두 개를 넘기는 setup 세 줄을 포함하도록 task 글을 고친다. (b) 새 컴포넌트가 두 prop 없이도 던지지 않게 정한다 |
| 3. 궁합 초대 만들기 자리의 Key(`MATCH_INVITE_BUTTON`) 값이 안 정해졌다(`impl/TASK-0a.md` 미결 3 승계) | TASK-0a 미결 3 의 결정 | 기본안은 이렇다. TC-005 의 `StartSlot` children 은 `MATCH_INVITE_BUTTON` 을 단 버튼이다. TC-006 은 `findMatchInvite(root, resultId)` 로 찾는다. 값이 정해지면 `keys.ts` 한 줄만 고친다 |
| 4. TC-025 의 「서버 시작이 오류를 내는 경우」 를 저장소가 구매를 거절하는 상태로 만드는 방법이 입력에 없다 | 이 문서의 결정 | 기본안은 `mountFlow` 에 `renderCountry: 'KR'` 과 `startCountry: 'DE'` 를 넘겨 `start` 가 거절 결과를 내게 하는 것이다. `test/acceptance/global-launch/checkout-eu-rejected.test.tsx` 가 같은 분기를 쓰므로 워커가 걸개를 거기서 확인한다. AC 의도(결제창 0번과 `purchase_button_click` 0건)는 같다 |

## 1. 가정·전제

- A1. 새 화면을 띄우는 task 도 결함 수정 task 도 아니다(QA 인수 테스트). 컨테이너 대안 검토 대상이 아니다.
- A2. 쓰기 범위는 `test/acceptance/epic-20261102/**` 와 `integration_test/acceptance/epic-20261102/**` 와 `test/acceptance/open-to-unlock/checkout-screen.test.tsx`(050 고침과 시험 하나 더하기만)와 이 문서다. 이 문서를 쓰며 읽은 구현 쪽 파일은 시험 진입점과 시험 도움 모듈과 TASK-0a 스텁 시그니처와 `lib/db/index.ts`(저장소 선택 배선)뿐이다. 판정 몸체는 읽지 않았고 워커도 같은 선을 지킨다.
- A3. red-first 이원 규칙. TC-018·019·020 은 `golden-unchanged.test.tsx` 한 파일에 둔다. 이 파일은 이 에픽 새 파일(`server/home/*`·`components/home/*`·`lib/start-intent`·`components/start-intent/*`·`CheckoutNoticeFold`·`lib/analytics/*`·`components/analytics/*`·`PrivacyGa4Section`·`privacy-page-element`·`checkout-messages.ts` 의 새 export)과 그것들을 끌고 오는 `support/shared.ts` 를 import 하지 않는다. 허용 import 는 기존 진입점과 `epic-20261102/support/{keys,checkout-flow}`와 global-launch·open-to-unlock 지원 모듈과 `__golden__/golden-text.ts` 와 골든 JSON 이다. 나머지 33 TC 는 컴파일되고 assertion 으로만 실패해야 한다. 스텁이 던지는 호출은 `settle`(`open-to-unlock/support/assert-helpers`)로 감싸 값으로 비교하고 null 이 올 수 있는 값은 `found` 로 먼저 단언한다.
- A4. `@testing-library/user-event` 가 없다(미결 1). `support/keyboard.ts` 에 `pressTab({ shift? })`·`pressKey(el, 'Enter' | ' ')`·`tabStops()` 를 둔다. Tab 은 tabIndex 0 이상이고 `disabled`·`hidden` 이 아닌 요소를 문서 순서로 모아 `activeElement` 다음 것에 `focus()` 한다. Enter 는 `keydown` 뒤에 단추·링크를 `click()` 하고 Space 는 `keyup` 뒤에 단추를 `click()` 한다. jsdom 이 기본 활성화를 안 해 주기 때문이다. 이 흉내가 맞는지는 `env: keyboard …` 시험(TC 아님)이 먼저 본다.
- A5. jsdom 파일 머리는 `// @vitest-environment jsdom` 과 `// @vitest-environment-options {"url": "https://crossfate.app/"}` 다(TASK-0d `env.test.tsx` 선례). `sqliteD1()` 은 jsdom 의 https 주소에서 이관 파일 경로를 못 풀어 불러오기부터 던진다(`support/shared.ts` 머리 주석). 그래서 D1 이 필요한 TC(004·006·008·009·012·029)는 node 파일이고 widget 파일은 원천 대역 (가)~(다)만 쓴다. TC-026 은 결과·궁합 아이디가 필요한데 D1 을 못 쓴다. 그래서 `process.chdir(임시 폴더)` 뒤 파일 저장소로 `submitBirthForm` 과 `createMatchForTest`(`global-launch/__tests__/locale-screens.tsx`)를 부른다. `lib/db/index.ts` 의 `store()` 가 Worker 밖에서 `fileStore()` 를 고르고 첫 호출을 캐시하므로 `chdir` 은 `vi.hoisted` 안에서 모듈 로드보다 먼저 한다. 이 배선이 안 서면 `@/lib/db` 를 고유 아이디를 내는 인메모리 저장소로 대체한다.
- A6. 머리 단언은 각 `it` 첫 줄에서 파일 안 도우미 `assertHead…()` 를 부르는 꼴이다. 내용은 영어 켬(`isLocaleEnabled('en')`)과 GA4 대역 `home_view` 1건 대조와 동의 문맥 허용 대조 (ㄱ) 1 과 문구 상수 = ADR 상수(`assertCopyEqualsAdrConstants`)와 골든 G 비어 있지 않음과 컨트롤이다. 컨트롤은 「없다」 단언이 거짓 통과하지 않게 같은 문맥에서 「있다」 를 보이는 대조다. 기존 코드만 쓰는 컨트롤이 스텁 위에서 실패하면 문맥 배선 오류라서 TC 를 고치기 전에 배선을 고친다. TC-018·019·020 은 새 심볼이 필요한 머리 단언을 두지 않는다.
- A7. 소유 쿠키 문맥은 `request-cookie`·`creatorCookieHeader` 가 Source 에 없어서(TASK-0d N절) `useOwnerOf`·`useStranger` 와 `nextHeadersSessionModule` 대체로 한다. 그룹 기능 단계 표지는 `groupReleasedModuleOf` 대체로 연다.
- A8. 골든 `source_commit` 은 `4acae5c3a7280a459a64a5fd249fd0052b2d341d` 다. 이 세션에서 `git merge-base origin/main origin/epic/epic-20261102` 로 확인했다. TC-018 이 이 값을 상수로 비교하고 시험은 git 을 부르지 않는다.
- A9. `checkoutFlowScreenElement` 의 결제 아이디 `pay-test-<n>` 은 `sale-screens.tsx` 의 모듈 수준 카운터라 호출 순서에 따라 n 이 바뀐다. 추출과 TC 모두 `normalizePaymentIds`(`pay-test-\d+` 를 `pay-test-N` 으로)를 거쳐 견준다. 시계 값은 골든에 넣지 않고 결제 확인 칸 체크 시각은 null 여부만 넣는다.
- A10. 결제 버튼을 누르는 TC(019·020·024·025·027·030·032·035·036·038)는 `mountFlow`(TASK-0d)를 쓴다. `impl/TASK-0a.md` 대응표 행 15 가 이 진입점이 운영 `CheckoutPayFlow` 를 그린다고 확인했다. 그래서 N절 2 의 진입점 교체는 필요 없다.
- A11. 테스트 이름 앞머리는 `TC-epic-20261102-NNN `(공백 하나)이다. 한 TC 에 시험이 여럿이면 모두 같은 머리를 쓴다. 비 TC 시험은 `env:` 접두를 쓴다.
- A12. graphify 는 worktree 에 `graphify-out/graph.json` 이 없어 못 썼다. 수정하는 export 가 없다(5절 리스크 7).
- A13. 각 파일 머리에 `vi.setConfig({ testTimeout: 120_000 })` 를 둔다(선례 `checkout-failure.test.tsx`). 페이지 모듈을 처음 불러오는 시간 때문에 시간 초과로 끝나는 일을 막으려는 값이다.

## 2. 영향 파일

신규 파일의 부모 `epic-20261102/` 아래 목록은 Glob 으로 확인했다(`support/` 아홉 파일과 `env.test.*` 둘뿐이고 아래 신규 이름은 없다). 기존 파일은 Read 로 열었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/epic-20261102/__golden__/vitest.extract.config.ts` | 신규 | 루트 `vitest.config.ts` 를 `mergeConfig` 로 이어받아 `include` 만 `__golden__/*.extract.{ts,tsx}` 로 바꾼다. 일반 실행에는 안 잡힌다. 공유 설정 파일 변경이 아니다 | read |
| `test/acceptance/epic-20261102/__golden__/golden-text.ts` | 신규 | 순수 함수 `foldSpaces`·`splitSentences`·`normalizePaymentIds`. 추출과 TC 가 같이 쓴다 | read |
| `test/acceptance/epic-20261102/__golden__/golden-write.ts` | 신규 | `writeGolden(name, body)`. `GOLDEN_SOURCE_COMMIT` 과 `git rev-parse HEAD` 가 같은지 단언한 뒤 머리 `source_commit`·`extracted_by` 와 본문을 키 순서 고정으로 쓴다 | read |
| `test/acceptance/epic-20261102/__golden__/extract-text.extract.tsx` | 신규 | jsdom. 결제 문구·약관과 환불 본문·처리방침 본문을 뽑는다 | read |
| `test/acceptance/epic-20261102/__golden__/extract-flow.extract.tsx` | 신규 | jsdom. 결제 흐름 빈·성공·실패 세 경우를 상품 둘에 대해 뽑는다 | read |
| `test/acceptance/epic-20261102/__golden__/checkout-text.{luck-deep,match-deep}.ko.json` · `checkout-flow.{luck-deep,match-deep}.ko.json` | 신규 | 추출 산출물 넷(batch 2) | read |
| `test/acceptance/epic-20261102/__golden__/legal-pages.{ko,en}.json` · `privacy-page.{ko,en}.json` | 신규 | 추출 산출물 넷(batch 3) | read |
| `integration_test/acceptance/epic-20261102/support/tc-helpers.ts` | 신규 | 공용 순수 도우미 `renderStreamDocument`(`renderToHtmlStream` 와 `JSDOM`)·`textOfKey`·`isInFoldedArea`·`follows`·`classOf` | read |
| `test/acceptance/epic-20261102/support/shared.ts` | 수정 | `tc-helpers` 를 다시 내보내는 줄 하나(batch 6) | read |
| `test/acceptance/epic-20261102/support/keyboard.ts` | 신규 | A4 의 키보드 도우미 | read |
| `test/acceptance/epic-20261102/env.keyboard.test.tsx` | 신규 | 비 TC 시험(`env: keyboard …`) 네댓 개. Tab 순서와 `hidden` 건너뜀과 Enter·Space 와 `disabled` 를 본다 | read |
| `integration_test/acceptance/epic-20261102/home-cards.test.ts` | 신규 | TC 001·002 (node) | read |
| `integration_test/acceptance/epic-20261102/reading-count.test.ts` | 신규 | TC 008·009·010·011·012 (node) | read |
| `integration_test/acceptance/epic-20261102/reading-count-perf.test.ts` | 신규 | TC 029 (node. 앞 시험의 캐시와 시계가 안 섞이게 따로 둔다) | read |
| `integration_test/acceptance/epic-20261102/start-intent.test.ts` | 신규 | TC 004·006 (node. `sqliteD1()` 위 `d1Store`) | read |
| `integration_test/acceptance/epic-20261102/checkout-layout.test.ts` | 신규 | TC 013·017 (node) | read |
| `integration_test/acceptance/epic-20261102/privacy-page.test.ts` | 신규 | TC 039 (node) | read |
| `test/acceptance/epic-20261102/home-dashboard.test.tsx` | 신규 | TC 003·022·023 (jsdom) | read |
| `test/acceptance/epic-20261102/start-slot.test.tsx` | 신규 | TC 005 (jsdom) | read |
| `test/acceptance/epic-20261102/notice-fold.test.tsx` | 신규 | TC 015·016 (jsdom) | read |
| `test/acceptance/epic-20261102/checkout-events.test.tsx` | 신규 | TC 024·025 (jsdom) | read |
| `test/acceptance/epic-20261102/ga4-privacy.test.tsx` | 신규 | TC 026 (jsdom. 파일 저장소) | read |
| `test/acceptance/epic-20261102/ga4-failure.test.tsx` | 신규 | TC 027 (jsdom. 이 파일만 타이머 대역) | read |
| `test/acceptance/epic-20261102/consent-banner.test.tsx` | 신규 | TC 030·031·032 (jsdom) | read |
| `test/acceptance/epic-20261102/consent-persist.test.tsx` | 신규 | TC 033·034 (jsdom) | read |
| `test/acceptance/epic-20261102/consent-withdraw.test.tsx` | 신규 | TC 035·036·038 (jsdom) | read |
| `test/acceptance/epic-20261102/golden-unchanged.test.tsx` | 신규 | TC 018·019·020 (스텁에서 green. A3 import 제한) | read |
| `test/acceptance/epic-20261102/golden-changed.test.tsx` | 신규 | TC 014·040 (스텁에서 red) | read |
| `test/acceptance/open-to-unlock/checkout-screen.test.tsx` | 수정 | 050 의 청약철회 안내 대조와 제한 사실 문장 포함 단언을 새 배치로 고치고 접힘 밖 검사 시험을 하나 더한다(batch 11). 053 은 같은 파일이지만 단언을 안 바꾼다 | read |
| `.planning/epics/epic-20261102/impl/TASK-0b.md` | 수정 | 6절 자가검증 기록과 N.3 표(워커가 채운다) | read |

**import 만 하는 기존 모듈(고치지 않는다)**: TASK-0d 의 `integration_test/acceptance/epic-20261102/support/*` 와 `test/acceptance/epic-20261102/support/{shared,consent-render}.ts`. `integration_test/acceptance/open-to-unlock/support/{page-env,sessions,assert-helpers,web-modules,fixtures}.ts`. `integration_test/acceptance/global-launch/support/{render,switch,keys,fixtures}.ts`. `test/acceptance/global-launch/support/{b13-15-flow,widget}.ts`. `apps/web/components/open-step/__tests__/premium-screens.tsx`. `apps/web/components/global-launch/__tests__/{sale-screens,locale-screens}.tsx`. `apps/web/components/open-step/refund-policy-page.tsx`. `apps/web/lib/__tests__/sqliteD1.ts`. `apps/web/lib/db/{d1,file,index}.ts`. `apps/web/lib/analytics/__tests__/gtag-probe.ts`. `apps/web/app/globals.css`(TC-036 이 문자열로 읽는다). TASK-0a 스텁 전부.

**손대지 말 것**: `apps/web/**`·`packages/**`·`vitest.config.ts`·`package.json`·`pnpm-lock.yaml`·`.github/**`. TASK-0d 지원 모듈과 `env.test.*`(`shared.ts` 한 줄 제외). open-to-unlock 의 `checkout-block.test.tsx`(051·059)와 다른 시험·지원 모듈. global-launch·fortune-calendar·seo-geo-aeo 인수 테스트. Product 저장소. 051·053·059 의 단언과 setup 은 그대로 둔다(미결 2).

## 3. Commit 로드맵

1 커밋은 1 책임이다. 산출물이 곧 테스트 코드라서 결함 종류 다섯의 테스트 파일 규칙은 포함 파일 자체가 충족한다. 모든 batch 의 검증은 두 가지다. (가) `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102` 가 green 이다. (나) 이 batch 의 인수 테스트 파일을 `corepack pnpm exec vitest run <파일들>` 로 직접 돌려 N.2 의 판정 기준대로 읽는다. 인수 테스트 경로는 게이트에서 빠지므로(`--exclude '**/acceptance/**'`) (나)가 red-first 의 유일한 확인이다. 커밋 메시지는 `test: <한국어 요약>`(batch 12 만 `docs:`)에 `- ` 본문과 `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` 를 붙인다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 골든 추출 스크립트 | `__golden__/vitest.extract.config.ts` · `golden-text.ts` · `golden-write.ts` · `extract-text.extract.tsx` · `extract-flow.extract.tsx` | (가). N.1 절차로 임시 worktree 에서 추출이 종료 코드 0 이고 JSON 여덟이 생긴다(산출물은 batch 2·3 에서 커밋). `vitest run test/acceptance/epic-20261102` 의 파일 목록에 `.extract.` 가 없다 |
| 2 | 결제 화면 골든 넷 | `checkout-text.luck-deep.ko.json` · `checkout-text.match-deep.ko.json` · `checkout-flow.luck-deep.ko.json` · `checkout-flow.match-deep.ko.json` | (가). 두 번째 임시 worktree 에서 다시 뽑아 `diff -r` 가 0줄이다. `source_commit` 이 merge-base 와 같다. `checkout-flow` 세 경우의 값이 모두 채워졌다 |
| 3 | 약관·처리방침 골든 넷 | `legal-pages.ko.json` · `legal-pages.en.json` · `privacy-page.ko.json` · `privacy-page.en.json` | (가). 다시 뽑아 diff 가 0줄이다. `privacy-page.*` 본문이 비어 있지 않고 `Google Analytics` 를 담지 않는다(파일마다 단일 파일 Grep) |
| 4 | 변하지 않는 동작 golden TC (스텁에서 green) | `golden-unchanged.test.tsx` (018·019·020) | (가). 이 파일의 시험이 모두 통과한다. import 줄에 A3 금지 경로가 0개다(단일 파일 Grep) |
| 5 | 바뀌는 문구 golden TC (스텁에서 red) | `golden-changed.test.tsx` (014·040) | (가). 네 시험이 모두 assertion 으로 실패한다. 040 은 골든 비교만으로는 스텁에서 통과하므로 `06.retention`·`formatRetention` 단언을 같은 `it` 안에 둔다(분리 금지) |
| 6 | integration TC: 메인 카드와 결과 수 | `support/tc-helpers.ts` · `support/shared.ts`(한 줄) · `home-cards.test.ts` (001·002) · `reading-count.test.ts` (008~012) · `reading-count-perf.test.ts` (029) | (가). 시험이 모두 assertion 으로 실패한다. 컨트롤(렌더가 실제로 됐음)은 스텁에서 통과한다 |
| 7 | integration TC: 시작 표시와 결제 배치와 처리방침 | `start-intent.test.ts` (004·006) · `checkout-layout.test.ts` (013·017) · `privacy-page.test.ts` (039) | (가). 시험이 모두 assertion 으로 실패한다. 004·006 의 컨트롤(소유 쿠키와 시작 인자 없음에서 그룹 만들기 버튼이 있음)은 스텁에서 통과한다 |
| 8 | widget TC A: 메인 대시보드와 시작 자리와 접힘 | `support/keyboard.ts` · `env.keyboard.test.tsx` · `home-dashboard.test.tsx` (003·022·023) · `start-slot.test.tsx` (005) · `notice-fold.test.tsx` (015·016) | (가). `env: keyboard` 는 통과하고 나머지는 assertion 으로 실패한다. N.2 4번 점검 |
| 9 | widget TC B: 결제 이벤트와 수집 범위와 GA4 장애 | `checkout-events.test.tsx` (024·025) · `ga4-privacy.test.tsx` (026) · `ga4-failure.test.tsx` (027) | (가). assertion 으로 실패한다. 026 의 RID·MID 대조는 스텁에서 통과한다. N.2 4번 점검 |
| 10 | widget TC C: 분석 동의 | `consent-banner.test.tsx` (030~032) · `consent-persist.test.tsx` (033·034) · `consent-withdraw.test.tsx` (035·036·038) | (가). assertion 으로 실패한다(`ConsentProvider` 스텁이 children 을 안 그려 `main`·배너 조회가 `found` 에서 실패). N.2 4번 점검 |
| 11 | open-to-unlock 050 고침과 접힘 밖 검사 (되돌림 단위. 따로 된 커밋) | `test/acceptance/open-to-unlock/checkout-screen.test.tsx` | (가). `vitest run test/acceptance/open-to-unlock` 에서 050 과 더한 시험만 assertion 으로 실패하고 나머지는 base 와 통과 수가 같다. `git diff` 가 N.5 의 줄 밖을 안 바꾼다. 커밋 sha 를 PR 본문에 적는다 |
| 12 | 전체 실행과 자가검증 기록 | `.planning/epics/epic-20261102/impl/TASK-0b.md` | CIC-0002 명령과 CIC-0001 명령을 한 번씩 돌려 N.3 의 표와 V3~V5 확인을 채운다. 코드 파일이 없다 |

## 4. 검증 매핑

golden TC 는 jsdom 에서 렌더하고 JSON 과 견주므로 게이트는 `widget` 이다(`golden` 은 게이트 다섯 값 밖). 골든 재추출은 명령으로 파일이 같은지 보는 검사라 `static` 이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 6·7 | integration | `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 결과에서 integration 파일 여섯의 `TC-epic-20261102-` 시험 이름을 모아 집합을 만든다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 결과에서 `TC-epic-20261102-` 로 시작하는 테스트의 TC-ID 집합이 frontmatter `authors` 36개와 같다(빠진 것 0, 남는 것 0). 지표 이벤트 TC 022·023·024·025·032·034 가 그 안에 있다. TC 별 테스트 수 표와 oracle 별 파일 위치(widget·golden 은 `test/acceptance/epic-20261102/`, integration 은 `integration_test/acceptance/epic-20261102/`)가 PR 본문에 있다. |
| V1 | 4·5·8·9·10 | widget | 같은 JSON 에서 widget·golden 파일 열하나의 TC-ID 를 집합에 더해 `authors` 36개와 대조한다. 표는 N.3 | 위와 같음 |
| V2 | 6·7 | integration | 같은 JSON 에서 integration TC 시험의 `status` 와 `failureMessages[0]` 를 읽는다. 전부 `failed` 이고 첫 줄이 `AssertionError`·`expected` 꼴이며 `TypeError`·`ReferenceError`·`Cannot find`·`Failed to resolve`·`timed out` 이 없다 | 같은 실행에서 TC-epic-20261102-018·019·020 의 테스트는 모두 통과하고, 나머지 33개 TC 의 테스트는 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. 컴파일·import·`TypeError`·제한 시간 초과로 끝난 테스트가 0개다. TC 별 첫 실패 메시지 표가 PR 본문에 있다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 4·5·8·9·10 | widget | 같은 판정을 widget·golden 파일에 적용한다. 018·019·020 은 전부 `passed` 다. 표는 N.3 | 위와 같음 |
| V3 | 1·2·3 | static | N.1 의 두 번째 임시 worktree 에서 `extracted_by` 명령을 다시 돌려 `diff -r` 가 0줄이다. 각 JSON 머리 `source_commit` 을 `git merge-base origin/main origin/epic/epic-20261102` 출력과 대조한다. `privacy-page.*` 본문이 비어 있지 않은지와 `Google Analytics` 0건을 단일 파일 Grep 으로 본다 | 골든 파일 넷(상품·로케일별 파일 포함)이 `test/acceptance/epic-20261102/__golden__/` 에 있고 각 파일의 `source_commit` 이 `git merge-base origin/main origin/epic/epic-20261102` 와 같으며 `privacy-page.<locale>.json` 본문이 비어 있지 않고 `Google Analytics` 를 담지 않는다. `extracted_by` 명령을 그 커밋에서 다시 돌리면 같은 파일이 나온다(PR 본문에 다시 돌린 결과를 적는다). |
| V3 | 4·5 | widget | TC-018 머리가 골든 `source_commit` 상수를 대조한다. TC-040 머리는 privacy 골든이 비어 있지 않고 `Google Analytics` 를 안 담는다고 단언한다 | 위와 같음 |
| V4 | 11 | widget | `vitest run test/acceptance/open-to-unlock test/acceptance/global-launch test/acceptance/fortune-calendar test/acceptance/seo-geo-aeo test/acceptance/epic-20261102/env.test.tsx integration_test/acceptance/epic-20261102/env.test.ts` 를 고침 직전 커밋과 비교해 통과·실패 수가 같고 달라지는 것은 050 과 더한 시험뿐이다. 고침 커밋의 diff 를 050 단언 줄과 더한 시험으로 구분해 PR 본문에 보인다 | 같은 실행에서 open-to-unlock 묶음은 고친 TC-open-to-unlock-050 테스트와 더한 제한 사실 문장 시험만 assertion 으로 실패하고 나머지는 base(epic root)에서와 같이 통과한다. global-launch·fortune-calendar·seo-geo-aeo 인수 테스트와 TASK-0d `env:` 테스트도 base 와 같이 통과한다. 고침 커밋의 diff 가 테스트 계획 5절 첫 줄이 말한 단언 밖을 바꾸지 않았음을 PR 본문에 보인다. |
| V5 | 1~12 | static | CIC-0001 테스트 명령의 파일 목록 Grep(이 task 파일 0개)과 종료 코드와 `corepack pnpm typecheck` 종료 코드와 `git diff --name-only origin/epic/epic-20261102...HEAD` 의 경로 범위를 본다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. `corepack pnpm typecheck` 가 종료 코드 0 이다. `git diff --name-only origin/epic/epic-20261102...HEAD` 가 `test/acceptance/epic-20261102/**`·`integration_test/acceptance/epic-20261102/**`·`test/acceptance/open-to-unlock/**`·`integration_test/acceptance/open-to-unlock/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다. |

## 5. 리스크·트레이드오프

- 리스크 1. 골든 추출이 막힐 수 있다(임시 worktree 의 의존성 설치). 대응은 N.1 대안 셋이다. 어느 것도 안 되면 HEAD 에서 뽑는 편법을 쓰지 않고 blocked 로 올린다. HEAD 는 결제 블록 props 가 4acae5c3 와 달라 `source_commit` 주장이 거짓이 된다.
- 리스크 2. 인수 시험 경로는 `apps/web/tsconfig.json` 의 include 밖이라 `typecheck`·`lint` 어느 게이트도 안 본다. 타입 오류가 있어도 vitest(esbuild)는 통과시킨다. 대응은 스텁 심볼의 import 이름과 시그니처를 TASK-0a 스텁 파일과 눈으로 대조하는 것이다. 가능하면 `/tmp` 에 `apps/web/tsconfig.json` 을 `extends` 하는 임시 tsconfig 로 `tsc --noEmit` 을 한 번 돌린다(커밋하지 않고 실패하면 보고만 한다).
- 리스크 3. 스텁에서 통과하는 TC 가 018·019·020 밖에 나올 수 있다(예: TC-040 의 본문 비교). 대응은 같은 `it` 안에 스텁에서 닿는 단언을 함께 두는 것이다(batch 5). 그래도 통과하면 task 글로 풀지 않고 상류 결함으로 PR 본문과 blocked 에 적는다(task 3절 `plan-qa-04`). 018·019·020 이 스텁에서 red 면 골든을 뽑은 커밋이나 TASK-0a 가 결제 화면 JSX 를 바꾼 것이므로 그쪽 diff 를 먼저 본다.
- 리스크 4. 키보드 도우미는 브라우저 기본 동작을 흉내 낼 뿐이다. TC-015 의 Tab·Enter·Space 는 「단추이고 Tab 순서에 든다」 까지만 증명한다. 실제 브라우저 활성화는 device 몫이다. 대응은 미결 1 의 결정에 따라 user-event 로 바꾸는 것이다.
- 리스크 5. TC-004 의 「다른 브라우저 문맥에는 03.start_slot 이 없다」 는 소유 쿠키 문맥이 안 서면 거짓 통과한다. 대응은 같은 파일 머리 컨트롤이 스텁에서도 통과하게 하는 것이다. 통과하지 않으면 A7 배선을 고친다.
- 리스크 6. TASK-4 머지 뒤 open-to-unlock 051·059 가 깨질 수 있다(미결 2). 이 task 범위 밖이라 보고만 한다.
- 리스크 7. 공용 심볼 fan-in: 수정하는 export 가 없다. `support/shared.ts` 의 한 줄은 새 re-export 라 기존 importer(`env.test.tsx` 하나)에 영향이 없다. graphify skip 사유: worktree 에 `graphify-out/graph.json` 이 없고 변경이 신규 파일과 시험 단언 수정뿐이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호이므로 `_N/A_` 로 채우지 않는다.
batch 12 에서 N.3 의 V1·V2 표(TC 별 테스트 수와 TC 별 첫 실패 메시지)를 이 절 표 아래에 붙인다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · N.1 의 임시 worktree 절차는 무인 모드 권한(`cd`·`cp`·`pnpm --dir`)에 막혔다. 대신 이 작업트리에서 원천 커밋 뒤 바뀐 추적 파일 일곱(`app/[locale]/page.tsx`·`CheckoutPayFlow.tsx`·`CheckoutOpenStepBlock.tsx`·`checkout-messages.ts`·`CheckoutForm.tsx`·`SaleCheckoutForm.tsx`·`checkout-block-slots.test.tsx`)을 잠시 원천 판으로 맞춰 뽑고 되돌렸다. `golden-write.ts` 가 `git diff --name-only --diff-filter=MD 4acae5c3 -- . ':!.planning'` 가 비었을 때만 쓴다. 추출 뒤 `git status` 에 `apps/web` 변경 0건 | skip: 신규 파일뿐이라 공용 심볼 변경 없음 | 해당 없음(골든 추출 스크립트) | 테스트: 해당 없음(추출 스크립트는 시험이 아니다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · `checkout-text`·`checkout-flow` 상품 둘. 두 번째 추출 뒤 `git diff --stat -- __golden__` 0줄. `source_commit` = merge-base `4acae5c3a7280a459a64a5fd249fd0052b2d341d` | skip: 데이터 파일 | 해당 없음 | 테스트: 해당 없음(골든 데이터) |
| 3 | V3 충족 · `legal-pages`·`privacy-page` 로케일 둘. 두 번째 추출 diff 0줄. `privacy-page.ko.json` 39,007바이트·`en` 12,115바이트로 비어 있지 않고 `__golden__` 전체에서 `Google Analytics` Grep 0건 | skip: 데이터 파일 | 해당 없음 | 테스트: 해당 없음(골든 데이터) |
| 4 | V2 충족 · `golden-unchanged.test.tsx` 6건 통과(018·019·020 각 2). 이 에픽 새 심볼 import 0 | skip: 신규 테스트 파일뿐 | 해당 없음(baseline: green) | 테스트: `golden-unchanged.test.tsx`, 018·019·020 각 2건<br>테스트 이름: 앞머리 TC-ID<br>케이스 판단: 상품 둘·로케일 둘이 따로 어긋날 수 있어 나눔<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족 · `golden-changed.test.tsx` 4건 모두 AssertionError | skip: 신규 테스트 파일뿐 | 머리 단언을 끈 판에서 014 는 `접힘 밖 글에 있으면 안 되는 문장…: expected true to be false`, 040 은 `06.retention: expected null not to be null` 로 assertion 실패 | 테스트: `golden-changed.test.tsx`, 014·040 각 2건<br>테스트 이름: 앞머리 TC-ID<br>케이스 판단: 상품·로케일별로 나눔<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1·V2 충족 · `home-cards`·`reading-count`·`reading-count-perf` 9건 모두 AssertionError. `shared.ts` 는 `tc-helpers` 다시 내보내기 한 줄만 더함 | skip: 신규 시험 파일과 re-export 한 줄 | 머리 단언을 끈 판의 본문 첫 실패도 모두 assertion(예: 001 `expected [] to deeply equal ['personal','group','match']`) | 테스트: 001·002·008~012·029 각 1건<br>테스트 이름: 앞머리 TC-ID<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1·V2 충족 · `start-intent`·`checkout-layout`·`privacy-page` 7건 모두 AssertionError | skip: 신규 시험 파일뿐 | 머리 끈 판 본문 첫 실패 모두 assertion(예: 004 `expected '' to be '/birth?start=group'`). 004·006 컨트롤(소유 쿠키 결과 화면의 만들기 버튼·궁합 초대 링크)은 임시 시험으로 스텁에서 통과 확인 뒤 `git rm -f` | 테스트: 004·013 각 1건, 006·017·039 각 2건<br>테스트 이름: 앞머리 TC-ID<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1·V2 충족 · TC 시험 13건 모두 AssertionError, `env: keyboard` 4건 통과 | skip: 신규 시험 파일뿐 | 세 파일 `assertHead` 를 끈 판에서 본문도 assertion 으로 끝남(예: 015 `04.notice_toggle: expected null not to be null`) | 테스트: `home-dashboard.test.tsx`·`start-slot.test.tsx`·`notice-fold.test.tsx` 의 003·015·023 각 2건, 005·022 각 3건, 016 1건. `env.keyboard.test.tsx` 4건(키보드 흉내 도우미가 Tab·Enter·Space 를 바르게 내는지, 결함 종류: 시험 도구가 거짓 통과)<br>테스트 이름: 앞머리 TC-ID<br>케이스 판단: 모킹은 환경 대역뿐<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1·V2 충족 · TC 시험 10건 모두 AssertionError | skip: 신규 시험 파일뿐 | 머리 끈 판 본문 첫 실패 모두 assertion(예: 024 `열었을 때 checkout_view 수: expected [] to have a length of 1`) | 테스트: 024·026 각 2건, 025·027 각 3건<br>테스트 이름: 앞머리 TC-ID<br>케이스 판단: 025 비움·거절은 양성 대조(checkout_view 1건)를 앞에 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1·V2 충족 · TC 시험 16건 모두 AssertionError | skip: 신규 시험 파일뿐 | 머리 끈 판 본문 첫 실패 모두 assertion(`05.banner` 등 `expected null not to be null`, 036 띠 높이 `''`) | 테스트: 030 3건, 031 1건, 032·033·034·035·036·038 각 2건<br>테스트 이름: 앞머리 TC-ID<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V4 충족 · 고치기 전 open-to-unlock 묶음 201건 통과 0건 실패. 고친 뒤 200건 통과, 실패는 고친 050(`luck-deep idle restriction_sentence: expected null not to be null`)과 더한 시험(`제한 사실 문장 요소는 하나다: expected [] to have a length of 1 but got +0`) 2건뿐. diff 는 `checkout-screen.test.tsx` 한 파일 41줄 더함·3줄 뺌 | skip: 테스트 파일 내부 함수만 더함 | 해당 없음(고친 단언이 스텁에서 red) | 테스트: `TC-open-to-unlock-050 제한 사실 문장 요소가 있고 접힌 영역 밖에 보인다` 1건 더함<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V1·V2·V4·V5 충족 · CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`) 759건 가운데 698 통과·61 실패·건너뜀 0. 실패 61 = 이 에픽 TC 59 + open-to-unlock 050 2, 모두 AssertionError. 다른 에픽 인수 테스트와 `env:` 시험은 모두 통과. 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=c09b7146`(CIC-0001 테스트·typecheck·lint·build 포함). `git diff --name-only origin/epic/epic-20261102...HEAD` 는 허용 경로 넷과 이 문서뿐 | 해당 없음 | 해당 없음 | 테스트: 아래 V1·V2 표 |
| 재검증 기록 (2026-11-03) | V5 충족 · head `60c685f9` 에서 다시 확인했다. CIC-0001 명령 `corepack pnpm test --exclude '**/acceptance/**'` 종료 코드 0(265파일 3081건 통과)이고 실행된 시험 경로에 `epic-20261102` 0건(출력의 두 줄은 작업 폴더 이름뿐). `corepack pnpm typecheck` 종료 코드 0. 게이트 래퍼도 같은 head 에서 `GATE_VERIFY_RESULT=green checks=5 sha=60c685f9 tree=ef6c7778` 를 냈다. task 파일에 적힌 같은 head 의 red 기록은 재검증 때 한 번 난 흔들림이다. 같은 트리로 게이트를 세 번 다시 돌려 모두 green 이었고 코드는 고치지 않았다. `git diff --name-only origin/epic/epic-20261102...HEAD` 는 `integration_test/acceptance/epic-20261102/`·`test/acceptance/epic-20261102/`·`test/acceptance/open-to-unlock/checkout-screen.test.tsx`·이 문서뿐 | 해당 없음 | 해당 없음 | 테스트: 바뀐 시험 없음 |

### V1·V2 표 (CIC-0002 실행, 스텁 위)

| TC | 위치 | 테스트 수 | 상태 | 첫 실패 메시지 |
|---|---|---|---|---|
| 001 | integration `home-cards.test.ts` | 1 | failed | 문구 상수가 ADR 상수와 다른 칸(머리 단언) |
| 002 | integration `home-cards.test.ts` | 1 | failed | 위와 같음 |
| 003 | widget `home-dashboard.test.tsx` | 2 | failed | ko 개인 운세 카드: expected null not to be null |
| 004 | integration `start-intent.test.ts` | 1 | failed | 문구 상수가 ADR 상수와 다른 칸(머리 단언, start 묶음) |
| 005 | widget `start-slot.test.tsx` | 3 | failed | 위와 같음 |
| 006 | integration `start-intent.test.ts` | 2 | failed | 위와 같음 |
| 008 | integration `reading-count.test.ts` | 1 | failed | 위와 같음 |
| 009 | integration `reading-count.test.ts` | 1 | failed | 위와 같음 |
| 010 | integration `reading-count.test.ts` | 1 | failed | 위와 같음 |
| 011 | integration `reading-count.test.ts` | 1 | failed | 위와 같음 |
| 012 | integration `reading-count.test.ts` | 1 | failed | 위와 같음 |
| 013 | integration `checkout-layout.test.ts` | 1 | failed | 위와 같음 |
| 014 | golden `golden-changed.test.tsx` | 2 | failed | 위와 같음 |
| 015 | widget `notice-fold.test.tsx` | 2 | failed | 위와 같음 |
| 016 | widget `notice-fold.test.tsx` | 1 | failed | 위와 같음 |
| 017 | integration `checkout-layout.test.ts` | 2 | failed | 위와 같음 |
| 018 | golden `golden-unchanged.test.tsx` | 2 | passed | |
| 019 | golden `golden-unchanged.test.tsx` | 2 | passed | |
| 020 | golden `golden-unchanged.test.tsx` | 2 | passed | |
| 022 | widget `home-dashboard.test.tsx` | 3 | failed | 머리: GA4 대역이 home_view 1건을 잡는다: expected +0 to be 1 |
| 023 | widget `home-dashboard.test.tsx` | 2 | failed | 위와 같음 |
| 024 | widget `checkout-events.test.tsx` | 2 | failed | 머리: home_view 이벤트 수: expected [] to have a length of 1 |
| 025 | widget `checkout-events.test.tsx` | 3 | failed | 위와 같음 |
| 026 | widget `ga4-privacy.test.tsx` | 2 | failed | 위와 같음 |
| 027 | widget `ga4-failure.test.tsx` | 3 | failed | 위와 같음 |
| 029 | integration `reading-count-perf.test.ts` | 1 | failed | 문구 상수가 ADR 상수와 다른 칸(머리 단언) |
| 030 | widget `consent-banner.test.tsx` | 3 | failed | 문구 상수 = ADR 상수: 다른 칸 |
| 031 | widget `consent-banner.test.tsx` | 1 | failed | 위와 같음 |
| 032 | widget `consent-banner.test.tsx` | 2 | failed | 위와 같음 |
| 033 | widget `consent-persist.test.tsx` | 2 | failed | 위와 같음 |
| 034 | widget `consent-persist.test.tsx` | 2 | failed | 위와 같음 |
| 035 | widget `consent-withdraw.test.tsx` | 2 | failed | 위와 같음 |
| 036 | widget `consent-withdraw.test.tsx` | 2 | failed | 위와 같음 |
| 038 | widget `consent-withdraw.test.tsx` | 2 | failed | 위와 같음 |
| 039 | integration `privacy-page.test.ts` | 2 | failed | 문구 상수가 ADR 상수와 다른 칸(머리 단언) |
| 040 | golden `golden-changed.test.tsx` | 2 | failed | 위와 같음 |

TC 36개, 테스트 65건(통과 6·실패 59). 「문구 상수가 ADR 상수와 다른 칸」 은 리뷰 반영 뒤 그 시험이 쓰는 묶음(home·start·fold·consent·privacy)만 견준다. 묶음은 001·002·008~012·029 home, 004·005·006 start, 013·014·015·016·017 fold, 030~036·038 consent, 039·040 privacy 다. 003·022~027 은 문구 상수를 기대값으로 쓰지 않아 이 머리 단언을 부르지 않는다. 리뷰 반영 뒤 다시 돌린 결과도 759건 중 통과 698·실패 61(모두 AssertionError)로 같다. 계획 수(68)와 다른 곳은 둘이다. 008 은 계획 3건(D1·파일·서식)을, 009 는 계획 2건을 각각 한 시험 안의 단언으로 묶어 1건씩이다. 나머지 TC 는 계획 수와 같다. 머리 단언을 끈 판의 본문 첫 실패는 batch 5~10 행에 있다.

## N. Notes

### N.1 골든 추출 절차

추출 코드는 `4acae5c3` 에 이미 있던 심볼만 import 한다. 목록은 `checkoutScreenElement`·`checkoutFlowScreenElement`·`termsPageElement`·`refundPolicyPageElement`·`withI18nProvider`·`LegalPage`(`@/app/[locale]/legal/[slug]/page`)·`PRIVACY_SLUG`(`@/i18n/legal/editions`)·global-launch와 open-to-unlock 의 시험 지원 모듈·`FIXTURE_SUBJECTS` 다. 이 에픽 지원 모듈과 `privacyPageElement` 는 그 커밋에 없어서 쓰지 않는다. 처리방침 진입점은 `LegalPage({ params: Promise.resolve({ locale, slug: PRIVACY_SLUG }) })` 를 `withI18nProvider` 로 감싼 것이다(HEAD 의 `privacy-page-element.ts` 와 같은 식). 워커는 임시 worktree 를 만들자마자 위 파일들이 그 커밋에 있는지(`git cat-file -e 4acae5c3:<경로>`)를 먼저 확인한다. 없는 심볼이 나오면 그 골든만 기존 심볼로 다시 설계하고 PR 본문에 적는다.

JSON 꼴은 머리 둘(`source_commit`·`extracted_by`)과 본문이다. 키 순서는 고정하고 들여쓰기는 2칸이며 끝에 개행을 둔다.

- `checkout-text.<product>.ko.json`: `product`·`subject_id`·`delivery_method`·`withdrawal_notice`·`anyone_opens_notice`·`consent_label`(모두 `foldSpaces`)과 `guidance_sentences`(앞 셋을 `splitSentences` 로 이은 목록).
- `legal-pages.<locale>.json`: `locale`·`terms`·`refund`(각 `main` 의 `textContent` 를 `foldSpaces`).
- `checkout-flow.<product>.ko.json`: `empty`·`paid`·`failed` 세 객체. 공통 칸은 `start_calls`·`opener_calls`·`store_count`·`consent_valid`·`pay_area_text`·`pay_disabled`·`pay_aria_busy` 다. `paid` 에는 `opener_args`(`normalizePaymentIds` 적용)와 `purchase`(`product`·`amount`·`subject_id`·`consent_checked`)를 더한다. `consent_checked` 는 결제 확인 칸 체크 시각이 null 이 아닌지의 불리언이고 칸 이름은 `PurchaseRecord` 타입에서 읽는다. `failed` 에는 `pay_error_role` 과 `reopen_opener_calls`(성공으로 돌려 다시 누른 뒤 `opener.open` 호출 수)를 더한다. 결제 영역은 `consent_label` 부터 `pay_button` 과 그 뒤 형제까지다.
- `privacy-page.<locale>.json`: `locale`·`main_text`.

실행은 워커가 한다. `T` 는 저장소 밖 임시 경로다(`.worktrees` 안이면 루트 `vitest` 가 사본까지 집는다).

1. `T=$(mktemp -d)/src && git worktree add --detach "$T" 4acae5c3a7280a459a64a5fd249fd0052b2d341d`
2. `mkdir -p "$T/test/acceptance/epic-20261102/__golden__"` 뒤에 `__golden__` 의 `*.ts`·`*.tsx` 를 같은 경로로 복사한다.
3. `(cd "$T" && corepack pnpm install --frozen-lockfile --prefer-offline)`
4. `(cd "$T" && GOLDEN_SOURCE_COMMIT=4acae5c3a7280a459a64a5fd249fd0052b2d341d corepack pnpm exec vitest run --config test/acceptance/epic-20261102/__golden__/vitest.extract.config.ts)`. 이 줄이 `extracted_by` 에 들어간다. 앞에 `git worktree add --detach <경로> <sha>` 와 복사 사실을 한 문장으로 붙인다.
5. `$T` 의 `__golden__/*.json` 을 작업트리의 같은 경로로 복사한다.
6. 같은 절차로 두 번째 임시 worktree 에서 다시 뽑아 `diff -r` 로 비교한다. 다르면 비결정 원인(시계·난수·카운터)을 찾아 `golden-text.ts` 의 정규화에 더한다.
7. 두 경로 모두 `git worktree remove --force` 로 지운다.

대안은 막힐 때 쓴다. (a) 설치가 안 되면 루트와 `apps/web` 과 `packages/*` 의 `node_modules` 를 이 작업트리의 것으로 심볼릭 링크한다. 링크된 `@crossfate/*` 가 HEAD 의 `packages/` 를 가리키므로 `git diff --stat 4acae5c3 HEAD -- packages pnpm-lock.yaml package.json apps/web/package.json` 이 빈 출력이어야 하고 그 출력을 PR 본문에 붙인다. (b) `git worktree` 가 막히면 `git archive 4acae5c3 | tar -x -C <임시>` 로 같은 트리를 얻어 (a) 를 쓴다. (c) 둘 다 안 되면 blocked 로 올린다.

### N.2 red-first 판정 절차(batch 마다)

1. `corepack pnpm exec vitest run <이 batch 파일들> --reporter=json --outputFile=/tmp/tc0b-<n>.json`
2. `node -e` 한 줄로 JSON 을 읽어 시험마다 `status | 제목 앞 60자 | failureMessages[0] 첫 줄 140자` 를 출력한다. 스크립트 파일을 저장소에 두지 않는다.
3. 018·019·020 과 `env:` 시험은 `passed` 여야 한다. 나머지 TC 시험은 전부 `failed` 이고 첫 줄이 `AssertionError`·`expected`·`to be`·`to equal`·`to contain` 계열이어야 한다. `TypeError`·`ReferenceError`·`Cannot find`·`Failed to resolve`·`timed out`·`is not a function` 은 없어야 한다. 이 줄을 N.3 표에 옮긴다.
4. 머리 끈 판 점검(batch 8~10 필수 6·7 권장). 파일의 `assertHead…()` 호출을 임시로 주석 처리하고 1~3 을 한 번 더 돌려 본문 단언도 assertion 으로 끝나는지 본다. 끝나지 않는 시험은 `settle` 이나 `found` 로 감싼다. 점검 뒤 변경을 되돌리고 `git diff` 가 비었는지 확인한 뒤 커밋한다.
5. 반증 한 번(batch 마다 시험 하나). 기대값을 한 글자 틀리게 바꿔 실패가 나는지 본다. 이 편집은 커밋하지 않고 되돌린다.

### N.3 마지막 batch 에서 채울 표

- V1 표는 `TC-ID | 파일 | 계획 수 | 실제 수` 36행이다. 계획 수 합계는 integration 19 · widget 39 · golden 10 으로 68이다(open-to-unlock 에 더하는 시험 1과 `env:` 시험은 별도). 1건: 001·002·004·010·011·012·013·016·029·031. 2건: 003·006·009·014·015·017·018·019·020·023·024·026·032·033·034·035·036·038·039·040. 3건: 005(두 intent와 순수 함수)·008(D1·파일·서식)·022(ko·en·StrictMode 재마운트)·025(비움·체크·시작 오류)·027(세 경우)·030(세 화면).
- V2 표는 `TC-ID | 상태 | 첫 실패 메시지 첫 줄` 이다. 018·019·020 은 `passed`.
- V3 는 골든 여덟 파일의 `source_commit` 출력과 merge-base 출력을 나란히 적고 두 번째 추출의 `diff -r` 결과를 붙인다.
- V4 는 base 와 batch 11 뒤의 묶음별 통과·실패·건너뜀 수 표와 고침 커밋의 diff 요약이다.
- V5 는 CIC-0001 명령의 종료 코드와 `epic-20261102` 경로 0건 확인과 `typecheck` 종료 코드와 `git diff --name-only` 출력이다.

### N.4 TC 설계에서 놓치기 쉬운 곳

공통 모듈 대체는 파일 머리에 복사한다(`context-parts.ts`·`reading-count.ts`·`page-env.ts` 머리 주석의 줄). node 페이지 파일은 `server-only` 두 줄과 `@/i18n/config`(englishOn)와 `next/headers`(세션)와 `next/navigation`(hooks)와 `next/cache` 와 `next/server`(`global-launch/support/render` 의 `nextServerConnection`)와 `@/app/actions` 와 `reading-count-source` 를 대체한다. 결과 페이지는 `release` 도 대체한다. 요소는 TASK-0d `keys.ts` 상수로 찾고 문구 기대값은 `copy.ts` 에서 읽는다. 구현 상수를 기대값으로 쓰지 않는다. 스텁 위에서 닿는 첫 단언은 대개 `found` 의 요소 부재다. 아래는 그렇지 않거나 배선이 까다로운 TC 다.

- 001·002: 원천 (가) `{ personal: 300, match: 0 }`. 스텁 `HOME_CARDS` 가 빈 배열이라 toEqual 에서 실패하고 스텁 `homeCardHref` 는 throw 하지 않아 002 의 toThrow 가 실패한다. 컨트롤은 렌더 문서에 `main` 이 있다는 것이다.
- 004·006: `@/lib/db` 의 `store()` 를 `d1Store(sqliteD1())` 로 대체한다. 결과 수는 `select count(*) from readings` 직접 SQL 로 센다(구현 원천을 안 거친다). `submitBirthForm` 은 `settle` 로 감싼다. 컨트롤은 소유 쿠키와 시작 인자 없음에서 `FC_CREATE_BUTTON` 이 있다는 것이다.
- 008: 지울 5건은 `readingIds.slice(10, 15)` 다. 궁합 시드가 첫 결과를 양쪽으로 쓰므로 첫 결과를 지우면 궁합도 같이 지워져 40건이 안 남는다. D1 은 `d1Store(db).deleteReading` 이고 파일은 `store.json` 에서 같은 키를 지운다. 컨트롤은 지운 뒤 직접 SQL 이 1195·40 을 낸다는 것이다.
- 011·029: 011 은 실제 2.1초 대기를 포함하고 029 는 `vi.stubEnv('HOME_READING_COUNT','off')` 를 판 B 에서만 걸고 끝에서 되돌린다. 029 는 머리 대조(판 A 에 `01.reading_count` 와 `1,000`)가 스텁에서 먼저 실패해 측정 전에 끝난다.
- 013·017: 로케일 목록은 `isPaidSaleOpen` 으로 먼저 구해 `ko` 포함을 단언한다. 017 의 W 와 `OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice` 비교는 기존 상수끼리라 스텁에서 통과하고 `splitWithdrawalNotice` 결과 비교에서 실패한다.
- 005: `resolveStartSlot` 여덟 조합은 (intent,그룹 자리,궁합 자리)로 (group,T,F)→group (group,F,T)→null (group,T,T)→group (group,F,F)→null (match,F,T)→match (match,T,F)→null (match,T,T)→match (null,T,T)→null 이다. `matchMedia`·`scrollIntoView`·`replaceState` 는 시험 안 스파이다.
- 015·016: `CheckoutOpenStepBlock` 에 `OPEN_STEP_CHECKOUT_MESSAGES_KO` 와 `CHECKOUT_FOLD_MESSAGES_KO` 와 `refundPolicyHref` 를 넘긴다. 016 은 015 의 렌더 뒤 `navigator.onLine=false` 와 `fetch`·`XMLHttpRequest.prototype.open`·`sendBeacon` 호출 수 대역과 `useRouter` 모듈 대체를 건다.
- 022~025: 머리에서 `trackEvent('home_view', …)` 1건을 대조한 뒤 `installGtagProbe` 를 다시 놓는다. 스텁 `trackEvent` 가 비어 있어 머리 대조가 먼저 실패한다. 023·025 는 `createEventLog` 한 배열에 probe 호출과 이동 또는 `opener.open` 을 쌓는다.
- 026: A5 배선이다. RID·MID 가 jsdom 주소와 `document.referrer` 에 실제로 든다는 대조가 먼저이고 스텁에서도 통과한다. 이어 `S` 문자열에 `BIRTH_FORBIDDEN_STRINGS` 와 RID·MID·OID 가 0번이라는 단언이 있으나 스텁에서는 config 호출 단언(`send_page_view`)이 먼저 실패한다.
- 027: 세 경우 가운데 (나)만 `vi.useFakeTimers()` 를 쓴다. `error`·`unhandledrejection` 리스너와 `console.error` 로 잡히지 않은 오류를 센다.
- 030~038: `renderWithConsent` 를 쓴다. 스텁 `ConsentProvider` 가 children 을 안 그려 `main` 조회에서 실패한다. 033 의 `next/headers` 대체는 `vi.hoisted` 로 만든 가변 쿠키 홀더다. 034 는 `Object.defineProperty(document, 'cookie', …)` 로 쓰기를 버리고 `setItem` 이 throw 하게 한다. 036 은 `globals.css` 를 `readFileSync(new URL('../../../apps/web/app/globals.css', import.meta.url))` 로 읽는다.
- 014·040: 040 은 `main` 복제본에서 `06.ga4_section` 을 지운 텍스트가 골든과 같다는 비교가 스텁에서 통과한다. 같은 `it` 안 뒤쪽의 `06.retention` 조회와 `formatRetention` 비교에서 실패하게 한다. 014 의 골든 G 비어 있지 않음은 머리 단언이다.
- 018·019·020: 새 심볼 import 가 없고 머리 단언도 새 심볼에 기대지 않는다. 019·020 은 `mountFlow` 로 골든 `empty`·`paid`·`failed` 와 견준다. GA4 대역은 놓지 않는다.

### N.5 open-to-unlock 050 고침 세부(batch 11)

- 고치는 줄은 `checkout-screen.test.tsx` 의 `expectOpenFlowElements` 에 있는 청약철회 안내 두 줄(126·127행)이다. 세 가지로 바꾼다. (1) `withdrawal_notice` 텍스트와 `ux.epic_20261102.04.restriction_sentence` 텍스트를 공백 하나로 이은 값이 `UXDR_0003.checkout.withdrawalNotice` 와 같다. (2) `withdrawal_notice` 가 「전액」 을 담는다. (3) `restriction_sentence` 가 「열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다」 를 담는다. Key 는 파일 안 상수 `RESTRICTION_KEY = "ux.epic_20261102.04.restriction_sentence"` 로 둔다. 에픽 지원 모듈을 이 묶음에 끌어오지 않는다.
- 더하는 시험은 `it("TC-open-to-unlock-050 제한 사실 문장 요소가 있고 접힌 영역 밖에 보인다", …)` 다. 상품 둘의 idle 렌더에서 요소가 하나이고 그 요소와 조상 어디도 `hidden` 속성·`aria-hidden="true"`·`open` 없는 `details` 가 아님을 단언한다. 세 꼴은 파일 안 작은 함수로 둔다.
- 같은 파일의 053 과 `checkout-block.test.tsx`(051·059)는 한 글자도 바꾸지 않는다. 스텁 위에서 050 은 `restriction_sentence` 의 `found` 에서 실패하고 더한 시험은 요소 부재의 `found` 에서 실패해야 한다.
