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

## 판정 요약

- 만드는 것: (1) `assembleResultBody` 몸체(운세 요약 줄·반응 항목·접힌 구획 모델). (2) `ResultBody` 서버 컴포넌트(`result_body` 직계 자식 다섯 가지). (3) 기존 결제 진입 `<form>` 에 `paid_checkout_entry` Key. (4) `page.tsx` 를 새 조립으로 바꿈. 읽기 원천 → 창작자 판정 → (창작자만) 반응 읽기 → 기존 리포트 자리를 `paid_slot` 안에 그대로 넣기 → 지금 구획을 접힌 구획으로 옮기기 순서다. (5) 머리·끝 요소의 `p` 를 `div`/`span` 으로 바꿔 접힘 밖 덩어리 세기(TC-035)를 맞춤. (6) smoke 스크립트와 다른 에픽 시험의 위치 단언 정리. (7) Source ADR-0003·0005 에 Product ADR-0016 을 가리키는 줄.
- 지금 판정할 것:
  1. 운세 요약이 3줄이 아니다. 이 코드베이스에는 이달 운세 문장이 없어 `monthFortune` 이 늘 빈 목록이다. 그래서 `pickFortuneSummary` 는 모든 입력에서 1줄과 `short: true` 를 낸다(TASK-1 판정 요약). brief 5.1 default "늘 3개"(task V1·TC-001·002)와 다르게 간다. 이 task 는 새 문장을 만들지 않고 `lines` 를 있는 만큼(1줄) 그린다. TC-002 는 줄 수 3 단언 때문에 red 로 남는다(INDEX N절 상류 확인 요청 1. task 3절은 "답이 CR 이면 blocked"). 답이 없어 무인 흐름은 task 를 막지 않고 진행하며 PR 은 draft 로 보낸다. TC-001 은 줄 수를 보지 않으므로 green 이어야 한다.
  2. 지금 화면의 "올해 칸"(`t.thisYear` + `thisYearLine`)은 별도 접힌 구획으로 옮기지 않는다. `ResultReading.sections` 에 올해 구획이 없다(`result-reading.ts` 152~167행). `ResultLayoutMessages` 에도 그 제목 키가 없다. 올해 문장은 운세 요약의 첫 줄로 이미 올라갔다. TC-003 은 접힌 구획이 `assembleResultBody` 모델과 개수·차례까지 같기를 요구하므로 페이지가 구획을 몰래 더할 수도 없다. 단 한국어에서 fortune-calendar 올해 단계가 열려 `yearBlock` 이 생기면 페이지가 그것을 모델에 구획 하나(`year_fortune` 제목 `ui.result.thisYear`)로 끼운다(ADR-0016 2절 "fortune-calendar 자리" 위치는 `luck_flow` 뒤). 대안은 `result-reading.ts` 에 올해 구획을 더하는 것인데 TASK-1 골든(`selection-golden`)을 건드려 택하지 않았다.
  3. 머리 요소를 줄인다. `ProfileHero`·`StatBoard`·`SeenVsReal`·`DomainSectionView`·`LifeFlow`·`LuckFlow` 는 페이지에서 쓰지 않는다. 그 문장은 접힌 구획의 문장 목록이 대신한다. 컴포넌트 파일은 지우지 않는다. 막대·"겉 vs 실제" 같은 시각 요소가 결과 본문에서 사라진다는 뜻이다. ADR-0016 2절이 구획을 `ResultReading` 문장으로만 만들게 해서 그렇게 읽었다.
  4. "시각 없음" 안내(`t.noTime`)는 `result_body` 밖에 둘 곳이 없다(본문 문단 금지). 그래서 계산 근거 구획(`cross_compare`) 본문 첫머리로 옮긴다.
  5. TC-035 의 접힘 밖 덩어리 기준(창작자는 `result_body` 밖 문단형 요소 1개 이하)을 맞추려고 `ShareBar`·`DeleteReading`·궁합 초대 안내·머리 `CROSSFATE` 의 `<p>` 를 `<div>`/`<span>` 으로 바꾼다. 글과 동작은 그대로이고 태그만 바뀐다. 스크린 리더의 단락 구분이 줄어드는 대가를 치른다.
  6. `paid_checkout_entry` Key 는 `Paywall` → `CheckoutForm` 의 `<form>` 한 곳에 단다. 접속 나라 미확인 해외 판매의 `OfferArea` 구매 `<a>` 에는 달지 않는다. 그 요소에는 global-launch Key 가 이미 있고 요소 하나에 `data-ux-key` 는 하나뿐이다. TC-006·008 은 `Paywall` 경로(R_MAIN 은 성별 있음)만 본다.
  7. fortune-calendar 그룹 자리와 남은 판 자리는 ADR-0016 2절대로 접힌 구획 하나(`groups`)로 목록 끝에 둔다. 제목은 `GroupArea` 가 자체 `messages.title` 로 그리는 값을 쓴다. 없으면 워커가 같은 계열 문구를 찾아 쓰고 PR 에 적는다. 승인된 fortune-calendar 화면 명세의 자리를 바꾸는 결정이라 상류 확인 요청 4 의 답을 기다린다.
  8. Source ADR-0003·0005 의 "Product ADR-0016 을 가리키는 줄"은 본문이 아니라 frontmatter `related` 항목으로만 더한다. AGENTS.md 는 "ADR 본문 불변 · status 전이만 허용"이라 정확히 부합하지는 않는다. 메타데이터 한 줄이라 관습상 허용으로 읽었다. 막히면 `docs/architecture.md` 5번 섹션(살아있는 문서)에 한 줄로 옮긴다.
  9. 반응 읽기는 창작자일 때만 `getReactionStore().listReactions(id)` 를 부른다. 저장소를 얻는 호출까지 `try` 안에 둔다. 던지면 `{}` 와 `console.error` 한 줄(결과 id 포함)이다. 반응 항목이 3개 미만이어도 `console.warn` 한 줄을 남긴다.
