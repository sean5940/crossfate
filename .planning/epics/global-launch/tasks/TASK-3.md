<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-3
deps: [TASK-0m, TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-006, REQ-global-launch-011, REQ-global-launch-019, REQ-global-launch-020, REQ-global-launch-023]
tested-by: [TC-global-launch-011, TC-global-launch-020]
decided-by: [ADR-0012, ADR-0013]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-3-85fec899ad0a
---

# TASK-3: 판매 제안 순수 함수와 결제 시작 서버 함수가 접속 갈래·화면 언어로 가격·통화·채널을 정하고 EU·영국과 빈 엑심베이 키를 구매 기록 전에 결과 코드로 거절한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0012 2절 「판매 제안」 표·「영어판 스위치」·「결제 시작」과 6절 `sale-offer.ts`·`start-checkout.ts`·`checkout-start-outcome.ts`, ADR-0013 2절 「금액 단위」·「채널 키」·「결제 요청 값」과 6절 `channel.ts`·`portone-config.ts`·`checkout-params.ts`(원문 `context/TASK-0a.md` 2·3절). REQ-global-launch-006·011·019·020·023, Q-global-launch-19 답 "국내는 그대로".
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 해외 판매 접속과 나라 모름 en 의 결제 시작이 엑심베이 채널 USD 199 요청을 내고, 한국 접속과 나라 모름 ko 는 이 에픽 전 국내 채널·KRW 그대로이며, EU·영국 접속은 구매 기록·결제 요청 없이 `sale_unavailable`, 엑심베이 키가 비면 `channel_unavailable` 로 거절된다. 스위치가 꺼지면 모두 이 에픽 전 동작이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/global-launch/sale-offer.ts`: `USD_PRICE_MINOR`, `domesticPriceKrw`(기존 상품 가격표 하나에서 읽는다. 숫자를 새로 적지 않는다), `saleContextFor`, `resolveSaleOffer`(2절 표), `formatPriceLine`, `formatKrwDigits`(`Intl` 없이).
  - `apps/web/server/global-launch/access-country-source.ts` 의 `getSaleContext`(TASK-1 이 둔 위임이 `isGlobalLaunchEnabled()` 를 넘기는지 확인).
  - `apps/web/server/global-launch/start-checkout.ts`: 2절 순서 1~6, `deps` 기본값(`getPurchaseStore()`·`getPortOneConfig()`·`crypto.randomUUID`)과 요청 시점에만 `getPortOneConfig` 부르기.
  - `apps/web/server/payment/channel.ts`·`portone-config.ts`·`checkout-params.ts`: 6절 그대로. 국내 채널 키 환경 값은 기존 `PORTONE_CHANNEL_KEY`(S4a 확인, `apps/web/lib/payment/config.ts`)이고 기존 설정 읽기와 한 곳으로 모은다. 국내 요청 칸은 이 에픽 전 `CheckoutForm` 이 보내던 값을 그대로 옮긴다.
  - `apps/web/app/actions.ts` 의 `unlockReport`: 결제를 시작할 때 `startCheckout(…, await getSaleContext(locale))` 를 부르고 `rejected` 면 `{ error, rejectCode }`, `ready` 면 기존 `{ checkout }` 자리. `FormState.rejectCode?`.
  - `apps/web/components/global-launch/checkout-start-outcome.ts`: `checkoutStartOutcomeOf`·`checkoutStartOutcomeOfResult`.
  - 시험 진입점 `startCheckoutForTest`(`sale-screens.tsx`)의 몸체.
- 명시적 제외 (non-goals): 결제 화면·안내 자리 렌더(TASK-9·10), 결제 확인(TASK-4), 환불(TASK-5), 포트원 브라우저 SDK 연결(TASK-10). 이 에픽 전 국내 가격·국내 채널 요청 값 바꾸기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 국내 결제 시작과 결제창 요청 값(payment-launch·open-to-unlock 결제 테스트), `apps/web/lib/__tests__/paymentConfig.test.ts`, 빌드·정적 생성 중 채널 키 없이 서는 것(ADR-0015 7절 전제 a).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`classifyAccess`·`normalizeCountry`·`getSaleContext` 자리), TASK-2(`createPending`·`MemoryPurchaseStore.all`)
- 외부 자원·결정: 포트원 V2 USD `totalAmount` 단위와 엑심베이 `customer` 필수 칸은 TASK-0a 대응표 값을 따른다. 단위가 최소 단위가 아니면 `toPortOneAmount`·`fromPortOneAmount` 몸체만 바꾼다(ADR-0013 N절).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(011|020|033)"` 이 통과한다(US en·ko 두 상품 엑심베이 USD 199·`EN_US`/`KO_KR`, 38개 × en·ko × 두 상품 대소문자 152건 모두 `sale_unavailable` 이고 저장소 0행, 국내 키만 있는 설정과 `TEST_PORTONE_CONFIG_NO_EXIMBAY` 에서 KR·null ko 는 `ready` 이고 US·null en 은 throw 없이 `channel_unavailable`).
- [ ] V2 [static]: `corepack pnpm build` 를 `PORTONE_*` 환경 값 없이 돌려 종료 코드 0 이다(빌드·정적 생성이 `getPortOneConfig` 를 부르지 않는다, ADR-0015 7절 전제 a). `rg -n "getPortOneConfig\(" apps/web` 의 호출 자리가 모두 요청 처리 함수 안이라는 표가 PR 본문에 있다.
- [ ] V3 [static]: 기존 국내 결제 시작 테스트(`apps/web/lib/__tests__/` 의 결제 관련 파일)가 고침 없이 통과하고, 같은 상품의 `startCheckout` 국내 결과에서 `paymentId` 를 뺀 `checkout` 이 `globalLaunch: false` 결과와 같다는 단위 테스트가 CIC-0001 테스트 명령에서 통과한다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- 결제 시작 판정은 결제 화면을 그릴 때가 아니라 그 결제 시작 요청의 나라로 한다(ADR-0012 2절 2)). 화면 쪽 거절 표시는 TASK-10 이다.
- 국내 키가 비면 이 에픽 전처럼 throw 한다. 엑심베이 키만 비면 null 이다(Q-global-launch-19).

