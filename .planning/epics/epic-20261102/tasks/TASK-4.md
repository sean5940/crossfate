<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-4
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261102-010, REQ-epic-20261102-011, REQ-epic-20261102-012, REQ-epic-20261102-013, REQ-epic-20261102-014, REQ-epic-20261102-015, UX-epic-20261102-04]
tested-by: [TC-epic-20261102-013, TC-epic-20261102-014, TC-epic-20261102-015, TC-epic-20261102-016, TC-epic-20261102-017, TC-epic-20261102-018, TC-epic-20261102-019, TC-epic-20261102-020, TC-epic-20261102-021]
decided-by: [ADR-0023, UXDR-0019]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
  - .planning/epics/epic-20261102/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-4-afe44906e944
---

# TASK-4: 결제 화면이 청약철회 안내를 두 문장으로 나눠 제한 사실 문장과 동의 칸을 결제 버튼 바로 앞 접힘 밖에 두고 나머지 안내를 접힌 결제 전 안내와 환불 정책 링크로 보낸다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0023 2.4(결제 화면)와 6절의 `checkout-messages.ts` 추가 심볼·`CheckoutOpenStepBlock`·`CheckoutNoticeFold`·`messages/<locale>.json` 의 `checkoutFold.*`(원문 사본 `context/TASK-0a.md` 2.4·3절), UX-epic-20261102-04(`brief.md` 5.4, 문구 `context/TASK-1.md` 5절), UXDR-0019 의 04 행.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: luck-deep·match-deep 결제 화면을 연 방문자가 상품 정보 아래 접힌 「결제 전 안내 더 보기」, 「환불 정책 보기」 링크, 제한 사실 문장, 동의 칸, 결제 버튼을 이 순서로 펼침 없이 본다. 접힘은 마우스·키보드로 서버 요청 없이 펼치고 접는다. 제한 사실 문장·동의 칸 문구·약관·환불 정책 본문과 결제 진행·실패·다시 시도는 이 에픽 전과 글자·동작이 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/checkout-messages.ts`: `CHECKOUT_FOLD_MESSAGES_KO`(`context/TASK-1.md` 5절 값), `getCheckoutFoldMessages`(없는 로캘은 ko), `splitWithdrawalNotice`(마지막 `'. '` 에서 나눔, `beforeOpen + ' ' + restriction === withdrawalNotice`, 나눌 곳이 없으면 throw), `CHECKOUT_RESTRICTION_SENTENCE_KO`, `CHECKOUT_FOLDED_SENTENCES_KO`. `OPEN_STEP_CHECKOUT_MESSAGES_KO` 와 `openStepCheckout.*` 사전 값은 바꾸지 않는다.
  - `apps/web/components/open-step/CheckoutNoticeFold.tsx`('use client'): `button[type=button][aria-expanded][aria-controls]` + 본문 `div[id][hidden]`, 처음 접힘, `useState` 만, `fetch`·라우터·서버 액션 없음, 글 「결제 전 안내 더 보기」·「결제 전 안내 접기」와 꺾쇠.
  - `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`: 문서 순서 `notice_fold`(본문: 소제목 + `delivery_method` → 소제목 + `withdrawal_notice`(`beforeOpen` 만) → 소제목 + `anyone_opens_notice`) → `refund_link`(`a`, 새 탭 없음) → `restriction_sentence`(띠 칸, 본문 크기 굵게) → `consent_label`(안에 `consent_checkbox`) → `pay_button`. ADR-0012 의 `payButtonAddon`(버튼 안)·`afterPayButton`(버튼 뒤)·`paySlot` 은 남기고 그 자리를 바꾸지 않는다(INDEX N절 상류 확인 요청 5). `restriction_sentence`·`consent_label`·`pay_button` 사이에 다른 요소가 없고 셋 다 `hidden`·`aria-hidden`·닫힌 `details` 밖이다. ADR-0004 의 숨은 칸 금지·`data-*` 금지(`data-ux-key` 밖)·`consentInputProps` 무변경 규칙은 그대로다.
  - 기존 결제 화면 컴포넌트와 시험 진입점 `checkoutScreenElement`·`checkoutFlowScreenElement`: `foldMessages={getCheckoutFoldMessages(locale)}`·`refundPolicyHref={publicPath(locale, '/legal/' + <환불 정책 slug>)}` 를 넘긴다(slug 상수 이름은 TASK-0a 대응표).
  - `apps/web/messages/ko.json`(와 결제 로케일 사전)의 `checkoutFold.*`.
