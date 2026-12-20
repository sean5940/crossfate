<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-21
last-reviewed: 2026-12-21
status: draft
epic-key: epic-20261220
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/tasks/TASK-0a.md
related:
  - /Users/green5940/Product/crossfate/decisions/adr/0069-omikuji-hex-box-slips-free-open.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0069 스텁 심볼·시험 지원·이관 0013

## 판정 요약

- 만드는 것: ADR-0069 6절 이름을 스텁으로 둔다. 함수는 타입 기본값을 돌려주고 `FREE_OPEN` 은 `false` 다.
  - 함께 하는 일: 시드 난수를 시험 지원으로 옮기고, 상자 장면 대역을 두고, 이관 0013 을 더하고, Rapier 를 의존성에 넣는다.
- 지금 판정할 것: 아래 미결 사안 셋이다. 모두 기본 갈래로 진행했다.
- 남은 위험: 인수 시험 22개 파일이 옛 경로 `@/server/omikuji/random` 의 `createSeededRandom` 을 import 한다. TASK-0e 가 고치기 전까지 인수 job(`CIC-0002`, 머지 기준 아님)이 red 다.
- 기본 갈래 1(GLB): 무인 세션의 Bash 권한이 원본 복사(`cp`)와 해시 계산(`shasum`)을 막았다. N절 기본 갈래대로 `OMIKUJI_BOX_GLB_SHA256 = ""` 로 두고 사본은 넣지 않았다. 빈 자리 파일과 `it.todo` 도 두지 않았다.
- 기본 갈래 2(Rapier 청크): 스텁 `scene.ts` 는 Rapier 를 import 하지 않는다. 그래서 운영 빌드에 Rapier 청크가 아직 없다. 패키지 파일 바이트를 적고 TASK-2 가 빌드에서 다시 잰다.
- 기본 갈래 3(미리보기 그림): 공통 미리보기 그림이 코드에 없다. 후보가 없어 고르지 않았고 S4a 에 알린다(확인 5).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 상자 GLB 사본과 sha256 | TASK-2 또는 사람 | 원본 `references/omikuji3d-proto-v2/model/omikuji-box.glb` 를 `apps/web/public/omikuji/box/omikuji-box.glb` 로 복사하고 `OMIKUJI_BOX_GLB_SHA256` 을 채운다. 시험은 해시가 차면 바이트 대조로 바뀐다 |
| Rapier 운영 청크 바이트 | TASK-2 | 장면이 Rapier 를 import 한 뒤 `corepack pnpm build` 의 클라이언트 청크 크기를 잰다 |
| 새 등급 공유 미리보기 그림 | S4a·TASK-1 | 공통 그림이 없다. 새 그림을 만들지, 옛 등급 그림에 대응시킬지 정한다 |

## 1. 가정·전제