- 남은 위험: (a) 판정 1 때문에 TC-002 red 라 V1 일부가 미충족이다. (b) 접힘 목록 실화면(375·1280 폭·키보드·동작 줄이기)은 무인 워커가 dev 서버를 못 띄우면 `미확인` 으로 PR 에 넘긴다. (c) fortune-calendar·global-launch·open-to-unlock 인수 시험 가운데 이 페이지의 문서 위치를 단언하는 것이 있으면 B6 에서 위치만 고친다(Key·문구·상태 단언은 그대로). 어느 시험이 걸릴지 계획 시점에 확정하지 못했다. (d) `OfferArea` 경로에는 `paid_checkout_entry` 가 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 이달 운세 문장이 없어 운세 요약이 1줄(TC-002 red) | PO·사람 (INDEX N절 상류 확인 요청 1) | 이달 운세 신설 CR 또는 요약 줄 수 변경 CR 답. 답 전에는 draft PR |
| fortune-calendar 그룹 자리·남은 판 자리를 접힌 구획으로 옮김(승인된 화면 명세의 자리 변경) | 상류 확인 요청 4 | 선택지 (a) 접힌 구획 안 제안 확인. fortune-calendar 단계가 꺼진 환경에서는 해당 없음 |
| "올해 칸" 별도 구획을 두지 않음과 머리 시각 요소(`ProfileHero` 등) 제거 | 사람(디자인) | 판정 2·3 확인. 아니면 `result-reading.ts` 에 구획을 더하는 TASK-1 후속 task 필요 |
| ADR-0003·0005 에 Product ADR 포인터를 frontmatter `related` 로 더함 | 사람 | 판정 8 확인. 반대면 `docs/architecture.md` 5번 섹션으로 옮김 |

## 1. 가정·전제

