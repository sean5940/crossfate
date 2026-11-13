<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: draft
epic-key: epic-20261104
task-id: TASK-6
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-6.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 모든 화면을 잇는 통합 흐름으로 남은 합니다체·83건 문장을 닫고 이벤트 묶음·GA4 차단 동작을 확인하며 불러오는 중 표시, 대비·첫 화면 검사 스크립트, 배포 체크리스트를 둔다

## 판정 요약

- 만드는 것: (가) `PageLoadingIndicator` 몸체와 초대·궁합·결제 둘의 `loading.tsx` 그리고 결과 로딩의 Key 위치 정리. (나) 시험 도움 `streamRouteForTest` 구현과 `screenTextForTest` 보강. (다) 남은 합쇼체 한 칸. (라) 대비·첫 화면 검사 몸체와 픽스처 시드 스크립트. (마) `deploy-checklist.md` 와 그 형식 시험. 이벤트 코드는 고치지 않는다. batch 는 9개이고 화면 batch 는 1·2 다.
- 지금 판정할 것: 아래 1~6번이다. 1·2번은 task V 와 다르게 가는 결정이고 3~6번은 근거 없이 기본값으로 정한 결정이다.
  1. TC-043 세 번째 시험(결제 버튼 누름의 `purchase_button_click` 이 「결제 대행 대역 호출」 보다 먼저)은 코드로 통과시키지 않고 QA 시험 수정으로 넘긴다. 시험은 `paymentAdapter().prepare` 를 대역으로 두고 `{ ok: false }` 로 답한다. 코드는 준비가 실패하면 결제창을 열지 않으므로 이벤트가 나갈 자리가 없다. 이벤트를 누름 시점으로 옮기면 `purchase_button_click` 의 시점이 바뀐다. brief 5.11 은 「누르면 지금처럼」 이라 했고 `context/TASK-1.md` 35줄은 「ADR-0024 `openCheckoutWithTracking` 그대로」 라 했다. TC 원문 전제는 「결제창 여는 쪽은 결제 대행 대역」 이다. 코드를 바꾸는 쪽이 원문과 어긋나므로 V3 가 이 PR 안에서 다 서지 않는다.
  2. TC-030 의 마지막 위반(`apps/web/i18n/open-step-checkout.json` ko `openStepContract.deliveryMethod`)은 값을 해요체로 고친다. 이 칸은 ko 영수증이 `RECEIPT_DELIVERY_METHOD_KO` 로 옮겨 간 뒤 화면에 안 그려진다. 다만 앞 에픽 인수 시험 `integration_test/acceptance/open-to-unlock/support/ux-copy.ts` 가 옛 글(`UXDR_0003.contract.deliveryMethod`)을 정본으로 단언해 그 시험들이 red 가 된다. 허용 목록에 넣거나 문장 목록에서 빼는 길은 TC-030 네 번째 시험(옛 판 글만 허용)과 「화면 문장 전체」 정의에 어긋나 택하지 않았다. 앞 에픽 시험 수정은 QA 몫이라 요청 후보로 올린다.
  3. TC-031 결제 화면 행은 `screenTextForTest('checkout')` 가 `HAEYO_EDITION_LIVE_AT` 한 시간 뒤 시각으로 그리게 한다. 지금 시각이면 법 고지 옛 판이 서 있어(2026-12-31 전) 옛 글 「환불해 드립니다」(83건 A20)가 늘 보인다. TC 원문은 시각을 말하지 않아 이 해석은 근거 없는 기본값이다(TASK-4 impl 리스크 5 가 이 시각을 이 task 가 정한다고 적었다).
  4. 결과 불러오는 중 표시는 Key·문구를 그대로 두고 `role="status"` 와 `01.loading_indicator` 를 같은 요소로 맞춘다(안쪽 `role` 요소에 결과 Key 를 달고 바깥 요소에 `02.page_loading` 을 단다). TC-046 이 Key 요소 자체의 `role` 을 요구하고 task 2절 「건드리면 회귀」 는 Key·문구를 말한다. 앞 에픽 `TC-result-expectation-gap-023` 은 두 모양을 다 받는다. 비인수 시험 `ResultLoadingIndicator.test.tsx` 한 케이스(Key 단언)는 같이 고친다.
  5. `SITE_THEMES` 를 `["dark"]` 에서 `["light"]` 로 바꾼다. 지금 사이트는 밝은 파스텔 한 벌이다(`globals.css` 의 `color-scheme: light`. 다크 분기 없음). ADR-0029 2.10 도 「다크가 없으면 `['light']`」 라고 한다. 옛 값을 단언하는 비인수 시험 `adr-0029-exports.test.ts` 한 줄을 같이 고친다.
  6. task 2절에 없는 파일을 더한다. `screenTextForTest` 보강(TASK-5 가 이 task 몫으로 남긴 TC-031 막힘), 클라이언트 래퍼 `ScreenLoadingIndicator.tsx`(문구 고르는 일을 `loading.tsx` 셋이 되풀이하지 않게), 체크리스트 형식 시험. 모두 `apps/web/**` 안이다.
- 남은 위험: (가) 시험을 못 돌려 실패 8건의 원인은 코드 읽기로 추정했다(1절 표의 확신도). (나) `@axe-core/playwright` 가 없어 대비 검사를 돌릴 수 없고 PR 은 draft 로 끝난다. (다) 무인 환경에서 개발 서버와 Chromium 으로 세 스크립트를 돌릴 수 있는지 모른다. V5 의 `device` 준비는 `device` 만 받은 몫이다. (라) 1·2번 때문에 V3 한 건과 앞 에픽 인수 시험 일부가 PR 뒤 CIC-0002 에서 red 다(머지 기준 아님). (마) brief 「UX 요지」 와 다르게 가는 배치는 없다. DESIGN.md 사본 한 줄이 5.11 과 충돌하는 것은 N절에 적었다. (바) `verify_gate_mapping.py` 는 `GATE_MAPPING=skipped`(형식 밖)다. task 파일의 V 줄이 `V1 [static]:` 꼴이라 스크립트가 V 항목을 못 읽었다. 통과로 세지 않고 4절을 손으로 대조했다. V1~V5 가 모두 있고 게이트 칸은 static·integration·widget·unit·device 뿐이며 `out-of-scope` 행은 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `@axe-core/playwright` 개발 의존성 | 사람(루트 `package.json`·lockfile) | `corepack pnpm add -D -w @axe-core/playwright` 를 사람이 돌려 lockfile 과 함께 epic root 에 넣는다. 그 전에는 `contrast-audit.ts` 가 종료 코드 2 와 안내 한 줄로 끝나 TC-047 과 배포 전 확인 6 이 막힌다. PR 은 draft 로 두고 needs_human 으로 끝낸다 |
| TC-043 세 번째 시험이 계획 원문과 다름 | QA(`task6-events.test.tsx` 소유) | 결제 대행 대역을 결제창 여는 쪽(`PaymentWindowOpener`)에 두거나 `prepare` 가 성공을 돌려주게 하고 순서 기준을 「결제창 열기 전」 으로 고친다 |
| 영수증 제공 방법 옛 글을 정본으로 단언하는 앞 에픽 인수 시험 | QA(`open-to-unlock/support/ux-copy.ts` 소유) | `UXDR_0003.contract.deliveryMethod` 를 해요체 새 글로 바꾼다 |
| 세 검사 스크립트의 실제 실행 결과 | 개발 서버와 Chromium 이 되는 장비(S5 사람) | 무인 환경에서 못 돌리면 PR 본문에 까닭을 적는다. 서명은 S5 의 device TC-003·047 이 받는다 |

