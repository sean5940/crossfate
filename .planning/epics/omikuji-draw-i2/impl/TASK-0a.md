<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: omikuji-draw-i2
task-id: TASK-0a
input-docs:
  - .planning/epics/omikuji-draw-i2/brief.md
  - .planning/epics/omikuji-draw-i2/tasks/TASK-0a.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0041 6절 새 심볼 스텁과 공용 값(공유 ID·이관 0012·불태우기 메모리 저장소·이벤트 표·시험 세계) 채우기, N절 확인 항목 기록

## 판정 요약

- 만드는 것: 화면 없이 심볼과 공용 값만 둔다. 공유 ID(`share-id.ts`)·공유 주소(`paths.ts`)·이관 0012·`DrawStore` 공유 메서드 세 구현·`loadSharedView`·불태우기 상수와 메모리 저장소·문구 상수와 UX Key·이벤트 일곱·시험 세계(`test-support/omikuji.ts`)는 실제 값이다. 나머지 ADR-0041 6절 심볼은 던지지 않는 스텁이다. 영향 파일은 신규 30개와 수정 15개이고 batch 는 12개다.
- 지금 판정할 것: 없음. task V·brief·청사진과 다르게 가는 결정이 없다. task 가 값을 정하지 않은 기본값은 1절 A4~A9 에 적었고 PR 본문에 옮긴다.
- 남은 위험: (1) 충돌 재시도 SQL 이 `sqliteD1()` 과 운영 D1 에서 다를 수 있다(task N절 그대로. 시험 대역 기준으로만 선다). (2) 이관 번호 0012 가 `origin/main` 과 겹칠 수 있다(A2). (3) 이관 0012 를 운영 D1 에 적용하기 전에 새 코드를 배포하면 `purgeIssuedBefore` 가 표 없음으로 던진다(발급 응답은 그대로이고 로그만 남는다). (4) 확인 항목 (나)·(라)는 명령 실행 권한이 없어 「확인 못함」이 있다. V5 는 그 줄로도 충족이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

새 화면을 그리지 않는 task 라 컨테이너(라우트·모달·시트) 대안 비교는 하지 않는다. 공유 페이지 라우트는 ADR-0041 2.3 이 정했고 이 task 는 빈 요소 스텁만 둔다. 결함 수정 task 가 아니라 근본 원인 표는 뺐다.

- A1: 스텁은 던지지 않고 타입 기본값(`null`·`[]`·`false`·`'unknown_request'`·`'not_found'`·빈 요소)을 낸다. 컴포넌트 스텁은 앞 증분 관례대로 반환 타입을 `JSX.Element | null` 로 넓히고 `OmikujiBurnStage` 만 `children` 을 그대로 그린다. 채우는 task 가 `JSX.Element` 로 좁힌다.
- A2: 이관 번호는 0012 다. S4a 가 본 마지막이 `0011_ad_unlock.sql` 이고 이 worktree 도 같다. AGENTS.md 규칙이 `origin/main` 최신 번호 다음이라고 하므로 B1 첫 줄에서 `git fetch` 뒤 `origin/main` 의 `apps/web/migrations/` 를 보고 0012 가 이미 있으면 다음 번호로 올린다. 올리면 시험 이름·PR 본문과 TASK-3 의 0013 가정을 함께 알린다.
- A3: 파일 저장소는 `.data/omikuji-draws.json` 한 파일에 `{ draws, shares }` 를 쓴다. `load`·`save` 가 두 배열을 함께 읽고 쓴다. 지금 `save` 는 `{ draws }` 만 써서 그대로 두면 공유 행이 지워진다.
- A4: `ensureShareId` 의 `created_at` 은 `new Date()` 시스템 시각이다. `DrawStore` 에 시계가 없고 보관 판정은 뽑기 행의 `issued_at` 으로 하므로 `created_at` 은 판정에 쓰지 않는다.
- A5: `loadSharedView` 는 꼴이 틀린 ID·행 없음·`verseFor` 가 글을 못 찾는 경우(글 번호가 풀에 없음)를 모두 null 로 돌린다(404). 뒤의 경우는 task 가 정하지 않은 기본값이다. 재 상태여도 `sijo` 등은 실제 값으로 채우고 숨기는 일은 컴포넌트(TASK-1)가 한다.
- A6: `OmikujiPageDeps.burns` 의 기본값은 `getOmikujiBurnStore()` 다. 이 task 에서는 그 함수가 고른 구현의 스텁이라 `findBurn` 이 null 이고 `burned` 가 false 다. TASK-3 이 D1·파일 저장소를 채우면 `result-view.ts` 수정 없이 실제 값이 된다. `burns: null` 을 명시로 넘기면 `burnedAt` 을 null 로 본다.
- A7: `seedOmikujiBurn` 은 `createBurnRequest` 뒤 `grantBurn` 을 부르고 결과가 `granted` 가 아니어도 던지지 않는다. `sqlite`·`file` 세계의 `burns` 가 이 task 에서는 스텁이라 던지면 TASK-0d 시험이 단언이 아니라 throw 로 빨개진다(task 2절 마지막 문장).
- A8: `OMIKUJI_MIN_VERSES_PER_GRADE = 3` 을 export 하고 `validateOmikujiVerses` 의 지역 상수 `MIN_DRAWABLE` 을 이 값으로 바꾼다. 오류 문구는 그대로다(`omikuji.test.ts` 가 `3편 이상이어야 한다` 를 글자로 견준다).
- A9: 새 시험 파일은 `apps/web/**/__tests__/` 에 둔다(인수 경로가 아니다). task 가 이름을 정한 것은 `omikuji-i2.test.ts` 뿐이고 V3 의 저장소 시험은 `share-store.test.ts`·`burn-store.test.ts`·`result-view-shared.test.ts` 로 나눠 둔다. `server-only` 를 부르는 시험은 `vi.mock("server-only", () => ({}))` 와 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 두 줄을 건다(docs/conventions.md 5절).

## 2. 영향 파일