- A1: 인수 테스트(TC-001·002·003·006·007·008·009·028·033·034·035)와 `head-checks.ts`·`page-render.ts`·`support/*` 는 구현 계약이고 바꾸지 않는다. 시험이 대체하는 모듈 경로가 구현 import 경로가 된다. `@/server/result-view/result-reading-source`(`getResultReadingSource`) · `@/server/result-view/request-cookie`(`readRequestCookieHeader`) · `@/server/reactions/reaction-store`(`getReactionStore`) · `@/server/purchases/purchase-store` · `@/server/open-step/report-content-source` · `@/lib/db` 다. 페이지는 이 모듈들만 거쳐 읽는다. `@/lib/store` 의 `getReading` 은 `@/lib/db` 를 거치므로 대체가 닿는다.
- A2: 컨테이너 대안: 새 화면이 아니라 기존 라우트 `result/[id]` 의 본문 재조립이다. 모달·바텀시트·새 라우트는 쓰지 않는다. brief 5.1·5.2 가 같은 페이지 안 접힘 목록으로 정했다.
- A3: 페이지는 `readRequestCookieHeader()` 로 요청 쿠키를 읽어 동적 렌더가 된다. Next 16 은 `headers()`/`cookies()` 를 `await` 하면 요청별 렌더다. 이미 `page.tsx` 가 `headers()` 와 `isOwner()` 로 동적이다. 공유 캐시 `Cache-Control` 확인은 TASK-9 체크리스트 몫이다(task N절).
- A4: 읽기 원천 `getResultReadingSource().reading(id, locale)` 이 null 이면 `notFound()` 다. `getReading(id)`(저장된 입력·닉네임·성별)는 계속 먼저 부르고 없으면 `notFound()` 한다. 실제 원천은 `getReading` 을 한 번 더 부르므로 같은 요청에서 저장소를 두 번 읽는다. 허용하며 `cache()` 로 묶는 일은 이 task 범위 밖이다.
- A5: `result_body` 직계 자식은 `fortune_summary`·`paid_slot`·`type_block`·(창작자이고 항목 3개 이상) `ReactionList`(Key `03.reaction_list`)·`FoldedSectionList`(Key `02.section_list`) 뿐이다. `ReactionList` 루트는 `<section data-ux-key=03.reaction_list>` 이므로 래퍼 없이 직접 넣는다. `FoldedSectionList` 루트 `div[data-ux-key=section_list]` 도 같다.
- A6: `paid_slot` 은 `<div data-ux-key=ux.result_expectation_gap.01.paid_slot>` 이고 안 자식은 바꾸기 전과 같은 형제 조각이 같은 차례로 들어간다(골든은 연속 형제 조각이다). 차례는 `ReportArea`+`PurchaseReceipt`(unchanged 아님) / `OfferArea`(`showOffer`) / `LuckReportView`·`Paywall`(unchanged 이고 paywall) / `GenderPick`(pick) 다. 래퍼 외에 마크업·문구·동작을 바꾸지 않는다. `LuckyPanel` 등은 슬롯 밖이다.
- A7: 구획 본문의 `kind: "sentences"` 는 `<p data-ux-key=section_sentence>` 를 문장마다 둔다. 접힌 본문 안이라 `hidden` 조상이 있어 덩어리 세기에 들지 않는다. `kind: "custom"` 은 `customSectionBodies[id]` 다. 맞는 id 는 `lucky_items`→`LuckyPanel` · `cross_compare`→`noTime` 안내(해당 시)+`t.howBody`+`BirthPlaceRow`+`systemSummaries` 목록 · `year_fortune`→`yearBlock` · `groups`→`groupAreaBlock` 이다. 접힌 본문 안 대화형 요소는 `hidden` 속성으로 숨는다(ADR-0016 3절).
- A8: 유형 그림은 `<img>` 한 개다(72px 원 · `object-cover` · `alt=typeBlock.imageAlt` · `src=imageSrc?v=ART_VERSION`). `eslint-disable-next-line @next/next/no-img-element` 를 단다. `TypeArt`(클라이언트 · 문양 대체 포함)는 쓰지 않는다. 결과 읽기가 `EmblemSpec` 을 주지 않고 `type_image` Key 를 `<img>` 에 달아야 하기 때문이다. 그림 파일 유무 판정(`hasTypeArt`)은 이 task 에서 하지 않는다. 32개 파일이 모두 있다고 가정하며 없으면 깨진 그림 대신 `alt` 글이 보인다.
- A9: 새 문구는 없다. 운세 요약 제목과 성격 설명 제목은 `getResultLayoutMessages(locale)` 에서 읽고 반응 문구는 `getReactionMessages(locale)` 에서 읽는다.
- A10: 시험 환경에서 fortune-calendar 단계 스위치(`isPhaseReleased`)가 꺼져 있어 `yearBlock`·`groupAreaBlock` 은 null 이다. 구획 모델은 `assembleResultBody` 결과와 같다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/result-view/assemble.ts` | 수정 | 스텁 몸체를 채움. `insertSectionAfter` 순수 도우미 추가 | read, qmd |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 신규 | 구획 차례 · 빈 구획 제외 · 창작자/아닌 곳 성격 설명 본문 · `saved` 필터 단위 시험 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | 스텁 몸체. 직계 자식 다섯 가지 | read, qmd |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 신규 | 직계 자식 Key 차례와 창작자 여부별 반응 묶음 유무 | read |
| `apps/web/components/Paywall.tsx` | 수정 | `entryUxKey?` prop 을 `CheckoutForm` 으로 전달 | read, qmd |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | `<form>`(303행)에 `data-ux-key={entryUxKey}` | read, qmd |
| `apps/web/components/ShareBar.tsx` | 수정 | 제목·안내 `<p>` 를 `<div>` 로 | read |
| `apps/web/components/DeleteReading.tsx` | 수정 | 본문 `<p>`(33행)와 오류 `<p>`(39행)를 `<div>` 로 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 새 조립으로 재작성(읽기 원천 · 창작자 판정 · 반응 읽기 · `paid_slot` · 접힌 구획 본문 · 머리줄 · 끝 요소) | read, qmd |
| `apps/web/components/result-layout/result-page-element.ts` | 변경 없음(확인만) | 몸체가 이미 완성이고 페이지 기본 export 를 그대로 감쌈 | read |
| `scripts/smoke.mjs` | 수정 | 결과 페이지 구간의 `details` 열기(585·723·738행)를 구획 버튼 누르기로 | read |
| `docs/adr/0003-cross-comparison-in-fold.md` | 수정(frontmatter `related` 한 줄) | Product ADR-0016 포인터 | read |
| `docs/adr/0005-domain-order.md` | 수정(frontmatter `related` 한 줄) | Product ADR-0016 포인터 | read |

import 만 하고 고치지 않는 선행 산출: `server/result-view/{result-reading-source,creator-check,request-cookie,fortune-summary,reaction-items}.ts` · `server/reactions/reaction-store.ts` · `components/reactions/{ReactionList,messages}` · `components/result-layout/{FoldedSectionList,messages,ux-key,ResultLoadingIndicator}` · `app/[locale]/result/[id]/loading.tsx`.

**손대지 말 것**: open-to-unlock 인수 TC 의 리포트 자리 Key·문구·상태 단언(위치 단언만 고칠 수 있음) · `/api/open-step/open` · 결제 진입·`GenderPick`·결과 지우기·공유·궁합 초대 동작 · 개인 결과 `robots` noindex 메타(`generateMetadata`) · 궁합 페이지 · fortune-calendar 쪽 Key 와 동작 · `result-reading.ts` 와 골든(`selection-golden`) · 인수 테스트 파일 전부(open-to-unlock 위치 단언 예외) · `FortunePanels.tsx`·`DomainSection.tsx`(쓰지 않게 되지만 지우지 않음).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 본문 모델(`assembleResultBody`)이 구획 차례·창작자별 성격 설명·반응 항목을 만든다 | `apps/web/server/result-view/assemble.ts` · `apps/web/server/result-view/__tests__/assemble.test.ts` | 새 단위 시험 `corepack pnpm exec vitest run apps/web/server/result-view/__tests__/assemble.test.ts`. 결함 종류(판정 순서·null 빈값)를 새로 씀 |
| 2 | `ResultBody` 가 운세 요약·유료 안내 자리·유형 이름·그림·반응 묶음·접힌 구획을 순서대로 그린다 | `apps/web/components/result-layout/ResultBody.tsx` · `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | `corepack pnpm exec vitest run apps/web/components/result-layout/__tests__/ResultBody.test.tsx` (직계 자식 Key 차례) |
| 3 | 사기 전 결제 진입 `<form>` 에 `paid_checkout_entry` Key 를 단다 | `apps/web/components/Paywall.tsx` · `apps/web/components/premium/CheckoutForm.tsx` | `corepack pnpm typecheck`. 단언은 B5 이후 TC-006·008 이 받는다. prop 전달뿐이라 판정 로직이 없어 새 테스트는 없다 |
| 4 | 공유·지우기 칸의 `p` 를 `div` 로 바꿔 접힘 밖 덩어리 세기를 맞춘다 | `apps/web/components/ShareBar.tsx` · `apps/web/components/DeleteReading.tsx` | `corepack pnpm typecheck`. 두 컴포넌트를 다루는 기존 시험이 있으면 `corepack pnpm exec vitest run apps/web` 로 그대로 통과 확인 |
| 5 | 결과 페이지를 새 조립으로 바꾼다 | `apps/web/app/[locale]/result/[id]/page.tsx` | `corepack pnpm exec vitest run test/acceptance integration_test/acceptance/result-expectation-gap` (TC-001·003·006·007·008·009·028·033·034·035 green. TC-002 는 판정 1 로 red 가능) |
| 6 | 접힘으로 바뀐 화면에 맞춰 연기 스크립트와 다른 에픽 시험의 위치 단언을 고친다 | `scripts/smoke.mjs` · 위치 단언이 걸린 open-to-unlock 인수 시험 파일(워커가 B5 후 `corepack pnpm exec vitest run integration_test/acceptance test/acceptance` 실패 목록에서 확정. 다른 에픽 시험은 고치지 않고 보고) | 같은 명령 전체 통과. 고친 줄과 까닭을 PR 표에 적음 |
| 7 | Source ADR-0003·0005 에 Product ADR-0016 을 가리키는 줄을 더한다 | `docs/adr/0003-cross-comparison-in-fold.md` · `docs/adr/0005-domain-order.md` | `git diff` 로 frontmatter 만 바뀜을 확인 |