## 1. 가정·전제

- A1. 영향 파일 경로는 이 worktree 에서 Read·Grep 으로 확인했다(신규는 표에 신규로 적음). base `origin/epic/epic-20261104` 에 TASK-0m·1~5 가 머지돼 있다. 결제·초대·궁합 로딩 문구(`checkout.loading`·`invite.loading`·`match.loading`)와 `epicUxKey` 와 이벤트 다섯 정의와 결과·궁합 화면이 이미 있다.
- A2. 시험은 직접 돌리지 못했다. 메인이 base 에서 돌린 결과(17건 중 8건 실패. TC-046 궁합 첫 조각에 `07.loading_indicator` 없음. TC-043 `purchase_button_click` 0건)와 코드 읽기로 원인을 가렸다. 확신도가 확정이 아닌 행은 batch 시작 때 해당 시험을 한 번 돌려 닫는다.
- A3. 불러오는 중 표시의 컨테이너는 라우트 세그먼트의 `loading.tsx`(Suspense 대체)다. 모달·바텀시트·화면 안 펼침은 데이터가 오기 전에는 그 화면 자체가 없어 둘 곳이 없다. ADR-0029 2.11 도 `loading.tsx` 를 못 박았다.
- A4. `PageLoadingIndicator` 는 prop `{ uxKey, label }` 만 받는다(`adr-0029-exports.test.ts` 가 이름을 고정). 한 요소에 `role="status"`·`data-ux-key`·문구를 함께 두고 안에 `LoadingOrbit`(`LoadingScreen.tsx` 가 내보내는 네 점. 색은 `var(--color-gold)` 토큰)을 둔다. 전체 덮개(`LoadingScreen` 의 `fixed inset-0`)나 자리표시 줄은 두지 않는다. brief 5절이 「유형 이름·그림·결제 안내 카드의 자리표시를 두지 않는다」 고 했다.
- A5. `loading.tsx` 는 `params` 를 받지 못한다. 그래서 결제·초대·궁합은 `ScreenLoadingIndicator`(클라이언트. `useParams().locale`)가 사전 JSON 을 직접 읽어 문구를 고른다. 전 로캘 사전이 브라우저 번들로 가는 `i18n/messages` 는 쓰지 않는다(`result-layout/messages.ts` 머리 주석과 같은 이유). 로캘이 없거나 사전에 없으면 한국어다. 문구 출처는 `epic-20261104-checkout.json`(`checkout.loading`)과 `epic-20261104-forms.json`(`invite.loading`)과 `epic-20261104-result.json`(`match.loading`)이다.
- A6. `streamRouteForTest` 는 `withI18nProvider(locale, <Suspense fallback={<Loading/>}><Late/></Suspense>)` 를 `renderToReadableStream` 으로 읽는다. `Late` 는 `storeDelayMs` 만큼 기다린 뒤 route 의 실제 화면 요소(`resultPageElement`·`checkoutPageElement`·`invitePageElement`·`lockedMatchPageElement`)를 낸다. `firstChunkHtml` 은 늦은 데이터가 풀리기 전에 나온 모든 조각을 이은 글이고 `firstChunkAtMs` 는 첫 조각의 시각이며 `fullHtml` 은 끝까지 읽은 글이다. `async` 컴포넌트가 막히면 `use(promise)` 로 바꾼다. 결제 route 는 상품 칸이 없다. `subjectId` 가 궁합이면 `match-deep` 아니면 `luck-deep` 로 가른다(`lib/store.ts` 의 `getMatch` 로 조회).
- A7. 검사 도구는 평 node 로 읽는 파일이다(`haeyo-check.ts` 와 같은 꼴). `playwright` 는 루트 개발 의존성이고 `@axe-core/playwright` 는 없다. 둘 다 `await import(이름 변수)` 로 불러 `typecheck`·`lint` 가 해석 실패로 red 가 되지 않게 한다(`apps/web/tsconfig.json` 이 `**/*.ts` 를 모두 본다). 순수 계산(위반 수 모으기·종료 코드·뷰포트 안 판정·주소 자리표시 채우기)은 따로 뽑아 단위 시험으로 받고 브라우저를 띄우는 부분은 시험하지 않는다.
- A8. 시드 스크립트는 `apps/web/.data/store.json`(gitignore 53줄)에 쓴다. 결과는 앱이 쓰는 저장 함수(`lib/store.ts` 의 `saveReading`·`saveMatch`)와 구매 기록과 `getGroupStore().createGroup` 을 거쳐 만들고 JSON 을 손으로 짜지 않는다. 입력은 인수 시험 support 의 P1·P2(`integration_test/acceptance/epic-20261104/support/fixtures.ts` 37·39줄)와 같은 값이다. 시험은 임시 디렉터리에서 돌고 `.data/` 는 커밋하지 않는다.
- A9. 체크리스트의 항목·칸 원문은 `context/TASK-6.md` 6절(배포 전 확인 1~8·배포·배포 뒤 확인·판 넘어감·감시·롤백)과 7절(꼴)이다. 항목은 열셋이다: 11/10 결제 판정 끝 / 앞 에픽 운영 열림 / GA4 속성 설정 / 지난 4주 조회 수 / 배포할 커밋의 시험 근거 / 대비·첫 화면 검사 / 유형 그림 32장 / 법 고지 새 판 liveAt / 운영 배포(D) / 배포 뒤 확인 / 판 넘어감 확인 / 판정 기간 감시(H) / 롤백. 칸은 항목마다 상태(확인됨 | 해당 없음 | 미확인)와 확인 시각(오프셋이 붙은 ISO 8601)과 근거다. 이 task 는 모든 상태를 「미확인」 으로 쓰고 근거 칸에는 무엇을 적을지 안내만 둔다.

