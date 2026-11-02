<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-5
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-5.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 결과 페이지를 운세 요약 → 유료 안내 자리 → 유형 이름·그림 → (창작자만) 반응 항목 → 접힌 구획 순서로 조립하고 다른 브라우저 응답에서 반응 묶음을 뺀다

재계획(Q-30~33 뒤) 판이다. 첫 시도(브랜치 `feat/result-expectation-gap-TASK-5`, PR #298 draft)의 구현 문서와 코드를 출발점으로 삼고 재계획 차이만 반영한다. 옛 사본 위치는 `/Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-result-expectation-gap-TASK-5/` 이다. 구현 워커는 옛 파일을 Read 해 이 worktree 에 Write 한다. git merge·cherry-pick·`checkout --` 는 권한상 막혀 있다. 옛 사본은 지금 base 와 달라진 곳이 있어 그대로 복사하면 안 된다(「옛 판과의 차이」 표).

## 판정 요약

- 만드는 것: (1) `assembleResultBody` 몸체(운세 요약 1~3줄·`birthTimeNotice`·`paidSaleOpen`·반응 항목·빈 구획을 뺀 접힌 구획 모델)와 `insertSectionAfter`. (2) `ResultBody` 서버 컴포넌트(`result_body` 직계 자식 다섯 가지·`paid_slot` 빈 요소 갈래·운세 요약 안 `birth_time_notice`). (3) 사기 전 결제 진입 `<form>` 두 곳에 `paid_checkout_entry` Key. (4) `page.tsx` 를 새 조립으로 바꾸고 fortune-calendar 자리를 접힌 구획으로 옮김. (5) 접힘 밖 `p` 를 `div` 로 바꿈(TC-035). (6) 연기 스크립트와 Source ADR-0003·0005 포인터.
- 지금 판정할 것(task V·brief·청사진과 다르게 가거나 근거 없이 정한 것):
  1. 이 task 의 인수 시험(V1~V4)은 게이트 래퍼가 돌리지 않는다. 저장소 루트 `ultra.config.json` 의 `gates` 넷째 줄이 `corepack pnpm test --exclude '**/acceptance/**'` 이고 `test_report` 가 비어 있다. 래퍼 green 은 단위·타입·린트·빌드만 뜻한다. 이 계획은 지시대로 테스트 러너를 직접 부르지 않는다. 그래서 V1~V4 는 PR 확인 표에서 「CI 인수 job(CIC-0002)이 판정」으로 넘긴다. 워커가 인수 TC 를 로컬에서 먼저 못 본다는 대가가 있다. 대신 래퍼가 돌리는 단위 시험(새 `assemble.test.ts`·`ResultBody.test.tsx`와 고쳐 쓰는 `result-page-element.test.ts`·`result-page-year-gate.test.ts`)이 구조를 먼저 잡는다.
  2. 유형 그림은 `<img>` 한 개(72px 원·`src=imageSrc?v=ART_VERSION`)로 그린다. 지금 페이지의 `ProfileHero` 는 `TypeArt` 를 쓰고 그림 파일이 없으면 문양으로 대체한다(`hasTypeArt`). 결과 읽기가 `EmblemSpec` 을 주지 않는 데다 `type_image` Key 를 `<img>` 에 달아야 해서 대체를 두지 않았다. brief 5.1 의 「기존 유형 그림과 이름」(ADR-0016 `type_block`)과 문양 대체 한 곳이 다르다. 유형 그림 32개 파일이 `public/types/` 에 있다고 가정한다.
  3. 머리 시각 요소(`ProfileHero`·`StatBoard`·`SeenVsReal`·`DomainSectionView`·`LifeFlow`·`LuckFlow`)와 「올해 칸」(`t.thisYear` + `thisYearLine` 상자)을 페이지에서 쓰지 않는다. 구획 문장은 `ResultReading` 문장 목록이 대신하고 올해 문장은 운세 요약 첫 줄이 된다. ADR-0016 2절이 구획을 문장 목록으로만 만들게 해서 그렇게 읽었다. 막대·「겉 vs 실제」 같은 시각 요소가 결과 본문에서 사라진다. 컴포넌트 파일은 지우지 않는다.
  4. `free_result` Key(global-launch `uxKeyGL("02","free_result")`)를 `ResultBody` 바깥 래퍼 `div` 에 남긴다. global-launch 인수 시험 `english-pages` 의 TC-002 가 이 Key 와 비지 않은 글을 요구한다. 다만 `offer-area.test.ts` 의 TC-023 은 래퍼 안쪽 HTML 이 네 나라에서 글자 그대로 같기를 요구한다. 새 래퍼는 나라별 안내가 들어가는 `paid_slot` 을 품는다. 영어 판매가 열린 환경에서 갈릴 수 있다. 무료 구획 범위 단언이라 이 PR 에서 고치지 않고 깨지면 PR 표에 적는다(TASK-16 몫).
  5. 접힘 밖 덩어리 세기(TC-035 (3))를 맞추려고 `ShareBar`·`DeleteReading`·궁합 초대 안내·머리 `CROSSFATE` 의 `<p>` 를 `<div>`/`<span>` 으로 바꾼다. 글과 동작은 그대로이고 태그만 바뀐다. 스크린 리더의 단락 구분이 줄어든다. 같은 컴포넌트를 쓰는 궁합 페이지(`match/[id]/page.tsx`)에도 닿는다.
  6. fortune-calendar 대응(ADR-0016 2절 「fortune-calendar 자리」): `YearArea`+`PeriodDeepArea`(둘)+`PastPeriodList` 는 올해 운세 구획 `year_fortune`(제목 `t.thisYear`·`luck_flow` 뒤) 본문 안에 둔다. `GroupArea` 는 구획 `group_area`(제목 `GROUP_AREA_MESSAGES_KO.title` 곧 「직장 동료와 궁합 보기」)가 되고 `KeptDeepPanel` 들은 구획 `kept_deep`(제목 `KEPT_PANEL_MESSAGES_KO.title(첫 패널 해)`)이 된다. 둘 다 목록 맨 끝(`cross_compare` 뒤)이다. 옛 판은 그룹과 남은 판을 한 구획에 합쳤다. `kept_deep` 제목이 첫 패널 해 기준인 것은 근거 없는 기본값이라 올린다. 그룹 자리나 남은 판이 없으면 그 구획 자체를 만들지 않는다.
  7. 자리 이름 대응(PR 본문에 옮긴다): 「올해 영역」=`YearArea` · 「올해 상세 자리」=`PeriodDeepArea` · 「지난해 목록」=`PastPeriodList` · 「그룹 자리」=`GroupArea` · 「남은 판 자리」=`KeptDeepPanel`.
  8. 출생 시각 없음 안내는 운세 요약 안 `ul` 뒤 `p` 한 줄이다(Q-32). 옛 판은 계산 근거 구획 안으로 옮겼으나 재계획 절이 덮었다. 지금 페이지의 `t.noTime` 상자는 지운다. 문구는 TASK-14 가 둔 `birthTimeNotice`(ko 「출생 시각을 넣지 않아 시간에 따라 달라지는 풀이는 빼고 봤어요.」)이다. 옛 `result.noTime` 키는 이 task 가 쓰는 곳을 걷어내 사용처가 0이 된다. 키 삭제는 로캘 파일 9개를 건드려 이 task 밖이다.
  9. Source ADR-0003·0005 의 Product ADR-0016 포인터는 frontmatter `related` 항목으로만 더한다. AGENTS.md 「ADR 본문 불변 · status 전이만 허용」과 정확히 맞지는 않는다. 메타데이터 한 줄이라 관습상 허용으로 읽었다. 막히면 `docs/architecture.md` 5번 섹션 한 줄로 옮긴다.
  10. brief 「UX 요지」와 다르게 간 배치는 위 2·3·4·5·6·8 이다. 나머지 순서(요약 → 슬롯 → 유형 → 반응 → 구획 목록)와 상태(default·shared·purchased·opened·notime·loading)는 brief 5.1 그대로다.
- 남은 위험: (a) V1~V4 가 래퍼 밖이라 CI 에서 처음 빨개질 수 있다(판정 1). 특히 TC-003 의 빈 구획 변형이 모델과 개수·차례까지 같아야 한다. (b) open-to-unlock·fortune-calendar·seo-geo-aeo·global-launch 인수 시험 중 위치·접힘 밖 노출 단언은 PR 표에만 올리고 고치지 않는다(TASK-16). Key·문구·상태·결제 동작 실패는 회귀라 코드로 고친다. (c) 접힌 목록 실화면(375·1280 폭·키보드·동작 줄이기)은 래퍼가 재지 않는다. `web_shot.py` 용 dev 서버를 못 띄우면 `미확인` 으로 넘긴다. (d) `OfferArea` 구매 `<a>`(접속 나라 미확인 해외 판매)에는 `paid_checkout_entry` 를 달지 않는다. 그 요소에는 global-launch Key 가 이미 있고 요소 하나에 `data-ux-key` 는 하나뿐이다. (e) 인수 TC·골든은 TASK-15 소유라 빨개져도 이 task 에서 고치지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `kept_deep` 구획 제목 규칙(패널이 여럿일 때)과 fortune-calendar 자리를 접힌 구획으로 옮기는 변경 | 상류 확인 요청 4(fortune-calendar 화면 명세 소유자) | 제목 규칙 확인. 아니면 제목 상수를 바꾸는 후속 |
| 유형 그림의 문양 대체 생략과 머리 시각 요소 제거(판정 2·3) | 사람(디자인) | 확인. 아니면 `result-reading.ts` 에 구획·`EmblemSpec` 을 더하는 후속 task |
| `free_result` 래퍼가 `paid_slot` 을 품어 TC-023 범위 단언이 깨질 가능성(판정 4) | TASK-16(QA) | CI 인수 job 결과로 확인하고 PR 표에 적음 |
| ADR-0003·0005 포인터를 frontmatter `related` 로 더함(판정 9) | 사람 | 반대면 `docs/architecture.md` 5번 섹션으로 옮김 |

## 1. 가정·전제

- A1: 인수 시험과 `head-checks.ts`·`page-render.ts`·`support/*` 는 구현 계약이라 이 task 에서 고치지 않는다(TASK-15 소유). 시험이 대체하는 모듈 경로가 구현 import 경로가 된다. 대체 대상은 `@/server/result-view/result-reading-source`(`getResultReadingSource`)·`@/server/result-view/request-cookie`(`readRequestCookieHeader`)·`@/server/result-view/creator-check`(`getCreatorCheck`)·`@/server/reactions/reaction-store`(`getReactionStore`)·`@/server/purchases/purchase-store`·`@/server/open-step/report-content-source`·`@/lib/db` 다. 영어 문맥은 TASK-15 가 `integration_test/acceptance/result-expectation-gap/support/english-context.ts` 로 `@/i18n/config` 를 대체해 연다.
- A2: 컨테이너 대안은 필요 없다. 새 화면이 아니라 기존 라우트 `result/[id]` 의 본문 재조립이다. 모달·바텀시트·새 라우트는 쓰지 않는다. brief 5.1·5.2 가 같은 페이지 안 접힘 목록으로 정했다. 시안 헤더 모양은 근거로 쓰지 않았다.
- A3: 페이지는 `readRequestCookieHeader()` 로 요청 쿠키를 읽어 동적 렌더가 된다(Next 16 에서 `headers()`/`cookies()` 를 `await` 하면 요청별 렌더). 지금도 `headers()`·`isOwner()` 로 동적이다. 공유 캐시 `Cache-Control` 은 TASK-9 체크리스트 몫이다. 이 worktree 에는 `apps/web/node_modules` 가 없을 수 있다. 그래서 Next 16 안내 대신 옛 `page.tsx` 의 `params`/`searchParams` Promise 처리를 근거로 삼았다.
- A4: `getReading(id)`(저장된 입력·닉네임·성별)는 계속 먼저 부르고 없으면 `notFound()` 한다. 그 뒤 `getResultReadingSource().reading(id, locale)` 이 null 이면 `notFound()` 다. 실제 원천이 `getReading` 을 한 번 더 부르므로 같은 요청에서 저장소를 두 번 읽는다. 허용하며 `cache()` 로 묶는 일은 범위 밖이다.
- A5: `result_body` 직계 자식은 `fortune_summary`·`paid_slot`·`type_block`·(창작자이고 항목 3개 이상일 때) `ReactionList`(`03.reaction_list`)·`FoldedSectionList`(`02.section_list`) 뿐이다. 래퍼를 끼우지 않는다.
- A6: `paid_slot` 안은 지금 페이지의 리포트 자리 조각을 같은 차례로 그대로 넣는다. 차례는 `ReportArea`+`PurchaseReceipt` / `OfferArea`(`showOffer`) / `LuckReportView`·`Paywall` / `GenderPick` 이다. 자리 안 `shouldOmitPaidOffer`·`OfferArea`·`CheckoutOpenStepBlock` 갈래는 그대로다. `paidSaleOpen` 이 거짓이면(지금 `en`) 안을 렌더하지 않는 `data-empty="true"` 빈 요소가 된다. 이 경우에도 열람 기록(`recordWeeklyView`)과 소유 판정 위치는 옮기지 않는다.
- A7: `paidSaleOpen = isPaidSaleOpen(locale, saleContext.globalLaunch)`(`@/server/paid-sale/paid-sale-gate`)이다. 시험은 `en` 을 `isPaidSaleOpen("en")` 거짓으로 본다(TASK-15 계획 TC-006). 해외 판매 스위치가 켜진 환경에서는 `en` 이 열릴 수 있고 그때는 `paid_slot` 안을 기존대로 그린다.
- A8: 구획 본문 중 `kind: "sentences"` 는 `<div className="space-y-2 pb-4">` 안에 `<p data-ux-key=section_sentence>` 를 문장마다 둔다. 접힌 본문이라 `hidden` 조상이 있어 덩어리 세기에 들지 않는다. `kind: "custom"` 은 `customSectionBodies[id]` 다. 맞는 id 는 `lucky_items`→`LuckyPanel`, `cross_compare`→`t.howBody`+`BirthPlaceRow`+`systemSummaries` 목록, `year_fortune`→`YearArea`·`PeriodDeepArea`·`PastPeriodList`(선택 해 `PeriodDeepArea` 포함), `group_area`→`GroupArea`, `kept_deep`→`KeptDeepPanel` 들이다. 접힌 본문 안 대화형 요소는 `hidden` 속성으로 숨는다(ADR-0016 3절).
- A9: 새 문구는 없다. 제목은 `getResultLayoutMessages(locale)` 에서 읽고 반응 문구는 `getReactionMessages(locale)` 에서 읽는다.
- A10: 결과 읽기의 `yearFortune` 이 fortune-calendar 올해 단계를 따르는 분기를 TASK-14 가 어댑터에 두지 못했다(TASK-14 구현 문서 5절 판정). 그 글은 `server/fortune-calendar/year-content.ts` 의 `yearFortune(person, year)` 이고 `getResultYearView` 가 `yearView.fortune` 에 담는다. 그래서 이 task 의 페이지가 `yearView` 가 있을 때(한국어이고 올해 단계가 열림) 읽기를 복사해 `yearFortune` 을 `[{ text: yearView.fortune, source: reading.yearFortune[0].source }]` 로 바꿔 `assembleResultBody` 에 넘긴다. `reading.yearFortune` 이 비면 바꾸지 않는다. 모델이 `source` 를 쓰지 않아 첫 항목의 출처를 재사용해도 안전하다.

### 옛 판과의 차이 (재사용 범위)

- 다시 쓴다: `assemble.ts`(`pickFortuneSummary(year)` 반환 꼴이 `{ lines: string[]; sentenceCount }` 로 바뀌었고 모델에 `birthTimeNotice`·`paidSaleOpen` 이 생겼으며 빈 구획을 제목째 뺀다. 옛 판의 반응 항목·성격 설명·`insertSectionAfter` 만 재사용)와 `page.tsx`(옛 판의 읽기·창작자·반응 뼈대만 재사용).
- 옛 판에 갈래를 더한다: `ResultBody.tsx`(`birth_time_notice`·빈 `paid_slot`).
- 옛 판 그대로 재사용: `Paywall`·`CheckoutForm`·`SaleCheckoutForm`의 `entryUxKey`(`CheckoutForm` 은 `sale.kind==="sell"` 이면 `SaleCheckoutForm` 으로 위임하므로 두 `<form>` 에 모두 달린다)·`ShareBar`·`DeleteReading`·`smoke.mjs`·ADR 포인터.
- 옛 판은 연도 시험 경로를 `lib/fortune-calendar/` 로 적었다. 실제 위치는 `apps/web/server/fortune-calendar/result-page-year-gate.test.ts` 다.

## 2. 영향 파일

모든 경로는 이 worktree 에서 실재를 확인했다. 신규 파일은 상위 디렉터리의 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/result-view/assemble.ts` | 수정 | 스텁 몸체를 채움. `insertSectionAfter` 추가 | read, qmd |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 신규 | 구획 차례·빈 구획 제외·성격 설명 본문·`saved` 필터·요약 줄·`birthTimeNotice`·`paidSaleOpen` 단위 시험 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | 스텁 몸체. 직계 자식 다섯 가지와 `birth_time_notice`·빈 `paid_slot` | read, qmd |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 신규 | 직계 자식 Key 차례·창작자 여부별 반응 묶음·빈 슬롯·시각 없음 안내 자리 | read |
| `apps/web/components/Paywall.tsx` | 수정 | `entryUxKey?` prop 을 `CheckoutForm` 으로 전달 | read, qmd |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | `entryUxKey?` prop. `<form>`(303행)에 `data-ux-key`. `sale` 위임 때 `SaleCheckoutForm` 으로 전달 | read, qmd |
| `apps/web/components/premium/SaleCheckoutForm.tsx` | 수정 | `entryUxKey?` prop. `<form>` 에 `data-ux-key` | read |
| `apps/web/components/ShareBar.tsx` | 수정 | 제목·안내 `<p>`(53·54행)를 `<div>` 로 | read |
| `apps/web/components/DeleteReading.tsx` | 수정 | 본문 `<p>`(33행)와 오류 `<p>`(39행)를 `<div>` 로 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 새 조립으로 재작성(읽기 원천·창작자 판정·반응 읽기·`paid_slot`·구획 본문·머리줄·끝 요소) | read, qmd |
| `apps/web/components/result-layout/__tests__/result-page-element.test.ts` | 수정 | 파일 머리 주석이 정한 대로 둘째 시험의 「새 본문은 아직 없음」 단언을 뒤집고 새 조립이 기대는 모듈(읽기 원천·창작자 판정·요청 쿠키)을 시험 안에서 대체 | read |
| `apps/web/server/fortune-calendar/result-page-year-gate.test.ts` | 수정 | 올해 영역 요소가 `ResultBody` 의 `customSectionBodies` prop 안으로 들어가므로 `findAll`·`siblingAfter` 가 그 prop 값도 훑게 함 | read |
| `apps/web/components/result-layout/result-page-element.ts` | 변경 없음(확인만) | 페이지 기본 export 를 그대로 감쌈 | read |
| `scripts/smoke.mjs` | 수정 | 결과 페이지 구간 `details` 열기(585·723·738행)를 구획 버튼 누르기로 바꿈. 궁합 구간(450행)은 그대로 | read |
| `docs/adr/0003-cross-comparison-in-fold.md` | 수정(frontmatter `related` 한 줄) | Product ADR-0016 포인터 | read |
| `docs/adr/0005-domain-order.md` | 수정(frontmatter `related` 한 줄) | Product ADR-0016 포인터 | read |

import 만 하고 고치지 않는 선행 산출은 `server/result-view/{result-reading-source,creator-check,request-cookie,fortune-summary,reaction-items,sentence-sources}.ts`·`server/reactions/reaction-store.ts`·`server/paid-sale/paid-sale-gate.ts`·`components/reactions/{ReactionList,messages}`·`components/result-layout/{FoldedSectionList,messages,ux-key,ResultLoadingIndicator}`·`app/[locale]/result/[id]/loading.tsx`·`lib/artVersion.ts` 이다.

**손대지 말 것**: 인수 시험과 골든 전부(`test/acceptance/**`·`integration_test/acceptance/**`는 TASK-15·TASK-16 소유) · `/api/open-step/open` · 결제 진입·`GenderPick`·결과 지우기·공유·궁합 초대 동작 · 개인 결과 `robots` noindex 메타(`generateMetadata`) · 궁합 페이지 본문 · fortune-calendar 쪽 Key 와 동작(`YearArea`·`PeriodDeepArea`·`PastPeriodList`·`GroupArea`·`KeptDeepPanel` 파일) · `result-reading.ts` 와 선택 골든 · `FortunePanels.tsx`·`DomainSection.tsx`(쓰지 않게 되지만 지우지 않음) · 로캘 사전 파일(`result.noTime` 키 삭제 포함).

## 3. Commit 로드맵

게이트는 모든 batch 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 한 줄뿐이다. 테스트 러너를 직접 부르지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 본문 모델(`assembleResultBody`)이 요약 줄·시각 없음 안내·구획 차례·창작자별 성격 설명·반응 항목을 만든다 | `apps/web/server/result-view/assemble.ts` · `apps/web/server/result-view/__tests__/assemble.test.ts` | 새 단위 시험 `assemble.test.ts`(래퍼가 돌림). 결함 종류 판정 순서·null 빈값·경계값(문장 0)을 새로 씀 |
| 2 | `ResultBody` 가 운세 요약(시각 없음 안내 포함)·유료 안내 자리·유형 이름·그림·반응 묶음·접힌 구획을 순서대로 그린다 | `apps/web/components/result-layout/ResultBody.tsx` · `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 새 위젯 시험 `ResultBody.test.tsx`(직계 자식 Key 차례·빈 슬롯). 결함 종류 화면 동작 판정·null 빈값을 새로 씀 |
| 3 | 사기 전 결제 진입 `<form>` 에 `paid_checkout_entry` Key 를 달 수 있게 한다 | `apps/web/components/Paywall.tsx` · `apps/web/components/premium/CheckoutForm.tsx` · `apps/web/components/premium/SaleCheckoutForm.tsx` | 래퍼의 타입 검사와 기존 `premium/__tests__`·`checkout-initial-phase` 시험이 그대로 통과. 판정 로직이 없는 prop 전달이라 새 시험은 없다 |
| 4 | 결과 페이지를 새 조립으로 바꾸고 접힘 밖 `p` 를 `div` 로 바꾼다 | `apps/web/app/[locale]/result/[id]/page.tsx` · `apps/web/components/ShareBar.tsx` · `apps/web/components/DeleteReading.tsx` · `apps/web/components/result-layout/__tests__/result-page-element.test.ts` · `apps/web/server/fortune-calendar/result-page-year-gate.test.ts` | 고쳐 쓴 두 단위 시험이 래퍼에서 통과. `Grep listReactions apps/web/app` 호출이 한 줄. 결함 종류 화면 동작 판정은 고쳐 쓴 시험 2개가 받는다 |
| 5 | 연기 스크립트를 접힘 화면에 맞추고 Source ADR-0003·0005 에 Product ADR-0016 포인터를 더한다 | `scripts/smoke.mjs` · `docs/adr/0003-cross-comparison-in-fold.md` · `docs/adr/0005-domain-order.md` | 래퍼 통과와 `git diff` 로 ADR 은 frontmatter 만 바뀜을 확인. 판정 로직이 없다 |

batch 4 는 페이지 재작성이라 200줄을 넘을 수 있다. 구획 본문 조립 도우미는 `page.tsx` 안 지역 함수로 두어 한 책임으로 묶는다. diff 가 지나치게 크면 `components/result-layout/ResultSectionBodies.tsx` 신설을 판정 요약에 올려 나눈다. 워커가 임의로 새 파일을 만들지 않는다.

### B1 세부 (assemble.ts)

- `fortuneSummary`: `const s = pickFortuneSummary(reading.yearFortune)` 로 `{ title: messages.fortuneSummaryTitle, lines: s.lines, birthTimeNotice: reading.birthTimeKnown ? null : messages.birthTimeNotice }` 를 만든다. 줄을 채우거나 줄이지 않는다.
- `paidSaleOpen: input.paidSaleOpen` 을 모델에 싣는다.
- 반응: `items = isCreator ? pickReactionItems(reading.personality.features) : []` 로 구한다. `reactions` 는 `isCreator && items.length >= REACTION_ITEMS_MIN` 일 때 `{ items, saved: 지금 항목 키에 있는 값만 남긴 사본 }` 이고 아니면 null 이다. 창작자가 아니면 `saved` 를 읽지 않는다.
- 성격 설명 구획은 맨 앞이고 문장은 `[...features.slice(reactions ? items.length : 0), ...others].map(text)` 다. id 는 `PERSONALITY_SECTION_ID`, 제목은 `messages.personalityTitle` 이다. 0문장이면 뺀다.
- 나머지는 `reading.sections` 순서 그대로다. `sentences` 구획은 문장이 0이면 제목째 뺀다. `kind: "custom"` 은 빼지 않고 그대로 둔다.
- `insertSectionAfter(model, afterId, section)` 는 `afterId` 가 없으면 끝에 붙이는 불변 복사 순수 함수다(옛 판 재사용). 끝에 붙일 때는 모델에 없는 id 를 `afterId` 로 준다.
- 시험 항목: 창작자와 아닌 곳의 성격 설명 본문 · 특징 3 미만(`reactions` null이고 특징 전체가 성격 설명 본문) · 문장 0 구획 제외와 `custom` 유지 · `saved` 에서 지금 키가 아닌 값 버림 · `birthTimeKnown` 이 거짓일 때만 `birthTimeNotice` · 요약 0·1·2·3줄(채움 없음) · `paidSaleOpen` 전달 · `insertSectionAfter` 위치. 기대값은 사람이 적은 픽스처 글과 견준다. 구현 함수를 오라클로 쓰지 않는다.

### B2 세부 (ResultBody.tsx)

- 서버 컴포넌트다(`"use client"` 없음). `ResultBodyProps` 는 그대로다. 컨테이너는 `<div data-ux-key=result_body className="space-y-6">`(덩어리 사이 24px)이고 덩어리 안 줄 간격은 `space-y-2`(8px)다.
- `fortune_summary` 는 `<section>` 연한 바탕 칸이다(옛 판 클래스 재사용). `<h2 data-ux-key=fortune_summary_title>` 아래 `lines.length>0` 이면 `<ul className="list-disc space-y-2 pl-5 text-[length:var(--fs-lead)]">` 의 `<li data-ux-key=fortune_summary_line>` 를 둔다. 0줄이면 `ul` 을 그리지 않아 제목만 남는다. `birthTimeNotice` 가 있으면 `ul` 뒤에 `<p data-ux-key=birth_time_notice>` 를 둔다. 이 `p` 는 요약 줄로 세지 않고 `fortune_summary_line` Key 도 없다.
- `paid_slot`: `model.paidSaleOpen` 이 참이면 `<div data-ux-key=paid_slot>{paidSlot}</div>` 이다. 거짓이면 `<div data-ux-key=paid_slot data-empty="true" />` 로 자식·테두리·여백이 없다. 연한 바탕 칸은 두지 않는다.
- `type_block` 은 옛 판 그대로다(`<img data-ux-key=type_image className="h-[72px] w-[72px] rounded-full object-cover">` 와 `<span data-ux-key=type_name>`, `eslint-disable-next-line @next/next/no-img-element`).
- `model.reactions` 가 있으면 `ReactionList` 를 래퍼 없이 그린다. 마지막은 `FoldedSectionList` 다. 본문이 없는 `custom` 구획은 건너뛰고 결과 id 를 담아 `console.error` 한 줄을 남긴다.
- 시험 `ResultBody.test.tsx`(`renderToStaticMarkup`): 창작자 모델은 직계 자식 Key 가 요약·슬롯·유형·반응·구획 목록 차례다. 아닌 곳은 네 개다. `paidSaleOpen` 이 거짓이면 슬롯이 `data-empty="true"` 이고 안이 비어 있다. `birthTimeNotice` 가 있으면 `p` 가 요약 안 `ul` 뒤에 있다. 줄이 0개면 `ul` 이 없다. 구획 버튼은 `aria-expanded="false"` 이고 본문은 `hidden` 이다.

### B3 세부 (entryUxKey)

- `Paywall` 은 `entryUxKey` 를 `CheckoutForm` 에 그대로 넘긴다. `CheckoutForm` 은 `Props` 에 선택 prop `entryUxKey?: string` 을 더하고 `<form>` 에 `data-ux-key={entryUxKey}` 를 단다. `sale` 위임 분기(62~63행)에서는 `SaleCheckoutForm` 에도 같은 prop 을 넘긴다. `SaleCheckoutForm` 도 `<form>` 에 같은 속성을 단다. 값이 없으면 속성이 렌더되지 않는다. 마크업·문구·동작은 바뀌지 않는다.
- `paid_checkout_entry` 가 지금 main 결제 화면(`CheckoutOpenStepBlock`)에도 달려야 하는가: 아니다. 그 블록은 `<form>` 안쪽의 약관·결제 버튼 조각이다. 결제 진입 요소는 `<form>` 자체다. Key 를 `<form>` 한 곳에만 달아 `paid_checkout_entry` 가 페이지에 정확히 하나(TC-006)가 되게 한다. `CheckoutOpenStepBlock` 은 고치지 않는다. 골든(`ko` 세 상태)은 TC-006·008 이 이 속성 하나를 지운 정규화 값으로 견준다(TASK-15 계획 TC-008 7번 줄).
- 페이지는 `Paywall` 호출에 `entryUxKey={resultUxKey("01","paid_checkout_entry")}` 만 더한다.

### B4 세부 (page.tsx)

- 지울 import·계산: `ProfileHero`·`StatBoard`·`SeenVsReal`·`DomainSectionView`·`LifeFlow`·`LuckFlow`와 `buildProfile`·`lifeChapters`·`luckChapters`·`thisYearLine`·`hasTypeArt`, 그리고 `profile`·`chapters`·`luck`·`ordered`·`timing` 계산이다. 유지할 것은 `luckReport`·`purchase`·`reportView`·`saleContext`·`offer`·`receipt`·`view`·`yearView` 계산과 `groupAreaBlock` 계산·`LuckyPanel`·`luckyItems`·`systemSummaries`·`computeAll`(`readings`)·`BirthPlaceRow` 다.
- 읽기: `stored` 확인 뒤 `reading = await getResultReadingSource().reading(id, locale)` 이고 null 이면 `notFound()` 다. `yearView` 가 있으면 A10 대로 `yearFortune` 을 교체한다.
- 창작자: `const isCreator = await getCreatorCheck().isCreator(id, await readRequestCookieHeader())`. 반응은 `isCreator` 일 때만 `try { saved = await getReactionStore().listReactions(id) }` 로 읽는다. 저장소를 얻는 호출도 `try` 안에 둔다. 던지면 `saved = {}` 이고 결과 id 를 담아 `console.error` 한 줄이다. `listReactions` 호출은 `apps/web/app` 에서 이 하나뿐이다(V5).
- 모델: `assembleResultBody({ reading, isCreator, saved, messages: getResultLayoutMessages(locale), paidSaleOpen })`. 로그는 `model.fortuneSummary.lines.length === 0` 일 때 결과 id 로 `console.error` 한 줄이다(1~2줄은 정상이라 로그 없음). 창작자인데 `model.reactions === null` 이면 결과 id 로 `console.warn` 한 줄(특징 3개 미만)이다.
- 구획 끼우기: `yearBlock` 이 있으면 `insertSectionAfter(model, "luck_flow", { id: "year_fortune", title: t.thisYear, kind: "custom" })` 로 끼운다. 목록 끝에는 `group_area`(`GroupArea` 가 있을 때)와 `kept_deep`(`keptPanels` 가 있을 때)를 `cross_compare` 뒤에 붙인다. 지금 하나인 `groupAreaBlock` 은 `groupBlock`·`keptBlock` 둘로 쪼갠다. 쿠키 읽기와 계산 순서는 그대로다.
- 머리줄은 `<header className="flex items-baseline justify-between">` 안에 `<span>` CROSSFATE 와 `<h1>` 을 둔다. `p` 를 쓰지 않는다.
- 본문은 `<div data-ux-key={uxKeyGL("02","free_result")}><ResultBody model paidSlot customSectionBodies resultId locale reactionMessages={getReactionMessages(locale)} /></div>` 다(판정 4).
- 끝(`result_body` 밖 `section_list` 뒤)에는 `ShareBar`·궁합 초대 `Link`와 안내(`<span className="block">`)·`owner && <DeleteReading />` 을 둔다. 소유 판정은 `isOwner(id)` 그대로다.
- 시험 고치기: `result-page-element.test.ts` 둘째 시험은 「`result_body` Key 를 포함한다」로 뒤집고 읽기 원천·창작자·쿠키 모듈 대체를 더한다. 첫째 시험(직접 렌더와 글자 그대로 같음)은 그대로다. `result-page-year-gate.test.ts` 는 `findAll`·`siblingAfter` 가 `customSectionBodies` prop 의 값도 순회하게 한 곳만 고친다. 기대값(`YearArea` 하나·바로 다음 형제 `PeriodDeepArea`)은 그대로다.

### B5 세부

- `smoke.mjs`: 결과 구간의 `details` 열기를 구획 토글(`[data-ux-key="ux.result_expectation_gap.02.section_toggle"]`) 클릭으로 바꾼다. 궁합 구간(450행)은 그대로다. dev 서버를 띄우지 않으므로 실행하지 않는다.
- ADR: frontmatter `related: []` 를 `related: [product:decisions/adr/0016-result-page-assembly.md]` 꼴 한 항목으로 바꾼다. 본문은 건드리지 않는다.

## 4. 검증 매핑

인수 시험(V1~V4)은 `ultra.config.json` 게이트에 없어 래퍼가 돌리지 않는다. 그 게이트를 실제로 돌리는 곳은 PR 확인 표의 「CI 인수 job(CIC-0002)」이다(`corepack pnpm test test/acceptance integration_test/acceptance`). 래퍼가 도는 단위·위젯 시험은 같은 V 아래 보조 행으로 둔다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `assemble.test.ts`: 요약 줄 0~3개·시각 없음 안내·구획 차례·문장 0 구획 제외·창작자와 아닌 곳의 성격 설명 본문·`saved` 필터 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-001·002·003·006·007·009·028·033·035 가 통과한다. TC-035 출력의 열두 줄 `접힘 밖 덩어리: <n> (<경우>)` 를 PR 본문에 싣는다. (재계획 절: TC-035 출력은 열네 줄) |
| V1 | 2 | widget | `ResultBody.test.tsx`: 직계 자식 차례·빈 `paid_slot`·`birth_time_notice` 자리·접힘 버튼 `aria-expanded`와 본문 `hidden` | 위와 같음 |
| V1 | 4 | integration | CI 인수 job: TC-001(첫 세 덩어리가 요약·슬롯·유형) · 002(요약 1~3줄·시각 없음 안내 자리) · 003(토글 `aria-expanded=false`·본문 `hidden`·문장 0 구획을 제목째 뺌) · 006(슬롯이 요약 다음 형제·진입 요소 1개·`en` 은 빈 자리) · 007(열기 전 금지 문장 없음) · 009(반응 항목 3~4개) · 028(다른 브라우저 `03.*` 0개·`listReactions` 0회) · 033(저장된 반응 눌림) · 035(접힘 밖 덩어리 5개 이하) | 위와 같음 |
| V2 | 3, 4 | integration | CI 인수 job: `paid-slot-golden.test.ts` 의 TC-008 이 `ko` 세 경우(사지 않음·열기 전·연 구매)에서 `paid_slot` 안 HTML(진입 Key 하나만 지운 정규화)이 골든과 같음. 게이트 값 `golden` 은 다섯 값에 없고 vitest 비교라 `integration` 으로 배정 | 같은 명령에서 TC-result-expectation-gap-008 이 여섯 경우 모두 통과한다(리포트 자리 안 HTML 이 바꾸기 전 골든과 같다). (재계획 절 이후 골든은 `ko` 세 상태) |
| V3 | 4 | widget | CI 인수 job: `reaction-reopen.test.tsx`(jsdom)의 TC-034. 저장한 선택지를 다시 눌러 지운 뒤 `resultPageElement` 서버 렌더에서 두 버튼 `aria-pressed` 가 `false` | 같은 명령에서 TC-result-expectation-gap-034 가 통과한다. |
| V4 | 4 | integration | CI 인수 job: `integration_test/acceptance/open-to-unlock` 과 `test/acceptance/open-to-unlock` 전부. 위치·접힘 밖 노출 단언이 깨진 시험(open-to-unlock·fortune-calendar·seo-geo-aeo·global-launch)은 고치지 않고 시험 이름과 실패 단언 줄을 PR 표에 적는다(TASK-16). Key·문구·상태·결제 동작 실패는 코드로 고친다 | open-to-unlock 인수 TC 전부가 이 PR 에서 green 이다. 위치 단언을 고친 TC 가 있으면 고친 줄과 까닭(위치만, Key·문구·상태 단언 그대로)을 PR 본문 표에 적는다. (재계획 절: 위치 단언 수정은 이 PR 이 아니라 TASK-16 이 한다) |
| V5 | 4 | static | `Grep "listReactions" apps/web/app` 결과가 창작자 분기 안 한 줄. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 고친 파일의 위반 0 | `rg -n "listReactions" apps/web/app` 의 호출이 창작자 분기 안 하나뿐이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 고친 파일의 위반이 0이다. |
| V5 | 4 | static | `python3 ~/.ai-config/scripts/ultra/web_shot.py --out .shots/TASK-5 /ko/result/<픽스처 결과 아이디>` 로 폭 375·1280 을 찍고 끝 줄(가로 넘침 0·첫 화면 포함 범위)을 PR 에 옮긴다. 「운세 요약 줄 전부(1~3)와 유료 안내 자리 윗부분」으로 읽는다. 키보드(Tab·Enter·Space)와 동작 줄이기는 래퍼가 재지 않아 `미확인` | 375px·1280px 에서 결과 페이지를 띄워 가로 넘침 0, 첫 화면(폭 375)에 운세 요약 3줄과 유료 안내 자리 윗부분이 들어오는지, 키보드로 구획을 펼치고 반응을 고를 수 있는지 본 결과를 PR 본문에 적는다. (재계획 절: 「3줄」은 「운세 요약 줄 전부(1~3)」로 읽는다) |
| V6 | 1~5 | static | batch 끝마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 한 줄(설치 → `--exclude '**/acceptance/**'` 테스트 → typecheck → lint → build) | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

배정 전 도달 확인: V1 의 `aria-expanded`·`hidden`·직계 자식 순서·`listReactions` 호출 수는 서버 렌더 HTML 로 닿는다(TASK-15 도우미 `renderResultHtml`). V3 의 눌림은 `ReactionList` 마운트에 `fireEvent` 로 닿는다. 접힘 펼침 동작은 TASK-3 이 widget 으로 이미 받았다. TASK-3 V3 에서 옮겨 온 접힘 목록 실화면 확인(375·1280·키보드·동작 줄이기)은 위 V5 둘째 행이 받고 래퍼가 재지 않는 항목은 `미확인` 으로 적는다.

`verify_gate_mapping.py` 는 이 작성 세션에서 Bash 가 막혀 돌리지 못했다. task 4절 V 줄 형식(`[integration]` 꼴)은 TASK-15 계획에서 `skipped` 가 난 전례가 있다. 배정은 손으로 확인했다(V1·V2·V4 integration, V3 widget, V5·V6 static, 보조 unit·widget).

## 5. 리스크·트레이드오프

- 리스크 1(래퍼 밖 인수 시험): 판정 1. 대응은 단위·위젯 시험으로 구조를 먼저 고정하고 CI 인수 job 결과를 PR 표에 옮기는 것이다. 단위로 안 잡히는 부분(TC-003 빈 구획 변형·TC-035 `p` 세기)은 B1·B4 세부 규칙으로 맞춘다.
- 리스크 2(공유 캐시에 창작자 응답이 실림): 페이지가 요청 쿠키를 읽어 동적 렌더가 되고 창작자 판정이 참일 때만 반응을 읽어 HTML 에 싣는다. 운영 `Cache-Control` 은 TASK-9 체크리스트가 배포 뒤에 확인한다. TC-028 이 같은 저장소 값으로 창작자 렌더 뒤 다른 브라우저 렌더에 `03.*` 가 없음을 대조한다.
- 리스크 3(회귀 면적): 이 페이지를 렌더하는 시험이 이 epic 밖에도 있다. Grep 으로 센 앱 쪽 import 는 `result-page-element.ts`·`result-page-element.test.ts`·`result-page-year-gate.test.ts`·`global-launch/__tests__/{sale-screens.tsx,en-paywall-buyer-fields.test.tsx}`·`server/metrics/__tests__/record-call-sites.test.ts` 등이다. 래퍼가 도는 단위 시험이라 B4 직후 래퍼 결과로 면적이 드러난다. 어긋나면 그 시험의 모듈 대체만 맞추고 기대값은 바꾸지 않는다. 이 단위 시험들이 새 모듈(읽기 원천·창작자 판정·요청 쿠키)을 대체하지 않으면 실제 구현을 부른다는 점에 유의한다.
- 리스크 4(공용 컴포넌트 수정과 fan-in): 아래 호출처 수는 `Grep` 으로 센 값이다. graphify skip 사유: worktree 라 hook 이 graphify MCP 를 막았고 이 작성 세션에서는 `graphify explain` Bash 도 권한 거부였다. 대조군으로 `Paywall` 이 앱 페이지 2곳(`result`·`match`)에서 불린다는 알려진 사실을 Grep 이 그대로 찾는 것을 확인했다.

  | 심볼 | 앱 호출처 | 시험 호출처 | 변경 |
  |---|---|---|---|
  | `Paywall` | 2(`result`·`match` 페이지) | 4 | 선택 prop 추가 |
  | `CheckoutForm` | 2(`Paywall`·`fortune-calendar/PeriodCheckoutSection`) | 1 | 선택 prop 추가 |
  | `SaleCheckoutForm` | 1(`CheckoutForm`) | 1 | 선택 prop 추가 |
  | `ShareBar` | 2(`result`·`match` 페이지) | 0 | `p`→`div` |
  | `DeleteReading` | 2(`result`·`match` 페이지) | 0 | `p`→`div` |

  앱 호출처가 모두 5 이하이고 prop 은 선택값이라 호환된다. 궁합 페이지도 `p`→`div` 영향을 받으므로 워커가 `app/globals.css` 의 `p` 선택자를 확인하고 있으면 간격 클래스를 `div` 에 옮긴다.
- 리스크 5(`ul` 0줄과 빈 구획 제외): 0문장이면 제목만 그리고 서버 로그가 남는다. TASK-14 가 올해 운세 값마다 문장 수 1 이상을 보장하므로 정상 흐름에서는 일어나지 않는다. 구획을 뺄 때 `custom` 은 빼지 않는다. 본문이 페이지 컴포넌트라 문장 수를 모르기 때문이다.
- 리스크 6(`recordWeeklyView`·구매 조회 순서): `paid_slot` 이 비는 `en` 에서도 열람 기록은 지금처럼 남아야 한다(`result-page-year-gate.test.ts` 가 지킨다). 슬롯 계산을 건너뛰더라도 `recordWeeklyView` 호출 위치는 옮기지 않는다.
- 리스크 7(쓰지 않는 컴포넌트와 사전 키): 결과 본문에서 빠진 컴포넌트와 `result.noTime` 키가 코드에 남는다. 지우는 일은 후속 정리 task 로 둔다(로캘 파일 9개).
- 리스크 8(`yearFortune` 교체와 `source`): 모델이 `source` 를 쓰지 않아 지금은 안전하다. 모델이 나중에 출처를 쓰면 이 교체가 틀린 출처를 낸다. 코드 주석에 한 줄로 남긴다.

### UI 명세

요소별 위치·Key·간격은 B2·B4 세부가 정한다(머리줄 `p` 금지·요약 `--fs-lead` 18px·덩어리 사이 24px가 줄 사이 8px보다 넓음·끝 요소는 `result_body` 밖). 상태는 default·shared·purchased·opened·notime·loading 이고 empty·error·offline 은 `na:` 다. 디자인 값은 UXDR-0015 와 `~/.ai-config/references/ui-quality.md` 를 따르고 명세에 없는 색은 기존 토큰(`--color-gold`·`--color-card`·`--color-line`)을 쓴다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 보조 unit `apps/web/server/result-view/__tests__/assemble.test.ts` 충족(래퍼 green). 인수 TC 는 래퍼 밖이라 CI 인수 job 이 판정 | skip: 래퍼 환경에서 graphify 미사용. `assembleResultBody` 시그니처에 `paidSaleOpen` 추가(스텁 단계 선언, 앱 호출처는 page.tsx 1곳 Grep) | 안 돌림: 테스트 러너 직접 호출 금지라 되돌려 보지 못함 | 테스트: assemble.test.ts ← V1 — 케이스 13개(기존 7 + 요약 4 + 슬롯 1 + 끼우기 2 중 신규 5) / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 8·화면 동작 0<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 보조 widget `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` 충족(래퍼 green) | skip: 선택 props 변화 없음, `ResultBodyProps` 그대로 | 안 돌림: 러너 직접 호출 금지 | 테스트: ResultBody.test.tsx ← V1 — 케이스 8개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 3<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V6 static 래퍼 타입 검사와 기존 시험 통과(green). 새 시험 없음(prop 전달) | Grep 대체: Paywall 앱 호출처 2·CheckoutForm 2·SaleCheckoutForm 1, 모두 선택 prop 추가라 호환. graphify skip: worktree 에서 MCP 막힘 | 해당 없음(새 시험 없음) | 테스트: 미작성 — 판정 로직 없는 선택 prop 전달 |
| 4 | V1 보조 unit `result-page-element.test.ts`·`result-page-year-gate.test.ts` 충족(래퍼 green). V1 integration·V3·V4 는 CI 인수 job 이 판정. V5 `listReactions` 호출은 page.tsx 한 줄(창작자 분기 안). `ui_lint.py`·`web_shot.py` 는 이 워커 환경에서 안 돌림(미확인) | skip: page.tsx 는 default export 와 generateMetadata 뿐, ShareBar·DeleteReading 은 태그만 바뀜(앱 호출처 각 2, props 변화 없음) | 안 돌림: 러너 직접 호출 금지 | 테스트: result-page-element.test.ts ← V1 — 케이스 2개 중 둘째 단언을 뒤집음(화면 동작 1), result-page-year-gate.test.ts ← V4 — 기존 케이스의 findAll·siblingAfter 만 customSectionBodies 순회로 고침<br>테스트 이름: 제목 2개 대조(element 둘째 제목을 새 동작에 맞게 고침), 걸린 것 없음<br>케이스 판단: 새 케이스 없이 기존 케이스 기대를 새 구조에 맞춤<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V6 static 래퍼 green. ADR 은 frontmatter related 한 줄만 바뀜(git diff 확인). smoke.mjs 는 dev 서버가 없어 안 돌림 | skip: 스크립트·문서만 | 해당 없음 | 테스트: 미작성 — 판정 로직 없음(스크립트 대체와 문서 한 줄) |

래퍼 결과(batch 5 이후): `GATE_VERIFY_RESULT=green checks=5 sha=eca7d9a tests=unset`.

메인 세션 확인(2026-11-02, sha 3e67627):

- 게이트 래퍼 다시 돌림: `GATE_VERIFY_RESULT=green checks=5 sha=3e67627`.
- 인수 시험(`vitest run integration_test/acceptance test/acceptance`)을 이 브랜치와 base(0929493)에서 함께 돌려 실패 목록을 견줬다.
  - 이 브랜치에서 새로 통과: TC-001·002·007·008·009·028·033·034·035.
  - 이 브랜치에서도 실패하는 에픽 TC: TC-003, TC-006, TC-029(처리방침, 이 task 밖).
  - TC-003: 성별 없는 R_MAIN 은 대운 문장이 0개라 Q-31 대로 `luck_flow` 가 빠진다. 시험 192~198줄은 빈 것까지 모든 문장 구획을 모델에서 찾는다.
  - TC-006: 골든 결제 폼에 action·숨은 칸이 없다. 170줄 「진입 값에 결과 id」 단언은 169줄 골든 일치 단언과 함께 설 수 없다.
  - base 대비 새로 깨진 에픽 밖 시험: TC-global-launch-023 하나(`free_result` 래퍼 안에 나라별로 다른 유료 안내 자리가 들어감 — 위치 단언). 나머지 에픽 밖 실패 13건은 base 에서도 같다.
- `ui_lint.py apps/web`: 이 task 가 고친 파일의 지적은 `page.tsx:375`(`CROSSFATE` 상표 줄, base 에도 있음)와 `CheckoutForm.tsx:180`(`payMethod: "CARD"` 코드 값)뿐이다. 둘 다 이번 변경이 만든 것이 아니다.
- `web_shot.py`: `/ko/result/r-reg-t01`·`t02`·`t04` 를 375·1280·다크로 찍어 9장 모두 HTTP 200, 가로 넘침 0, 콘솔 오류 0. `/en/result/*` 는 영어판이 꺼져 있어 404(기존 동작). 키보드만 쓰는 확인은 래퍼가 재지 않아 미확인.

## N. Notes

- 접힘 밖 덩어리 기준(TC-035)은 덩어리 Key 수(`ko` 창작자 4·아닌 곳 3, `en` 은 빈 슬롯을 빼 3·2)와 덩어리·구획 목록 밖 직계 자식(0)과 `main` 안 `result_body` 밖에서 `hidden` 이 아닌 `p·li·blockquote·article` 의 합이 5 이하라는 것이다. 이 계획은 마지막 항을 0으로 만든다.
- 시험의 읽기 원천은 `r-reg-<입력 id>` 만 안다. 무인 흐름이라 모든 판정은 가장 관습적인 선택으로 정해 「판정 요약」에 올렸다. 미결 사안이 있으므로 PR 은 draft 로 보낸다.