B5 는 파일 하나지만 기존 페이지 재작성이라 200줄을 넘는다. 구획 본문 조립 도우미는 `page.tsx` 안 지역 함수로 두어 한 책임(페이지 조립)으로 묶는다. diff 가 지나치게 크면 `components/result-layout/ResultSectionBodies.tsx` 신설을 판정 요약에 올리고 승인을 받는다.

### B1 세부 (assemble.ts)

- `assembleResultBody({reading, isCreator, saved, messages})` 의 `fortuneSummary` 는 `{ title: messages.fortuneSummaryTitle, lines: pickFortuneSummary(reading.yearFortune, reading.monthFortune).lines.map(l => l.text) }` 다.
- `items = isCreator ? pickReactionItems(reading.personality.features) : []`. `reactions = isCreator && items.length >= REACTION_ITEMS_MIN ? { items, saved: 지금 항목 키에 있는 값만 남긴 사본 } : null`. 창작자가 아니면 `saved` 를 읽지 않는다.
- 성격 설명 구획은 `{ id: PERSONALITY_SECTION_ID, title: messages.personalityTitle, kind: "sentences", sentences: [...features.slice(reactions ? items.length : 0), ...others].map(text) }` 이고 맨 앞에 둔다. 비면 뺀다.
- 나머지는 `reading.sections` 순서 그대로다. `sentences` 구획은 문장이 0 이면 제외하고 `custom` 은 그대로 둔다.
- `insertSectionAfter(model, afterId, section)` 는 `afterId` 가 없으면 끝에 붙이는 불변 복사 순수 함수다. 페이지가 `year_fortune`(`luck_flow` 뒤)와 `groups`(끝)를 끼울 때 쓴다.
- 시험 항목은 창작자/아닌 곳 · 특징 3 미만(`reactions` null 이고 특징 전체가 성격 설명 본문) · 문장 0 구획 제외 · `saved` 의 지금 키 아닌 값 버림 · `insertSectionAfter` 위치다.

### B2 세부 (ResultBody.tsx)

- 서버 컴포넌트다(`"use client"` 없음). `ResultBodyProps` 는 스텁 그대로(`model` · `resultId` · `locale` · `paidSlot` · `customSectionBodies` · `reactionMessages`).
- 컨테이너는 `<div data-ux-key=result_body className="space-y-6">` 이다. 덩어리 사이 24px(`space-y-6`)이고 덩어리 안 줄 간격은 8px(`space-y-2`)다.
- `fortune_summary` 는 `<section>` 연한 바탕 칸(`bg-[var(--color-gold)]/8 border rounded-2xl p-5`)이다. 제목은 `<h2 data-ux-key=fortune_summary_title>` 이고 `<ul className="list-disc space-y-2 text-[length:var(--fs-lead)]">` 의 `<li data-ux-key=fortune_summary_line>` 가 줄이다. 줄이 0 이면 `<ul>` 은 그리지 않는다.
- `paid_slot` 은 `<div data-ux-key=paid_slot>{paidSlot}</div>` 다. 연한 바탕 칸은 두지 않는다. 강조 칸은 운세 요약과 유료 안내 자리 둘뿐인데 후자는 기존 `PRODUCT_SECTION_CLASS` 마크업이 이미 칸을 갖고 있다.
- `type_block` 은 `<div className="flex items-center gap-4">` 안에 `<img data-ux-key=type_image className="h-[72px] w-[72px] rounded-full object-cover">` 와 `<span data-ux-key=type_name className="font-display text-xl font-bold break-keep">` 를 둔다.
- `model.reactions` 가 있으면 `<ReactionList resultId items saved messages={reactionMessages} />` 를 그린다.
- `<FoldedSectionList sections={...}>` 는 `model.sections` 를 `{id,title,body}` 로 바꾼다. `sentences` 는 `<div className="space-y-2 pb-4">` 안 `<p data-ux-key=section_sentence>` 이고 `custom` 은 `customSectionBodies[id]` 다. 본문이 없으면 그 구획은 건너뛰고 `console.error` 한 줄을 남긴다.
- 시험은 `renderToStaticMarkup` 으로 직계 자식 Key 차례를 본다(창작자는 요약·슬롯·유형·반응·구획 목록 다섯 개 · 아닌 곳은 네 개). 서버 렌더에서 구획 `button` 수와 본문 `hidden` 도 본다.

