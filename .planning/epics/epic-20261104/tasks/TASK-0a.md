<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0029, ADR-0030]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-4.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-0a-20787de8f655
---

# TASK-0a: ADR-0029 6절의 새 심볼을 타입 기본값 스텁으로 두고 공용 판정·분석 상수·지금 경로 픽스처는 실제로 채우며 copy-review-83.json 과 Source 대응표를 만든다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 ADR-0029 6절 공개 API 시그니처 전부(원문 사본 `context/TASK-0a.md` 2절). 이 에픽 진입 웨이브의 인터페이스 스텁이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0d·0b·0p·0q)가 테스트 계획의 자동 TC 42개를 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다. 구현 task 1~6 이 심볼 이름·인자·반환 꼴을 바꾸지 않고 몸체만 채운다. 여러 구현 task 의 TC 가 함께 쓰는 판정·픽스처는 이 task 에서 실제로 서서, 한 구현 task 만으로 그 TC 가 green 이 된다(`plan-qa-07`). ADR-0029 N절과 테스트 계획 N절 2 가 TASK-0a 에 맡긴 Source 사실이 한 표에 모인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 모듈(스텁): 6절의 새 파일 전부. `section-groups.ts`, `ResultHeader.tsx`, `NextActions.tsx`, `premium/{checkout-path.ts,PurchaseGuideCard.tsx,StickyBuyBar.tsx}`, `result-layout/luck-deep-checkout-target.ts`(지금 없다. 새로 만든다), `checkout/CheckoutScreen.tsx`, `open-step/legal-editions.ts`, `receipt/receipt-element.ts`, `forms/PrivacySummary.tsx`, `server/invite/invite-role.ts`, `invite/{InvitePageBody,SendLinkBox,InviteFormClient}.tsx`, `match/LockedMatchBody.tsx`, `common/PageLoadingIndicator.tsx`, `lib/design/{pastel-tokens,type-emblems}.ts`, `lib/copy/{haeyo,investment-advice}.ts`, `scripts/qa/{haeyo-check,contrast-audit,first-view-check}.ts`(인자를 읽고 종료 코드 1 로 끝나는 껍데기. Playwright·axe 를 import 하지 않는다).
  - 기존 모듈에 시그니처만 더함: `assemble.ts`(`PaidSlotContent`·`RESULT_BODY_CHILD_ORDER`·`resultTitle`·`typePagePath`, `ResultBodyModel` 새 칸, `assembleResultBody` 입력 새 칸. 새 칸은 ADR 2.9 대로 필수), `ResultBody.tsx`(새 props 를 받기만 함), `FoldedSectionList.tsx`(`groups` props 를 받아 지금 렌더를 그대로 냄, 이벤트 없음), `CheckoutOpenStepBlock.tsx`(선택 칸 `buyerFields`·`statusSlot` 을 받기만 함), `lib/receipt.ts`(`RECEIPT_WITHDRAWAL_KO`·`RECEIPT_DELIVERY_METHOD_KO` 빈 문자열), `ShareBar.tsx`(지금 자리 `apps/web/components/ShareBar.tsx` 에 `MatchShareBox`·`matchShareUrl`·타입을 더한다. 파일을 옮기지 않는다), `server/results/selection-snapshot.ts`(`diffSelectionSnapshots` 빈 배열). 새 필수 칸 때문에 깨지는 기존 운영 호출과 비인수 시험(`assemble.test.ts`·`ResultBody.test.tsx`·`result-page-element.test.ts` 등)은 같은 PR 에서 새 칸을 지금 동작과 같은 값으로 채우고 통째 비교는 단언하던 칸만 `toMatchObject` 로 바꾼다(ADR-0029 2.9, 기대값 불변).
  - 문구 자리: 6절 i18n 키는 구현 task 끼리 같은 파일을 고치지 않게 새 파일 넷에 둔다. `apps/web/i18n/epic-20261104-result.json`(resultSectionGroups·resultHeader·match.* 가운데 match.loading 포함 → TASK-5), `-checkout.json`(guideCard·checkout.loading → TASK-1), `-forms.json`(formPrivacy·invite.* 가운데 invite.loading 포함 → TASK-2). 값은 ko·en 모두 빈 문자열이다. 6절의 i18n 자리 `apps/web/i18n/<locale>/` 대신 이 세 파일을 쓰는 것은 병렬 task 의 같은 줄 충돌을 피하려는 배치이고 키 이름은 6절 그대로다(대응표에 적는다). 기존 키의 값은 이 task 가 바꾸지 않는다.
  - 시험 도움 모듈: `apps/web/test-support/epic-20261104.ts` 는 아래 다섯 모듈을 다시 내보내기만 하는 파일로 두고 이 task 뒤로 고치지 않는다. `test-support/epic-20261104/{fixtures,checkout,forms,match,screens}.ts`. 함수 몸체 주인은 2절 「스텁이 아닌 것」 과 각 구현 task 2절이 정한다.
  - `apps/web/test-support/copy-review-83.json`: `context/TASK-0a.md` 7절 규칙으로 83행을 만든다.
