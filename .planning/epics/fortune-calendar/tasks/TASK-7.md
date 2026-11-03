<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-24
status: done
epic-key: fortune-calendar
task-id: TASK-7
deps: [TASK-0m, TASK-3, TASK-5, TASK-6, TASK-20]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-004, REQ-fortune-calendar-005, REQ-fortune-calendar-006, REQ-fortune-calendar-012, REQ-fortune-calendar-018, REQ-fortune-calendar-042, NFR-fortune-calendar-02, UX-fortune-calendar-02, UX-fortune-calendar-04]
tested-by: [TC-fortune-calendar-004, TC-fortune-calendar-014, TC-fortune-calendar-017, TC-fortune-calendar-083]
decided-by: [ADR-0006, UXDR-0005, UXDR-0006]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-7-e70d3f23ec43
---

# TASK-7: 기존 결제 시작·확인·복귀에 세 상품 갈래를 붙이고 이번 주·올해 상세 결제 화면과 로또 문구 시험을 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-004(사지 않은 주의 상세는 서버 액션·결제 복귀 응답에도 없음), 005·018(1,000원 단건 결제 화면, 같은 기간 두 번째 결제는 승인하지 않음), 006(산 주의 직접 요청 거절), 012(지역 입력 없음), 042(결제 복귀가 산 기간 자리와 결제 확인 문구로 돌아옴), NFR-fortune-calendar-02(로또 문구 금지 표현 0건). UX-fortune-calendar-02·04. ADR-0006 2절 결제 시작·결제 복귀·결제 화면·로또 문구 시험.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 궁합·결과 페이지의 구매 버튼이 이번 주·올해 상세 결제 화면을 열고, 그 화면이 상품 정보 넷과 open-to-unlock 결제 화면 다섯 요소를 화면 명세 문구 그대로 보인다. 결제가 확인되면 산 기간의 상세 자리로 돌아와 결제 확인 문구를 한 번 본다. 로또 쪽 문구는 금지 표현 목록과 문구 시험이 막는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/app/actions.ts`: `unlockReport` 가 productId 가 세 상품이면 `startPeriodPurchase` 를 부르고 `{ checkout }`·`{ error }` 만 돌려준다(본문 없음, 폼의 기간 값 무시). `week-deep`·`year-deep` 은 match-deep·luck-deep 결제 시작에서 하던 대상(궁합·결과) 확인을 먼저 하고, 대상이 없으면 `startPeriodPurchase` 를 부르지 않고 기존 오류 길로 돌려보낸다(ADR-0006 2절 대상 존재, Q-fortune-calendar-56 답. `startPeriodPurchase` 는 대상을 보지 않는다). `confirmPayment` 가 세 상품이면 `precheckPeriodPayment` → (`approvable` 일 때만) 결제 대행사 승인 → `confirmPeriodPayment` 차례로 부르고, `already_settled` 면 승인을 부르지 않고 기존 결제 실패 길로 돌려보낸다(ADR-0006 2절 같은 기간의 구매가 둘). 결제 확인 때 자동 취소를 두지 않는다(Q-fortune-calendar-39 답). 세 상품이고 `confirmPeriodPayment` 가 `settled` 면 반환값은 `{ redirectTo }`(`PeriodConfirmPaymentActionResult`, 값은 `periodConfirmRedirect`)이고, 그 밖의 결과는 기존 반환 꼴 그대로이며 `redirectTo` 가 없다. luck-deep·match-deep 의 반환값은 바꾸지 않는다(Q-fortune-calendar-58 답, ADR-0006 2절 결제 확인 서버 액션의 복귀 주소).
  - 기존 결제 화면 클라이언트: `confirmPayment` 가 `redirectTo` 를 돌려주면 `window.location.assign(redirectTo)` 로 옮긴다(클라이언트 라우터 이동을 쓰지 않는다). PC 팝업 결제처럼 결제 복귀 경로를 거치지 않는 길에서도 산 기간 자리로 간다(UX-fortune-calendar-02·04 5절).
  - `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`: 세 상품이면 `periodConfirmRedirect` 의 값으로 303(본문 없음). group-deep 의 `groupStillMember` 판정은 TASK-16 이 붙인다.
  - `apps/web/server/fortune-calendar/products.ts`: `PaidMarker`·`formatPaidMarker`·`parsePaidMarker`·`periodReturnPath`(네 갈래 주소 꼴 전부)·`periodConfirmRedirect`(week-deep·year-deep 갈래. group-deep 의 `isCurrentMember` 갈래는 TASK-16 이 붙인다).
  - `apps/web/components/fortune-calendar/messages.ts` 의 `periodCheckoutMessagesKo`(02·04·08 세 화면 문구), `PeriodCheckoutBlock.tsx`, 기존 결제 화면 route 에서 세 상품을 이 블록으로 그리는 자리, 시험 진입점 `components/fortune-calendar/__tests__/period-screens.tsx` 의 `periodCheckoutScreenElement`.
  - `apps/web/server/fortune-calendar/lotto-copy.ts`: `LOTTO_BANNED_PHRASES_KO`(대조 전 UXDR-0006 피할 낱말 여섯), `ADVICE_BANNED_PHRASES_KO`, `lottoCopySurfaces`, `countBannedMatches`.
