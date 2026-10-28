<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: seo-geo-aeo
task-id: TASK-6
deps: [TASK-0m, TASK-1, TASK-4, TASK-5]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-seo-geo-aeo-037, REQ-seo-geo-aeo-038, UX-seo-geo-aeo-05, UX-seo-geo-aeo-06, UX-seo-geo-aeo-07]
tested-by: [TC-seo-geo-aeo-010, TC-seo-geo-aeo-059, TC-seo-geo-aeo-060, TC-seo-geo-aeo-061]
decided-by: [ADR-0021, UXDR-0018]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-6: 영어 화면의 결제 화면 자리를 응답에서 빼고 영어 결제 시작을 맨 앞에서 거절하며 영어 무료 결과·궁합·초대 주소를 공개 경로로 낸다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0021 재승인 2절 「영어 무료 화면」·「유료 결제 판정」·「결제 화면 자리 빼기」·「결제 화면 전용 주소」·「결제 시작 거절」·「거절 시험의 관측」·「한국어 결제」와 6절(`context/TASK-0a.md` 2.2), UXDR-0018, brief.md 5.5·5.6. REQ-seo-geo-aeo-037·038, UX-seo-geo-aeo-05·06. 폐기된 UX-seo-geo-aeo-07(결제 페이지)은 내용이 UX-seo-geo-aeo-05 로 옮겨졌고 같은 REQ-seo-geo-aeo-038·AC-seo-geo-aeo-042 를 그린다. 이 task 가 "결제 화면 전용 주소를 두지 않고 영어 결제 화면을 응답에서 뺀다" 로 그 결과를 함께 덮는다. 그 화면만을 위해 더 만들 것은 없다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 영어가 켜진 빌드에서 영어 생년월일 입력으로 만든 결과가 `/en/result/<id>` 로 열리고 궁합·초대도 `/en` 주소로 열린다. 영어 화면 응답 HTML 에 구매 버튼·결제 폼·결제 화면으로 가는 링크·유료 상품 안내가 없다. 영어 결제 시작 요청은 구매 기록과 결제 대행사 호출 없이 `paid_locale_closed` 로 거절된다. 한국어 결제는 지금 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/paid-sale/paid-sale-gate.ts` 몸체. `paid-entry.ts` 의 `PAID_ENTRY_SITES`(적어도 결과·궁합. 웨이브 1 확인 L8 의 `section#paywall`·`[data-gender-pick]`·궁합 `Paywall`·`StickyBuyBar`, 선택자가 없는 요소는 `data-` 속성을 더한다), `CHECKOUT_LINK_PATTERNS`(TASK-0a 웨이브 2 대응표의 표본, 예: 결제 폼 자리 앵커 `#paywall`), `isCheckoutHref`, `countPaidEntryPoints`(선택자 요소 + `unlockReport` 를 action 으로 쓰는 form + 결제 화면 링크, 겹친 요소는 한 번). 옛 `CHECKOUT_PAGE_PATTERNS`·`checkoutPagePath` 를 지운다.
  - 고치는 기존 파일: `apps/web/app/actions.ts` 의 `unlockReport` 첫 문장 `const rejected = paidCheckoutRejection(formData.get('locale')); if (rejected) return rejected`. 결과·궁합 페이지와 `PAID_ENTRY_SITES` 의 다른 페이지에서 `shouldOmitPaidOffer(locale, purchased)` 가 참이면 유료 안내·결제 화면 자리 컴포넌트를 렌더하지 않는다(CSS 숨김·비활성 금지, 대신할 안내 문구 없음). 결과를 만든 뒤 가는 주소와 초대·궁합 주소를 `publicPath(locale, …)` 로 낸다.
  - `apps/web/test-support/locale-flows.ts` 몸체: `createFreeResultForTest`·`createMatchForTest`(웨이브 1 확인 L9 의 `parseBirthFields`·`saveReading`·`saveMatch`), `unlockReportFormForTest`(운영 결제 시작 폼과 같은 칸, `locale: null` 이면 칸을 뺀다), `runUnlockReportForTest`(메모리 구매 저장소와 결제 대행사 대역 아래 운영 `unlockReport` 를 한 번 부르고 `purchasesCreated`·`providerCalls` 를 세며 끝에서 대체를 되돌린다. 대역 자리는 TASK-0a 대응표).
