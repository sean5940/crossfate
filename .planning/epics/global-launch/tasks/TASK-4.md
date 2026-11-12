<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-4
deps: [TASK-0m, TASK-2, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-007, REQ-global-launch-009, REQ-global-launch-025, UX-global-launch-02, UX-global-launch-03]
tested-by: [TC-global-launch-013, TC-global-launch-014, TC-global-launch-015, TC-global-launch-045, TC-global-launch-046]
decided-by: [ADR-0013, UXDR-0014]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-4-a5502ca4d144
---

# TASK-4: 엑심베이 결제 확인을 결제 키 대조와 USD 199 상수 대조 뒤에만 하고 어긋난 결제는 결제 미확인으로 남겨 리포트 자리에 안내와 문의처를 보인다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0013 2절 「결제 확인」 1)~5)·「리포트 자리」·「결제 미확인 안내 문구와 문의처」와 6절 `payment-lookup.ts`·`settle-eximbay.ts`·`report-view.ts` `unconfirmed`·`unconfirmed-messages.ts`·`refund-contact.ts`·`UnconfirmedPaymentNotice.tsx`·`ReportArea.tsx`(원문 `context/TASK-0a.md` 3절), UXDR-0014 2절(brief.md 5.9), UX-global-launch-02·03 `unconfirmed` 상태(brief.md 5.2·5.3). REQ-global-launch-007·009·025.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: (1.99, USD) 엑심베이 결제만 결제 확인되고, 결제 하나의 `paymentId` 로 다른 구매를 결제 확인할 수 없으며, 포트원이 완료로 알린 어긋난 결제는 리포트 자리에 제목·결제 미확인 안내·문의처만 보인다. 결과를 받기 전 구매와 국내 구매는 이 에픽 전 표시 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/payment/payment-lookup.ts`(기존 포트원 서버 클라이언트 `apps/web/lib/payment/portoneClient.ts` 에 붙인다), `apps/web/server/payment/settle-eximbay.ts`(`checkEximbayPaid`, `settleEximbayPayment` 2절 순서).
  - 결제 확인 경로 둘 다: `apps/web/app/actions.ts` 의 `confirmPayment` 와 웹훅 경로(`apps/web/app/api/payment/webhook/route.ts`·`apps/web/lib/payment/settle.ts`·`webhookOutcome.ts`, S4a 가 찾은 자리, `context/TASK-0a.md` 4절). 구매 기록의 `payChannel` 이 `'eximbay'` 면 두 경로 모두 `settleEximbayPayment` 를 거치고 `'domestic'` 이면 이 에픽 전 경로 그대로다. `settled = 1` 을 쓰는 곳이 TASK-0a 대응표에 더 있으면 그곳도 같다.
  - `apps/web/server/open-step/report-view.ts`: `unconfirmed` 갈래 판정(`payChannel 'eximbay'`·결제 확인 전·환불 안 됨·`settleFailure` 있음). `title` 은 `loadReportOutline(…, locale)`. 본문·목차·궁합 유료 항목을 읽지 않는다.
  - `apps/web/components/open-step/ReportArea.tsx`: `unconfirmed` 에 `report_title` + `UnconfirmedPaymentNotice`. 두 opengraph 이미지와 `ReportView` 를 `switch` 하는 다른 곳은 `unconfirmed` 를 `unchanged` 와 같게 다룬다.
  - `apps/web/components/global-launch/{unconfirmed-messages.ts,UnconfirmedPaymentNotice.tsx,ux-key.ts}`, `apps/web/i18n/legal/refund-contact.ts`(값은 `KR.ko.json` 환불 정책 문의 방법 문장이 가리키는 값과 글자 그대로 같은 값 하나, TASK-0a 대응표). 결과·궁합 페이지가 `getUnconfirmedMessages(locale)` 와 `getRefundContact()` 를 넘긴다. 문구 값은 UXDR-0014 2절 원문 그대로이고 ko·en 사전에 같은 값을 둔다.
  - 시험 진입점 `eximbayPendingRecord`·`createFakePaymentLookup` 가 TASK-0a 값 그대로인지 확인.
