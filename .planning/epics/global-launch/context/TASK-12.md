# TASK-12 정본 사본

TASK-12 워커가 읽는 설계 원문 사본이다. 워커는 Product 저장소를 읽지 못한다. 원문과 다르면 원문이 이긴다. 사본마다 원본 경로와 S4a 입력 매니페스트의 `git_blob` 을 적었다.

## 1. 화면 명세 3절의 결제 통화 그대로 환불 문장

원본: Product `epics/global-launch/ux/screens/UX-global-launch-05.md` 3절 표(git_blob `dc02b2f68f61f415a3b4e4b54c2ba1c44b7b6694`)

| 자리 | 문구 |
|---|---|
| 결제 통화 그대로 환불 문장 | Refunds are made in the currency and amount you paid. If you paid in US dollars, you get back the same US dollar amount you paid. If you paid in Korean won, you get back the same Korean won amount. If your card company converted the charge into another currency, the refund on your statement can differ slightly because of the exchange rate. |

지금 Source 값(`apps/web/i18n/legal/global-en-clauses.json` 의 `refundSameCurrency`): `Refunds are made in the currency and amount you paid. If you paid in US dollars, you get back the same US dollar amount you paid.`

## 2. 테스트 계획 TC-global-launch-029

원본: Product `epics/global-launch/test-plan.md` 2절(git_blob `9f5bd88ad4745a11f03224078e72ec9722f38c1f`). 원문 전문은 `context/TASK-0e.md` 2절과 같다. 요지: `global-en-clauses.json` 을 `JSON.parse` 로 읽은 값이 `COMMON_ENGLISH_LEGAL_MESSAGES` 와 엄격히 같고, 렌더한 `ux.global_launch.05.refund_same_currency` 글이 `refundSameCurrency` 와 같으며 `/currency/i`·`/(US\$|USD|dollar)/i` 에 맞고, 문서 순서에서 `ux.open_to_unlock.03.clause_toc_preview` 뒤이며 한글이 0 이다.

## 3. ADR-0014 의 해당 줄

원본: Product `decisions/adr/0014-english-locale-and-common-legal-edition.md`(git_blob `563cea94c4b8835ceafcb213f9ef76a2267cddfb`)

- 6절: `apps/web/i18n/legal/global-en-clauses.json` 은 맨 위가 객체 하나다. 키: `openTerms(heading, clauseOpenStart, clauseRefundWindow, clauseTocPreview)`, `refundSameCurrency`, `governingLawHeading`, `governingLaw`. 값은 UX-global-launch-05 3절 표. `COMMON_ENGLISH_LEGAL_MESSAGES` 는 `global-en-clauses.json` 과 엄격히 같은 값이다.
- N절(2026-11-05 S3 재실행 엔지니어 반복 1): `global-en-clauses.json` 의 `refundSameCurrency` 와 `COMMON_ENGLISH_LEGAL_MESSAGES.refundSameCurrency` 는 화면 명세 3절 값과 글자 그대로 같아야 하므로 Source 의 그 값을 새 문장으로 맞추는 일이 S3 재승인 뒤 S4 에 남는다. 이미 낸 모델 검수 기록은 옛 문장을 본 것이라 ADR-0015 2절 5 의 모델 검수·공통 영어 약관 운영자 확인을 새 문장으로 다시 받는다.

## 4. ADR-0013 N절 상류 확인 요청(요지)

원본: Product `decisions/adr/0013-eximbay-channel-payment.md`(git_blob `a9aace2798c1df353b93ced72b3231fe625111a0`). 엑심베이 채널 결제가 손님 카드와 포트원 결제 조회에 어느 통화로 잡히나? 답이 원화 쪽이면 REQ-global-launch-006·007·017 과 AC 를 CR 로 고친 뒤 이 문장도 바뀐다. 답 전에는 화면 명세 값 그대로다.