- 명시적 제외 (non-goals): 결과 페이지 조립(TASK-8), 그룹 상세 결제 화면의 그룹 판정과 noindex·결제 복귀의 그룹 갈래(TASK-16), 결제 대행사 화면을 거치는 결제 진행과 결제 실패 표시(기존 그대로, 화면 명세 02 2절), 금지 표현 목록의 대조 결과 반영(운영자의 대조 기록 뒤, ADR-0008 배포 체크리스트).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): luck-deep·match-deep 의 `unlockReport`·`confirmPayment`·결제 복귀 반환값과 이동 목적지(테스트 계획 5절), 기존 결제 화면의 체크 칸 동작·체크 시각 기록, `consentInputProps`·`payButtonProps` 기존 값(ADR-0004).

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(`startPeriodPurchase`·`precheckPeriodPayment`·`confirmPeriodPayment`), TASK-5(`messages.ts`·`ux-key.ts`), TASK-6(궁합 페이지가 결제 복귀 인자로 다시 그려지는 자리, TC-fortune-calendar-004·014·017 의 페이지 쪽), TASK-20(Q-fortune-calendar-58 답대로 고친 TC-fortune-calendar-017)
- 외부 자원·결정: TASK-0a 대응표의 결제 복귀 경로가 구매 행을 찾는 열쇠, 기존 결제 화면 컴포넌트에 상품 정보 칸을 끼울 자리, 기존 `confirmPayment` 가 부르는 결제 대행사 승인 호출의 대체 자리(테스트 계획 N절 4)를 따른다. `context/TASK-0a.md` 5절 행 22(포트원이 한 주문 id 를 한 번만 승인하는지와 승인하지 않은 주문 id 로 결제 요청을 다시 받는지)는 TASK-0a 가 "미확인" 으로 남겼다. 이 task 의 PR 은 사람이 포트원 연동 문서 구절이나 시험 결제 기록으로 두 성질을 "예" 로 적은 뒤에만 머지한다. 하나라도 "아니오" 면 이 task 와 TASK-3 을 spec_gap 으로 돌려 ADR-0006 2절 같은 기간의 구매가 둘을 고친다(ADR-0006 3절 리스크).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-004 가 통과한다. 네 경우(구매 없음·결제 확인 전·환불됨·열기 전) × 두 세션 × 궁합 쪽 보호 경로에서 열기 전 경우의 열어보기를 뺀 응답에 금지 목록 0건, 그 호출들 동안 `loadPeriodDeepBody` 0회, 대조군(연 구매)에 금지 목록이 보인다.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-014 가 통과한다. 데이트 코스 값이 목록 안이고, 연 궁합 페이지와 이번 주 상세 결제 화면에 결제 확인 칸 밖의 `input`·`select`·`textarea` 와 "지역"·"동네"·"위치" 가 없으며, 열어보기 요청 본문 키가 셋뿐이다.
- [ ] V3 [integration]: 같은 명령에서 TC-fortune-calendar-017 이 메모리·D1·파일 세 구매 저장소로 통과한다. 같은 주를 20초 차이와 `Promise.all` 로 시작한 두 요청이 같은 `purchaseId`·같은 `orderId` 이고 행이 하나다. 첫 확인이 `settled`, 둘째 precheck·확인이 `already_settled` 이고 결제 키 `pk-1`·`paid_at` 그대로다. 기존 `confirmPayment` 두 호출 동안 결제 대행사 승인 대역 호출이 1회이고 환불 취소 포트 호출이 0회다. 첫 `confirmPayment` 반환값이 키 `redirectTo` 하나이고 값이 `/ko/match/m-fc-x?paid=week:2026-10-12`(`periodConfirmRedirect`·`periodReturnPath` 값과 같음)이며, 둘째 반환값은 기존 결제 실패 꼴이고 `redirectTo` 키가 없다. 그 뒤 시작은 `already_bought` 이고 이번 주 상세 자리·지난 주 목록 항목이 하나다.
- [ ] V4 [integration]: 같은 명령에서 TC-fortune-calendar-083 이 통과하고 출력 줄 `금지 표현 일치: 0` 과 대조군 1건을 PR 본문에 싣는다.
- [ ] V5 [static]: 새 비인수 단위 테스트가 `periodCheckoutScreenElement` 로 `week-deep`·`year-deep` 결제 화면을 렌더해 문서 순서(`product_name` → `target` → `price` → `product_description` → `delivery_method` → `withdrawal_notice` → `anyone_opens_notice` → `consent_label`(안에 `consent_checkbox`) → `pay_button`), `price` `1,000원 · 한 번만 결제`, `target` 이 `대상: 이 궁합 · 10월 12일(월)부터 시작하는 주`·`대상: 이 결과 · 2026년`(기준 시각 2026-10-14 12:00:00 KST), `input[type="hidden"]`·`data-ux-key` 밖 `data-*` 0개를 확인하고 통과한다. `periodCheckoutMessagesKo` 칸이 `context/TASK-5.md` 02·04·08 3절 표와 글자 그대로 같다.
- [ ] V6 [static]: 새 비인수 단위 테스트가 `periodReturnPath` 네 갈래와 `formatPaidMarker`·`parsePaidMarker` 왕복(`week:2026-10-12`·`year:2026`·`group:2027`·`kept:<groupId>:2027`, 깨진 표지 null)을 ADR-0006 6절 주석의 주소 꼴로 확인하고 통과한다. 같은 테스트가 세 상품의 `confirmPayment` 에서 `precheckPeriodPayment` 가 `already_settled` 면 결제 대행사 승인 대역 호출이 0회이고 반환값이 기존 결제 실패 꼴임을 확인한다. 같은 테스트가 저장소에 없는 궁합·결과 id 로 `week-deep`·`year-deep` 의 `unlockReport` 를 부르면 `startPeriodPurchase`·결제 요청 대역 호출이 0회이고 반환값이 기존 대상 없음 오류 꼴임을 확인한다. 같은 테스트가 `periodConfirmRedirect` 가 week-deep·year-deep 결제 확인 행(지금 기간과 경계를 넘긴 기간 둘씩)에서 같은 시각의 `periodReturnPath` 와 같은 값을 내고, 그 값이 `/` 로 시작하며 `//`·스킴·호스트가 없음을 확인한다. 결제 복귀 route 의 303 `Location` 이 같은 행의 `periodConfirmRedirect` 값과 같다. luck-deep·match-deep 의 기존 서버 액션·결제 복귀 테스트가 기대값 그대로 통과하고, 두 상품의 `confirmPayment` 성공 반환값에 `redirectTo` 키가 없다.
- [ ] V7 [widget]: 새 비인수 단위 테스트가 기존 결제 화면 클라이언트를 렌더하고 `confirmPayment` 대역이 `{ redirectTo: '/ko/match/m-fc-x?paid=week:2026-10-12' }` 를 돌려줄 때 `window.location.assign` 대역이 그 값 하나로 1회 불리고 클라이언트 라우터 이동(`router.push`·`router.replace`) 대역이 0회이며, 대역이 기존 결제 실패 꼴을 돌려줄 때 `window.location.assign` 이 0회이고 기존 실패 표시가 보임을 확인하고 통과한다.
- [ ] V8 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 결제 화면의 대상 줄은 렌더 시각의 기간이고 그 아래에 경계 알림을 두지 않는다(Q-fortune-calendar-38 답). 경계를 넘긴 결제의 복귀는 TC-fortune-calendar-055 가 세 상품을 함께 보므로 TASK-16 의 V 다.
- 세 상품 결제 화면을 한꺼번에 보는 TC-fortune-calendar-006 도 그룹 상세 결제 화면이 서야 끝나므로 TASK-16 의 V 다.
- 2026-10-24 S4a 넷째 다시 돌기: 아래 첫 blocked 사유(독립 검토 차단, PC 팝업 결제 뒤 결제 화면에 머묾)와 둘째 사유(고친 구현이 TC-fortune-calendar-017 (나)의 `toEqual({})` 에 걸린 `tc_mismatch`)는 `[S3]` 표지 질문 Q-fortune-calendar-58 로 답이 났다(성공 반환값에 복귀 주소를 싣고 테스트 계획을 고침). 설계는 ADR-0006 2절 「결제 확인 서버 액션의 복귀 주소」 와 6절 `periodConfirmRedirect`·`PeriodConfirmPaymentActionResult` 다(`context/TASK-0a.md` 2.2·3.2). 인수 테스트 고침은 QA task TASK-20 이 맡고 이 task 는 그 뒤에 선다. 범위에 `redirectTo` 반환·결제 화면 이동·`periodConfirmRedirect`, V3·V6 에 그 단언, V7 에 이동 widget 시험을 더했고 CIC-0001 항목은 V8 로 옮겼다. 포트원 사람 확인 조건(3절)은 그대로다.
- 그룹 상세의 `redirectTo`(그룹 밖 결제 확인의 남은 판 표지)는 `periodConfirmRedirect` 의 group-deep 갈래가 서야 하므로 TASK-16(TC-fortune-calendar-055 (마))·TASK-17(TC-fortune-calendar-075 (가))의 V 다.

### blocked 사유 (2026-10-24)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #139 · head 68b00ef · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "fdf4fa84ed8574426c4a9b165c4d1478f73b5feaa5ef99bf8a39340718a3e273", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "high", "runtime": "claude", "slots": ["review/build/s1", "refute/build/3353430053b9"], "survivors": ["TASK-fortune-calendar-7|build-enginee… · 검증: sdlc_task_verify (2026-10-24)

### blocked 사유 (2026-10-24)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #139 · head d74435f · tests: {"assigned": ["TC-fortune-calendar-004", "TC-fortune-calendar-014", "TC-fortune-calendar-017", "TC-fortune-calendar-083"], "counts": {"TC-fortune-calendar-001": {"run": 1, "skipped": 0}, "TC-fortune-calendar-002": {"run": 1, "skipped": 0}, "TC-fortune-calendar-003": {"run": 1, "skipped": 0}, "TC-fortune-calendar-004": {"run": 1, "skipped": 0}, "TC-fortune-calendar-005": {"run": 1, "skipped": 0}, "… · 검증: sdlc_task_verify (2026-10-24)