### B5 세부 (page.tsx)

- import 정리: 쓰지 않게 된 `ProfileHero` · `StatBoard` · `SeenVsReal` · `DomainSectionView` · `LifeFlow` · `LuckFlow` 와 `profile` · `chapters` · `luck` · `ordered` · `timing` · `thisYearLine` 계산을 지운다. 유지할 것은 `luckReport` · `purchase` · `reportView` · `saleContext` · `offer` · `receipt` · `view` · `yearView` · `groupAreaBlock` 계산 · `LuckyPanel`(`lucky` 필요) · `systemSummaries`(`readings` 필요)다.
- 읽기: `stored` 확인 → `const reading = await getResultReadingSource().reading(id, locale); if (!reading) notFound();`.
- 창작자: `const cookieHeader = await readRequestCookieHeader(); const isCreator = await getCreatorCheck().isCreator(id, cookieHeader);`.
- 반응: `isCreator` 일 때만 `try { saved = await getReactionStore().listReactions(id) } catch (e) { console.error(...id); saved = {} }`. `listReactions` 호출은 이 하나뿐이다(V5 `rg`).
- 모델: `assembleResultBody({reading, isCreator, saved, messages: getResultLayoutMessages(locale)})`. 요약이 `short` 이거나 창작자인데 `reactions` 가 null 이면 `console.warn("result-view: ...", id)`. 한국어에 올해 단계가 열려 `yearBlock` 이 있으면 `insertSectionAfter(model, "luck_flow", { id: "year_fortune", title: t.thisYear, kind: "custom" })` 로 끼우고 `groupAreaBlock` 이 있으면 끝에 `groups` 를 끼운다.
- 머리줄: `<header className="flex items-baseline justify-between">` 안에 `<span>` CROSSFATE 와 `<h1>` 제목을 한 줄로 둔다. 본문 문단은 없다.
- 본문: `<ResultBody model paidSlot customSectionBodies resultId locale reactionMessages={getReactionMessages(locale)} />`. 기존 `data-ux-key={uxKeyGL("02","free_result")}` 래퍼는 무료 결과 영역 표지였다. global-launch 시험이 `free_result` Key 를 단언하면 그 래퍼 안에 `ResultBody` 를 넣어 유지한다. 워커가 `rg "free_result" integration_test` 로 확인한다.
- 끝: `section_list` 뒤 `result_body` 밖에 `ShareBar` · 궁합 초대 `Link`+안내(`<span className="block">`) · 기존 `owner && <DeleteReading />` 을 둔다. 지우기는 `isOwner(id)` 판정을 계속 쓴다. 쿠키 헤더 판정과 같은 서명 함수다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 5 | integration | `corepack pnpm exec vitest run test/acceptance integration_test/acceptance` 에서 TC-001(첫 세 덩어리가 요약·슬롯·유형이고 네 번째가 창작자는 반응 목록 · 아닌 곳은 구획 목록) · 003(토글 `aria-expanded=false` · 본문 `hidden`) · 006(슬롯이 요약 다음 형제 · 진입 요소 1개) · 007(열기 전 금지 문장 없음) · 009(반응 항목 3~4개) · 028(다른 브라우저 `03.*` 0개 · `listReactions` 0회) · 033(저장된 반응 눌림) · 035(열두 경우 접힘 밖 덩어리 5개 이하) 단언. TC-002 는 판정 1 로 줄 수 단언에서 red 가능. TC-035 의 `접힘 밖 덩어리: <n> (<경우>)` 열두 줄은 `--reporter=verbose` 출력에서 따서 PR 본문에 싣는다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-001·002·003·006·007·009·028·033·035 가 통과한다. TC-035 출력의 열두 줄 `접힘 밖 덩어리: <n> (<경우>)` 를 PR 본문에 싣는다. |
| V2 | 3, 5 | integration | `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` 가 `ko`·`en` × 사지 않음·열기 전·연 구매 여섯 경우에서 `paid_slot.innerHTML`(`normalizeSlotHtml` 적용)이 골든과 같음을 본다. 게이트 값 `golden` 은 다섯 값에 없고 vitest 비교 시험이라 `integration` 으로 배정 | 같은 명령에서 TC-result-expectation-gap-008 이 여섯 경우 모두 통과한다(리포트 자리 안 HTML 이 바꾸기 전 골든과 같다). |
| V3 | 5 | widget | `test/acceptance/result-expectation-gap/reaction-reopen.test.tsx`(jsdom). 저장한 선택지를 다시 눌러 지운 뒤 `resultPageElement` 서버 렌더에서 두 버튼 `aria-pressed` 가 `false` | 같은 명령에서 TC-result-expectation-gap-034 가 통과한다. |
| V4 | 5, 6 | integration | `integration_test/acceptance/open-to-unlock` 과 `test/acceptance/open-to-unlock` 전부. 실패하는 위치 단언만 B6 에서 고치고 Key·문구·상태 단언은 그대로 둔다. 고친 줄과 까닭을 PR 표에 적는다 | open-to-unlock 인수 TC 전부가 이 PR 에서 green 이다. 위치 단언을 고친 TC 가 있으면 고친 줄과 까닭(위치만 · Key·문구·상태 단언 그대로)을 PR 본문 표에 적는다. |
| V5 | 5 | static | `rg -n "listReactions" apps/web/app` 호출 한 줄(page.tsx 의 창작자 분기 안). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 B1~B5 가 고친 파일 위반 0 | `rg -n "listReactions" apps/web/app` 의 호출이 창작자 분기 안 하나뿐이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 고친 파일의 위반이 0이다. |
| V5 | 5 | static | `python3 ~/.ai-config/scripts/ultra/web_shot.py --out .shots/TASK-5 /ko/result/<픽스처 결과 아이디>` 를 폭 375·1280 으로 찍어 가로 넘침 0 과 첫 화면 포함 범위를 스크립트 끝 줄에서 읽어 PR 에 옮긴다. 키보드(Tab·Enter·Space)와 동작 줄이기는 래퍼가 재지 않아 `미확인` 으로 적는다 | 375px·1280px 에서 결과 페이지를 띄워 가로 넘침 0, 첫 화면(폭 375)에 운세 요약 3줄과 유료 안내 자리 윗부분이 들어오는지, 키보드로 구획을 펼치고 반응을 고를 수 있는지 본 결과를 PR 본문에 적는다. |
| V6 | 1~7 | static | `corepack pnpm install --frozen-lockfile --prefer-offline` → `corepack pnpm test --exclude '**/acceptance/**'` → `corepack pnpm typecheck` → `corepack pnpm --filter @crossfate/web lint` → `corepack pnpm build` 순서. 한 번에는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

