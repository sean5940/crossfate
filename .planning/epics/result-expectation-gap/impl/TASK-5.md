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

넷째 시도(브랜치 `feat/result-expectation-gap-TASK-5-r5`)는 셋째 시도(PR #318) 코드를 그대로 최신 epic root(16ebefee, TC-003 시험 고침 #319 포함) 위에 다시 커밋했다. 코드는 셋째 시도 head(a8fc736f)와 트리가 같다(`git diff --stat` 빈 출력). 아래 「넷째 시도 검증」 소절이 이 브랜치 head 에서 다시 잰 결과다. 그 밖의 본문은 셋째 판 그대로다.

셋째 판이다(Q-34~38 재계획 뒤). 둘째 시도(브랜치 `feat/result-expectation-gap-TASK-5-r2`, PR #311 draft)의 코드를 출발점으로 삼고 재계획 차이만 얹었다. 둘째 시도는 TASK-17·18 이 epic root 에 들어오기 전 base 에서 잘랐다. git merge·cherry-pick·`checkout --` 가 권한상 막혀 있어 둘째 시도 파일을 Read 해 이 worktree 에 다시 썼다. 둘째 시도 base 와 지금 epic root 사이에 이 task 가 고치는 파일은 바뀌지 않았다(`git diff --stat` 빈 출력으로 확인).

## 판정 요약

- 만드는 것: 둘째 판과 같다. (1) `assembleResultBody` 몸체와 `insertSectionAfter`. (2) `ResultBody` 서버 컴포넌트. (3) 사기 전 결제 진입 `<form>` 두 곳에 `paid_checkout_entry` Key. (4) `page.tsx` 새 조립과 fortune-calendar 자리 옮김. (5) 접힘 밖 `p` 를 `div`·`span` 으로. (6) 연기 스크립트와 Source ADR-0003·0005 포인터.
- 셋째 판에서 바뀐 것(재계획 소절 Q-34·35 뒤, Q-36~38 뒤):
  1. 모델 칸 `paidSaleOpen` → `paidSlotShown`, `assembleResultBody` 인자도 같은 이름. `ResultBodyProps.paidSlot` 은 `JSX.Element | null`.
  2. `paidSlotShown` 이 거짓이면 `paid_slot` 요소를 렌더 트리에 넣지 않는다(빈 `data-empty` 요소를 걷음). 요약 다음 형제가 `type_block` 이다.
  3. 자리를 둘지는 `!shouldOmitPaidOffer(locale, purchased, saleContext.globalLaunch)` 하나로 정한다. `purchased` 는 `getReportView` 결과가 `pre_open`·`opened` 인가다. 지금 페이지가 쓰던 `findUnlockedPurchase(...) !== null` 은 결제 확인 전 구매(환불 안 됨)에도 참이라 바꿨다. 자리 안의 `omitPaidOffer` 갈래도 같은 값을 쓴다.
  4. 결제 진입 마크업·`targetId`·`action`·`sale` prop 은 그대로다. `paid_checkout_entry` 는 `<form>` 속성 하나뿐이다.
  5. TASK-18 도우미 `submitPaidCheckoutEntryForTest` 가 `paidSlot` prop 안으로 옮겨 간 `Paywall` 을 찾지 못했다. 재계획 소절대로 찾는 길(`findPaywallProps`)에 `paidSlot` 만 더했다. 반환 칸과 대상 id 규칙은 그대로다.
- 지금 판정할 것(task V·brief·청사진과 다르게 가거나 근거 없이 정한 것):
  1. (넷째 시도에서 풀림: #319 가 시험 전제를 고쳐 TC-003 이 통과한다. 아래는 셋째 판 기록이다.) TC-003 이 이 PR 에서도 빨갛다. 시험 249줄이 R_MAIN(`t01`, 성별 없음)의 읽기에 대운 구획 문장이 1개 이상 있기를 미리 요구한다. 결과 읽기(TASK-1)는 성별이 없으면 대운 문장을 비운다(`result-reading.test.ts` 75~81줄이 그 동작을 지킨다). 시험 주석은 「READINGS 24건이 모두 성별이 있다」 고 적었지만 `SELECTION_FIXTURE_INPUTS` 의 `t01`·`t04` 에 성별이 없다. 시험 파일은 QA 소유라 이 PR 에서 고치지 않았다. 사람이 시험 전제(성별 있는 결과로 바꾸기 등)를 정해야 한다.
  2. 판매가 닫힌 언어 판에서 결제 확인 전 무료 기간 기록(`legacyBodyOpen` 갈래, `getReportView` 는 `unchanged`)만 있는 결과는 `purchased` 가 거짓이라 자리를 빼고 그 기존 렌더(`LuckReportView`)도 보이지 않는다. 재계획 소절이 `purchased` 를 `getReportView` 결과에서만 얻으라고 정해 그대로 따랐다. 한국어 판은 판매가 열려 있어 해당하지 않는다.
  3. 둘째 판 판정 2·3·4·5·6·8·9(유형 그림 문양 대체 생략, 머리 시각 요소 제거, `free_result` 래퍼 위치, `p`→`div`, fortune-calendar 자리 대응, 시각 없음 안내 자리, ADR frontmatter 포인터)는 그대로 유효하다. 둘째 판 문서 원문은 PR #311 브랜치에 있다.
  4. 자리 이름 대응(PR 본문에 옮긴다): 「올해 영역」=`YearArea` · 「올해 상세 자리」=`PeriodDeepArea` · 「지난해 목록」=`PastPeriodList` · 「그룹 자리」=`GroupArea` · 「남은 판 자리」=`KeptDeepPanel`.
- 남은 위험: (a) TC-003(위 1). (b) 다른 에픽 인수 시험 가운데 이 PR 에서 새로 빨개진 것은 TC-global-launch-023 하나다(무료 결과 래퍼 안에 나라마다 다른 유료 안내 자리가 들어감 — 범위 단언). 재계획 소절대로 고치지 않고 TASK-16 에 넘긴다. (c) 키보드만 쓰는 확인은 래퍼가 재지 않아 미확인이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-global-launch-023 무료 결과 범위 단언 | TASK-16(QA) | 범위를 유료 안내 자리 밖으로 좁히기 |
| 판매가 닫힌 언어 판의 무료 기간 기록 표시(판정 2) | 사람 | 그대로 둘지, `purchased` 에 무료 기간 기록을 더할지 |
| `kept_deep` 구획 제목 규칙과 유형 그림 문양 대체 생략(둘째 판 미결 그대로) | 상류 확인 요청 4·디자인 | 확인 |

## 1. 가정·전제

둘째 판 1절 A1~A10 그대로다. 바뀐 것은 A6·A7 하나로 합친다.

- A6′: `paid_slot` 안은 지금 페이지의 리포트 자리 조각을 같은 차례로 그대로 넣는다. `paidSlotShown` 이 거짓이면 페이지가 리포트 자리를 만들지 않고 `null` 을 넘기며 `ResultBody` 는 `paid_slot` 요소를 그리지 않는다. 열람 기록(`recordWeeklyView`)과 소유 판정 위치는 옮기지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/server/result-view/assemble.ts` | 수정 | 몸체·`insertSectionAfter`·`paidSlotShown` |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 신규 | 모델 단위 시험 |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | 직계 자식 다섯 가지, 자리 없는 갈래 |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 신규 | 위젯 시험 |
| `apps/web/components/Paywall.tsx`·`premium/CheckoutForm.tsx`·`premium/SaleCheckoutForm.tsx` | 수정 | `entryUxKey` 선택 prop |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 새 조립, `purchased` 판정 |
| `apps/web/components/ShareBar.tsx`·`DeleteReading.tsx` | 수정 | `p`→`div` |
| `apps/web/components/result-layout/__tests__/result-page-element.test.ts` | 수정 | 새 본문 단언으로 뒤집음 |
| `apps/web/server/fortune-calendar/result-page-year-gate.test.ts` | 수정 | `customSectionBodies` 도 훑음 |
| `apps/web/test-support/paid-entry-flow.ts` | 수정 | `paidSlot` prop 도 훑음(찾는 길만) |
| `scripts/smoke.mjs` | 수정 | 구획 토글 누르기 |
| `docs/adr/0003-cross-comparison-in-fold.md`·`0005-domain-order.md` | 수정(frontmatter) | ADR-0016 포인터 |

## 3. Commit 로드맵

| 순서 | 커밋 |
|---|---|
| 1 | 결과 본문 모델(`assemble.ts`·시험) |
| 2 | `ResultBody`·시험 |
| 3 | 결제 진입 `entryUxKey` |
| 4 | 페이지: 산 결과 판정과 결제 진입 Key |
| 5 | 페이지: 결과 읽기·창작자·반응 읽기, 그룹·남은 판 나눔 |
| 6 | 페이지: 조립한 결과 본문으로 그림, 시험 둘 맞춤 |
| 7 | 페이지: 옛 계산 걷기, `ShareBar`·`DeleteReading` `p`→`div` |
| 8 | 연기 스크립트·ADR 포인터 |
| 9 | 결제 진입 관측 도우미 찾는 길 |

페이지 커밋은 하네스 커밋 규모 가드(프로덕션 200줄) 때문에 넷으로 나눴다.

## 4. 검증 매핑

| Task 검증 (Vn) | 게이트 | 결과 |
|---|---|---|
| V1 | integration(인수, 로컬 실행) | TC-001·002·006·007·009·028·033·035 통과. TC-003 실패(판정 1). TC-035 열네 줄은 PR 본문 |
| V2 | integration(골든) | TC-008 통과 |
| V3 | widget | TC-034 통과 |
| V4 | integration | open-to-unlock 인수 시험 전부 통과. base 대비 새 실패는 TC-global-launch-023 하나 |
| V5 | static | `listReactions` 는 `apps/web/app` 에서 창작자 분기 안 한 곳. ui_lint 고친 파일 지적 2건은 base 에도 있는 줄. web_shot 6장 통과 |
| V6 | static | 게이트 래퍼 green |

## 5. 리스크·트레이드오프

둘째 판 5절 그대로에 판정 1·2 를 더한다.

### UI 명세

둘째 판 그대로다. 자리를 빼는 결과는 `paid_slot` 요소가 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 보조 unit 충족(래퍼 green) | skip: 무인 worktree, Grep 으로 `paidSaleOpen`·`paidSlotShown` 사용처 확인(앱 1곳·인수 시험 1파일) | 안 돌림: 래퍼만 씀 | 테스트: assemble.test.ts ← V1 — 케이스 13개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 8·화면 동작 0<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개<br>주석 문체: 0건 |
| 2 | V1 보조 widget 충족(래퍼 green) | skip: props 꼴만 `JSX.Element \| null` 로 넓힘 | 안 돌림 | 테스트: ResultBody.test.tsx ← V1 — 케이스 8개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 3<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 자리 없는 갈래 케이스를 새 판으로 바꿈<br>주석 문체: 0건 |
| 3 | V6 static(래퍼 green) | Grep: `Paywall` 앱 호출처 2·`CheckoutForm` 2·`SaleCheckoutForm` 1, 모두 선택 prop | 해당 없음 | 테스트: 미작성 — 판정 없는 prop 전달 |
| 4 | V1·V3·V4 인수 시험 로컬 실행(위 4절). V5 `listReactions` 한 곳 | skip: 페이지는 default export 와 generateMetadata 뿐 | 안 돌림 | 테스트: result-page-element.test.ts ← V1 — 둘째 단언을 뒤집음(화면 동작 1), result-page-year-gate.test.ts ← V4 — 찾는 길만 고침, paid-entry-flow.ts(도우미) ← V1 TC-006 — 찾는 길만 고침<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 새 케이스 없음<br>주석 문체: 0건 |
| 5 | V6 static(래퍼 green) | skip: 스크립트·문서 | 해당 없음 | 테스트: 미작성 — 판정 로직 없음 |

래퍼 결과: `GATE_VERIFY_RESULT=green checks=5 sha=7254c958`(도우미 고침을 작업트리에 둔 상태). 그 전 회차에서 `en-paywall-pages.test.tsx` 가 `Unexpected end of JSON input` 으로 한 번 빨갰고 다음 회차에 그대로 통과했다(파일 저장소를 함께 읽는 시험의 타이밍 실패로 보고 코드는 고치지 않았다).

인수 시험 대조(이 브랜치 vs epic root 0cd9ef37, `vitest run test/acceptance integration_test/acceptance`):

- 이 브랜치에서 새로 통과: TC-001·002·006·007·008·009·028·033·034·035.
- 둘 다 실패: TC-003, TC-029(처리방침, 이 task 밖), env 두 건(ux-copy·ux-registry, 이 task 밖), fortune-calendar 025·050·051·057, seo-geo-aeo 001·003·010·015·049·057.
- 이 브랜치에서 새로 실패: TC-global-launch-023.

화면(`web_shot.py`, 개발 서버 파일 저장소에 만든 합성 결과 두 건 `shot-gender`·`shot-notime`): 375·1280·다크 6장 모두 HTTP 200, 가로 넘침 0, 첫 로드 스크롤 0, 콘솔 오류 0. 테스트 하네스 전용 아이디(`r-reg-*`)는 개발 서버에 없어 404 다. 키보드만 쓰는 확인은 미확인.

### 넷째 시도 검증 (2026-11-03, head e0a266bb)

- 게이트 래퍼: `GATE_VERIFY_RESULT=green checks=5 sha=e0a266bb`. 첫 회차는 global-launch 단위 시험 둘(`offer-area-pages`·`usd-reference-pages`)이 `Unexpected end of JSON input` 으로 빨갰고 코드를 고치지 않은 다음 회차에 통과했다(셋째 판에 적은 파일 저장소 타이밍 실패와 같은 꼴).
- 이 에픽 인수 시험(`vitest run test/acceptance/result-expectation-gap`): 62건 중 61건 통과. TC-003 은 #319 뒤로 통과한다. 실패는 TC-029(처리방침 반응 기록 항목, 이 task 밖) 하나다.
- open-to-unlock 인수 시험: 201건 중 199건 통과. 실패 둘은 brief 원문 대조 env 시험(`support-ux-copy`·`support-ux-registry`)으로 셋째 판에서도 base 와 함께 실패했다. 리포트 자리 Key·문구·상태 단언은 모두 통과다.
- `listReactions`: `apps/web/app` 안 호출은 `page.tsx` 의 `if (isCreator)` 안 한 곳.
- ui_lint: 이 task 가 고친 파일의 지적은 `page.tsx` 의 `CROSSFATE` 머리글(base 에도 있는 글자, 여러 줄 `p` 를 한 줄 `span` 으로 줄여 린트가 새로 잡음)과 `CheckoutForm.tsx` 의 결제 수단 값 `"CARD"`(오탐) 둘이다.
- web_shot: `shot-gender`·`shot-notime` 두 결과 × 375·1280·375 다크 6장, 모두 HTTP 200·가로 넘침 0·첫 로드 스크롤 0·콘솔 오류 0. 375 첫 화면에 운세 요약 세 줄과 유료 안내 자리 윗부분이 들어온다. 키보드만 쓰는 확인은 미확인.

## N. Notes

- 덩어리 세기(TC-035): `ko` 창작자 4·다른 브라우저 3, `en` 사지 않음 3·2, `en` 산 결과 4·3.