- A1: Rapier 판은 pnpm 메타데이터 캐시의 `latest` 인 `0.21.0` 으로 고정했다. ADR 59줄은 「판을 고정한다」고만 적었다. 관습대로 최신 안정판을 골랐다.
- A2: `GRIP_PITCH_DEG` 는 시제품 `proto/app.js` 의 `HOLD_TILT = 0.45` 라디안을 도로 바꾼 값(약 25.78)이다. context 는 근거 파일을 `hand.js` 로 적었으나 값은 `app.js` 에 있다.
- A3: 무료 열기 모듈은 실제 배치를 따라 `apps/web/server/paid-sale/free-open.ts` 에 두었다. ADR 경로는 `apps/web/src/monetization/free-open.ts` 다(확인 7).
- A4: render-variant 의 옛 판 이름은 `LEGACY_OMIKUJI_RENDERS`·`LegacyOmikujiRender` 로 옮겨 두었다. 새 `OMIKUJI_RENDERS` 세 값과 이름이 겹치기 때문이다. 옛 판 배정 함수를 걷는 일은 TASK-2 몫이다.
- A5: `ResultView` 는 타입만 두었다. 같은 파일에 이미 `loadResultView` 가 있어 새 함수 이름이 겹친다. 함수는 TASK-1 이 만든다.
- A6: 스텁 저장소의 `issueSlip` 은 `{ status: "exhausted" }` 를 돌려주고 find 둘은 `null` 을 돌려준다. 아직 아무도 부르지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/box-3d/scene.ts` | 신규 | 6절 장면 꼴과 빈 `createBoxScene`. three 를 import 하지 않는다 | read |
| `apps/web/components/omikuji/box-3d/load.ts` | 신규 | `import("./scene")` 하나만 둔다 | read |
| `apps/web/components/omikuji/box-3d/proto-constants.ts` | 신규 | 시제품 상수 넷 | read |
| `apps/web/components/omikuji/sound-sync.ts` | 신규 | `SYNC_MARKS`·스텁 둘 | read |
| `apps/web/components/omikuji/render-variant.ts` | 수정 | 새 판 이름·한도·자격 판정, 옛 이름은 Legacy 로 옮김 | read |
| `apps/web/components/omikuji/OmikujiBucketSlot.tsx`, `draw-client.ts` | 수정 | Legacy 이름을 쓴다 | read |
| `apps/web/lib/analytics/events.ts` | 수정 | `omikuji_fallback` 이벤트 자리 | read |
| `apps/web/content/omikuji/box-asset.ts` | 신규 | GLB 주소와 빈 해시 | read |
| `apps/web/content/omikuji/slips.ko.ts` | 신규 | 등급·라벨·확률표·항목·빈 문구 풀·검사 스텁 | read |
| `apps/web/server/paid-sale/free-open.ts` | 신규 | `FREE_OPEN = false`·`isFreeOpen` | read |
| `apps/web/server/omikuji/draw.ts` | 신규 | `STICK_NO_MAX`·`SlipOutcome`·`drawSlipOutcome` 스텁 | read |
| `apps/web/server/omikuji/draw-store.ts` | 수정 | `OMIKUJI_SLIP_COLUMNS`·`SlipRecord`·메서드 셋 | read |
| `apps/web/server/omikuji/{d1,file,memory}-draw-store.ts` | 수정 | 세 구현에 같은 스텁 | read |
| `apps/web/server/omikuji/handle-draw.ts` | 수정 | issued 응답에 `stickNo?`, `DrawIssuedResponse` | read |
| `apps/web/server/omikuji/result-view.ts` | 수정 | `ResultView` 타입 | read |
| `apps/web/server/omikuji/random.ts` | 수정 | `createSeededRandom` 을 지움 | read |
| `apps/web/test-support/seeded-random.ts` | 신규 | 옮긴 `createSeededRandom` | read |
| `apps/web/test-support/omikuji-box.ts` | 신규 | `RAPIER_MARKERS`·`fakeBoxSceneModule` | read |
| `apps/web/test-support/__tests__/adr-0069-exports.test.ts` | 신규 | 이름·값·경계·대역 시험 | read |
| `apps/web/test-support/__tests__/seeded-random.test.ts` | 신규 | `omikuji.test.ts` 에서 옮긴 시드 난수 시험 | read |
| `apps/web/server/omikuji/__tests__/{omikuji,handle-draw,exports,omikuji-three-js-bucket}.test.ts`, `apps/web/test-support/__tests__/adr-0057-exports.test.ts` | 수정 | 옮긴 이름·새 이름에 맞춤 | read |
| `apps/web/scripts/omikuji-{ink,sound}/render.mts` | 수정 | 시드 난수 import 경로 | read |
| `apps/web/migrations/0013_omikuji_slips.sql` | 신규 | ADR 원문 SQL | read |
| `apps/web/package.json`, `pnpm-lock.yaml` | 수정 | `@dimforge/rapier3d-compat` 0.21.0 | read |

**손대지 말 것**: `test/acceptance/**`·`integration_test/acceptance/**`(QA 소유), 적용된 이관 0001~0012, `omikuji-three-js-bucket.test.ts` 의 `mulberry32`(TASK-1 V4 몫).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | ADR-0069 스텁·시험 지원·이관 0013 | 2절 전부 | 게이트 래퍼 전체 green |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `aic-gate-verify run --base origin/epic/epic-20261220` 의 단위·타입·린트 | 게이트 래퍼가 green 이다 |
| V2 | 1 | unit | `adr-0069-exports.test.ts` 가 6절 이름의 export 줄·시그니처·상수값을 본다 | export 시험이 있고 상수가 ADR 값과 같다 |
| V3 | 1 | static | `git grep -n "createSeededRandom" -- apps/web/server apps/web/components apps/web/lib apps/web/content apps/web/app` | 0줄이다. `apps/web/test-support/` 에는 있다 |
| V4 | 1 | unit | 해시가 비면 사본이 없음을, 차면 sha256 대조를 본다 | GLB sha256 시험이 있다 |
| V5 | 1 | integration | `d1-draw-store.test.ts` 「기록 칸 여덟」 이 0013 까지 적용한 SQLite 로 돈다 | `d1:local` 뒤 `omikuji_draws` 가 그대로이고 기록 칸 여덟 시험이 green 이다 |
| V6 | 1 | out-of-scope | 문서 항목이라 이 문서 N절이 답이다 | 확인 1~7 의 답이 있다 |
| V7 | 1 | static | `git diff --stat origin/epic/epic-20261220...HEAD` | QA 경로·`.github/` 가 0개다 |

## 5. 리스크·트레이드오프

- 리스크: 인수 시험 22개 파일이 옛 경로 import 로 깨진다.
- 대응: TASK-0e 기본 갈래가 「옛 경로를 TASK-0a 가 옮긴 경로로 고친다」고 적었다. 운영 경로에 다시 내보내기를 두면 V3 를 어긴다.
- 리스크: `rapier.mjs` 는 wasm 을 base64 로 품어 4,340,292 바이트다. 25MiB 한도에는 멀지만 첫 불러오기 시간 한도 6,000ms 에 영향을 준다.
- 대응: TASK-2 가 압축 뒤 실제 청크로 다시 잰다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 게이트 래퍼 `GATE_VERIFY_RESULT=green`(단위·타입·린트)<br>V2 충족 · unit `adr-0069-exports.test.ts` 32건<br>V3 충족 · static `git grep` 0줄<br>V4 충족 · unit 「해시가 비면 사본이 없고」 (빈 해시 갈래)<br>V5 일부 · integration `d1-draw-store.test.ts` green. `d1:local` 은 무인 권한에서 막혀 돌리지 못했다<br>V6 충족 · 이 문서 N절<br>V7 충족 · static | 미사용(스텁 심볼만 더함) | 새 export 시험은 구현 전 `box-3d/load` 모듈 없음으로 red 였다 | 테스트: 새 2파일 `apps/web/test-support/__tests__/adr-0069-exports.test.ts`(꼴·값·경계 결함), `apps/web/test-support/__tests__/seeded-random.test.ts`(옮긴 결정론 시험)<br>고친 5파일 `apps/web/server/omikuji/__tests__/exports.test.ts`(옮긴 이름 빼기), `apps/web/server/omikuji/__tests__/handle-draw.test.ts`(지역 순환 난수), `apps/web/server/omikuji/__tests__/omikuji.test.ts`(시드 시험 옮김), `apps/web/server/omikuji/__tests__/omikuji-three-js-bucket.test.ts`(물러섬 이유 이름), `apps/web/test-support/__tests__/adr-0057-exports.test.ts`(Legacy 이름)<br>모두 게이트 래퍼 관련 시험으로 green<br>테스트 이름: 한국어 서술형<br>케이스 판단: 스텁이라 값·꼴·경계만 본다<br>주석 문체: 한국어 평서문 |

## N. Notes

ADR-0069 N절 확인 항목의 답이다.

### 확인 1. 유료 자리 목록

`isPaidSaleOpen`·`offerCheckoutHref`·상품 ID·결제 화면 경로·`Paywall`·붙박이 구매 바 사용처를 `git grep` 으로 훑었다.

- 판정 모듈: `apps/web/server/paid-sale/paid-sale-gate.ts`, `apps/web/server/paid-sale/paid-entry.ts`, `apps/web/server/global-launch/sale-offer.ts`
- 상품 ID 다섯: `luck-deep`·`match-deep`(`apps/web/server/purchases/purchase-store.ts`), `week-deep`·`year-deep`·`group-deep`(기간 상품)
- 결제 화면 라우트 셋: `apps/web/app/[locale]/result/[id]/checkout/page.tsx`, `apps/web/app/[locale]/match/[id]/checkout/page.tsx`, `apps/web/app/[locale]/group/[id]/checkout/page.tsx`
- 유료 안내 자리가 있는 상세 라우트: `apps/web/app/[locale]/result/[id]/page.tsx`, `apps/web/app/[locale]/match/[id]/page.tsx`, `apps/web/app/[locale]/group/[id]/page.tsx`
- 열어보기 단계 API: `apps/web/app/api/open-step/open/route.ts`
- 화면 조각
  - 결과 유료 안내: `components/Paywall.tsx`
  - 붙박이 구매 바: `components/StickyBuyBar.tsx`, `components/premium/StickyBuyBar.tsx`, `lib/stickyBuy.ts`
  - 기간 상세(ADR-0006): `components/fortune-calendar/{PeriodDeepArea,PeriodCheckoutSection,PeriodCheckoutBlock,PreOpenBlock,PaidNotice,KeptDeepPanel}.tsx`
  - 그룹 상세(ADR-0007): `components/fortune-calendar/GroupDeepArea.tsx`
  - 열어보기 단계(ADR-0001): `components/open-step/{CheckoutOpenStepBlock,OpenStepReport,OpenedReport,ReportArea,MatchPaidItemsView}.tsx`
  - 광고 열기: `components/ad-unlock/AdOpenedDetail.tsx`, `components/checkout/ad-checkout.tsx`
  - 구매 링크: `components/global-launch/offer-href.ts`, `components/result-layout/luck-deep-checkout-href.ts`
  - 성별 고르기가 붙박이 구매 바를 그린다: `components/GenderPick.tsx` 109줄
- ADR 2.8 목록에 없던 자리: 광고 열기(`ad-unlock`)와 성별 고르기의 붙박이 구매 바(`GenderPick.tsx`)다. N절 기본 갈래대로 목록에 더한다.

### 확인 2. 결제 시작 자리

- `@portone/browser-sdk/v2` 를 동적 import 하는 운영 파일은 둘뿐이다.
  - `apps/web/components/premium/CheckoutForm.tsx` 196줄
  - `apps/web/components/global-launch/payment-window.ts` 20줄
- 둘 다 결제 화면 컴포넌트 안이다. 그 밖의 import 는 시험의 `vi.mock` 이다.
- `SaleCheckoutForm.tsx`·`CheckoutPayFlow.tsx` 는 `payment-window.ts` 를 거친다.

### 확인 3. 시드 난수 위치

- 옮기기 전: `apps/web/server/omikuji/random.ts`
- 옮긴 뒤: `apps/web/test-support/seeded-random.ts`
- 고친 단위 시험·스크립트: `omikuji.test.ts`(시드 시험을 `test-support/__tests__/seeded-random.test.ts` 로 옮김), `handle-draw.test.ts`(지역 `cyclingRandom` 으로 바꿈), `exports.test.ts`, `scripts/omikuji-{ink,sound}/render.mts`
- 옛 경로를 쓰는 인수 시험 22개 파일(QA 소유, TASK-0e 가 고친다)
  - `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts`
  - `test/acceptance/epic-20261119/{tc-004-007-008-odds-gauge,tc-012-draw-event,tc-016-event-privacy}`
  - `test/acceptance/epic-20261119-i2/{tc-003-draw-event,tc-006-event-privacy}`
  - `test/acceptance/epic-20261119-i3/{tc-005-daily-limit,tc-007-effects-order}`
  - `test/acceptance/omikuji-draw/task1-draw-panel`
  - `test/acceptance/omikuji-draw-i3/{support/helpers,task1-server,task1-sound,task2-draw-panel,task2-result-server}`
  - `test/acceptance/omikuji-draw-i4/{task3-events,task3-sound}`
  - `test/acceptance/omikuji-draw-i5/{task1-events,task2-draw-event,task2-sound}`
  - `test/acceptance/omikuji-draw-i6/{task1-draw-event,task1-share-events,task1-sound}`

### 확인 4. 이관 다음 번호

- `origin/epic/epic-20261220` 와 main 체크아웃 모두 `0012` 가 마지막이다. 새 파일은 `0013_omikuji_slips.sql` 이다.
- 칸 차이 고정 시험 `sqliteD1UpTo.test.ts`·`consent-record.test.ts` 는 0005 기준이라 고치지 않았다. 둘 다 green 이다.

### 확인 5. 새 등급 공유 미리보기 그림

- 공유 페이지 `apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx` 는 `omikujiPreviewPath(grade, verseNo)` 를 쓴다.
- 그림은 옛 일곱 등급 × 시 다섯 = PNG 35장이다(`apps/web/public/omikuji/og/v1/`).
- 사이트 공통 미리보기 그림(루트 `opengraph-image` 나 기본 PNG)은 없다.
- 그래서 고를 후보가 없다. 새 등급 열에 맞는 그림을 어떻게 낼지 S4a·TASK-1 이 정한다.

### 확인 6. Rapier 청크 크기

- 스텁 장면은 Rapier 를 import 하지 않아 운영 빌드에 Rapier 청크가 아직 없다.
- 패키지 `@dimforge/rapier3d-compat@0.21.0` 의 파일 바이트(`wc -c`)
  - `dist/rapier.mjs`: 4,340,292 (wasm 을 base64 로 품음, 청크가 될 파일)
  - `dist/rapier.cjs`: 4,343,409
  - `dist/rapier_wasm3d_bg.wasm`: 3,082,103
- 25MiB(26,214,400 바이트) 한도의 약 17% 다. TASK-2 가 빌드 청크로 다시 잰다.

### 확인 7. ADR 6절 경로와 실제 경로

| ADR 6절 경로 | 실제 경로 |
|---|---|
| `apps/web/src/omikuji/box-3d/*` | `apps/web/components/omikuji/box-3d/*` |
| `apps/web/src/omikuji/render-variant.ts` | `apps/web/components/omikuji/render-variant.ts` |
| `apps/web/src/omikuji/sound-sync.ts` | `apps/web/components/omikuji/sound-sync.ts` |
| `apps/web/src/omikuji/draw.ts` | `apps/web/server/omikuji/draw.ts` |
| `apps/web/src/omikuji/draw-store.ts` | `apps/web/server/omikuji/draw-store.ts` |
| `apps/web/src/omikuji/result-view.ts` | `apps/web/server/omikuji/result-view.ts` |
| `apps/web/src/analytics/events.ts` | `apps/web/lib/analytics/events.ts` |
| `apps/web/src/monetization/free-open.ts` | `apps/web/server/paid-sale/free-open.ts` |

`apps/web/content/omikuji/slips.ko.ts` 와 `box-asset.ts` 는 ADR 이 이미 실제 경로로 적었다.