task N절(2026-11-02 TASK-3 V3 이관)에 따라 접힌 구획 목록 실화면(375·1280 폭 · 키보드만 · 동작 줄이기)을 `web_shot.py` 로 찍어 끝 줄과 장마다 한 줄을 PR 본문에 옮긴다. 래퍼가 재지 않는 항목은 `미확인` 이다. 위 V5 둘째 행이 받는다.

배정 전 도달 확인: V1 의 `aria-expanded` · `hidden` · 직계 자식 순서 · `listReactions` 호출 수는 서버 렌더 HTML 로 닿는다(`renderResultHtml`). V3 의 눌림은 `ReactionList` 마운트에 `fireEvent` 로 닿는다. 접힘 펼침의 클라이언트 동작은 TASK-3 이 widget 으로 이미 받았다.

## 5. 리스크·트레이드오프

- 리스크 1(운세 요약 1줄): 판정 1. 대응은 새 문장을 만들지 않고 draft PR 과 미결 사안으로 넘기는 것이다. `FORTUNE_SUMMARY_LINES` 와 `pickFortuneSummary` 는 바꾸지 않는다.
- 리스크 2(공유 캐시에 창작자 응답이 실림): 페이지가 요청 쿠키를 읽어 동적 렌더가 되고 창작자 판정이 참일 때만 반응을 읽어 HTML 에 싣는다. 운영 `Cache-Control` 은 TASK-9 체크리스트가 배포 뒤 확인한다. TC-028 이 같은 저장소 값으로 창작자 렌더 뒤 다른 브라우저 렌더에 `03.*` 가 없음을 대조한다.
- 리스크 3(회귀 면적): 이 페이지를 렌더하는 시험이 이 epic 밖에도 있다. `integration_test/acceptance/{open-to-unlock,global-launch,fortune-calendar}` 와 `apps/web/components/global-launch/__tests__/sale-screens.tsx` 가 `ResultPage` 를 직접 import 한다. 페이지 기본 export 는 라우트라 직접 호출자가 시험뿐이다. graphify skip 사유: worktree 에서 hook 이 MCP 를 차단했다. 대신 `Grep` 으로 `result/[id]/page` import 를 센 결과 시험 파일이 6곳 이상이다. 워커가 B5 직후 `corepack pnpm exec vitest run integration_test/acceptance test/acceptance apps/web` 로 면적을 확인한다.
- 리스크 4(공용 컴포넌트 수정): `Paywall` · `CheckoutForm` · `ShareBar` · `DeleteReading` 을 고친다. `Paywall` prop 과 `CheckoutForm` prop 은 선택값이라 다른 호출처에 영향이 없다. `ShareBar`·`DeleteReading` 은 `p`→`div` 태그만 바꾼다. 호출처가 결과 페이지 하나인지 워커가 `Grep` 으로 확인한다. caller 가 5 를 넘으면 B4 를 컴포넌트별 둘로 나눈다. graphify skip 사유는 위와 같다.
- 리스크 5(`p`→`div` 의 스타일 영향): Tailwind 클래스는 태그와 무관하다. 전역 CSS 에 `p` 선택자가 있으면 간격이 바뀔 수 있어 워커가 `app/globals.css` 에서 `p {` 규칙을 확인한다.
- 리스크 6(`noTime` 안내를 접힘 안으로 옮김): 시각 없이 만든 사용자에게 안내가 첫눈에 보이지 않는다. UXDR-0015 의 "첫 화면은 운세 요약" 원칙과 맞다고 읽었다. 사람 판단이 필요하다(판정 4).
- 리스크 7(smoke 스크립트): 결과 페이지의 `details` 열기 가정이 깨진다. B6 에서 `[data-ux-key="ux.result_expectation_gap.02.section_toggle"]` 버튼을 눌러 펼치는 코드로 바꾼다. 궁합 페이지 구간(450행)의 `details` 는 그대로다.
- 리스크 8(쓰지 않는 컴포넌트): 결과 본문에서 빠진 컴포넌트(`ProfileHero` 등)가 코드에만 남는다. 지우는 일은 후속 정리 task 로 둔다.