신규 파일의 상위 디렉터리는 모두 실재한다(`apps/web/app/[locale]/omikuji/`·`apps/web/app/[locale]/legal/[slug]/`·`apps/web/scripts/`·`apps/web/test-support/` 등). 수정 파일은 모두 Read 로 확인했다. 출처는 전부 `read` 다(qmd 인덱스가 메인 저장소 기준이라 좌표만 좁히고 worktree 파일을 직접 읽었다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/omikuji/share-id.ts` | 신규 | `SHARE_ID_LENGTH`·`SHARE_ID_PATTERN`·`newShareId`(거절 표집) | read |
| `apps/web/server/omikuji/paths.ts` | 수정 | 공유 주소·미리보기 경로·`formatDrawDateKo`·`omikujiShareUrl` 두 인자 | read |
| `apps/web/migrations/0012_omikuji_draw_shares.sql` | 신규 | 표 `omikuji_draw_shares`(ADR 2.2 SQL 그대로) | read |
| `apps/web/server/omikuji/draw-store.ts` | 수정 | `DrawStore` 에 세 메서드 | read |
| `apps/web/server/omikuji/d1-draw-store.ts` | 수정 | 공유 SQL·`purgeIssuedBefore` 를 `db.batch` 로 | read |
| `apps/web/server/omikuji/file-draw-store.ts` | 수정 | `shares` 배열·동기 판정 | read |
| `apps/web/server/omikuji/memory-draw-store.ts` | 수정 | 공유 행·`failNext` 대상 확장 | read |
| `apps/web/server/omikuji/burn-store.ts` | 신규 | 상수·타입·포트·`newBurnRequestId`·`getOmikujiBurnStore` 스텁 | read |
| `apps/web/server/omikuji/memory-burn-store.ts` | 신규 | 2.6 판정과 같은 결과의 메모리 구현·`failNext` | read |
| `apps/web/server/omikuji/d1-burn-store.ts` | 신규 | 스텁(TASK-3 이 SQL) | read |
| `apps/web/server/omikuji/file-burn-store.ts` | 신규 | 스텁(TASK-3 이 파일 쓰기). `node:fs` 를 import 하지 않는다 | read |
| `apps/web/server/omikuji/burn.ts` | 신규 | 상수·타입·`burnOfferVisible`·두 처리기 스텁(500 `store_failed`) | read |
| `apps/web/app/api/omikuji/burns/route.ts` | 신규 | `POST` 스텁(`jsonNoStore(await handleBurnRequest(request))`) | read |
| `apps/web/app/api/omikuji/burns/[requestId]/route.ts` | 신규 | `GET` 스텁 | read |
| `apps/web/server/omikuji/verses.ts` | 수정 | `BURN_FORBIDDEN_TERMS`·`BURN_TIME_PATTERN`·`burnCopyViolations`·하한 상수 | read |
| `apps/web/components/omikuji/copy.ts` | 수정 | `soundToggle`·`shareBoxLabel` 값·`OMIKUJI_BURN_COPY_KO`·`OMIKUJI_SHARED_COPY_KO` | read |
| `apps/web/lib/copy/haeyo.ts` | 수정 | `collectOmikuji` 에 두 상수 추가(함수 칸 견본 인자 포함) | read |
| `apps/web/lib/analytics/events.ts` | 수정 | 뽑기 이벤트 일곱의 타입·키·값 | read |
| `apps/web/components/omikuji/ux-key.ts` | 신규 | `OmikujiI2Screen`·`uxKeyI2` | read |
| `apps/web/components/omikuji/sound.ts` | 신규 | 상수는 실제 값·함수는 빈 동작 스텁 | read |
| `apps/web/components/omikuji/SoundToggle.tsx` | 신규 | 스텁(null) | read |
| `apps/web/components/omikuji/burn-client.ts` | 신규 | `postBurnRequest`·`waitForBurnGrant` 스텁. `burn.ts` 를 값으로 import 하지 않는다 | read |
| `apps/web/components/omikuji/OmikujiBurnStage.tsx` | 신규 | 상수 실제 값·본체는 `children` 그대로 | read |
| `apps/web/components/omikuji/OmikujiBurnBlock.tsx` | 신규 | 스텁(null) | read |
| `apps/web/components/omikuji/OmikujiBurnedView.tsx` | 신규 | 스텁(null) | read |
| `apps/web/components/omikuji/OmikujiShared.tsx` | 신규 | 스텁(null) | read |
| `apps/web/components/omikuji/OmikujiShareNotFound.tsx` | 신규 | 스텁(null) | read |
| `apps/web/server/omikuji/result-view.ts` | 수정 | `OmikujiPageDeps`·`OmikujiSharedView`·`loadSharedView`·결과 보기 두 칸·`loadResultView` 인자 형 | read |
| `apps/web/components/omikuji/OmikujiResult.tsx` | 수정 | props 에 `burnBlock?` 만(본체는 null 스텁 그대로) | read |
| `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx` | 수정 | `renderOmikujiResultPage` 빈 요소 추가. 기본 export 의 `notFound()` 는 그대로 | read |
| `apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx` | 신규 | `dynamic`·`generateMetadata`(`{}`)·`renderOmikujiSharedPage`·기본 export 빈 요소 | read |
| `apps/web/app/[locale]/omikuji/s/[shareId]/not-found.tsx` | 신규 | null | read |
| `apps/web/i18n/legal/editions.ts` | 수정 | `legalEditionHref`(`''`)·`findPastEdition`(null) 스텁 | read |
| `apps/web/app/[locale]/legal/[slug]/editions/[date]/page.tsx` | 신규 | 지난 판 라우트 스텁(빈 요소·메타 `{}`) | read |
| `apps/web/scripts/omikuji-preview/render.mts` | 신규 | `PreviewSpec`·`previewSpecs`(빈 배열)·`previewInputHash` 스텁 | read |
| `apps/web/test-support/omikuji.ts` | 신규 | 시험 세계 다섯 심볼 | read |
| `apps/web/server/omikuji/__tests__/omikuji-i2.test.ts` | 신규 | 필수 게이트 세 `it` 과 공용 값 단언 | read |
| `apps/web/server/omikuji/__tests__/share-store.test.ts` | 신규 | 공유 ID 세 구현 시험 | read |
| `apps/web/server/omikuji/__tests__/burn-store.test.ts` | 신규 | 메모리 `grantBurn`·`burnOfferVisible`·스텁 기본값 | read |
| `apps/web/server/omikuji/__tests__/result-view-shared.test.ts` | 신규 | `loadSharedView` 시험 | read |
| `apps/web/server/omikuji/__tests__/exports-i2.test.ts` | 신규 | 6절 심볼의 export 줄 확인(V4) | read |
| `apps/web/test-support/__tests__/omikuji-world.test.ts` | 신규 | 세 세계의 시드·페이지 deps 확인 | read |
| `apps/web/lib/analytics/__tests__/events-omikuji-i2.test.ts` | 신규 | 이벤트 일곱의 키·값·거르기 | read |
| `apps/web/server/omikuji/__tests__/omikuji.test.ts` | 수정 | `omikujiShareUrl` 새 꼴·`shareBoxLabel`·`soundToggle` 기대값 | read |
| `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts` | 수정 | 112번 줄 `ANALYTICS_EVENT_PARAM_VALUES` 전체 일치 단언에 새 일곱 이벤트 추가 | read |

**손대지 말 것**: `handle-draw.ts`·`DrawRecord`·`OMIKUJI_DRAW_COLUMNS`(여덟 칸)·`OmikujiDrawPanel.tsx`(옛 Key `ux.omikuji_draw.01.*`)·`OmikujiShareBox.tsx`·`OmikujiSaveButton.tsx`·`OmikujiSajuCta.tsx`·`OmikujiDrawTracker.tsx`·`share-image.ts`(TASK-2)·`server/ad-unlock/handlers.ts`·`rewarded-ad.ts`·`reward_*` 이벤트 값·`apps/web/i18n/legal/KR.ko.json`(TASK-1)·`verses.ko.ts`·`package.json`(`omikuji:previews` 스크립트와 `satori` 의존은 TASK-1)·`test/acceptance/**`·`integration_test/acceptance/**`(TASK-0d)·`ultra.config.json`·CI workflow.

## 3. Commit 로드맵

게이트 래퍼는 `~` 를 풀지 않고 그대로 쓴다. batch 중간은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i2 --only <시험 파일>` 로 돌린다(시험 파일이 여럿이면 파일마다 한 번씩). 결함 종류 다섯 중 하나를 새로 쓰거나 고치는 batch 는 그 시험 파일을 포함 파일에 넣었다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공유 ID·공유 주소·이관 0012 | `share-id.ts`·`paths.ts`·`migrations/0012_omikuji_draw_shares.sql`·`omikuji.test.ts`(`omikujiShareUrl` 기대값만)·`omikuji-i2.test.ts`(신규. `omikuji share id format` 과 주소·날짜 단언) | `--only` 로 `omikuji-i2.test.ts`·`omikuji.test.ts`. 이관 회귀로 `lib/__tests__/sqliteD1UpTo.test.ts`·`server/purchases/__tests__/consent-record.test.ts`(둘 다 번호 4·5 고정이라 0012 로 바뀌는 것이 없다고 읽었다)·`d1-draw-store.test.ts`·`ad-unlock-store.test.ts`·`server/metrics/__tests__/judgment-tally.test.ts`(표 전체 스냅샷)를 각각 `--only` 로. 결함 종류: 단위 변환(`formatDrawDateKo`)·경계값(꼴 검사) |
| 2 | `DrawStore` 공유 메서드 세 구현 | `draw-store.ts`·`d1-draw-store.ts`·`file-draw-store.ts`·`memory-draw-store.ts`·`share-store.test.ts`(신규) | `--only share-store.test.ts` 와 기존 `d1-draw-store.test.ts`·`file-draw-store.test.ts`·`draw-store.test.ts`·`handle-draw.test.ts`. 시험: 세 저장소 `describe.each`. 같은 뽑기에 두 번·`Promise.all` 다섯 번 같은 ID·`listShareRows` 1행·첫 값이 쓰인 ID 인 생성기는 다른 ID·`findByShareId('bad')` 는 null(D1 은 `prepare` 호출 0회를 센다)·`purgeIssuedBefore` 뒤 공유 행 없음. `sqliteD1UpTo(11)` 에서 `issueDraw` 가 그대로 도는지도 한 건. 결함 종류: 판정 순서·null 빈값 |
| 3 | 불태우기 상수·포트·메모리 저장소·D1/파일 스텁 | `burn-store.ts`·`memory-burn-store.ts`·`d1-burn-store.ts`·`file-burn-store.ts`·`burn-store.test.ts`(신규) | `--only burn-store.test.ts`. 시험: `grantBurn` 처음 `granted`·같은 요청 둘째 `duplicate`·같은 `transactionId` 다른 요청 `duplicate`·60분 경계 유효 61분 `expired_request`·없는 요청 `unknown_request`·`granted` 때만 `listBurnRows` 증가·`burnRequestStatus`(토큰 다름 `not_found`)·`failNext`·스텁 기본값이 던지지 않음·`newBurnRequestId` 꼴. 결함 종류: 판정 순서·경계값 |
| 4 | 불태우기 보이는 조건·처리기 스텁·두 라우트 | `burn.ts`·`app/api/omikuji/burns/route.ts`·`app/api/omikuji/burns/[requestId]/route.ts`·`burn-store.test.ts`(추가) | `--only burn-store.test.ts`. `burnOfferVisible` 모드×단계 일곱×`burnedAt` 전 조합에서 광고·흉 셋·null 일 때만 참. 처리기 스텁이 500 `store_failed`. 결함 종류: 판정 순서 |
| 5 | 문구 상수·불태우기 문구 검사·해요체 출처 | `verses.ts`·`copy.ts`·`haeyo.ts`·`omikuji.test.ts`(`shareBoxLabel`·`soundToggle` 기대값과 새 출처 합쇼체 0 단언)·`omikuji-i2.test.ts`(`omikuji burn copy` 추가) | `--only` 로 `omikuji-i2.test.ts`·`omikuji.test.ts`·`lib/copy/__tests__/haeyo.test.ts`. `BURN_FORBIDDEN_TERMS` 24개를 context 3절 S4a 주 글자와 견주고 낱말마다 걸리는지·`BURN_TIME_PATTERN`·두 상수 값이 brief 문구 표와 같은지 본다. 결함 종류: 경계값·판정 순서 |
| 6 | 뽑기 이벤트 일곱의 표 | `events.ts`·`events-epic-20261104.test.ts`·`events-omikuji-i2.test.ts`(신규) | `--only` 로 두 시험과 `events-ad-open-global.test.ts`·`age-signal.test.ts`. 일곱 이벤트 키·허용 값·`omikuji_share.method` 이벤트별 값·표 밖 값은 null. `reward_*` 는 건드리지 않는다. 결함 종류: 판정 순서(거르기) |
| 7 | 클라이언트 상수 모듈(Key·소리·불태우기 요청) | `ux-key.ts`·`sound.ts`·`SoundToggle.tsx`·`burn-client.ts`·`omikuji-i2.test.ts`(`uxKeyI2`·소리 상수 단언) | `--only omikuji-i2.test.ts` 와 typecheck. 결함 종류: 단위 변환(Key 이름 만들기) |
| 8 | 컴포넌트 스텁 다섯 | `OmikujiBurnStage.tsx`·`OmikujiBurnBlock.tsx`·`OmikujiBurnedView.tsx`·`OmikujiShared.tsx`·`OmikujiShareNotFound.tsx` | typecheck·lint(`gate_verify.sh --base origin/epic/omikuji-draw-i2` 전체). 결함 종류 해당 없음(판정 없는 스텁) |
| 9 | 결과·공유 보기 타입과 `loadSharedView` | `result-view.ts`·`OmikujiResult.tsx`·`result-view-shared.test.ts`(신규) | `--only result-view-shared.test.ts`. 꼴 틀린 ID null·행 없음 null·`burns` null 이면 `burned: false`·`burns` 가 태운 시각을 주면 `burned: true` 와 재 미리보기 경로·`ensureShareId` 를 부르지 않음(스파이)·쿠키를 읽지 않음. 결함 종류: null 빈값·판정 순서 |
| 10 | 라우트 스텁(결과·공유 페이지·not-found) | `app/[locale]/omikuji/result/[day]/[n]/page.tsx`·`app/[locale]/omikuji/s/[shareId]/page.tsx`·`app/[locale]/omikuji/s/[shareId]/not-found.tsx` | typecheck·lint·`build`(새 라우트가 빌드를 깨지 않는지). `server/omikuji/__tests__/exports.test.ts` 의 `ROUTE_PAGES` 기본 export 줄 확인 |
| 11 | 지난 판 스텁과 미리보기 스크립트 스텁 | `editions.ts`·`app/[locale]/legal/[slug]/editions/[date]/page.tsx`·`render.mts` | typecheck·lint·build. `tsconfig` 가 `**/*.mts` 를 포함하므로 `render.mts` 도 타입 검사를 받는다 |
| 12 | 시험 세계와 6절 export 확인·마무리 | `test-support/omikuji.ts`·`test-support/__tests__/omikuji-world.test.ts`(신규)·`exports-i2.test.ts`(신규)·`omikuji-i2.test.ts`(`omikuji client modules avoid node builtins`·`OmikujiBurnStage` 상수 단언 추가) | `--only` 로 세 시험. 이어 `--only` 없는 전체 `gate_verify.sh --base origin/epic/omikuji-draw-i2` 한 번. `git diff --stat origin/epic/omikuji-draw-i2 -- test/acceptance integration_test/acceptance` 가 비어 있는지. 결함 종류: 판정 순서(세계 시드) |

batch 12 의 `omikuji client modules avoid node builtins` 는 정적 import 를 따라간다. 시작점은 `verses.ts`·`share-id.ts`·`paths.ts` 와 `components/omikuji/` 의 시험 아닌 `.ts`·`.tsx` 전부다. `import type` 과 `export ... from` 은 건너뛰고 값 import 가 가리키는 파일이 `apps/web/server/omikuji`·`components/omikuji`·`content/omikuji` 안이면 이어서 읽는다. 어느 파일이든 `node:` 로 시작하는 import 가 나오면 실패한다. 바깥 모듈(`../ui`·`@/lib/*`)로 나가는 갈래는 따라가지 않고 그 import 글자만 본다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 12(매 batch 는 `--only`) | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i2` 로 install·test(인수 제외)·typecheck·lint·build 가 green. 인수 경로 diff 는 `git diff --stat origin/epic/omikuji-draw-i2 -- test/acceptance integration_test/acceptance` 출력이 빈지 본다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/omikuji-draw-i2 -- test/acceptance integration_test/acceptance` 출력이 비어 있다). |
| V2 | 1·5·7·12 | unit | `omikuji-i2.test.ts` 의 세 필수 `it` 이 통과하고 `skipped` 0. 같은 파일에 공용 값 단언: 두 문구 상수·`soundToggle`·`shareBoxLabel` 이 brief 표와 글자까지 같음·`burnCopyViolations` 두 경우·`uxKeyI2`·`omikujiShareUrl`·`formatDrawDateKo`. `corepack pnpm test apps/web/server/omikuji` 로 디렉터리 전체도 돌린다 | `corepack pnpm test apps/web/server/omikuji` 에서 `omikuji burn copy`·`omikuji share id format`·`omikuji client modules avoid node builtins` 가 통과하고 건너뜀이 0 이다. 같은 파일에 공용 값 단언을 함께 둔다: `OMIKUJI_BURN_COPY_KO`·`OMIKUJI_SHARED_COPY_KO`·`OMIKUJI_DRAW_COPY_KO.soundToggle`·`OMIKUJI_RESULT_COPY_KO.shareBoxLabel` 이 `brief.md` 문구 표와 같고, `burnCopyViolations(Object.values(OMIKUJI_BURN_COPY_KO) 의 글)` 이 빈 배열이며 `burnCopyViolations(['30초 안에 태우세요'])` 가 비지 않는다. `uxKeyI2('02', 'burn_block')` 가 `ux.omikuji_draw_i2.02.burn_block`, `omikujiShareUrl('https://x.example', 'k7Qm2xPa9cZZ')` 가 `https://x.example/omikuji/s/k7Qm2xPa9cZZ?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2`, `formatDrawDateKo('2026-12-01')` 가 `2026년 12월 1일에 뽑은 운세` 다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 2·3·4·9 | unit | 2: `share-store.test.ts` 세 저장소(`sqliteD1()`·임시 디렉터리 파일·메모리) 전 항목. 3: `burn-store.test.ts` 의 `grantBurn` 다섯 갈래·`listBurnRows`. 4: `burnOfferVisible` 전 조합. 9: `loadSharedView` 가 저장소를 거쳐 읽음 | `sqliteD1()` 와 임시 디렉터리 파일 저장소와 메모리 저장소 각각에서 `ensureShareId` 가 같은 뽑기에 두 번·`Promise.all` 다섯 번 모두 같은 값을 내고 `listShareRows` 가 1행이며, 첫 값이 이미 쓰인 ID 를 내는 생성기로 부르면 다른 ID 로 다시 하고, `findByShareId('bad')` 가 저장소를 부르지 않고 null, `purgeIssuedBefore` 뒤 그 공유 행이 없다. `createMemoryOmikujiBurnStore` 의 `grantBurn` 이 처음 `granted`, 같은 요청 둘째 `duplicate`, 같은 `transactionId` 다른 요청 `duplicate`, 61분 뒤 `expired_request`, 없는 요청 `unknown_request` 이고 `granted` 때만 `listBurnRows` 가 는다. `burnOfferVisible` 이 광고 모드·흉·안 태움일 때만 참이다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 12 | static | `exports-i2.test.ts` 가 6절 심볼의 export 줄을 파일별로 찾는다(앞 증분 `exports.test.ts` 와 같은 방식. 아무도 import 하지 않는 스텁은 typecheck 가 export 누락을 못 잡는다). `corepack pnpm typecheck` green. PR 본문 목록은 4절 표 차례로 한 줄씩 오케스트레이터 몫이다 | ADR-0041 6절 새 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 `context/TASK-0a.md` 4절 표 차례로 한 줄씩 적는다. |
| V5 | 이 문서(작성 시점) | static | 이 문서 「확인 항목」 절의 열한 줄을 `grep -cE '^- \((가\|나\|다\|라\|마\|바\|사\|아\|자\|차\|카)\)' .planning/epics/omikuji-draw-i2/impl/TASK-0a.md` 로 센다(기대 11). 「확인 못함」 줄도 충족이다. PR 본문 줄은 오케스트레이터가 같은 줄을 옮긴다 | `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 (가)~(카) 각각의 답이 한 줄씩 있다. 무인 권한으로 볼 수 없는 항목은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다. |

## 5. 리스크·트레이드오프

- 리스크: 충돌 재시도 갈래를 `String(error)` 에 `UNIQUE constraint failed` 와 `omikuji_draw_shares.share_id` 가 둘 다 든 경우로 가른다. 운영 D1 의 오류 글이 다르면 우연 충돌에서 throw 한다(확률은 약 71비트라 실제로는 거의 없다). 대응: 유일 제약 오류인데 칸 이름이 다르면 그대로 다시 던진다. 운영 확인은 배포 체크리스트의 공유 주소 200 이다.
- 리스크: 이관 0012 를 운영에 적용하기 전에 새 코드를 배포하면 `purgeIssuedBefore` 가 `no such table` 로 던진다. `handle-draw.ts` 가 보관 정리 실패를 로그로만 남기므로 발급은 계속 된다. 대응: AGENTS.md 배포 절 순서(이관 먼저·코드 나중)를 PR 본문에 적고 batch 2 시험이 `sqliteD1UpTo(11)` 에서 발급이 도는 것을 지킨다.
- 리스크: `sqliteD1()` 의 `batch` 는 문장을 차례로 돌릴 뿐 원자가 아니다. `purgeIssuedBefore` 의 두 문장(공유 행 지우기 뒤 뽑기 행 지우기) 순서가 바뀌면 시험이 못 잡는 고아 행이 남는다. 대응: 지운 뒤 두 표가 모두 0행인지 시험으로 고정한다.
- 리스크: `burn-client.ts` 가 `burn.ts` 의 `OMIKUJI_BURNS_ENDPOINT` 를 값으로 import 하면 `burn.ts` → `draw-store.ts` → `file-draw-store.ts` → `node:fs` 로 브라우저 번들이 깨진다. 대응: 이 task 의 스텁은 엔드포인트 글자를 자기 파일에 두거나 `import type` 만 쓴다(`draw-client.ts` 와 같은 방식). batch 12 의 `client modules avoid node builtins` 가 TASK-3 이 이 규칙을 어기면 잡는다.
- 리스크: `events-epic-20261104.test.ts` 가 `ANALYTICS_EVENT_PARAM_VALUES` 를 통째로 `toEqual` 한다. 새 일곱 이벤트를 넣으면 이 시험이 빨개진다. 대응: batch 6 에서 같은 PR 에 기대값을 고친다. TASK-1 이 `reward_*` 를 확장할 때 같은 줄을 다시 고친다(`reward_ad_granted` 두 갈래는 확인 항목 (아) 참고).
- 공용 심볼 fan-in: `DrawStore`(구현 셋을 모두 이 task 가 고침. 추가만이라 호환)·`ANALYTICS_EVENT_PARAMS`/`ANALYTICS_EVENT_PARAM_VALUES`(참조 시험 셋·추가만)·`OmikujiResultView`(참조: `share-image.ts` 의 `Pick`·`OmikujiResult.tsx`·`result-view.ts`·인수 시험. 칸 추가라 `Pick` 은 그대로)·`omikujiShareUrl`(비인수 호출 1곳 `omikuji.test.ts` 를 같은 batch 에서 고침. 인수 호출 2파일은 TASK-0d)·`OMIKUJI_RESULT_COPY_KO.shareBoxLabel`(비인수 기대값 1곳 `omikuji.test.ts` 를 같은 batch 에서 고침. 인수 `constants.ts` 는 TASK-0d). caller 수는 Grep 으로 셌다. graphify skip 사유: 오케스트레이터 지시로 worktree 에서 graphify MCP 를 쓰지 않았고 변경이 추가형이다.
- 트레이드오프: task 가 이름을 정한 `omikuji-i2.test.ts` 밖에 새 시험 파일을 여섯 더한다(A9). task 가 이름을 정한 파일 하나에 몰면 뒤 task 가 같은 파일에 `it` 을 더할 때 충돌한다. 파일을 나누면 V3 가 저장소별로 읽힌다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 일부 충족(`omikujiShareUrl`·`formatDrawDateKo`·`omikuji share id format`) · unit `omikuji-i2.test.ts`·`omikuji.test.ts` 통과. 이관 회귀 `sqliteD1UpTo`·`consent-record`·`d1-draw-store`·`judgment-tally`·`ad-unlock-store` 통과. V1 은 batch 12 에서 전체 게이트 | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 셌다. `omikujiShareUrl` 두 인자 변경의 `apps/web` 호출 1곳(`omikuji.test.ts`, 같은 batch 에서 고침)이고 `exports.test.ts` 는 이름 글자만 본다. 인수 호출 2파일은 TASK-0d | `formatDrawDateKo` 의 `Number(month)`·`Number(day)` 를 `month`·`day` 로 되돌리자 `날짜가 1일이면 '1일'…` 가 `2026년 12월 01일에 뽑은 운세` 로 빨개졌다. 다시 Edit 로 복구해 green | 테스트: `omikuji-i2.test.ts` ← V2 — 케이스 5개 / 경계값 2(꼴 검사 11·13자, 62글자 전부 나옴)·단위 변환 1(날짜 줄)·판정 순서 0·null 빈값 0·화면 동작 0 (나머지 둘 `omikuji share id format`·공유 주소는 V2 값 단언)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음 (`omikuji.test.ts` 고친 제목 1개 포함)<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응. 결함 종류 합계가 케이스 수보다 작은 이유는 공유 주소·미리보기 경로 단언이 V2 의 글자 일치 확인이라서다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3(공유 ID 저장소 몫) 충족 · unit `share-store.test.ts` 세 저장소(D1·파일·메모리) 전 항목 통과. 기존 `d1-draw-store`·`file-draw-store`·`handle-draw` 시험 통과. 확인 항목 (라): `sqliteD1()` 에서 `UNIQUE constraint failed: omikuji_draw_shares.share_id` 글로 충돌 갈래가 돈다(충돌 시험이 통과) | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 셌다. `DrawStore` 에 메서드 셋을 더하는 추가형 변경이고 `listDrawRows` 로 센 구현·사용 파일은 `apps/web` 8곳(구현 셋은 이 batch 에서 모두 고침)이다. 기존 caller 는 시그니처가 그대로라 영향 없음 | D1 `purgeIssuedBefore` 의 batch 두 문장 순서를 뒤집자(뽑기 행 먼저) `보관 기간이 지난 뽑기를 지우면 그 공유 행도 없어지고…`(D1) 가 공유 행 `draw-id-1` 이 남아 빨개졌다. 판별자는 지울 뽑기를 찾는 하위 질의가 비는 것이다. Edit 로 복구해 green | 테스트: `share-store.test.ts` ← V3 — 케이스 9개(세 저장소 일곱 + D1 둘, 실행은 23건) / 경계값 1(꼴 틀린 ID)·단위 변환 0·판정 순서 3(충돌 재시도·세 번 모두 겹침·삭제 순서)·null 빈값 2(없는 ID·이관 전 DB)·화면 동작 0. 나머지 둘(같은 뽑기 두 번·동시 다섯 번)은 같은 ID 를 지키는 판정 순서 쪽에 든다<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V3 대응. 종류 합계가 케이스 수와 맞지 않는 것은 한 케이스가 두 종류에 걸치기 때문<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3(`createMemoryOmikujiBurnStore` 몫) 충족 · unit `burn-store.test.ts`: `grantBurn` 다섯 갈래(처음 granted·같은 요청 둘째 duplicate·같은 transactionId 다른 요청 duplicate·61분 expired_request·없는 요청 unknown_request)와 `granted` 때만 `listBurnRows` 증가, `burnRequestStatus`, `failNext`, D1·파일 스텁이 던지지 않음, `newBurnRequestId` 꼴 통과 | 신규 심볼만 더했고 기존 export 의 시그니처를 바꾸지 않아 graphify 대상이 아니다. skip: 기존 심볼 변경 없음(새 파일 넷) | 메모리 `grantBurn` 의 창 경계 `<` 를 `<=` 로 되돌리자 `만든 지 정확히 60분 된 요청은 granted 이다` 가 `expired_request` 로 빨개졌다. 판별자는 정확히 60분 된 요청의 결과다. Edit 로 복구해 green | 테스트: `burn-store.test.ts` ← V3 — 케이스 16건 실행(시나리오 14개) / 경계값 3(60분 granted·61분 expired_request·상태 expired 경계)·단위 변환 0·판정 순서 3(duplicate 두 갈래·같은 뽑기 요청 둘)·null 빈값 3(unknown_request·토큰 다름 not_found·스텁 기본값)·화면 동작 0. 나머지는 확정이 기록을 만드는 관측(처음 granted·정리·failNext·요청 ID 꼴)<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V3 대응. 종류 합계가 케이스 수와 맞지 않는 것은 확정·정리·실패 주입 케이스가 종류 목록에 안 들고 V3 의 글자 일치를 보기 때문<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3(`burnOfferVisible` 몫) 충족 · unit `burn-store.test.ts`: 모드 둘 × 단계 일곱 × `burnedAt`(null·시각) 전 조합에서 광고·흉 셋·null 일 때만 참, 두 처리기 스텁과 두 라우트가 500 `store_failed` | skip: 새 파일만 더했고 기존 export 의 시그니처를 바꾸지 않아 graphify 대상이 아니다 | `burnOfferVisible` 에서 `input.burnedAt === null` 조건을 빼자 `광고 모드·흉 셋·태우지 않음이 모두 맞을 때만 보이고…` 가 흉 셋이 태운 시각이 있어도 참이 되어 6건으로 빨개졌다. 판별자는 태운 시각이 있는 조합의 결과다. Edit 로 복구해 green | 테스트: `burn-store.test.ts`(batch 3 파일에 추가) ← V3 — 케이스 3개(이 batch 몫) / 경계값 0·단위 변환 0·판정 순서 1(보이는 조건 전 조합)·null 빈값 1(태운 시각 null 여부)·화면 동작 1(묶음을 그릴지 가르는 조건부 렌더 게이트). 나머지 둘은 스텁 응답 확인<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3 대응(처리기·라우트 스텁은 V4 의 export 가 던지지 않는다는 확인)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 이 batch 몫 충족 · unit `omikuji-i2.test.ts`: `omikuji burn copy`(통과·skipped 0)·두 문구 상수·`soundToggle`·`shareBoxLabel` 값이 brief 표와 글자까지 같음·`burnCopyViolations` 두 경우 통과. `omikuji.test.ts`·`lib/copy/__tests__/haeyo.test.ts` 통과(새 출처 합쇼체 0). V2 의 `omikuji client modules avoid node builtins` 는 batch 12 몫이라 V2 전체는 거기서 닫는다 | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 셌다. `OmikujiDrawCopy` 에 칸 하나(`soundToggle`)가 늘고 `shareBoxLabel` 값이 바뀌었다. `OMIKUJI_DRAW_COPY_KO` 를 읽는 비시험 파일은 `app/[locale]/omikuji/page.tsx`·`OmikujiDrawPanel.tsx`·`verses.ts`·`haeyo.ts`·`page-seo.ts` 5곳이고 그 객체를 직접 짓는 곳은 `copy.ts` 하나뿐이라 호환이다. `shareBoxLabel` 을 읽는 비시험 파일은 없다(`OmikujiShareBox` 는 TASK-2 몫) | 금지 낱말 목록에서 「막아」 를 지우고 `BURN_TIME_PATTERN` 의 `\s*` 를 뺐다. 판별자는 목록 낱말마다 걸리는지와 「5 분」 이 걸리는지다. `금지 낱말 목록은 브리프의 스물네 낱말과 같다`·`금지 낱말이 하나라도 든 글은 그 낱말이 걸려 나온다`·`숫자 뒤에 초·분이 붙은 글은 공백이 있어도 시간 꼴로 걸린다` 세 건이 빨개졌다(`expected [] to deeply equal [ '5 분' ]`). 다시 Edit 로 복구해 green | 테스트: `omikuji-i2.test.ts`(추가 10건)·`omikuji.test.ts`(추가 1건, 고친 기대값 2곳) ← V2 — 케이스 11개 / 경계값 2(시간 꼴 걸림·안 걸림)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 나머지 9개는 V2 가 요구한 글자 일치 확인(문구 상수 셋·소리 토글과 링크 상자 이름·`omikuji burn copy`·재 상태 문구·금지 낱말 목록과 낱말별 걸림·해요체 출처)이다<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V2 대응. 종류 합계가 케이스 수보다 작은 이유는 문구 값 일치가 결함 종류 다섯에 안 들고 V2 가 글자 일치를 요구해서다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | task 범위 줄의 뽑기 이벤트 일곱(타입·허용 키·이벤트별 허용 값) 충족 · unit `events-omikuji-i2.test.ts`·`events-epic-20261104.test.ts`(기대값에 일곱 추가)·`events-ad-open-global.test.ts`·`age-signal.test.ts` 통과. 이 표에 V 번호가 따로 매겨진 줄은 없다(V1 은 batch 12 전체 게이트) | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 셌다. `AnalyticsEventParamMap` 에 키 일곱, `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 에 줄 일곱을 더한 추가형이다. 이름이 걸린 비시험 파일은 `client.ts`·`TrackOnMount.tsx`·`TrackOnFirstView.tsx` 3곳(모두 제네릭이라 영향 없음)이고 `reward_*` 는 건드리지 않았다. 기존 시험 중 표 전체를 견주는 것은 `events-epic-20261104.test.ts` 하나라 같은 batch 에서 고쳤다 | `omikuji_share` 의 `method` 허용 값 줄을 지우자(`{ grade }` 만 남김) `이벤트별 허용 값이 단계 일곱·회차 셋·입력 둘·방문 셋·공유 방법 셋이다`·`공유 이벤트의 method 는 image·link·native 만 통과하고 전역 값 kakao 는 null 이다`와 `events-epic-20261104.test.ts` 의 표 단언까지 세 건이 빨개졌다(`expected null to deeply equal { grade: 'soun', method: 'image' }`). 판별자는 `image` 가 통과하는지다. Edit 로 복구해 green | 테스트: `events-omikuji-i2.test.ts`(신규 9건)·`events-epic-20261104.test.ts`(기대값 수정 1곳) ← task 범위 줄(허용 값 표) — 케이스 9개 / 경계값 3(회차 4·method `kakao`·단계 밖 값)·단위 변환 0·판정 순서 0·null 빈값 1(키 빠짐)·화면 동작 0. 나머지 5개는 표 값 일치(허용 키·이벤트별 값·전역 method 표 불변·일곱 단계 통과·허용 키 밖 값 버림)다. 분석 이벤트를 보낼지 가르는 판정은 대상이 아니라는 기준에 걸릴 수 있으나 허용 값 표는 impl-plan batch 6 이 지정했고 이 표가 task 산출물이라 남겼다<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 결함 종류 합계가 케이스 수보다 작은 이유는 표 값 일치 케이스가 종류 다섯에 안 들기 때문<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 이 batch 몫 충족 · unit `omikuji-i2.test.ts`: `uxKeyI2('02', 'burn_block')` 가 `ux.omikuji_draw_i2.02.burn_block` 이고 소리·진동 상수가 ADR 값과 같다. typecheck 는 batch 8 끝 전체 게이트에서 green | skip: 새 파일 넷만 더했고 기존 export 를 바꾸지 않아 graphify 대상이 아니다 | 안 돌림: 이 batch 는 revert-to-red 지정이 없다(지정은 batch 5·6) | 테스트: `omikuji-i2.test.ts`(추가 2건) ← V2 — 케이스 2개 / 경계값 0·단위 변환 1(화면 번호와 요소 이름으로 Key 만들기)·판정 순서 0·null 빈값 0·화면 동작 0. 나머지 1개는 소리 상수 값 일치(V2 의 글자 일치 확인)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | 판정 없는 스텁 batch 라 V 번호가 매핑되지 않는다. 배정된 static 게이트는 돌았다: `gate_verify.sh --base origin/epic/omikuji-draw-i2` 전체에서 typecheck·lint·build green. 테스트 단계는 base 부터 red 인 알려진 5건(`reaction-privacy-page`·`age-gate` 등, 처리방침 조항 수·14세 문구 계열)만 빨갛고 463개 파일은 통과한다(5건이 모두 이 5개 파일인지는 12개 후보 파일 `--only` 로 같은 5건이 재현되는 것으로 확인). 이 변경과 무관해 V1(전체 green)은 satisfied: not-yet 으로 둔다 | skip: 새 파일 다섯만 더했고 기존 export 를 바꾸지 않아 graphify 대상이 아니다 | 해당 없음: 판정 없는 스텁이다 | 테스트: 미작성 — 판정 없는 스텁이라 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않았다(`OmikujiBurnStage` 상수 단언과 `omikuji client modules avoid node builtins` 는 batch 12 몫)<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 해당 없음(케이스 0개)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | | | | |
| 10 | | | | |
| 11 | | | | |
| 12 | | | | |

## N. Notes

### 확인 항목

S4a 확인 항목 (가)~(카)에 대한 답이다. 근거 경로는 이 worktree(`766d2492`)에서 읽은 것이다. 명령 실행(설치·`vitest`·Python)은 이 문서를 쓴 세션에 권한이 없어 돌리지 못했다.

- (가) 자산 없음. epic root(`.planning/epics/omikuji-draw-i2/`)에는 brief·context·tasks·product-ref 문서만 있고 `apps/web/public/omikuji/` 도 없다. 수묵화 일곱 장·소리 둘·재 그림 둘이 모두 없다. 수묵화 자리는 코드 근거로 `inkArtSrc` 가 가리키는 `apps/web/public/omikuji/ink/<grade>.webp` 이고 ADR-0035 원문은 보지 못했다. 붓글씨 글꼴 파일은 없고 `OMIKUJI_BRUSH_FONT_FAMILY` 는 `share-image.ts` 에서 `"serif"` 스텁이다.
- (나) 확인 못함(설치 명령 실행 권한 없음). `apps/web/package.json` 에 `satori`·`@resvg/resvg-js` 가 없고 `pnpm-lock.yaml` 에도 두 글자가 0건이다. CIC-0001 이 `--frozen-lockfile` 이라 lock 을 갱신하지 않고 `package.json` 만 고치면 install 이 깨진다(TASK-1 몫). satori 가 webp 를 읽는지는 실행으로 확인하지 못했고 AGENTS.md 「공유 이미지(Satori)는 웹피를 못 읽는다」 를 근거로 읽지 못하는 것으로 본다.
- (다) 파일 저장소 디렉터리는 `DATA_DIR = path.join(process.cwd(), ".data")`(`apps/web/lib/db/file.ts:23`)다. `.data/omikuji-draws.json`(`DRAW_FILE_NAME`)의 지금 꼴은 `{ "draws": [...] }` 이고 `shares` 는 없다. 이 task 가 `{ draws, shares }` 로 바꾸고 `shares` 행은 `{ drawId, shareId, createdAt(ISO 글) }` 로 둔다(A3).
- (라) 확인 못함(실행 권한 없음). `lib/db/d1.ts:240` 이 `String(error).includes("UNIQUE constraint failed")` 로 유일 제약을 가르는 선례가 있고 `sqliteD1()` 은 같은 `node:sqlite` 위 대역이다. 칸 이름까지 든 `UNIQUE constraint failed: omikuji_draw_shares.share_id` 글이 오는지는 batch 2 시험이 확인한다. 운영 D1 의 글은 확인하지 못했다(task N절 남은 위험).
- (마) `monetizationConfig(env = process.env)` 와 `getMonetizationConfig()` 가 `apps/web/server/ad-unlock/mode.ts` 에 있다(ADR 이름 그대로). 타입은 `MonetizationConfig = { mode: "pay"; unitPath: null } | { mode: "ad"; unitPath: string }`. 시험 대역은 `adModeEnv(mode)`(`apps/web/test-support/ad-unlock.ts:123`). `OmikujiPageDeps.config` 기본값은 `getMonetizationConfig()` 이고 호출 때 읽는다.
- (바) 가능으로 본다(실행은 못함). 앞 증분 `test/acceptance/omikuji-draw/support/render.ts:13-20` 이 `@/node_modules/server-only/index.js`·`@/node_modules/next/headers.js`(`page-env` 의 `nextHeadersModule`) 대체 줄을 이미 쓰고 `integration_test/acceptance/omikuji-draw/support/helpers.ts:209` 의 `holderDrawStoreModule` 이 `getDrawStore` 를 대체한 선례다. 새 `getOmikujiBurnStore` 도 `burn-store.ts` 가 이 task 에서 생겨 같은 방식으로 대체할 수 있다. 공유 페이지 `generateMetadata` 는 `renderOmikujiSharedPage(params, deps)` 처럼 deps 를 받는 진입점을 TASK-1 이 두어야 대체 없이 부를 수 있다.
- (사) 뽑기 문단은 `apps/web/i18n/legal/KR.ko.json` 한 파일에만 있다(「뽑기」 3줄 300·301·302번 줄). 자리는 개인정보처리방침(`slug: privacy` 207번 줄 시작)의 「쿠키와 방문 통계」 절(292번 줄) 끝 세 문단이다. 같은 파일에 `updatedAt: 2026-11-25`(210)·「처리방침의 변경」 절의 변경 요약(339)·`notice.message`(347)가 있다. 수집 항목 절 제목은 「처리하는 개인정보 항목」(214)이고 보유 기간 절 제목은 「보유 기간과 파기」(249)다. 지난 판은 `previous[]` 항목 `{ title, updatedAt("YYYY-MM-DD"), intro, sections: [{ heading, paragraphs[] }] }` 이고 첫 항목이 2026-11-06 판(350~353)이며 뒤로 2026-10-23·2026-10-09·2026-09-25 가 있다. `findPastEdition.body` 는 이 항목 꼴이 자연스럽지만 확정은 TASK-1 이고 이 task 는 `unknown` 으로 둔다.
- (아) 지금 `sanitizeEventParams` 는 허용 키 전부가 문자열이어야 통과한다(`events.ts:108-116`). 그래서 `ANALYTICS_EVENT_PARAMS.reward_ad_granted` 에 `surface` 를 더하면 기존 `{ product, locale }` 호출이 모두 null 이 된다. TASK-1 이 `surface` 를 선택 키로 처리하거나 `product === "omikuji_burn"` 일 때만 필수로 보는 갈래를 함수에 더해야 한다. `events-ad-open-global.test.ts` 의 `reward_ad_granted: ["product", "locale"]` 단언과 `events-epic-20261104.test.ts` 의 표도 그때 함께 고친다. 이 task 는 `reward_*` 를 건드리지 않는다.
- (자) `HOLD_DURATION_MS = 1500` 이 `apps/web/components/omikuji/gauge.ts:7` 에 있다. `HOLD_ADVANCE_MS` 는 `test-support/omikuji.ts` 가 이 값을 import 해 `HOLD_DURATION_MS + 50` 으로 둔다.
- (차) 키·값 집합을 글자로 견주는 비인수 시험은 `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts`(112번 줄 `ANALYTICS_EVENT_PARAM_VALUES` 전체 일치 → batch 6 에서 고침)다. `events-ad-open-global.test.ts`(`reward_*` 네 키)·`age-signal.test.ts`(나이 낱말 키 0건. 새 키 `grade`·`draw_index`·`input`·`visit`·`method` 는 해당 없음)·`apps/web/test-support/__tests__/adr-0029-exports.test.ts`(export 이름만)는 바뀌는 것이 없다. 해요체 출처는 `apps/web/server/omikuji/__tests__/omikuji.test.ts`(553번 줄. `copy.ts` 출처 합쇼체 0)가 새 상수를 자동으로 덮고 `apps/web/lib/copy/__tests__/haeyo.test.ts` 와 `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts`(705번 줄)는 자기 출처만 거른다. 처리방침 판 목록을 견주는 시험(`lib/__tests__/legal.test.ts`·`notice.test.ts`·`legalPageEdition.test.ts`·`components/reactions/__tests__/reaction-privacy-page.test.ts`)은 이 task 가 `KR.ko.json` 을 안 건드려 영향이 없다고 보았고 안의 단언은 읽지 않았다. 인수 쪽(`test/acceptance/omikuji-draw/task2-events.test.tsx`·`integration_test/acceptance/epic-20261104/task6-copy-all.test.ts` 등)은 TASK-0d 몫이다.
- (카) `inkArtSrc(grade)` 는 `/omikuji/ink/${grade}.webp` 를 낸다(`result-view.ts:39-41`). 파일은 `apps/web/public/omikuji/ink/<grade>.webp` 인데 지금 없다. 미리보기 스크립트가 읽을 PNG 원본 자리는 코드·설계 사본 어디에도 정해져 있지 않다(`PreviewSpec.inkFile` 글자만 있다). 확인 못함이고 TASK-1 이 정한다. satori 가 webp 를 못 읽으므로 webp 가 아닌 원본 파일이 따로 필요하다.

### 기타

- 심볼별 상태는 `context/TASK-0a.md` 4절 표를 따른다. PR 본문 목록은 그 표 차례로 한 줄씩 적는다.
- 문구 값은 `brief.md` 4.1(소리 토글)·4.2(링크 상자 이름·불태우기·재 상태)·4.3(공유 페이지·메타) 의 「보이는 문구 절 원문」 표 글자를 그대로 쓴다. `OmikujiBurnCopy` 13칸은 불태우기 제목·보상 고지·버튼·확인 중·실패 셋·광고 없음·다시 시도·태우는 중·재 제목·재 그림 대체 글·재 안내 순이다. `OmikujiSharedCopy` 의 `pageTitle(g)` 는 `흔들어 뽑은 오늘의 운세 ${g} - 교차운세`, `description(g)` 는 `수묵화 위 시조 한 수로 받은 ${g} 풀이예요. 폰을 흔들어 나도 오늘의 운세를 뽑아 보세요.` 이다. `haeyo.ts` 는 두 함수 칸에 일곱 단계 이름을 견본 인자로 준다(`haeyo-check.ts` 가 평 node 로 읽으므로 `grades.ts` 를 값으로 import 하지 않고 이름을 글자로 든다).
- `loadResultView` 는 `deps` 형만 `Partial<OmikujiPageDeps>` 로 바꾸고 본체는 null 스텁 그대로다(TASK-2).
- 시험 세계의 `siteOrigin` 은 `https://crossfate.example` 로 둔다(앞 증분 인수 `PROD_ORIGIN` 과 같은 값). `getSiteOrigin()` 은 환경값이 없으면 던지므로 `loadSharedView` 가 부르지 않는다.