- 명시적 제외 (non-goals): 공통 영어 판 환불 정책 본문에 문의처 값을 넣는 일(TASK-8), 리포트 원천의 영어 문장(TASK-7), 국내 채널 결제 확인의 금액 대조 규칙(범위 모드 Hold), 결제 미확인 구매의 환불(운영자 콘솔 몫, ADR-0013 3절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 국내 결제 확인과 웹훅 처리(`paymentWebhook*.test.ts`·`paymentConfirm.test.ts`), open-to-unlock 리포트 자리 판정·열어보기(`markOpened` 의 `not_confirmed`), opengraph 이미지 렌더.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`markSettled`·`markSettleFailed`·새 칸), TASK-3(`app/actions.ts` 를 함께 고친다, `channel.ts` `fromPortOneAmount`·`USD_PRICE_MINOR`)
- 외부 자원·결정: 문의처 값에 한글이 있으면 TASK-0a 가 blocked 로 둔다(ADR-0013 3절 리스크). 그 답 전에는 이 task 도 시작하지 않는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(013|014|015)"` 이 통과한다(대조 다섯 값, A 결제 확인·B·C `settleFailure` 와 `settleCheckedAt`, B·C 결과 페이지에 `open_button` 없음, `already_settled`, `payment_mismatch` 에서 조회 0회, `not_eximbay`·`not_found`, 저장소 `markSettled` 직접 호출의 `payment_mismatch`).
- [ ] V2 [integration]: 같은 명령으로 TC-global-launch-045·046 을 돌린 결과 표가 PR 본문에 있고, 결제 미확인 갈래 판정·안내·문의처·`not_paid` 단언은 통과한다. TC-045 의 en 제목 한글 0 은 TASK-7, TC-046 의 `GLOBAL.en.json` 포함 단언은 TASK-8 이 끝나야 green 이라 그 두 단언만 실패로 남을 수 있다(pipeline 「뒤 task 와 나눈 TC」).
- [ ] V3 [static]: 웹훅 경로로 들어온 엑심베이 (0.99, USD) 결제가 결제 확인되지 않고 `settleFailure` 가 `'amount_mismatch'` 인 단위 테스트, 웹훅 경로의 국내 결제가 이 에픽 전과 같은 결과인 단위 테스트가 CIC-0001 테스트 명령에서 통과한다. `rg -n "settled = 1|settled=1|markSettled|settlePayment\(" apps/web --glob '!**/__tests__/**'` 출력의 자리마다 엑심베이 갈래가 `settleEximbayPayment` 를 거치는지 적은 표가 PR 본문에 있다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트(open-to-unlock 리포트 자리 TC 포함)가 하나도 실패하지 않는다.

## N. Notes

- 비교 값은 구매 기록이 아니라 상수(`USD_PRICE_MINOR`·`'USD'`)다(ADR-0013 4절 C 거절). 통화는 대소문자를 바꾸지 않고 견준다(TC-global-launch-013 의 `'usd'`).
- 결제 미확인 리포트 자리에는 결제 다시 하기 버튼과 구매 버튼을 두지 않는다(UXDR-0014 2절).

### blocked 사유 (2026-10-29)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #230 · head a70dafe · tests: {"assigned": ["TC-global-launch-013", "TC-global-launch-014", "TC-global-launch-015", "TC-global-launch-045", "TC-global-launch-046"], "counts": {"TC-global-launch-011": {"run": 1, "skipped": 0}, "TC-global-launch-013": {"run": 1, "skipped": 0}, "TC-global-launch-014": {"run": 1, "skipped": 0}, "TC-global-launch-015": {"run": 1, "skipped": 0}, "TC-global-launch-018": {"run": 1, "skipped": 0}, "TC-… · 검증: sdlc_task_verify (2026-10-29)