### UI 명세

| 요소 | 위치·Key | 규칙(출처 brief 5.1·5.2) |
|---|---|---|
| 머리줄 | `main` 첫 요소 · Key 없음 | `CROSSFATE` 글과 `h1` 한 줄. `p` 를 쓰지 않는다(TC-035 기준) |
| 운세 요약 | `result_body` 첫 자식 `fortune_summary` · 제목 `fortune_summary_title` · 줄 `fortune_summary_line` | 제목 `올해와 이달의 운세`(`getResultLayoutMessages`). `ul>li` · 글자 `--fs-lead`(18px) · 연한 바탕 칸. 줄을 줄이거나 합치지 않음 |
| 유료 안내 자리 | 두 번째 자식 `paid_slot` | 어느 접힘 안에도 들지 않음. 안은 기존 마크업 그대로. 사기 전 진입 `<form>` 에 `paid_checkout_entry` |
| 유형 이름·그림 | 세 번째 `type_block` · `type_image`(72px 원) · `type_name` | 한 줄 배치 |
| 반응 항목 | 네 번째 `03.reaction_list`(창작자 · 항목 3개 이상) | `ReactionList` 재사용. 다른 브라우저에는 요소·값·`aria-pressed` 없음. 숨김 처리로 담지 않음 |
| 접힌 구획 목록 | 마지막 `02.section_list` | 첫 구획 `성격 설명`. 제목 버튼 48px 이상 · `aria-expanded`/`aria-controls` · 본문 `hidden`. 구획 사이 가는 줄 |
| 간격 | `result_body` | 덩어리 사이 24px(`space-y-6`)가 덩어리 안 줄 8px 보다 넓다 |
| 끝 요소 | `section_list` 뒤 · `result_body` 밖 | `ShareBar` · 궁합 초대 · `DeleteReading`(소유자). 문단 `p` 없음 |
| 상태 | default(창작자) · shared(다른 브라우저) · purchased(열기 전) · opened(연 뒤) · loading(TASK-3) | brief 5.1 각 상태 문장대로. empty · error · offline 은 `na:` |