실패 8건의 원인(코드 읽기). 구현이 고칠 곳이 기본이고 시험이 계획 원문과 다르면 따로 표시한다.

| # | 시험 | 원인과 확신도 | 고칠 곳 | 구분 |
|---|---|---|---|---|
| 1~5 | TC-046 다섯(결과·luck-deep 결제·match-deep 결제·초대·궁합) | 공통(확정): `streamRouteForTest` 가 스텁이라 첫 조각 HTML 이 빈 글이다(`screens.ts` 143~152줄). 결과(확정): Key 요소(`ResultLoadingIndicator.tsx` 30줄)에 `role` 이 없고 `role="status"` 는 안쪽 `02.page_loading` 요소에 있다. 결제 둘(확정): `checkout/loading.tsx` 가 없고 `PageLoadingIndicator` 는 빈 Fragment 다. 초대·궁합(확정): `loading.tsx` 가 `LoadingScreen`(Key `03.page_loading` 과 사전의 단계 문구)을 그린다 | batch 1·2·3 | 구현 |
| 6 | TC-043 세 번째(`purchase_button_click` 이 결제 대행 호출보다 먼저) | 확정에 가까움: 대역 `prepare` 가 `{ ok: false }` 를 돌려 `unlock.ts` 70줄이 `payUnavailable` 로 끝낸다. 이벤트는 `CheckoutPayFlow.tsx` 106~109줄이 결제창 열기 직전에만 보낸다. 이 흐름에서는 0건이다. 이벤트가 결제창 열기 전에 나가는 것은 앞 에픽 정의 그대로다(`checkout-pay-flow-tracking.test.tsx` 가 고정) | 고칠 구현 없음 | QA 시험 수정 후보 |
| 7 | TC-030 세 번째(허용 목록 밖 위반 0) | 확정: `open-step-checkout.json` 12줄 `openStepContract.deliveryMethod` 의 「열립니다」「시작됩니다」 2건이다. 문장 목록은 `.ko` 전체를 모으고 허용 목록은 `openStepCheckout.*` 네 칸뿐이다. `receipt.ts` 99줄은 ko 에서 `RECEIPT_DELIVERY_METHOD_KO` 를 쓰므로 화면에는 안 나온다. 다른 출처는 `니다\|니까\|십시오` 를 Grep 해 0건임을 봤다(`i18n/ko/*`·`epic-20261104-*`·메시지 `.ts`·narrate ko 사전) | batch 4 | 구현(값). 앞 에픽 인수 시험 수정 요청 동반 |
| 8 | TC-031(83건) | 추정(메인 보고에 이름이 없어 여덟째로 센 것): `screenTextForTest` 가 세 곳에서 막힌다. 홈은 페이지의 `await connection()`(`app/[locale]/page.tsx` 55줄)이 요청 범위 밖이라 던진다(`next/dist/server/request/connection.js` 132줄. TASK-5 기록과 같음. 확정). 그룹 행 넷(D5·E7·F6·G9)은 route 도 `subjectId` 도 없어 `screens.ts` 107줄이 던지고 그룹 화면은 `FORTUNE_CALENDAR_PHASES` 가 없으면 `notFound()` 다(확정). 결제 행은 옛 판이 서 있어 A20 「환불해 드립니다」 가 보인다(확정). 83건 `before` 를 Grep 한 결과 비시험 소스에 남은 글은 A20 과 E2(`ko/ui.json` 133줄 `result.title`. 닉네임이 있는 P1 결과 화면에는 안 그려진다)뿐이었다. 짧은 `before`(A17 「맞다」 등)는 Grep 으로 못 가려 실행에서 닫는다 | batch 5 | 구현(시험 도움) |