- 명시적 제외 (non-goals): 결제 화면 전용 route 만들기와 결제 경로 404(Q-seo-geo-aeo-21 답으로 걷혔다), 결제 복귀 route(`/api/payment/return/...`)와 `confirmPayment` 수정(ADR-0021 이 다루지 않는다. 영어 locale 이 닿는 길을 impl 문서에 사실로만 적는다), 개인 결과 쪽 체계 비교 컴포넌트와 그 접힘, 이미 산 리포트의 열어보기·연 뒤 표시, "곧 열림" 같은 새 안내 문구, 영어 문구 파일 채우기, 접속 나라 판정, 테스트 파일(`test/`·`integration_test/` 는 QA 소유다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 한국어 결제·열어보기·기간 상품의 기존 시험(open-to-unlock·fortune-calendar·result-expectation-gap), 한국어 개인 결과·궁합·초대 HTML(TC-seo-geo-aeo-010 골든), 비공개 페이지 noindex 메타.

## 3. 의존성

- 선행 task: TASK-0m(웨이브 2 스텁과 고친 인수 테스트), TASK-1(`publicPath`·`enabledLocales`), TASK-4(`birthInputPath`, 해설 글 페이지), TASK-5(TC-seo-geo-aeo-060 이 첫 영어 해설 글을 렌더한다)
- 외부 자원·결정: 없음. 웨이브 1 에서 이 task 를 막은 결제 화면 route 질문(INDEX N절 옛 2)은 Q-seo-geo-aeo-21 답과 ADR-0021 재승인으로 닫혔다.

## 4. 검증 기준

- [ ] V1 [integration]: TC-seo-geo-aeo-059·060·061 이 CIC-0002 명령에서 통과한다.
- [ ] V2 [golden]: TC-seo-geo-aeo-010 이 이 PR 에서도 통과한다(한국어 비공개 페이지 HTML 이 이 에픽 전과 같다).
- [ ] V3 [static]: CIC-0001 다섯 명령이 종료 코드 0 이고, 인수 경로의 이전 에픽 결제 TC 가 base 와 이 PR 에서 같은 결과다(CIC-0002 TC 별 결과 표를 PR 본문에 둔다). `rg -n "checkoutPagePath|CHECKOUT_PAGE_PATTERNS" apps/web` 이 0건이다.
- [ ] V4 [static]: `rg -n "unlockReport" apps/web --glob '*.tsx' --glob '!**/__tests__/**'` 로 찾은 폼마다 `name="locale"` 칸이 있다는 표가 PR 본문에 있다. `rg -n "display:\s*none|hidden" <PAID_ENTRY_SITES 의 module 파일들>` 로 결제 화면 자리를 숨김으로 처리한 줄이 0건이다. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 에 `test/`·`integration_test/` 아래 경로가 0개다.

## N. Notes

- 웨이브 2 재계획(2026-10-28): S3 재승인(Q-seo-geo-aeo-21 답)으로 결제 페이지 404 와 `checkoutPagePath` 를 걷고 `CHECKOUT_LINK_PATTERNS`·`runUnlockReportForTest` 를 더해 명세를 다시 썼다.
- 웨이브 2 반복 2(2026-10-28): 반복 1 에서 폐기된 UX-seo-geo-aeo-07 을 `implements` 에서 뺐더니 S4a 게이트 trace_check 가 `uncovered UX-seo-geo-aeo-07`(implements(in) TASK 1개 이상)로 막았다. 단일 항목 문서의 frontmatter `status: deprecated` 는 문서 상태라 항목 폐기 표시(`[fields.status]`)로 읽히지 않아 `[needs.S4a]` 의 `where_not = { status = "deprecated" }` 에서 빠지지 않는다(추적 스키마 `[fields.status]` desc). 그래서 다시 `implements` 에 넣었다. 폐기 화면이 그리던 결과(영어 결제 화면 없음, REQ-seo-geo-aeo-038·AC-seo-geo-aeo-042)는 이 task 의 V1·V3 이 덮는다.
- 결제 화면 자리와 결제 시작이 같은 판정 `isPaidSaleOpen` 하나를 읽는다(ADR-0021 3절). 해외 출시 에픽이 결제를 열 때 바꿀 곳이 이 함수를 부르는 자리로 모인다.
- 영어 화면의 빈 문구 키는 채우지 않는다(웨이브 1 확인 L10 은 빈 값 0건). 영어 결과 문장 원천의 한국어 자리 의심(`type/[slug]/page.tsx` `DOMAIN_ORDER`)은 PR 본문에 옮겨 해외 출시 에픽 문구 검수로 넘긴다.

### blocked 사유 (2026-10-28)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: INDEX N절 2(결제 화면 route 없음)에 PO 답이 없어 task 명세 3절대로 멈춤. TC-060·061이 요구하는 결제 페이지 주소가 Source에 없음. · 세션 4916448f-6fc2-4282-a5be-1c2d46e59581 · 기록: ultra_run_one (2026-10-28)