- 스텁 값 규칙: 함수는 타입 기본값(`''`·`0`·`false`·`null`·빈 배열·빈 객체)을 돌려준다. 컴포넌트는 `null`(Fragment 컴포넌트는 빈 Fragment)을 그린다. `resultSectionKeyOf` 는 throw 하지 않고 `'personality'` 를, `checkoutLegalEditionAt` 은 첫 판을, `consentEditionAt` 은 `'open-to-unlock'` 을, `roleOf` 는 `'guest'` 를 낸다. 시험 도움 스텁은 빈 Fragment·빈 문자열·`{ ok: false, errors: [] }` 꼴 기본값이다.
- ADR 이 값을 정한 상수(스텁이 아니다): `RESULT_SECTION_KEYS`(표 열하나 + 지금 Source 에 있는 그 밖 구획 키, 소문자·밑줄), `RESULT_SECTION_GROUP_ORDER`, `RESULT_SECTION_GROUP_OF`(UX-epic-20261104-03 1-1절 표, 더한 키는 `more`), `RESULT_BODY_CHILD_ORDER`, `CHECKOUT_BLOCK_ORDER`, `PASTEL_TOKENS`, `INVESTMENT_ASSET_TERMS`, `FIRST_VIEW_SIZES`, `HAEYO_EDITION_LIVE_AT`(오프셋 붙은 미래 ISO 8601 자리값 `2026-12-31T23:00:00+09:00`. 배포 PR 이 정한다, ADR-0030 2절 확인 8), `CHECKOUT_LEGAL_EDITIONS`(`open-to-unlock` 판은 두 상품 모두 `OPEN_STEP_CHECKOUT_MESSAGES_KO` 이고 `liveAt` 은 ADR-0003 배포 체크리스트의 「새 코드가 선 시각」. `haeyo-2026` 판 messages 는 `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO` 를 가리키고 그 상수는 빈 문자열 메시지로 둔다), `COPY_REVIEW_83_PATH`·`CHECKOUT_REQUEST_BASELINE_PATH`(`test/acceptance/epic-20261104/__golden__/checkout-request.json`)·`FORM_FIELD_BASELINE_PATH`(`…/__golden__/form-fields.json`)·`TYPE_EMBLEM_MANIFEST_PATH`·`SITE_THEMES`(지금 사이트 테마 목록).
- 스텁이 아닌 것(여러 구현 task 의 TC 가 파일 머리·픽스처로 함께 써서 실제로 둔다):
  - `lib/analytics/events.ts` 전부: `AnalyticsEventParamMap` 새 다섯, `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES`·`ANALYTICS_EVENT_PARAM_VALUES` 의 ADR 값, `sanitizeEventParams` 의 이벤트별 값 표 우선, `sanitizePageUrl` 의 `invite` 조각. 테스트 계획 1절 「GA4 대역」 의 머리 단언(`trackEvent('result_section_open', { section: 'love' })` 1건)을 TASK-2·5·6 TC 파일이 모두 쓰기 때문이다.
  - `checkout/boxed.ts` 의 `isBoxedElement`·`boxedNesting`(TASK-1·2 TC 가 함께 쓰는 판정).
  - 지금 경로 그대로인 픽스처(`fixtures.ts`): `seedInviteForTest`, `seedPurchaseForTest`, `readConsentCheckedAtForTest`, `formFieldNames`, `loadCopyReview83`, `submitCheckoutForTest`(지금 `unlockReport` 경로와 결제 대행 대역), `submitBirthFormForTest`·`submitInviteFormForTest`(지금 제출 처리기를 그 form 의 FormData 로 부르고 `view` 는 지금 페이지를 다시 그린 것. 지금 초대 처리기가 redirect 하면 그 redirect 주소를 `outcome.path` 로 읽는다). 잠긴 궁합·산 결과 픽스처(테스트 계획 1절)가 TASK-1·5 TC 에 모두 쓰이기 때문이다.