통과로 읽은 아홉 건은 TC-030 견본·목록 구성·허용 목록 항목과 TC-043 첫째·둘째와 TC-044 셋과 TC-045 하나다. 이벤트 다섯의 이름·허용 값·`invite` 주소 가림(`events.ts` 102줄)이 이미 들어 있고 `checkout_view` 는 `SaleCheckoutForm` 169줄 한 곳에서만 나가기 때문이다. 실행으로 닫지는 못했다. 실패 8건이 위 여덟이 아니면 그 시험을 batch 9 에서 따로 본다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/common/PageLoadingIndicator.tsx` | 수정 | 스텁(빈 Fragment)에 네 점·한 줄 문구·`role="status"`·Key 를 한 요소에 둔다. prop 모양 그대로 | read |
| `apps/web/components/common/ScreenLoadingIndicator.tsx` | 신규 | `useParams` 로 로캘을 읽어 결제·초대·궁합 문구를 사전 JSON 에서 골라 `PageLoadingIndicator` 에 넘긴다 | read |
| `apps/web/components/common/__tests__/PageLoadingIndicator.test.tsx` | 신규 | `role`·Key 가 같은 요소 / 문구 / 영어 로캘 / 모르는 로캘은 한국어 / 데이터 prop 없음 | read |
| `apps/web/app/[locale]/invite/[id]/loading.tsx` | 수정 | `LoadingScreen`·`03.page_loading` 을 `06.loading_indicator`·「초대를 불러오고 있어요」 로 | read |
| `apps/web/app/[locale]/match/[id]/loading.tsx` | 수정 | 같은 방식으로 `07.loading_indicator`·「궁합을 불러오고 있어요」 | read |
| `apps/web/app/[locale]/result/[id]/checkout/loading.tsx` | 신규 | luck-deep 결제 화면 `04.loading_indicator`·「결제 화면을 준비하고 있어요」 | read |
| `apps/web/app/[locale]/match/[id]/checkout/loading.tsx` | 신규 | match-deep 결제 화면. 같은 Key·문구 | read |
| `apps/web/components/result-layout/ResultLoadingIndicator.tsx` | 수정 | 안쪽 `role="status"` 요소에 `01.loading_indicator` 를 달고 바깥 요소에 `02.page_loading` 을 단다. 문구·자리표시는 그대로 | read |
| `apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx` | 수정 | 마지막 케이스(진행 문구 요소의 Key 단언)만 새 Key 자리로. 나머지 다섯 케이스는 그대로 | read |
| `apps/web/test-support/epic-20261104/screens.ts` | 수정 | `streamRouteForTest` 구현(batch 3). `screenTextForTest` 의 홈·그룹·결제 시각 보강(batch 5) | read |
| `apps/web/i18n/open-step-checkout.json` | 수정 | ko `openStepContract.deliveryMethod` 를 해요체로. 값은 `RECEIPT_DELIVERY_METHOD_KO`(`lib/receipt.ts` 32줄)와 같은 뜻 | read |
| `apps/web/scripts/qa/contrast-audit.ts` | 수정 | `AUDIT_SCREENS`·`SITE_THEMES`·`auditContrast`·`main` 몸체. Playwright·axe 동적 import | read |
| `apps/web/scripts/qa/__tests__/contrast-audit.test.ts` | 신규 | 위반 수 모으기 / 종료 코드 / 주소 자리표시 채우기 / 화면 목록이 아홉 화면을 덮는지 | read |
| `apps/web/test-support/__tests__/adr-0029-exports.test.ts` | 수정 | `SITE_THEMES` 단언 한 줄(284행 근처)을 `["light"]` 로 | read |
| `apps/web/scripts/qa/first-view-check.ts` | 수정 | `checkFirstView`·`main` 몸체. `scrollY` 와 Key 요소 상자의 뷰포트 안 판정 | read |
| `apps/web/scripts/qa/__tests__/first-view-check.test.ts` | 신규 | 뷰포트 안 판정 경계(0·너비·높이 끝) | read |
| `apps/web/scripts/qa/seed-fixtures.ts` | 신규 | P1·P2 결과 / P1 초대 / 잠긴 궁합 / 열기 전 구매 / 그룹 하나를 개발 서버 저장소에 넣고 아이디를 JSON 으로 낸다 | read |
| `apps/web/scripts/qa/__tests__/seed-fixtures.test.ts` | 신규 | 임시 디렉터리에 넣어 결과 둘·궁합 하나·구매 하나·그룹 하나가 생기고 아이디가 JSON 에 담기는지 | read |
| `.planning/epics/epic-20261104/deploy-checklist.md` | 신규 | ADR-0030 6절 꼴 열셋 항목. 상태는 모두 「미확인」 | read |
| `apps/web/scripts/qa/__tests__/deploy-checklist.test.ts` | 신규 | 열셋 항목 이름·칸 셋·상태 값 범위를 읽어 단언 | read |

읽기만 한 파일: `lib/copy/haeyo.ts`(문장 목록·허용 목록)·`lib/receipt.ts`·`components/open-step/legal-editions.ts`·`lib/analytics/events.ts`·`lib/analytics/client.ts`·`components/global-launch/CheckoutPayFlow.tsx`·`components/premium/SaleCheckoutForm.tsx`·`scripts/ops/dump-selection.ts`·인수 시험 셋(`task6-copy-all`·`task6-loading`·`task6-events`)과 그 support.

**손대지 말 것**: 인수 시험 경로와 그 support(QA 소유). `CheckoutPayFlow.tsx`·`client.ts`·`events.ts`(판정 1). `LoadingScreen.tsx`(BirthForm·Paywall 이 계속 쓴다. `LoadingOrbit` export 만 가져다 쓴다). `lib/copy/haeyo.ts` 의 허용 목록(옛 판 글만. 판정 2). 결과 `loading.tsx` 의 Key 값과 문구. 앞 task 들이 green 으로 만든 TC. `packages/narrate/**` 와 `selection-base.json`(아래 조건부). 운영 빌드에 스크립트와 시험 도움이 들지 않게 `app/`·`components/` 에서 `scripts/qa`·`test-support` 를 import 하지 않는다.

**조건부 파일**: `packages/narrate/**` 는 지금 읽기 기준 고칠 문장이 없다(ko 사전에서 `니다\|니까\|십시오` 0건). batch 4 의 `haeyo-check.ts` 출력에 narrate 출처 줄이 나오면 그 사전을 고치고 같은 PR 에서 골든을 다시 뽑는다: `corepack pnpm exec node apps/web/scripts/ops/dump-selection.ts --out apps/web/server/results/__fixtures__/selection-base.json`. 스크립트가 `baseCommit` 칸에 `git rev-parse HEAD` 를 쓰므로 그 칸만 달라진다. 확인은 `corepack pnpm test apps/web/server/results` 와 `test/acceptance/epic-20261104/task4-selection-golden.test.ts`(문장 밖 칸 차이 0)로 한다. 이 경우 `packages/narrate/**` 와 `selection-base.json` 이 영향 파일이 되므로 N절에 적는다.

## 3. Commit 로드맵

화면 batch 는 1·2 다. 로딩은 개발 서버에서 지연을 낼 수 없으므로 `ui-quality.md` 5절의 「로딩 상태를 띄워 봤다」 는 batch 3 뒤의 첫 조각 HTML(375·1280 두 폭의 정적 렌더)을 PR 본문에 붙여 갈음한다. `--only` 는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104 --only <시험 파일 경로>` 꼴이다(파일 단위).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | [화면] 불러오는 중 표시 부품과 초대·궁합 `loading.tsx` | `apps/web/components/common/PageLoadingIndicator.tsx`, `apps/web/components/common/ScreenLoadingIndicator.tsx`, `apps/web/components/common/__tests__/PageLoadingIndicator.test.tsx`, `apps/web/app/[locale]/invite/[id]/loading.tsx`, `apps/web/app/[locale]/match/[id]/loading.tsx` | 화면 동작 판정(`role="status"` 와 Key 가 같은 요소 / 문구가 로캘에 따라 갈림 / 모르는 로캘은 한국어)을 새로 쓴다. 새 시험은 `PageLoadingIndicator.test.tsx`(widget). `--only` 로 그 시험과 `apps/web/test-support/__tests__/adr-0029-exports.test.ts` |
| 2 | [화면] 결제 화면 로딩 둘과 결과 로딩의 Key·role 맞춤 | `apps/web/app/[locale]/result/[id]/checkout/loading.tsx`, `apps/web/app/[locale]/match/[id]/checkout/loading.tsx`, `apps/web/components/result-layout/ResultLoadingIndicator.tsx`, `apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx` | 화면 동작 판정(결과 Key 요소가 `role="status"`)을 고친다. 고친 시험은 `ResultLoadingIndicator.test.tsx` 의 Key 케이스. `--only` 로 그 시험과 `PageLoadingIndicator.test.tsx` 와 앞 에픽 `test/acceptance/result-expectation-gap/loading-indicator.test.tsx`(두 모양 허용이라 green 유지를 확인) |
| 3 | 시험 도움 `streamRouteForTest`(시험 도움. 화면 아님) | `apps/web/test-support/epic-20261104/screens.ts` | 도움 코드라 단위 시험을 쓰지 않는다. 판정은 TC-046 이 받는다. `--only integration_test/acceptance/epic-20261104/task6-loading.test.ts`(다섯 건 통과 기대)와 `adr-0029-exports.test.ts`. 이어 첫 조각 HTML 을 PR 본문 화면 확인용으로 모은다 |
| 4 | 남은 합쇼체 한 칸(문구. 화면에 안 그려지는 값) | `apps/web/i18n/open-step-checkout.json` | 결함 종류를 새로 쓰지 않는다(값만 바뀐다). `--only` 로 `integration_test/acceptance/epic-20261104/task6-copy-all.test.ts`(TC-030 네 건 통과 기대. TC-031 은 batch 5 뒤)와 `apps/web/components/open-step/__tests__/checkout-messages.test.ts`와 `apps/web/lib/__tests__/receipt.test.ts`와 `apps/web/lib/copy/__tests__/haeyo.test.ts`와 `apps/web/scripts/qa/__tests__/haeyo-check.test.ts`. static: `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 종료 코드 0 |
| 5 | 시험 도움 `screenTextForTest` 보강(시험 도움. 화면 아님) | `apps/web/test-support/epic-20261104/screens.ts` | 도움 코드라 단위 시험을 쓰지 않는다. 판정은 TC-031 이 받는다. `--only` 로 `task6-copy-all.test.ts`(다섯 건 통과 기대)와 `integration_test/acceptance/epic-20261104/task5-result.test.ts`(`screenTextForTest('type')` 경로가 안 바뀐 것을 확인)와 `adr-0029-exports.test.ts` |
| 6 | 대비 검사 도구와 `SITE_THEMES` | `apps/web/scripts/qa/contrast-audit.ts`, `apps/web/scripts/qa/__tests__/contrast-audit.test.ts`, `apps/web/test-support/__tests__/adr-0029-exports.test.ts` | 결함 종류 둘을 새로 쓴다. null 빈값(위반 0 이면 종료 0 / 미달이 있으면 1 / 패키지 없음이면 2)과 판정 순서(화면 주소 자리표시를 채운 뒤 점검). 새 시험은 `contrast-audit.test.ts` 고친 시험은 `adr-0029-exports.test.ts`. `--only` 로 둘 |
| 7 | 첫 화면 검사 도구 | `apps/web/scripts/qa/first-view-check.ts`, `apps/web/scripts/qa/__tests__/first-view-check.test.ts` | 경계값을 새로 쓴다(Key 요소 상자가 뷰포트 끝 0·너비·높이에 닿을 때와 1px 넘을 때). 새 시험은 `first-view-check.test.ts`. `--only` 로 그 시험과 `adr-0029-exports.test.ts` |
| 8 | 픽스처 시드 스크립트 | `apps/web/scripts/qa/seed-fixtures.ts`, `apps/web/scripts/qa/__tests__/seed-fixtures.test.ts` | null 빈값(이미 있는 저장소에 두 번 넣어도 겹치지 않는 아이디를 낸다)을 새로 쓴다. 새 시험은 `seed-fixtures.test.ts`(임시 디렉터리). `--only` 로 그 시험 |
| 9 | 배포 체크리스트와 마무리 검증 | `.planning/epics/epic-20261104/deploy-checklist.md`, `apps/web/scripts/qa/__tests__/deploy-checklist.test.ts` | 새 시험은 `deploy-checklist.test.ts`(null 빈값. 열셋 항목마다 칸 셋이 비지 않고 상태가 「미확인」). 마무리: 래퍼 전체 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` 로 V1 을 보고 인수 묶음 `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 로 V3·V4 를 본다. 실패는 TC 이름과 까닭을 PR 본문에 적고 `needs_human` 사유에 axe 줄을 둔다 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 9 | static | 래퍼 전체(설치·단위 시험·타입 검사·린트·빌드). batch 1~8 의 시험이 모두 들어간 뒤 한 번 돈다. 새 `scripts/qa` 파일이 동적 import 라 타입 검사·린트에서 안 걸리는지와 빌드 산출물에 스크립트·시험 도움이 안 드는지 함께 본다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |
| V2 | 1, 2, 3, 4, 5 | integration | `task6-loading.test.ts`(TC-046 다섯: 첫 조각 1000ms 미만 / Key 요소 `role="status"` 와 글 / 데이터 없음 / `fullHtml` 에 본문 Key)와 `task6-copy-all.test.ts`(TC-030 네 건과 TC-031 한 건) | `corepack pnpm test integration_test/acceptance/epic-20261104/task6-` 에서 TC-epic-20261104-030·031·046 이 통과한다(해요체 위반 0, 83건 그대로 보이는 행 0, 불러오는 중 1초 안). |
| V2 | 1, 2 | widget | `PageLoadingIndicator.test.tsx`(Key·`role` 같은 요소 / 문구 / en / 모르는 로캘)와 `ResultLoadingIndicator.test.tsx`(Key 위치) | `corepack pnpm test integration_test/acceptance/epic-20261104/task6-` 에서 TC-epic-20261104-030·031·046 이 통과한다(해요체 위반 0, 83건 그대로 보이는 행 0, 불러오는 중 1초 안). |
| V3 | 9 | widget | `task6-events.test.tsx` 일곱 건. 이 task 가 이벤트 코드를 안 바꾸므로 통과 여부만 확인한다. TC-043 세 번째 시험은 QA 수정 전에는 red 로 남고 PR 본문과 N절에 기록한다(판정 1) | `corepack pnpm test test/acceptance/epic-20261104/task6-` 에서 TC-epic-20261104-043·044·045 가 통과한다(`checkout_view` 는 결제 화면에서만, 새 이벤트 매개변수·식별자 없음·거부 0건, GA4 차단 때 동작 그대로). |
| V4 | 9 | integration | `integration_test/acceptance/epic-20261104` 전체. 실패가 있으면 TC 와 까닭을 PR 본문에 적는다 | `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 에서 이 에픽 자동 TC 42개가 모두 통과한다(통합 흐름 확인. 실패가 있으면 그 TC 와 까닭을 PR 본문에 적는다). |
| V4 | 9 | widget | `test/acceptance/epic-20261104` 전체(골든 TC 포함) | `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 에서 이 에픽 자동 TC 42개가 모두 통과한다(통합 흐름 확인. 실패가 있으면 그 TC 와 까닭을 PR 본문에 적는다). |
| V5 | 4, 9 | static | `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 종료 코드 0(batch 4 가 닫고 batch 9 가 다시 본다). 체크리스트 형식은 `deploy-checklist.test.ts` 가 받는다 | `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 가 종료 코드 0 이다. `.planning/epics/epic-20261104/deploy-checklist.md` 에 ADR-0030 6절 항목 열셋이 모두 있고 각 항목에 상태·확인 시각·근거 칸이 있다. device_manual TC-epic-20261104-003·034·047·048 의 서명 준비로 PR 본문에 두 검사 스크립트와 시드 스크립트의 실행 명령, 이 PR 커밋에서 한 번 돌린 결과(돌릴 수 없으면 그 까닭)를 적는다. |
| V5 | 6, 7, 8 | unit | `contrast-audit.test.ts`·`first-view-check.test.ts`·`seed-fixtures.test.ts`. 세 스크립트의 순수 계산과 시드 결과를 단언한다 | `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 가 종료 코드 0 이다. `.planning/epics/epic-20261104/deploy-checklist.md` 에 ADR-0030 6절 항목 열셋이 모두 있고 각 항목에 상태·확인 시각·근거 칸이 있다. device_manual TC-epic-20261104-003·034·047·048 의 서명 준비로 PR 본문에 두 검사 스크립트와 시드 스크립트의 실행 명령, 이 PR 커밋에서 한 번 돌린 결과(돌릴 수 없으면 그 까닭)를 적는다. |
| V5 | 6, 7, 8, 9 | device | 측정 절차: 개발 서버를 `FORTUNE_CALENDAR_PHASES=week,year,group` 로 띄우고 `corepack pnpm exec node apps/web/scripts/qa/seed-fixtures.ts` 로 시드한 뒤 `corepack pnpm exec node apps/web/scripts/qa/contrast-audit.ts` 와 `first-view-check.ts` 를 돌린다. 기록: `.planning/epics/epic-20261104/measurements/YYYY-MM-DD-qa-scripts.md` 와 PR 본문. 돌릴 수 없으면 까닭을 적는다. 서명은 S5 의 TC-003·034·047 이 받는다. TC-048 은 `phase: post_deploy` 라 체크리스트 「판정 기간 감시(H)」 칸이 근거 자리다 | `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 가 종료 코드 0 이다. `.planning/epics/epic-20261104/deploy-checklist.md` 에 ADR-0030 6절 항목 열셋이 모두 있고 각 항목에 상태·확인 시각·근거 칸이 있다. device_manual TC-epic-20261104-003·034·047·048 의 서명 준비로 PR 본문에 두 검사 스크립트와 시드 스크립트의 실행 명령, 이 PR 커밋에서 한 번 돌린 결과(돌릴 수 없으면 그 까닭)를 적는다. |

## 5. 리스크·트레이드오프

- 리스크 1(원인이 추정): TC-031 의 세 막힘과 TC-043 의 원인은 읽기로 가렸다. 대응은 batch 3·5 첫 실행에서 실패 메시지의 칸 이름을 1절 표와 대조하고 어긋나면 N절에 적는 것이다. 메인이 닫을 확인 명령은 N절에 있다.
- 리스크 2(공용 심볼 fan-in): graphify skip 사유는 worktree 에 `.planning/graphify-out/graph.json` 이 없다는 것이다(`get_neighbors` 가 graph.json not found). 대신 Grep 으로 셌다. `screenTextForTest`·`streamRouteForTest` 호출처는 시험 파일 셋과 `adr-0029-exports.test.ts` 뿐이다(시그니처 불변). `PageLoadingIndicator` 는 호출처가 없다(스텁). `LoadingOrbit` 은 3개 파일이 쓰고 이번에 한 곳이 늘며 export 는 안 바뀐다(대조군으로 센 값). `ResultLoadingIndicator` 는 결과 `loading.tsx` 한 곳과 시험이 부르고 props 모양은 그대로다.
- 리스크 3(스트리밍 대역): Fizz 는 첫 조각을 여러 덩어리로 나눠 낼 수 있다. 첫 번째 `read()` 만 첫 조각으로 보면 로딩 Key 가 뒤 덩어리에 있을 수 있다. 그래서 첫 조각을 늦은 데이터가 풀리기 전의 모든 덩어리로 정의한다(A6).
- 리스크 4(홈 `connection()` 우회): 시험 도움이 `vi.doMock("@/node_modules/next/server.js", …)` 로 `connection` 만 비운 뒤 홈 페이지를 동적 import 하는 것을 먼저 시도한다(다른 인수 시험들이 같은 경로로 `vi.mock` 한다). 모듈 캐시 때문에 안 먹으면 `vi.resetModules()` 를 더한다. 둘 다 안 되면 batch 5 를 멈추고 N절에 적은 뒤 사람 결정을 받는다. 운영 페이지의 `connection()` 호출은 고치지 않는다.
- 리스크 5(그룹 행): 그룹 화면은 `FORTUNE_CALENDAR_PHASES` 가 비면 `notFound()` 다. `screenTextForTest('group')` 는 호출 동안만 그 환경 값을 `group` 으로 두고 `finally` 에서 되돌린다. `vi.stubEnv` 대신 `process.env` 를 직접 저장·복원해 다른 시험의 stub 을 지우지 않는다. route 가 없으면 `fixtureDb()` 의 첫 결과로 `getGroupStore().createGroup` 그룹을 만들고 쿠키 없이 그리므로 들어오기 화면(`JoinForm`)이 나온다. 멤버 화면 문장(83건 D5·E7)은 소스에 `before` 글이 남지 않은 것을 Grep 으로 닫았다.
- 리스크 6(옛 시험 영향): 판정 2 로 앞 에픽 인수 시험(`expectContractMessagesMatchUxdr` 를 부르는 open-to-unlock 시험들)이 PR 뒤 CIC-0002 에서 red 가 된다. TASK-4 6.1 이 같은 구조로 처리했다. 판정 1 의 TC-043 도 같다. 비인수 시험 `checkout-messages.test.ts` 와 `receipt.test.ts` 는 ko 값이 아니라 칸 존재와 영어만 본다.
- 리스크 7(번들·개인정보): `app/`·`components/` 가 `scripts/qa`·`test-support` 를 import 하지 않아 `next build` 산출물에 안 든다(V1 빌드로 확인). `.data/` 에는 생년월일이 있으므로 커밋하지 않고 시험은 임시 디렉터리만 쓴다. 체크리스트와 PR 본문에 측정 ID 값을 적지 않는다.
- 리스크 8(`SITE_THEMES`): 호출처가 `contrast-audit.ts` 와 `adr-0029-exports.test.ts` 둘뿐이라 영향이 작다.
- 트레이드오프: `ScreenLoadingIndicator` 한 파일이 늘어난다. 대신 `loading.tsx` 셋이 `useParams` 와 사전 선택을 되풀이하지 않고 문구를 고르는 곳이 한 군데가 된다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2(widget) 충족 · widget `apps/web/components/common/__tests__/PageLoadingIndicator.test.tsx` 6건 green, `adr-0029-exports.test.ts` green. V2(integration) 미충족(not-yet) · integration `task6-loading.test.ts` 5건 red — 다섯 모두 86줄 「첫 조각의 로딩 표시 … expected null」 에서 멈춤. `streamRouteForTest` 가 스텁(`screens.ts` 150~151줄, 빈 글 반환)이라 batch 3 이 닫는다. 래퍼 전체 `GATE_VERIFY_RESULT=green checks=5` | skip: worktree 에 `.planning/graphify-out/graph.json` 없음(MCP 도 worktree 에서 막힘). `PageLoadingIndicator` 는 prop 모양 `{ uxKey, label }` 그대로이고 호출처는 이번에 만든 `ScreenLoadingIndicator` 한 곳. `ScreenLoadingIndicator` 는 신규 export(호출처 `loading.tsx` 넷) | 판별자 1: `PageLoadingIndicator` 몸체를 빈 Fragment 로 되돌림 → `PageLoadingIndicator.test.tsx` 6건 모두 red(`Unable to find role="status"`). 판별자 2: `Object.hasOwn(labels, locale)` 검사를 빼고 `labels[locale]` 로 되돌림(복구 뒤 grep 1건) → 「사전에 없는 값이면 한국어 문구」 1건만 red(`expected '' to be '궁합을 불러오고 있어요'`), 나머지 5건 green. 복구 뒤 6건 green | 테스트: `apps/web/components/common/__tests__/PageLoadingIndicator.test.tsx` ← V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 4<br>테스트 이름: 제목 4개(it.each 1개 포함) 대조, 「status 요소가 그 화면 문구를 읽어 준다」 → 「status 요소에 그 화면 문구가 나온다」<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V2·결함 종류 대응. 계획의 「데이터 prop 없음」 케이스는 타입 모양이라 동작 판정이 아니어서 쓰지 않았다(prop 이름은 `adr-0029-exports.test.ts` 가 고정)<br>모킹: `next/navigation` `useParams` 1개(상한 안)<br>주석 문체: 직역·의인화·자리 0건(제목 1건은 위에서 고침) |
| 2 | V2(widget) 충족 · widget `apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx` 6건 green, `PageLoadingIndicator.test.tsx` green, 앞 에픽 `test/acceptance/result-expectation-gap/loading-indicator.test.tsx` green(두 모양 허용 그대로). V2(integration) 미충족(not-yet) · 결과·결제 두 행도 batch 1 행과 같은 스텁 지점에서 red. 결제 `loading.tsx` 둘과 결과 Key 요소의 `role` 은 들어갔고 첫 조각 HTML 은 batch 3 뒤에 나온다 | skip: graph.json 없음. `ResultLoadingIndicator` props 그대로(호출처 결과 `loading.tsx` 와 시험). Key 두 값만 요소를 맞바꿈 | 판별자: `role="status" data-ux-key={resultUxKey` grep 1건. 두 Key 를 옛 요소로 되돌림 → 「결과 불러오는 중 Key 는 진행 문구가 든 status 요소에 붙는다」 red(`expected 'ux.global_launch.02.page_loading' to be 'ux.result_expectation_gap.01.loading_…'`). 복구 뒤 green | 테스트: `apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx` ← V2 — 고친 케이스 1개 / 화면 동작 1(나머지 5건 손대지 않음)<br>테스트 이름: 고친 제목 1개 대조, 「진행 문구를 읽어 주는 status 요소」 → 「진행 문구가 든 status 요소」<br>케이스 판단: 시나리오 1개 = 케이스 1개, V2·화면 동작 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2(integration) 충족 · integration `task6-loading.test.ts` 5건 green(결과·luck-deep 결제·match-deep 결제·초대·궁합. 첫 조각 1000ms 미만 / Key 요소 role·글 / 데이터 유출 없음 / `fullHtml` 에 본문 Key). `adr-0029-exports.test.ts` green. 래퍼 `GATE_PARTIAL_RESULT=green`. 첫 조각 HTML 의 375·1280 두 폭 정적 렌더 확인은 이 환경에서 안 했다(PR 본문 몫) | skip: graph.json 없음(MCP 도 worktree 에서 막힘). `streamRouteForTest` 는 시그니처 불변이고 호출처는 시험 파일 `task6-loading.test.ts` 한 곳(Grep) | 판별자: `<html>`·`<body>` 로 감싼 부분. 처음 구현에서 감싸지 않았을 때 5건 모두 red(`첫 조각이 나온 시각: expected 2016.8 to be less than 1000` 꼴. 2013~2024ms). `<html>` 이 없으면 React 19.2 가 문서 머리가 늦은 본문에 있을 수 있다고 보고 본문이 끝날 때까지 첫 조각을 안 낸다(`flushCompletedQueues` 의 `completedPreambleSegments === null` 반환). 감싼 뒤 5건 green | 테스트: 미작성 — 시험 도움 코드(`test-support`)라 단위 시험을 두지 않는다(impl 3절 batch 3). 판정은 인수 시험 TC-046 이 받는다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V5(static) 충족 · `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 맨 명령 출력 「화면 문장 1933개 위반 0개」(오류 없이 끝남). integration `task6-copy-all.test.ts` TC-030 네 건 green. `checkout-messages.test.ts`·`receipt.test.ts`·`haeyo.test.ts`·`haeyo-check.test.ts` green | skip: JSON 값 한 칸만 바꿨고 export 심볼 변경 없음 | 판별자: ko `openStepContract.deliveryMethod` 값. 옛 글(합쇼체 두 문장)로 되돌림 → TC-030 「허용 목록을 뺀 화면 문장에 합쇼체 끝맺음이 0건이다」 red(`open-step-checkout.json:openStepContract.deliveryMethod` 의 `립니다` 와 `됩니다` 2건). 복구 뒤 green | 테스트: 미작성 — 값 한 칸만 바뀌고 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 판정은 인수 시험 TC-030 이 받는다<br>주석 문체: 주석·시험 이름을 추가·수정하지 않음(JSON 값 한 칸). 새 값은 `RECEIPT_DELIVERY_METHOD_KO` 와 같은 뜻의 해요체이고 연결어미 뒤 쉼표를 뺐다 |
| 5 | V2(integration) 충족 · integration `task6-copy-all.test.ts` 5건 green(TC-030 넷 + TC-031 83건 화면에 그대로 보이는 행 0). `task5-result.test.ts`·`task6-loading.test.ts`·`adr-0029-exports.test.ts` 와 함께 돌려 green. 래퍼 전체 `GATE_VERIFY_RESULT=green checks=5`(첫 회차의 `sale-checkout-form.test.tsx` 1건은 단독 재실행에서 통과한 병렬 부하 실패) | skip: graph.json 없음. `screenTextForTest` 시그니처 불변이고 호출처는 시험 파일(`task6-copy-all`·`task5-result` 등)과 `adr-0029-exports.test.ts` | 판별자: 결제 행의 `now`(법 고지 새 판 시각 한 시간 뒤). 인자를 빼고 지금 시각으로 되돌림 → TC-031 red(`지적된 문장이 그대로 보이는 행 id: expected [ 'A20' ] to deeply equal []`). 복구 뒤 green. 홈(`connection()`)과 그룹 행은 구현 전 base 에서 `connection was called outside a request scope` 와 route 없음으로 던져 red 였다 | 테스트: 미작성 — 시험 도움 코드(`test-support`)라 단위 시험을 두지 않는다(impl 3절 batch 5). 판정은 인수 시험 TC-031 이 받는다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md` 와 `~/.ai-config/references/ui-quality.md`. Next 16 코드를 쓰기 전에 `apps/web/node_modules/next/dist/docs/` 의 해당 안내(`loading.tsx` 규약)를 먼저 읽는다.
- 메인이 실패 8건을 닫는 확인 명령(시험 이름이 칸 이름으로 나온다): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104 --only integration_test/acceptance/epic-20261104/task6-copy-all.test.ts --only integration_test/acceptance/epic-20261104/task6-loading.test.ts --only test/acceptance/epic-20261104/task6-events.test.tsx`. 출력이 잘리면 파일 하나씩 부른다.
- 골든 출처 값(체크리스트 근거 칸 안내에 쓴다): `test/acceptance/epic-20261104/__golden__` 의 `checkout-request.json`·`checkout-status.json`·`form-fields.json`·`form-errors.json`·`sales-off.json`·`selection-base.before.json` 여섯의 `source_commit` 이 모두 `7eb590993818c204759a955237370c9e41740fcd` 이고 `selection-base.before.json` 의 `baseCommit` 은 `3bb78658fa9c3be9df4037008d1269176c3657e7` 이다. 기준 파일 경로 상수는 `CHECKOUT_REQUEST_BASELINE_PATH`(`test-support/epic-20261104/checkout.ts`)와 `FORM_FIELD_BASELINE_PATH`(`forms.ts`)다. 이 커밋이 epic root 가 갈라진 main 커밋인지는 `git merge-base origin/main origin/epic/epic-20261104` 와 견주라고 안내하고 상태는 「미확인」 으로 둔다. `HAEYO_EDITION_LIVE_AT` 자리값은 `2026-12-31T23:00:00+09:00`(`legal-editions.ts` 25줄)이고 실제 값은 배포 PR 이 정한다. 스크립트 실행 명령은 V5 device 행과 같다.
- 체크리스트 근거 칸 안내의 원문은 `context/TASK-6.md` 7절 코드 블록(항목마다 적을 값)이다. 확인 시각은 「미확인」 일 때 비워 두되 칸 머리는 둔다. 항목 이름 열셋은 A9 와 글자까지 같게 쓴다(시험이 이름으로 찾는다).
- brief 5.13 DESIGN.md 사본 679줄은 「결제 화면만 꾸밈 없이 `~습니다`」 라고 쓰지만 5.11 과 ADR-0029·TC-030 은 새 판 결제 화면을 해요체로 정했다. 이 문서는 5.11 과 TC 를 따른다. DESIGN.md 사본은 원문이라 고치지 않는다.
- QA 시험 수정 요청 후보 둘. (1) `test/acceptance/epic-20261104/task6-events.test.tsx` TC-043 세 번째 시험의 결제 대행 대역 자리와 순서 기준. (2) `integration_test/acceptance/open-to-unlock/support/ux-copy.ts` 의 `UXDR_0003.contract.deliveryMethod` 와 그것을 부르는 시험(`expectContractMessagesMatchUxdr`. `test/acceptance/open-to-unlock/contract-screen.test.tsx` 에 값 단언이 있으면 함께).
- needs_human 사유(task 3절 원문): 「`corepack pnpm add -D -w @axe-core/playwright` 를 사람이 돌린다」. batch 6 은 동적 import 로 몸체를 쓰고 의존성이 없으면 종료 코드 2 와 이 안내를 낸다. 의존성이 들어온 뒤의 `@axe-core/playwright` 호출 모양은 추측으로 채우지 않고 설치된 타입 정의로 확인한다.