### 오케스트레이터 메모 (2026-10-29)

TC-global-launch-033 셋째 경우(엑심베이 키 없음 거절이 결제 화면 상태를 실패로 보냄)는 `checkoutPayReducer`(TASK-10 몫, 지금 스텁)가 채워져야 green 이다. TASK-10 이 이 task 뒤에 서므로 "green 이 되는 마지막 task" 규칙으로 TC-033 을 TASK-10 의 `tested-by` 로 옮겼다. 이 task 의 키 거절 동작은 TC-033 의 앞 두 경우가 그대로 본다.

### blocked 사유 (2026-10-29)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #228 · head 801b983 · tests: {"assigned": ["TC-global-launch-011", "TC-global-launch-020", "TC-global-launch-033"], "counts": {"TC-global-launch-011": {"run": 1, "skipped": 0}, "TC-global-launch-018": {"run": 1, "skipped": 0}, "TC-global-launch-020": {"run": 1, "skipped": 0}, "TC-global-launch-021": {"run": 3, "skipped": 0}, "TC-global-launch-022": {"run": 3, "skipped": 0}, "TC-global-launch-033": {"run": 3, "skipped": 0}}, "… · 검증: sdlc_task_verify (2026-10-29)

### blocked 사유 (2026-10-29)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #228 · head 85fec89 · tests: {"assigned": ["TC-global-launch-011", "TC-global-launch-020", "TC-global-launch-033"], "counts": {"TC-global-launch-011": {"run": 1, "skipped": 0}, "TC-global-launch-018": {"run": 1, "skipped": 0}, "TC-global-launch-020": {"run": 1, "skipped": 0}, "TC-global-launch-021": {"run": 3, "skipped": 0}, "TC-global-launch-022": {"run": 3, "skipped": 0}, "TC-global-launch-033": {"run": 3, "skipped": 0}}, "… · 검증: sdlc_task_verify (2026-10-29)