- Source 대응 기록: `context/TASK-0a.md` 3절·5절·6절의 행마다 epic root 에서 확인한 값과 검색 명령·출력을 PR 본문 대응표와 구현 문서에 적는다. 같은 표에 `LEGAL_NOTICE_PAIRS_KO` 에 넣을 `keep` 후보(지금 판 문장에서 뽑은 제한 대상·조건·기한 구절, 두 판 글에 글자 그대로 있는 것만)를 적는다. `keep` 상수 자체는 TASK-1 이 채운다.
- 명시적 제외 (non-goals): 화면 마크업·순서·문구·이벤트 보내기 동작 바꾸기(TASK-1~6), 기존 문구 키 값 바꾸기(TASK-4), 유형 그림(TASK-3), `package.json` 의존성, `.github/**`, `test/acceptance/**`·`integration_test/acceptance/**`, Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, ADR-0019 골든 시험과 문체 시험, epic root 의 앞 에픽 인수 테스트 전부, `corepack pnpm build`, 결과·결제·초대·궁합 페이지 마크업(TC-epic-20261104-020·021·026·027·033 이 `baseline: green` 이다).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 심볼 이름·인자·반환 꼴을 그대로 둘 수 없는 Source 사정이 나오면 그 심볼을 적고 이 task 를 blocked 로 두어 S3 ADR 로 돌린다. 디렉터리만 다른 것(`ShareBar.tsx` 등)은 실제 자리에 두고 대응표에 적는다. 초대 기록에 만든 결과 아이디 칸이 없으면 대응표에 적고 INDEX N절 상류 확인 요청 2 를 연다(이 task 는 막지 않는다).

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다).
- [ ] V2 [static]: ADR-0029 6절의 export 이름마다 `rg -n "export (type|interface|const|function|async function)[^;]*\b<이름>\b" apps/web` 가 한 줄 이상을 낸 표가 PR 본문에 있고 빠진 이름이 0개다. 2절 「ADR 이 값을 정한 상수」 의 값이 `context/TASK-0a.md` 2절 원문과 같다.
- [ ] V3 [static]: 2절 「스텁이 아닌 것」 을 보는 단위 시험이 `apps/web/lib/analytics/__tests__/`·`apps/web/components/checkout/__tests__/`·`apps/web/test-support/__tests__/` 에 있고 통과한다. 확인하는 것: `sanitizeEventParams('result_section_open', { section: 'love' })` 가 `{ section: 'love' }`, `('result_section_view', { section: 'love' })` 가 null, `('match_share_click', { state: 'locked', method: 'fax' })` 가 null, `sanitizePageUrl` 이 `/invite/<id>` 의 아이디를 지운다, `isBoxedElement` 가 `class="border rounded"`·`class="bg-card"`·`style="border:1px solid"` 에 참이고 `class="border-0"`·`class="bg-transparent"`·class 없음에 거짓이다, `seedInviteForTest` 로 만든 초대에 `submitInviteFormForTest({ store: 'ok' })` 를 부르면 `outcome.ok` 가 true·`created` 가 1 이고 `store: 'fail'` 이면 `created` 가 0 이다, `submitCheckoutForTest` 가 동의 칸을 채우면 대역 요청 1건·비우면 0건이다, `loadCopyReview83()` 가 83행이고 `id` 가 서로 다르며 `before` 가 비지 않았다.
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다.
- [ ] V5 [static]: PR 본문 대응표에 `context/TASK-0a.md` 3절·5절·6절 행마다 확인한 값과 검색 명령·출력, `keep` 후보 목록, copy-review-83.json 의 G 묶음 행마다 고른 `before` 와 까닭이 있다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`(2절 제외 목록 밖)와 이 task 의 구현 문서 `.planning/epics/epic-20261104/impl/TASK-0a.md` 밖의 경로를 내지 않는다.

## N. Notes

- 스텁 기본값은 TASK-0b·0p·0q 의 TC 가 assertion 으로 실패하게 하는 값이다. ADR 이 정한 상수 말고는 기대값을 넣지 않는다. 문구 키 값이 빈 문자열이라 테스트 계획 1절 「문구」 머리 단언(운영 상수 = 화면 명세 글)이 실패한다.
- 스텁이 아닌 셋(분석 상수와 이벤트별 값 표, 상자 판정, 지금 경로 픽스처)은 여러 구현 task 의 TC 가 파일 머리와 픽스처로 함께 쓴다. 이것을 한 구현 task 에 두면 다른 task 의 TC 가 그 task 없이는 green 이 될 수 없다(`plan-qa-07`). 셋 모두 ADR 이 값이나 「지금 경로 그대로」 를 정했고 화면 동작을 바꾸지 않는다. 이 셋 때문에 green 이 되는 TC 는 없다(각 TC 는 화면·컴포넌트 스텁에서 실패한다). `baseline: green` TC 다섯(020·021·026·027·033)은 이 픽스처와 지금 화면으로 green 일 수 있고 그래도 된다(테스트 계획 N절 9).
- ADR N절의 「TASK-0a 가 이 절에 적는다」 는 Product ADR 에 쓰라는 뜻이지만 S4b 는 Product 를 쓰지 못한다. 대응표는 PR 본문과 구현 문서에 남기고 ADR N절로 옮기는 일은 PO·사람 몫이다(INDEX N절 상류 확인 요청 1).
- 이 task 가 지우는 옛 Key 는 없다. 옛 Key `ux.result_expectation_gap.01.paid_checkout_entry` 는 TASK-5 가 결과 화면에서 걷는다.
