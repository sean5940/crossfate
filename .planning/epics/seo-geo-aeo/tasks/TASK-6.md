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

# TASK-6: 영어 화면의 구매 진입점을 응답에서 빼고 영어 결제 시작을 맨 앞에서 거절하며 영어 무료 결과·궁합·초대 주소를 공개 경로로 낸다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0021 2절 「영어 무료 화면」·「유료 결제 판정」·「구매 진입점 빼기」·「결제·계약 내용 페이지」·「결제 시작 거절」·「한국어 결제」, UXDR-0018, brief.md 5.5~5.7. REQ-seo-geo-aeo-037·038, UX-seo-geo-aeo-05·06·07.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 영어가 켜진 빌드에서 영어 생년월일 입력으로 만든 결과가 `/en/result/<id>` 로 열리고 궁합·초대도 `/en` 주소로 열린다. 영어 화면에는 구매 버튼·결제 링크가 응답 HTML 에 없고, 영어 결제 시작 요청은 구매 기록·결제 요청 없이 `paid_locale_closed` 로 거절된다. 한국어 결제는 지금 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/paid-sale/paid-sale-gate.ts` 몸체, `paid-entry.ts`(`PAID_ENTRY_SITES`·`CHECKOUT_PAGE_PATTERNS`·`isCheckoutHref`·`checkoutPagePath`·`countPaidEntryPoints`, 값은 TASK-0a 대응표).
  - 고치는 기존 파일: `apps/web/app/actions.ts` 의 `unlockReport` 첫 문장에 `paidCheckoutRejection(formData.get('locale'))`, 결과·궁합 페이지와 `PAID_ENTRY_SITES` 의 다른 페이지에서 `shouldOmitPaidOffer(locale, purchased)` 가 참이면 유료 안내 자리 컴포넌트를 렌더하지 않음(CSS 숨김·비활성 금지), 결제·계약 내용 화면 route 가 있으면 첫 문장 `if (!isPaidSaleOpen(locale)) notFound()`. 결과를 만든 뒤 가는 주소와 초대·궁합 주소를 `publicPath(locale, …)` 로.
  - `unlockReport` 를 부르는 폼 가운데 `locale` 칸이 없는 것에 칸을 더한다(ADR-0021 3절 리스크).
  - `apps/web/test-support/locale-flows.ts` 몸체(운영 생년월일 제출·초대·궁합 만들기와 같은 서버 코드 진입 함수, 결제 시작 폼과 같은 칸).
  - 기간 상품의 영어 요청 반환을 `not_korean` 으로 단언하는 기존 시험이 있으면 기대값을 `paid_locale_closed` 로 고친다(테스트 계획 5절·N절 12). 고친 시험 파일과 줄을 PR 본문에 적는다.
- 명시적 제외 (non-goals): 개인 결과 쪽 체계 비교 컴포넌트와 그 접힘, 이미 산 리포트의 열어보기·연 뒤 표시, 결제 복귀 route, "곧 열림" 같은 새 안내 문구, 영어 문구 파일 채우기, 접속 나라 판정.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 한국어 결제·열어보기·기간 상품의 기존 시험(open-to-unlock·fortune-calendar·result-expectation-gap), 한국어 개인 결과·궁합·초대 HTML(TC-seo-geo-aeo-010 골든), 비공개 페이지 noindex 메타.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`publicPath`·`enabledLocales`), TASK-4(`birthInputPath`, 해설 글 페이지), TASK-5(TC-seo-geo-aeo-060 이 첫 영어 해설 글을 렌더한다)
- 외부 자원·결정: Source 에 별도 결제 화면 route 가 없다(`context/TASK-0a.md` 3절). 그때 `checkoutPagePath`·`CHECKOUT_PAGE_PATTERNS` 와 TC-seo-geo-aeo-060·061 의 "영어 결제 페이지 404" 는 INDEX N절 2 의 답을 따른다. 답 전에는 이 task 를 그 부분에서 blocked 로 둔다.

## 4. 검증 기준

- [ ] V1 [integration]: TC-seo-geo-aeo-059·060·061 이 CIC-0002 명령에서 통과한다.
- [ ] V2 [golden]: TC-seo-geo-aeo-010 이 이 PR 에서도 통과한다(한국어 비공개 페이지 HTML 이 이 에픽 전과 같다).
- [ ] V3 [static]: CIC-0001 다섯 명령이 종료 코드 0 이고, 인수 경로의 이전 에픽 결제 TC 가 base 와 이 PR 에서 같은 결과다(CIC-0002 TC 별 결과 표를 PR 본문에 둔다). 기대값을 바꾼 기존 시험은 `not_korean` → `paid_locale_closed` 줄뿐이다.
- [ ] V4 [static]: `rg -n "unlockReport" apps/web --glob '*.tsx' --glob '!**/__tests__/**'` 로 찾은 폼마다 `name="locale"` 칸이 있다는 표가 PR 본문에 있다. `rg -n "display:\s*none|hidden" <PAID_ENTRY_SITES 의 module 파일들>` 로 유료 안내 자리를 숨김으로 처리한 줄이 0건이다.

## N. Notes

- 진입점·결제 페이지·결제 시작이 같은 판정 `isPaidSaleOpen` 하나를 읽는다(ADR-0021 3절). 해외 출시 에픽이 결제를 열 때 바꿀 곳이 이 함수를 부르는 자리로 모인다.
- 영어 화면의 빈 문구 키는 채우지 않는다. TASK-0a 대응표의 목록을 PR 본문에 옮겨 해외 출시 에픽 문구 검수로 넘긴다.