- 명시적 제외 (non-goals): 제한 사실 문장·동의 칸 문구·결제 버튼 문구·약관·환불 정책 본문의 글자, 결제 시작·결제창·결제 확인 동작(`CheckoutPayFlow` 상태 기계), 상품 이름·가격 영역, `checkout_view`·`purchase_button_click`(TASK-5), 쿠키 설정 링크(TASK-6), open-to-unlock 인수 시험 고침(TASK-0b), open-to-unlock `prd.md`, 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): global-launch 결제 흐름 시험(진행·실패·거절 표시, `paySlot` 의 결제 불가 안내), open-to-unlock 결제 화면 시험(TASK-0b 가 새 배치로 고친 050·더한 시험은 이 task 로 green 이 되고 051·053·059 는 그대로 green), 약관·환불 정책 페이지 시험, TC-epic-20261102-018·019·020(baseline green).

## 3. 의존성

- 선행 task: TASK-0m(TASK-0b 의 open-to-unlock 시험 고침과 골든이 epic root 에 있다)
- 외부 자원·결정: 환불 정책 slug 상수 이름과 결제 진행·실패 표시의 지금 자리는 TASK-0a 대응표. 접힘 되돌림 단위(이 task 머지 커밋 + TASK-0b 의 open-to-unlock 고침 커밋)는 INDEX N절 상류 확인 요청 2.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261102` 에서 TC-epic-20261102-013(로케일·상품·세 단계마다 `restriction_sentence`→`consent_label`→`pay_button` 이웃, 접힘 밖, 진행 표시는 버튼 안·실패 표시는 버튼 뒤)과 TC-epic-20261102-017(나눈 둘째 문장 = 제한 사실 문장 = `CHECKOUT_RESTRICTION_SENTENCE_KO`, 두 요소를 이으면 골든 W)의 테스트가 모두 통과한다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-015(마우스·Tab+Enter·Space 로 펼침·접힘과 `aria-expanded`·글 바뀜, 세 요소 위치 그대로)와 TC-epic-20261102-016(오프라인에서 펼침, `fetch`·XHR·`sendBeacon`·라우터 호출 0)의 테스트가 모두 통과한다.
- [ ] V3 [golden]: 같은 실행에서 TC-epic-20261102-014(골든 안내 문장 G 가 접힘 본문이나 환불 정책 페이지에만 있음, `CHECKOUT_FOLDED_SENTENCES_KO` = G, `refund_link` `href`)와 baseline green TC-epic-20261102-018(동의 칸 문구·약관·환불 정책 본문 = 골든)·019(빈 동의 칸 0건, 채우면 골든과 같은 결제 요청 1건)·020(실패 표시·다시 결제 = 골든)의 테스트가 모두 통과한다.
- [ ] V4 [device]: TC-epic-20261102-021 서명 준비. `corepack pnpm test test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock --reporter=default` 의 실패가 0건이고 건너뜀이 base 보다 늘지 않았으며 TASK-0b 가 더한 제한 사실 문장 접힘 밖 시험이 통과한다. 이 결과 요약(통과·실패·건너뜀 수, 그 시험 이름)을 PR 본문에 적는다. 서명(`sdlc sign`)은 S5 시험 대상 커밋에서 같은 명령과 Product `epics/open-to-unlock/prd.md` diff 로 한다.
- [ ] V5 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `git diff origin/epic/epic-20261102...HEAD -- apps/web/messages apps/web/i18n` 에서 `openStepCheckout.*`·약관·환불 정책 본문 줄의 변경이 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 task 가 바꾼 파일의 위반 줄이 0 이다. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 이 task 의 PR 은 접힘 구현만 담는다. 접힘을 되돌릴 때 이 PR 의 머지 커밋과 TASK-0b 의 open-to-unlock 고침 커밋을 함께 revert 한다(TASK-8 체크리스트 「접힘 되돌림(F)」 에 두 sha 를 적는다). 메인·시작 표시·GA4 변경을 이 PR 에 섞지 않는다(ADR-0025 3절 리스크).
- risk high: 결제 화면과 법정 문구 배치를 바꾼다.

### blocked 사유 (2026-11-03)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 리뷰는 차단 결함이 없었지만 NEEDS_HUMAN 이었고, 다른 작업 전 골든 시험 하나가 실패하며, 새 영어 문구 승인이 필요해 멈춥니다. · 세션 85b5836b-b99f-4084-a609-71cc0cc63195 · 기록: ultra_run_one (2026-11-03)
