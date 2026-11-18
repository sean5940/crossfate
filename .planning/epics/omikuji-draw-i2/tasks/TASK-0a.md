<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0041, UXDR-0033]
input-docs:
  - .planning/epics/omikuji-draw-i2/brief.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0041 6절 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 문구·Key·경로·공유 ID·공유 기록 저장소(이관 0012 포함)·공유 보기 읽기·불태우기 상수와 메모리 저장소·이벤트 표·시험 세계는 실제로 채우며, ADR-0041 N절 확인 항목을 Source 에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소는 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)가 QA 소유라 인수 테스트는 이 task 가 아니라 TASK-0d(QA)가 쓴다(INDEX N절). 이 task 는 스텁과 공용 값만 둔다.

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i2-001~008 의 인터페이스(ADR-0041 6절), 공유 ID 와 공유 기록(2.2), 공유 주소(2.3), 불태우기 상수·보이는 조건(2.6), 이벤트 표(2.9), 문구·Key(UX-omikuji-draw-i2-01~03 3절, keys.md).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다(결과 화면은 앞 증분처럼 아직 404 다). TASK-0d 와 세 구현 task 는 6절 심볼을 import 해 컴파일할 수 있고, 시험 머리 단언이 견줄 공용 값, 세 저장소(D1·파일·메모리)의 공유 ID 메서드, 메모리 불태우기 저장소, 시험 세계(`test-support/omikuji.ts`)가 실제로 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 심볼별 상태(실제 값·스텁)와 채울 task 는 `context/TASK-0a.md` 4절 표가 정본이다. 시그니처 원문은 같은 파일 3절이다.
  - 실제로 채운다(`plan-qa-07`: 두 구현 task 이상의 TC 가 함께 쓰는 값):
    - `apps/web/server/omikuji/share-id.ts` 전부. `paths.ts` 의 새·바뀐 함수와 상수(`omikujiShareUrl` 두 인자 꼴, `OMIKUJI_SHARE_QUERY` 의 `utm_campaign=omikuji-draw-i2`, 미리보기 경로, `formatDrawDateKo`). 이 꼴을 부르는 비인수 시험(`apps/web/server/omikuji/__tests__/omikuji.test.ts`)은 같은 PR 에서 새 꼴로 고친다.
    - 이관 `apps/web/migrations/0012_omikuji_draw_shares.sql`(2.2 표). `DrawStore` 의 `ensureShareId`·`findByShareId`·`listShareRows` 를 D1·파일·메모리 세 구현에 채우고 `purgeIssuedBefore` 가 지울 뽑기의 공유 행을 같은 batch 에서 먼저 지우게 한다. 불태우기 표 지우기는 TASK-3 이 더한다.
    - `result-view.ts` 의 `OmikujiPageDeps`·`OmikujiSharedView`·`loadSharedView`(2.3, 쿠키를 읽지 않고 `ensureShareId` 를 부르지 않는다, `burns` 가 null 이면 `burned: false`). `OmikujiResultView` 에 `shareId`·`burned` 칸을 더하되 `loadResultView` 는 스텁(null) 그대로 둔다(TASK-2).
    - `apps/web/server/omikuji/burn-store.ts` 의 상수·타입·`newBurnRequestId`, `memory-burn-store.ts` 전부(2.6 판정과 같은 결과, `failNext`). `burn.ts` 의 상수·타입·`burnOfferVisible`.
    - `verses.ts` 의 `BURN_FORBIDDEN_TERMS`·`BURN_TIME_PATTERN`·`burnCopyViolations`. `OMIKUJI_MIN_VERSES_PER_GRADE` 는 export 하되 값은 지금 하한 `3` 으로 둔다(5 로 올리고 글을 늘리는 일은 TASK-1).
    - `components/omikuji/copy.ts` 의 `soundToggle`·`shareBoxLabel`(「친구에게 이 결과 보내기」)·`OMIKUJI_BURN_COPY_KO`·`OMIKUJI_SHARED_COPY_KO`. 값은 `brief.md` 4.1·4.2·4.3 「보이는 문구 절 원문」 표와 글자까지 같다. `ux-key.ts`(`uxKeyI2`) 전부. `sound.ts` 의 상수(`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·`SOUND_VOLUME`·`SHAKE_CUE_INTERVAL_MS`·`SHAKE_VIBRATION_MS`·`OPEN_VIBRATION_PATTERN`). `OmikujiBurnStage`·`OmikujiBurnedView` 상수(`OMIKUJI_BURN_DURATION_MS`·`OMIKUJI_BURN_EASING`).
    - `apps/web/lib/analytics/events.ts`: 뽑기 이벤트 일곱(`omikuji_draw`·`omikuji_share_view`·`omikuji_share`·`omikuji_saju_cta_view`·`omikuji_saju_cta_click`·`omikuji_shared_view`·`omikuji_burn_done`)의 타입·허용 키·이벤트별 허용 값(ADR-0035 2.8·ADR-0041 2.9, `omikuji_share.method` 는 이벤트별 값 `image`·`link`·`native`). `reward_*` 셋의 `omikuji_burn`·`omikuji_result` 확장은 하지 않는다(TASK-1).
    - `apps/web/lib/copy/haeyo.ts` 의 `listKoreanScreenSentences` 출처에 `OMIKUJI_BURN_COPY_KO`·`OMIKUJI_SHARED_COPY_KO`·`soundToggle`.
    - 시험 진입점 `apps/web/test-support/omikuji.ts` 전부(`createOmikujiTestWorld` 세 `db`, `seedOmikujiDraw`, `omikujiPageDeps`, `seedOmikujiBurn`, `HOLD_ADVANCE_MS`). `'sqlite'`·`'file'` 세계의 `burns` 는 이 task 의 D1·파일 불태우기 스텁이다.
  - 스텁(타입 기본값: `null`·`[]`·`false`·`'unknown_request'`·`'not_found'`, 컴포넌트는 `null`, 단 `OmikujiBurnStage` 는 `children` 을 그대로 그린다. 던지지 않는다): `d1-burn-store.ts`·`file-burn-store.ts`, `getOmikujiBurnStore`(메모리가 아니라 고른 구현의 스텁), `handleBurnRequest`·`handleBurnStatus`(500 `store_failed`)와 두 라우트, `burn-client.ts`, `OmikujiBurnBlock`·`OmikujiBurnedView`·`OmikujiShared`·`OmikujiShareNotFound`·`SoundToggle`, `sound.ts` 의 함수, 공유 페이지 라우트(`renderOmikujiSharedPage`·기본 export 는 빈 요소, `generateMetadata` 는 `{}`)·`not-found.tsx`(null), 지난 판 라우트(빈 요소, 메타 `{}`), `legalEditionHref`(`''`)·`findPastEdition`(null), 결과 라우트의 `renderOmikujiResultPage`(빈 요소. 지금 기본 export 의 `notFound()` 는 그대로 둔다), 미리보기 스크립트 `render.mts`(`previewSpecs` 빈 배열). 시험 진입점 스텁이 던지지 않고 빈 값을 내야 TASK-0d 의 인수 테스트가 import·throw 가 아닌 assertion 으로 red 가 된다.
  - 비인수 필수 게이트 시험 `apps/web/server/omikuji/__tests__/omikuji-i2.test.ts`: `omikuji burn copy`·`omikuji share id format`·`omikuji client modules avoid node builtins` 세 `it`. 나머지 `it`(문구 풀·미리보기·자산)은 그것을 채우는 task 가 같은 파일에 더한다. 앞 증분의 `omikuji verses valid` 는 지금 자리(`omikuji.test.ts`)에 그대로 둔다.
  - 해요체 출처·이벤트 키 집합을 글자로 견주는 비인수 시험(`apps/web/**/__tests__/`)이 있으면 같은 PR 에서 이 task 가 더한 항목만 더한다(ADR 2.10). 인수 시험 쪽은 TASK-0d 가 맞춘다.
- 명시적 제외 (non-goals): 인수 테스트·env 시험(TASK-0d, QA 소유 경로). 문구 풀 늘리기·흉 금지 표현 맞추기·미리보기 PNG·처리방침 판·공유 페이지 화면·`reward_*` 값 확장(TASK-1). 뽑기 화면 Key·소리·결과 화면 컴포넌트와 라우트·`loadResultView`·저장 이미지(TASK-2). 이관 0013·불태우기 D1/파일 저장소·처리기·SSV 갈래·불태우기 컴포넌트(TASK-3). `ultra.config.json`·CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 발급 API(`handleDrawRequest`)·`DrawRecord`·`OMIKUJI_DRAW_COLUMNS`(칸을 늘리지 않는다, TC-omikuji-draw-007 의 「기록 칸 여덟」), 뽑기 화면 옛 Key `ux.omikuji_draw.01.*`, ad-open-global 의 `handlers.ts`·`rewarded-ad.ts`·`reward_*` 이벤트 값, 기존 해요체 검사 대상 문장, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0041 6절과 N절 「Source 를 읽지 못해 가정으로 둔 것」, 테스트 계획 N절 엔지니어 확인 요청. S4a 가 이미 본 값과 남은 확인 항목은 `context/TASK-0a.md` 5절이다. 확인한 값은 `impl/TASK-0a.md` 와 PR 본문에 적는다(이 task 는 Product ADR 을 쓰지 못한다). TASK-0d 와 구현 task 가 이 기록을 읽는다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/omikuji-draw-i2 -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2 [unit]: `corepack pnpm test apps/web/server/omikuji` 에서 `omikuji burn copy`·`omikuji share id format`·`omikuji client modules avoid node builtins` 가 통과하고 건너뜀이 0 이다. 같은 파일에 공용 값 단언을 함께 둔다: `OMIKUJI_BURN_COPY_KO`·`OMIKUJI_SHARED_COPY_KO`·`OMIKUJI_DRAW_COPY_KO.soundToggle`·`OMIKUJI_RESULT_COPY_KO.shareBoxLabel` 이 `brief.md` 문구 표와 같고, `burnCopyViolations(Object.values(OMIKUJI_BURN_COPY_KO) 의 글)` 이 빈 배열이며 `burnCopyViolations(['30초 안에 태우세요'])` 가 비지 않는다. `uxKeyI2('02', 'burn_block')` 가 `ux.omikuji_draw_i2.02.burn_block`, `omikujiShareUrl('https://x.example', 'k7Qm2xPa9cZZ')` 가 `https://x.example/omikuji/s/k7Qm2xPa9cZZ?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2`, `formatDrawDateKo('2026-12-01')` 가 `2026년 12월 1일에 뽑은 운세` 다.
- [ ] V3 [unit]: `sqliteD1()` 와 임시 디렉터리 파일 저장소와 메모리 저장소 각각에서 `ensureShareId` 가 같은 뽑기에 두 번·`Promise.all` 다섯 번 모두 같은 값을 내고 `listShareRows` 가 1행이며, 첫 값이 이미 쓰인 ID 를 내는 생성기로 부르면 다른 ID 로 다시 하고, `findByShareId('bad')` 가 저장소를 부르지 않고 null, `purgeIssuedBefore` 뒤 그 공유 행이 없다. `createMemoryOmikujiBurnStore` 의 `grantBurn` 이 처음 `granted`, 같은 요청 둘째 `duplicate`, 같은 `transactionId` 다른 요청 `duplicate`, 61분 뒤 `expired_request`, 없는 요청 `unknown_request` 이고 `granted` 때만 `listBurnRows` 가 는다. `burnOfferVisible` 이 광고 모드·흉·안 태움일 때만 참이다.
- [ ] V4: ADR-0041 6절 새 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 `context/TASK-0a.md` 4절 표 차례로 한 줄씩 적는다.
- [ ] V5: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 (가)~(카) 각각의 답이 한 줄씩 있다. 무인 권한으로 볼 수 없는 항목은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- lite 규칙(TASK-0a 가 인수 테스트를 함께 쓴다)과 이 저장소의 소유 규칙이 어긋나 인수 테스트는 TASK-0d 가 쓴다(INDEX N절 「lite 에서 바꾼 것」). 이 task 의 `authors` 는 비었다.
- 공유 ID 저장소 세 구현·`loadSharedView`·이벤트 표를 이 task 가 채우는 까닭: 공유 페이지(TASK-1)와 결과 화면(TASK-2)이 둘 다 공유 ID 를 읽고 쓰며 두 task 의 integration TC 가 `sqlite`·`file` 세계로 돈다. 이벤트 표는 `sanitizeEventParams` 가 표에 없는 이벤트를 통째로 버려서 결과 화면(TASK-2)·공유 페이지(TASK-1) 이벤트 TC 가 모두 기댄다. 한 구현 task 에 두면 다른 task 가 그 task 에 매여 TASK-0m 뒤 사슬이 셋이 된다. 이 값만으로 green 이 되는 인수 TC 는 없다: TC-006 은 `loadResultView`(TASK-2), TC-020 은 공유 페이지 렌더(TASK-1), TC-017 은 `reward_*` 확장(TASK-1)이 있어야 선다.
- `OMIKUJI_MIN_VERSES_PER_GRADE` 를 3 으로 두는 까닭: ADR 2.10 이 하한을 올리는 task 가 같은 커밋에서 글을 늘리라고 했다. 5 로 두면 이 PR 에서 `omikuji verses valid` 가 red 다.
- V5 를 「확인 못함」 으로도 닫게 한 까닭: 앞 증분 TASK-0a 는 운영 응답 실측을 V 로 걸어 무인 권한에서 멈췄다.
- 남은 위험: 공유 ID 충돌 재시도를 D1 에서 `on conflict (draw_id) do nothing` 과 `share_id` 유일 제약 오류로 가르는 꼴이 `sqliteD1()` 과 운영 D1 에서 다를 수 있다. 시험 대역 기준으로 서고 운영 확인은 배포 체크리스트(ADR 2.11 배포 뒤)가 공유 주소 200 으로 본다.
