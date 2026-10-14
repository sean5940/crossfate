<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-14
status: done
epic-key: open-to-unlock
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-0a-60e4476f45f0-r1
---

# TASK-0a: ADR 6절에 새로 든 공개 API 를 스텁으로 더하고 바뀐 타입을 기존 동작 그대로 맞추며 시험 진입점 몸체를 기존 화면에 묶는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-10-13 승인된 S3 설계(ADR-0001·0002·0003 새 판과 새 ADR-0004)의 6절 공개 API 시그니처. 이번 판 진입 웨이브의 인터페이스 스텁이다. 첫 판 스텁과 구현은 이미 main 에 있다(PR #55 등, N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b·0d)가 새 TC 18개와 관측이 바뀐 TC 를 구현 없이 스텁만 보고 import 해 컴파일할 수 있다. 구현 task(TASK-2·3·4·5·7·9)는 이름·인자·반환 꼴이 고정된 자리를 채우기만 한다. 시험 진입점(`checkoutScreenElement`·`contractScreenElement`·`refundPolicyPageElement`·`termsPageElement`·`payWithConsentChecked`)이 운영 경로와 같은 기존 화면·흐름을 그려 새 TC 가 실제 화면을 대상으로 red 가 된다. ADR 이 TASK-0a 에 맡긴 Source 대응이 한 곳에 적힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 모듈 스텁(`context/TASK-0a.md` 3절 경로 그대로): `apps/web/server/open-step/match-paid-items-source.ts`(`MatchCard`·`MatchPaidItems`·`MatchPaidItemsSource`·`getMatchPaidItemsSource`, `import 'server-only'`), `apps/web/components/open-step/MatchPaidItemsView.tsx`, `apps/web/components/open-step/checkout-messages.ts`, `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`, `apps/web/components/open-step/ContractDeliveryMethod.tsx`, `apps/web/components/open-step/legal-clause-messages.ts`, `apps/web/components/open-step/OpenStepClauseSentence.tsx`, `apps/web/components/open-step/refund-policy-page.tsx`, `apps/web/components/open-step/__tests__/premium-screens.tsx`, `apps/web/server/purchases/__tests__/consent-record.ts`.
  - 기존 모듈에 더하는 심볼: `report-content.ts` 의 `loadMatchPaidItems`(스텁, null)와 `MatchCard`·`MatchPaidItems` 타입 다시 내보내기, `messages.ts` 의 `OpenStepMessages.anyoneOpensNotice`·`MatchPaidItemsLabels`·`getMatchPaidItemsLabels`(스텁), `ux-key.ts` 의 `OpenStepElement` 새 값(`anyone_opens_notice`·`match_*`), `open-step-state.ts` 의 `paidItems` 칸, `report-view.ts` 의 `opened.paidItems`, `open-report.ts` 의 성공 결과 `paidItems`, `OpenStepReport`·`ReportArea` 의 `paidItemsLabels?` prop, `purchase-store.ts` 의 `OPEN_STEP_PURCHASE_COLUMNS`, `decide-refund.ts` 의 `refundWindowEndsAt`·`refundWindowLastSecond`(스텁)와 `RefundDecision` 의 `windowLastSecond`, `run-refund.ts` 의 `RefundRunResult.ranAt`, `apps/web/lib/__tests__/sqliteD1.ts` 의 `sqliteD1UpTo`·`tableColumns`.
  - 기존 동작 유지 규칙: 이미 구현된 함수의 반환에 새 칸을 더할 때는 지금 동작이 내는 값과 같은 뜻의 중립 값으로 채운다(`paidItems: null`, `windowLastSecond` 는 지금 `windowEndsAt` - 1000ms, `ranAt` 은 `deps.clock.now()`). 지금 동작을 바꾸지 않는다(판정 규칙·출력 줄·화면은 구현 task 몫). `REFUND_WINDOW_MS` 는 지우지 않는다(TASK-5 가 걷는다). 새 스텁 함수는 반환 타입의 기본값을 돌려준다(빈 문자열 칸의 메시지 객체, 빈 배열, `null`, `new Date(0)`, 빈 `report_area`·빈 Fragment 컴포넌트). 시그니처가 값까지 정한 상수(`OPEN_STEP_PURCHASE_COLUMNS`, `OPEN_STEP_RETIRED_PHRASES_KO`, `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO`, `REFUND_POLICY_SLUG = 'refund'`·`TERMS_SLUG = 'terms'`)만 그 값을 둔다. 메시지 상수(`OPEN_STEP_CHECKOUT_MESSAGES_KO`·`OPEN_STEP_CONTRACT_MESSAGES_KO`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`)와 `OPEN_STEP_MESSAGES_KO.anyoneOpensNotice` 는 빈 문자열로 둔다(문구는 구현 task 몫).
  - 시험 진입점 몸체(ADR-0003·0004 가 TASK-0a 에 맡긴 일): `checkoutScreenElement` 는 결과·궁합 페이지가 그리는 기존 `apps/web/components/Paywall.tsx`(안의 `components/premium/CheckoutForm.tsx`)를 운영과 같은 props·i18n 으로, `contractScreenElement` 는 기존 `components/premium/PurchaseReceipt.tsx` 를 운영과 같은 `fields`·`t` 로, `refundPolicyPageElement`·`termsPageElement` 는 legal `Page` 를 `REFUND_POLICY_SLUG`·`TERMS_SLUG` 로 await 해 그린다. 대기·실패 표시를 밖에서 고를 길이 없으면 `CheckoutForm` 에 시험용 초기 상태 prop 하나를 더한다(기본값이면 지금 표시와 같다). `payWithConsentChecked` 는 기존 결제 확인 칸 체크 시각 기록 경로(`apps/web/lib/payment/consent.ts`·`purchases.consented_at` 쪽)를 결제 대행사 대역으로 돌려 `ConsentRecordProbe` 를 돌려준다. `sqliteD1UpTo`·`tableColumns` 는 시그니처 주석대로 실제로 둔다(시험 대역이라 스텁이 아니다).
  - 약관 스텁 커밋: 세 스텁 `legal-clause-messages.ts`·`OpenStepClauseSentence.tsx`·`refund-policy-page.tsx` 는 ADR-0003 2절의 약관 파일이다. 약관 배포 가지(배포 순서 2)는 운영 main 커밋 R 위에 약관 커밋만 `git cherry-pick -x` 로 얹으므로, R 에 이 PR 이 없으면 이번 판 TASK-7 커밋을 얹기 전에 이 세 파일을 만드는 커밋도 따로 얹어야 한다. 그래서 세 파일은 이 PR 안에서 그 세 파일만 바꾸는 커밋 하나에 두고, 그 커밋은 이 PR 의 다른 커밋이 더하거나 바꾼 심볼을 import 하지 않는다(이 PR 전 main 에 있는 것만 쓴다). PR 은 squash 하지 않고 merge commit 으로 머지해 그 커밋이 main 에 그대로 남게 한다.
  - Source 대응 기록: `context/TASK-0a.md` 4.2 표의 행마다 다시 확인해 PR 본문 대응표에 적는다(기존 결제·계약 내용 화면 컴포넌트 경로와 운영 진입 경로, 대기·실패 표시 고르는 방법, `labelAs`·`valueAs`, 체크 시각 기록 경로와 표·칸, 두 slug, 약관 본문 위치와 다섯 문장 위치, `OPEN_STEP_RETIRED_PHRASES_KO`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO`·"결제가 끝나"·"결제와 동시에" 의 `apps/web/`·`packages/narrate/` 검색 결과, 세션 P 쿠키 이름·시험용 값과 `getReportAccess` 가 읽는 저장소, `getMatchPaidItemsLabels` 가 읽을 기존 사전 키와 기존 궁합 계산 결과 → `MatchPaidItems` 대응, 결제한 브라우저를 알아보는 장치 검색 결과, 궁합 opengraph 이미지가 `pre_open` 에서 점수를 그리는지).