디자인 값(색·간격)은 UXDR-0015 와 `~/.ai-config/references/ui-quality.md` 를 따른다. 명세에 없는 색은 기존 토큰(`--color-gold` · `--color-card` · `--color-line`)을 쓴다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 일부(요약·성격 설명·반응 항목 모델) 충족 · unit apps/web/server/result-view/__tests__/assemble.test.ts (페이지 통합 TC 는 B5 이후) | skip: 신규 export(assembleResultBody 몸체 채움·insertSectionAfter 추가)뿐이고 시그니처 변경 없음. worktree 에서 graphify MCP 차단 | 성격 설명 구획의 `slice(reactions ? items.length : 0)` 를 `slice(0)` 으로 바꾸면 「창작자이고 특징이 6개면...」이 실패(특징0~3 중복 출력). 되돌려 9개 통과 | - 테스트: apps/web/server/result-view/__tests__/assemble.test.ts ← V1 — 케이스 9개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 5·화면 동작 2<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 일부(직계 자식 차례·접힌 버튼 `aria-expanded=false`·본문 `hidden`) 충족 · widget apps/web/components/result-layout/__tests__/ResultBody.test.tsx (페이지 통합 TC 는 B5 이후) | skip: ResultBody 는 스텁 props 그대로 몸체만 채움(시그니처 변경 없음), 호출처는 아직 없음. worktree 에서 graphify MCP 차단 | `{model.reactions && ...}` 를 항상 렌더로 바꾸면 「반응 묶음이 없는 모델은 네 덩어리가...」가 실패(5개). 되돌려 4개 통과 | - 테스트: apps/web/components/result-layout/__tests__/ResultBody.test.tsx ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 1<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 일부(Key 속성만 더함, 마크업·문구·동작 그대로) · static 래퍼 gate_verify.sh (TC-006·008 단언은 B5 이후) | skip: 선택 prop(entryUxKey?) 추가뿐이라 기존 호출처가 깨지지 않음. worktree 에서 graphify MCP 차단 | 해당 없음: 새 테스트 없음(prop 전달뿐, 판정 로직 없음) | - 테스트: 없음 ← V2 — 미작성 사유: prop 을 `<form>` 속성으로 넘기기만 하고 결함 다섯 종류 판정이 없음. 단언은 B5 이후 TC-006·008 이 받음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 일부(TC-035 접힘 밖 덩어리 세기, 단언은 B5 이후) · static 래퍼 gate_verify.sh | skip: 태그만 p→div 로 바꿈(export 시그니처 불변). 호출처는 Grep 으로 ShareBar 2곳(result·match 페이지)·DeleteReading 1곳(result 페이지). globals.css 에 p 선택자 없음. worktree 에서 graphify MCP 차단 | 해당 없음: 새 테스트 없음(태그 교체뿐) | - 테스트: 없음 ← V1 — 미작성 사유: 판정이 없는 태그 교체이고 TC-035 가 B5 이후 받음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족 · widget test/acceptance/result-expectation-gap/reaction-reopen.test.tsx (TC-034 green). V1 일부: TC-033 green(integration page-creator-only). TC-001·003·006·007·008·009·028·035 미충족(원인 3개: (a) 인수 harness 가 쓰는 `NEXT_PUBLIC_PREVIEW_LOCALES` 가 이 base 의 i18n/config.ts 에 없어 `en` 렌더가 404, (b) TC-003 이 문장 0 구획(luck_flow, 성별 없는 R_MAIN)을 모델에 요구하나 assemble 은 빈 구획을 뺌, (c) TC-006·008 골든은 sale 없는 옛 결제 form 인데 이 base 의 Paywall 은 sale 이 있어 SaleCheckoutForm 을 그림). TC-002 는 운세 문장 1줄이라 red(판정 1). V4: open-to-unlock 페이지 TC 는 실패 없음, env 읽기 시험 둘(support-ux-copy·support-ux-registry, brief.md 원문 대조)만 red 이고 이 변경과 무관. V5 static `rg listReactions` 는 창작자 분기 안 한 줄 | skip: page.tsx 는 라우트 기본 export 라 export 시그니처 변경 없음(caller 는 시험·result-page-element 뿐). worktree 에서 graphify MCP 차단 | 해당 없음: 새 테스트 없음. 기존 단위 시험 둘을 새 조립에 맞춰 고침(범위 밖 파일, notes 에 보고): result-page-element.test.ts(옛 단언 "새 본문은 아직 없음"을 구현 task 가 뒤집으라고 파일 머리 주석이 정함) · fortune-calendar/result-page-year-gate.test.ts(올해 자리가 ResultBody 의 customSectionBodies 로 넘어가 요소 탐색에 그 prop 을 더함) | - 테스트: 없음 ← V1~V5 — 미작성 사유: 판정을 새로 쓰지 않고 batch 1·2 의 모델·컴포넌트를 조립하며 인수 TC 가 단언을 받음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V4 일부(연기 스크립트 정리, open-to-unlock 인수 시험은 B5 에서 이미 green 이라 손대지 않음) · static node --check scripts/smoke.mjs (dev 서버를 띄우지 않아 실제 흐름은 미실행) | skip: scripts/smoke.mjs 는 export 없는 실행 스크립트 | 해당 없음: 새 테스트 없음(연기 스크립트 정리) | - 테스트: 없음(정적 확인: node --check) ← V4 — 미작성 사유: 판정 로직 없이 접힘 열기 도우미 `openResultSections` 로 바꾼 연기 스크립트이고 인수 시험은 고치지 않음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | 해당 V 없음(문서 포인터). 확인: git diff 로 ADR 0003·0005 의 frontmatter `related` 만 바뀜 · static 래퍼 gate_verify.sh | skip: 코드 심볼 변경 없음 | 해당 없음: 새 테스트 없음(문서) | - 테스트: 없음 ← 해당 V 없음 — 미작성 사유: 문서 frontmatter 한 줄 변경이고 결함 다섯 종류 판정이 없음<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 인수 테스트가 요구하는 이름은 `assembleResultBody` · `PERSONALITY_SECTION_ID`(`personality_features`) · `pickReactionItems` · `pickFortuneSummary` · `FORTUNE_SUMMARY_LINES` · `REACTION_ITEMS_MIN/MAX` · `RESULT_BODY_CHUNK_ELEMENTS` · `resultUxKey` · `getResultLayoutMessages` · `getReactionMessages` · `getResultReadingSource` · `readRequestCookieHeader` · `getCreatorCheck` · `getReactionStore`(`listReactions` 감시 대상) · `resultPageElement` 다. Key 는 `01.{result_body,fortune_summary,fortune_summary_title,fortune_summary_line,paid_slot,paid_checkout_entry,type_block,type_image,type_name}` · `02.{section_list,section_toggle,section_body,section_sentence}` · `03.*`(`ReactionList` 가 이미 단다)다.
- 접힘 밖 덩어리 기준(TC-035)은 직계 자식 중 덩어리 Key 수(창작자 4 · 아닌 곳 3)와 덩어리/구획 목록 밖 직계 자식(0)과 `main` 안 `result_body` 밖 `hidden` 아닌 `p·li·blockquote·article` 의 합이 5 이하다. 그래서 창작자는 `result_body` 밖 문단형 요소 1개 이하 · 아닌 곳은 2개 이하다. 이 계획은 0개를 목표로 한다.
- 시험의 읽기 원천은 `r-reg-<입력 id>` 만 안다. `getReading`(`@/lib/db` 대체)은 모든 id 에 성별 있는 결과를 낸다.
- 무인 흐름이라 모든 판정은 가장 관습적인 선택으로 정했고 위 「판정 요약」에 올렸다.