- 명시적 제외 (non-goals): 어떤 새 동작 구현도 하지 않는다(누구나 열기 고지 문구·궁합 유료 항목 숨김·KST 날짜 단위 판정·결제 화면 문구·약관 문장은 구현 task). 결과·궁합 페이지·opengraph·서버 액션·결제 복귀 경로의 렌더 결과를 바꾸지 않는다. 메시지 사전(`apps/web/i18n/**`·`packages/narrate/src/locales/**`)에 문구를 넣지 않는다. 마이그레이션을 더하지 않는다. `package.json` 의존성을 더하지 않는다. 배포 체크리스트(TASK-8).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, main 에서 green 인 인수 TC 전부(첫 판 TC 37개 가운데 green 인 것), `corepack pnpm build`, 결제 화면·계약 내용 화면·약관 페이지의 지금 렌더, `scripts/ops/refund*.mjs` 와 TS 판의 대조 테스트.
- 회귀 예외(2026-10-13 PR #71 독립 검토 F1·F2): 새 필수 칸(`paidItems`·`anyoneOpensNotice`·`windowLastSecond`)을 더하면 기존 꼴을 통째로 대조하는 인수 TC(예: `ux-registry.ts` 의 여섯 칸 `toEqual`, `open-report-success.test.ts` 의 `toEqual({status, sections})`)와 `scripts/ops/refund-decision.test.mjs` 의 TS·mjs 대조가 깨진다. 필수 칸과 무회귀와 인수 테스트 잠금이 함께 설 수 없다. 그래서 이 둘은 회귀 예외로 둔다. 깨진 인수 TC 는 같은 진입 웨이브의 TASK-0b 가 새 꼴로 고친다. `refund-decision.test.mjs` 는 대조에서 새 칸만 빼는 줄을 이 PR 에서 고치고 스크립트 본문은 바꾸지 않는다. 결제 화면 시험 prop 을 `Paywall.tsx` 가 `CheckoutForm` 에 넘겨 주는 한 줄도 범위에 든다(기본값이면 지금 표시와 같다).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정:
  - 심볼 이름·인자·반환 꼴을 실제 배치에서 그대로 둘 수 없으면(예: 기존 결제 화면이 대기·실패 표시를 prop 하나로 고를 수 없어 보이는 표시를 바꿔야 함, 체크 시각 기록 경로가 결제 대행사 대역으로 돌 수 없음) 이 task 를 blocked 로 두고 ADR-0004 를 고치도록 상류로 돌린다(ADR-0001 N절 "그대로 둘 수 없으면 이 절을 먼저 고친다").
  - 지목된 문구가 다섯 요소 밖에서 나오면 S4b 다음 task 에 들어가기 전에 PO 질문으로 돌린다(ADR-0004 2절). S4a 검색에서는 다섯 요소 안에서만 나왔다(`context/TASK-0a.md` 4.2).

## 4. 검증 기준

- [ ] V1 [static]: `context/TASK-0a.md` 3절 가운데 이번 판에 새로 들거나 꼴이 바뀐 심볼(2절 첫째·둘째 줄의 목록)마다 `rg -n "export (async )?(function|const|type|interface|class|default|\{)[^\n]*\b<심볼>\b" apps/web` 출력이 그 경로에서 한 줄 이상 나오고 빠진 심볼 0개라는 표가 PR 본문에 있다. 인자 이름·개수·반환 꼴과 새 칸(`paidItems`·`anyoneOpensNotice`·`windowLastSecond`·`ranAt`)이 3절 원문과 같다.
- [ ] V2 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 테스트 수가 줄지 않았다(머지 전후 vitest 요약 줄의 통과 수를 PR 본문에 적는다).
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 전 main 과 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고, main 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다(기존 동작 무변경). 다만 2절 회귀 예외처럼 새 필수 칸을 기존 꼴로 통째로 대조해서만 깨지는 TC 는 예외다. 그 TC 이름과 깨진 대조 줄을 PR 본문 표에 적는다. 그 밖의 이유로 깨지는 TC 는 0개다.
- [ ] V4 [static]: `git diff main -- 'apps/web/app/**' 'apps/web/i18n/**' 'packages/narrate/**' 'scripts/ops/**' 'apps/web/migrations/**' package.json apps/web/package.json pnpm-lock.yaml` 이 `scripts/ops/refund-decision.test.mjs` 의 대조에서 새 칸만 빼는 변경(2절 회귀 예외) 말고는 비어 있다. `apps/web/components/premium/CheckoutForm.tsx` 를 바꿨다면 그 diff 가 기본값일 때 지금 표시와 같은 시험용 초기 상태 prop 하나뿐이다. 약관 스텁 커밋 하나에 대해 `git show --name-only --format= <그 커밋>` 이 `apps/web/components/open-step/{legal-clause-messages.ts,OpenStepClauseSentence.tsx,refund-policy-page.tsx}` 셋만 내고, `git log --format=%H main..HEAD -- <그 세 경로>` 가 그 커밋 하나만 낸다(다른 커밋은 세 파일을 건드리지 않는다). 이 PR 전 main 에서 딴 임시 가지에 그 커밋만 `git cherry-pick -x` 한 뒤 `corepack pnpm typecheck` 가 종료 코드 0 이다. 그 커밋 sha 와 "squash 하지 말고 merge commit 으로 머지" 를 PR 본문 첫 줄에 적는다.
- [ ] V5 [static]: 비인수 단위 테스트가 `sqliteD1UpTo(4)` 의 `purchases` 칸에 `OPEN_STEP_PURCHASE_COLUMNS` 셋이 없고 `sqliteD1()` 에는 있음을, `tableColumns` 가 `sqlite_` 로 시작하는 표와 이관 기록 표를 빼고 칸 이름을 정의 순서로 냄을, `payWithConsentChecked` 가 두 DB 에서 같은 `table`·`column`·`value` 를 냄을 확인하고 통과한다.
- [ ] V6 [static]: PR 본문 대응표에 `context/TASK-0a.md` 4.2 표의 행마다 정한 값과 검색 명령·출력이 있다. 권고와 다르게 정한 행은 이유를 적는다. 다섯 문장·지목된 문구 검색에서 다섯 요소·고친 네 자리 밖에서 나온 줄이 있으면 그 줄과 처리(PO·디자이너 질문 위치)를 적는다.

## N. Notes

- 스텁의 기본값은 새 TC 가 assertion 으로 실패하게 하는 값이어야 한다. 예외(throw)를 기본값으로 두면 TASK-0b 의 red-first 가 assertion 실패가 아닌 오류로 잡힌다.
- 시험 진입점과 `payWithConsentChecked`·`sqliteD1UpTo`·`tableColumns` 를 실제로 묶는 것은 ADR-0003·0004 가 TASK-0a 에 맡긴 일이다. 진입점이 빈 요소를 돌려주면 화면 전체 TC(050·052·053·060·062·063)가 지목된 문구가 남은 기존 화면을 보지 못한다. 그래서 진입점은 지금 화면을 그대로 그리고, 새 TC 는 새 Key·문구가 없어 assertion 으로 실패한다. TC-open-to-unlock-058 은 지금 동작(체크 시각 기록 무변경)을 보는 TC 라 이 task 뒤 green 일 수 있다. 2026-10-14 테스트 계획 새 판이 그 TC 링크 줄에 `baseline: green` 을 달아(ADR-0004 N절 2026-10-14 줄) TASK-0b red-first 가 그 green 을 받아 준다. 이 task 범위·V 는 바뀌지 않는다.
- 2026-10-13 S4a 반복 2: ADR-0003 2절 약관 배포 가지(Q-open-to-unlock-30 답)가 약관 task 커밋만 운영 main 위에 얹게 해서 약관 스텁 커밋을 따로 두는 규칙(2절, V4)을 더했다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-0a-2af8434bbc34`, 의존성·스텁 PR 은 main 에 머지됨). 승인된 설계가 새 심볼과 새 ADR-0004 를 더해 진입 웨이브를 다시 연다. 첫 판 범위(스텁 전부, 개발 의존성, `OPEN_STEP_GUARDED_ROUTES` 실제 목록, `purchase-store.ts` 머리 주석의 칸 대응)는 다시 하지 않는다. 첫 판의 blocked 기록(2026-10-11 의존성 커밋 규모 가드, 2026-10-12 `needs_human`·`ci_red`)은 그 판의 PR 에서 풀렸다.

### blocked 사유 (2026-10-13)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 인수 TC 10개 회귀를 받아들일지와 약관 두 문장 유지 여부를 사람이 정해야 함 (draft PR #71) · 세션 08de6bc2-4245-44d1-8132-db6f28cd0f75 · 기록: ultra_run_one (2026-10-13)

### blocked 사유 (2026-10-13)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #71 · head 7bcb40a · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "7ffe9b857dae8173f7818e3383d15feecc0bfe9fd4c1de55fdfb4311dfc8b443", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1"], "survivors": [], "verdict": "impossible"} · 검증: sdlc_task_verify (2026-10-13)

### blocked 사유 (2026-10-13)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #71 · head fba9646 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "302623d5548de1a45f6ec7d21166feca6f750ec7c743b7a2e4c73bae35692a91", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1"], "survivors": [], "verdict": "impossible"} · 검증: sdlc_task_verify (2026-10-13)
