<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i3
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0042, UXDR-0034]
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
  - .planning/epics/omikuji-draw-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0042 6절의 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 값(공유 주소 검색어·공유 ID 충돌 재시도·`loadResultView`·i3 Key·새 문구 다섯·소리 상수·시험 세계)은 실제로 채우며, 뽑기 화면에 소리 자리를 미리 놓고 main 합치기와 ADR N절 확인 항목을 Source 에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소는 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)가 QA 소유라 인수 테스트는 이 task 가 아니라 TASK-0d(QA)가 쓴다(INDEX N절). 이 task 는 더하기만 한다. 불태우기 코드와 옛 꼴은 지우지 않는다(지우는 일은 TASK-0d 가 옛 인수 시험을 걷은 뒤 TASK-1 이 한다).

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i3-001~006 의 인터페이스(ADR-0042 6절), 배포를 막는 발견 가운데 (가) main 합치기 확인과 (다) 공유 ID 충돌(2.1), 공유 주소(2.5), 새 문구·Key(UX-omikuji-draw-i3-01·02 3절, keys.md).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다(결과 화면은 아직 404 다). TASK-0d 와 세 구현 task 가 6절 심볼을 import 해 컴파일할 수 있고, 시험 머리 단언이 견줄 공용 값과 시험 세계가 실제로 있으며, 세 구현 task 가 같은 파일을 함께 고치지 않게 자리가 놓여 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 심볼별 상태(실제 값·스텁)와 채울 task 는 `context/TASK-0a.md` 4절 표가 정본이다. 시그니처 원문은 같은 파일 3절이다.
  - 실제로 채운다(`plan-qa-07`: 두 구현 task 이상의 TC 가 함께 쓰는 값).
    - `apps/web/server/omikuji/paths.ts`: `OMIKUJI_SHARE_QUERY` 의 `utm_campaign` 값을 `omikuji-draw-i3` 로 바꾼다. `OMIKUJI_BURNED_PREVIEW_PATH` 는 두고 지우지 않는다(TASK-1).
    - `apps/web/server/omikuji/draw-store.ts` 에 `SHARE_ID_MAX_ATTEMPTS`(3)·`ShareIdConflictError` 를 더하고 D1·파일·메모리 세 구현의 `ensureShareId` 를 ADR 2.1 (다) 꼴로 바꾼다. D1 은 대상 없는 `on conflict do nothing` 한 문장 뒤 `select share_id … where draw_id` 로 읽고 행이 없으면 새 ID 로 다시 한다. 오류 글(`UNIQUE constraint failed`)을 읽는 `isShareIdCollision` 은 없앤다. 세 번 모두 겹치면 `ShareIdConflictError` 를 던지고 공유 행을 남기지 않는다.
    - `apps/web/server/omikuji/result-view.ts` 의 `loadResultView` 를 실제로 채운다(토큰 null 이나 행 없음·글 없음이면 null, 있으면 `ensureShareId`, `remainingToday` 는 그 토큰·날짜의 남은 횟수). `burned` 칸은 `false` 로 채우고 타입·`burns`·`config` 칸은 그대로 둔다(TASK-1 이 걷는다). `loadSharedView` 는 고치지 않는다.
    - `apps/web/components/omikuji/ux-key.ts` 에 `OmikujiI3Screen`·`uxKeyI3` 를 더한다. `uxKeyI2` 는 그대로 둔다.
    - `apps/web/components/omikuji/copy.ts` 의 `OmikujiResultCopy`·`OMIKUJI_RESULT_COPY_KO` 에 새 칸 다섯(`copyManualNote`·`copyManualFieldLabel`·`notFoundTitle`·`notFoundMessage`·`notFoundLink`)을 6절 값 그대로 더한다. 불태우기 문구는 지우지 않는다.
    - `apps/web/components/omikuji/sound.ts` 의 `OMIKUJI_SOUND_SRC` 를 `.wav` 두 경로로 바꾸고 `OMIKUJI_SOUND_MAX_MS` 를 더한다. 함수는 스텁 그대로다(TASK-1).
    - `apps/web/test-support/omikuji.ts`: `omikujiPageDeps` 가 `siteOrigin` 인자를 받게 한다(주지 않으면 지금 값). `mode` 인자·`burns`·`seedOmikujiBurn` 은 두고 지우지 않는다(TASK-1). `stubMonetizationMode` 를 더한다(`process.env` 의 `MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH` 를 바꾸고 되돌리는 함수를 낸다. `'ad'` 면 `MONETIZATION_MODE` 가 `'ad'` 다).
  - 스텁(타입 기본값. 던지지 않는다): `components/omikuji/share-actions.ts`(`copyShareUrl` 은 `'denied'`, `canNativeShare` 는 `false`, `nativeShare` 는 `'failed'`), `share-image-context.tsx`(`OmikujiShareImageProvider` 는 `children` 을 그대로 그리고 `useShareImage` 의 `ensure` 는 빈 Blob, `ready` 는 null), `OmikujiResultNotFound.tsx`(null), 결과 라우트 `page.tsx` 의 `resolveOmikujiResultPage`(`{ kind: 'not_found', element: <></> }`)와 같은 디렉터리 `not-found.tsx`(null). 지금 있는 `renderOmikujiResultPage` 와 기본 export 의 `notFound()` 는 그대로 둔다(TASK-2 가 바꾼다). `OmikujiResult`·`OmikujiSaveButton`·`OmikujiShareBox` 스텁의 props 를 6절 꼴로 맞추고 null 을 그대로 돌려준다. `OmikujiResult` 스텁에 불태우기 모듈 import 가 있으면 뺀다.
  - 뽑기 화면 소리 자리(`apps/web/components/omikuji/OmikujiDrawPanel.tsx`, 2.7): `OmikujiDrawPanelProps` 에 `sound?`·`storage?`·`nav?` 를 더한다. 소진 상태가 아닐 때 남은 횟수 줄 오른쪽에 `SoundToggle`(지금 스텁이라 아무것도 안 그린다)을 놓고, 마운트 뒤 `readSoundPreference` 로 읽은 값을 상태로 두며 토글이 바뀌면 `writeSoundPreference` 를 부른다. 켜짐일 때만 토글 누름·「흔들기 시작」·누르고 있기 시작에서 `unlock()` 을, 게이지가 오르는 동안과 발급 응답 뒤 `router.replace` 직전에 `createFeedbackGate` 의 두 자리를 부른다. `sound.ts` 함수가 스텁이라 지금은 소리·진동·저장이 일어나지 않는다. 기다림·실패·다시 시도 Key 와 `if (!replay)` 줄은 고치지 않는다(TASK-2).
  - 비인수 필수 게이트 시험: 새 파일 `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` 에 `omikuji share id retries on collision` 과 공용 값 단언(V2)을 둔다. 바꾼 값(`utm_campaign`, 소리 경로)을 글자로 견주는 기존 비인수 시험(`omikuji-i2.test.ts` 의 공유 주소·소리 상수 `it`, `share-store.test.ts` 등)은 같은 PR 에서 새 값으로 고친다.
- 명시적 제외 (non-goals): 인수 테스트와 옛 인수 시험 정리·ad-open-global TC-009 되돌리기(TASK-0d, QA 소유 경로). 불태우기 코드·문구·이벤트 값·`burned` 칸 걷기와 소리 함수·WAV(TASK-1). 결과 화면 본문·라우트·뽑기 화면 Key(TASK-2). 저장·공유(TASK-3). `ultra.config.json`·CI workflow. main 을 합치는 git 명령(무인 워커는 머지를 하지 못한다. 3절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 발급 API(`handleDrawRequest`)·`DrawRecord`·`OMIKUJI_DRAW_COLUMNS`·`DrawStore` 메서드 시그니처, 뽑기 화면 옛 Key `ux.omikuji_draw.01.*` 와 TC-omikuji-draw-001~004·007, 공유 페이지(`loadSharedView`·`renderOmikujiSharedPage`)와 TC-omikuji-draw-i2-007·013·020, 기존 인수 시험이 쓰는 시험 세계 심볼(`seedOmikujiBurn`·`world.burns`·`mode` 인자), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0042 2.1·6절·N절 「Source 를 읽지 못해 가정으로 둔 것」, 테스트 계획 N절 엔지니어 확인 요청. S4a 가 이미 본 값과 남은 확인 항목은 `context/TASK-0a.md` 5절이다. 확인한 값은 `impl/TASK-0a.md` 와 PR 본문에 적는다(이 task 는 Product ADR 을 쓰지 못한다). main 합치기(ADR 2.1 (가)): S4a 가 본 에픽 브랜치는 main 의 머지 커밋 위에서 갈라졌고 처리방침 글에 「만 14세」 가 없어 8714abcb 가 이미 들어 있는 것으로 보인다. `git log epic/omikuji-draw-i3..origin/main --oneline` 출력이 비어 있지 않으면 합칠 커밋이 남은 것이다. 무인 워커는 머지할 수 없으므로 그 목록을 적고 `BLOCK_REASON=needs_human` 으로 멈춘다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/omikuji-draw-i3 -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2 [unit]: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` 가 통과하고 건너뜀이 0 이다. 그 파일이 다음을 단언한다. `omikujiShareUrl('https://x.example', 'k7Qm2xPa9cZZ')` 가 `https://x.example/omikuji/s/k7Qm2xPa9cZZ?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3` 다. `uxKeyI3('02', 'copy_manual_field')` 가 `ux.omikuji_draw_i3.02.copy_manual_field` 다. `OMIKUJI_RESULT_COPY_KO` 의 새 칸 다섯이 `context/TASK-0a.md` 3절 값과 글자까지 같다. `OMIKUJI_SOUND_SRC` 가 `{ shake: '/omikuji/sound/shake.wav', open: '/omikuji/sound/open.wav' }`, `OMIKUJI_SOUND_MAX_MS` 가 `{ shake: 400, open: 800 }` 이다. `stubMonetizationMode('ad')` 뒤 `process.env.MONETIZATION_MODE` 가 `'ad'` 이고 돌려받은 함수를 부르면 앞 값으로 돌아간다.
- [ ] V3 [unit]: 같은 파일의 `omikuji share id retries on collision` 이 `sqliteD1()`·임시 디렉터리 파일 저장소·메모리 저장소 각각에서 통과한다. 생성기가 앞 두 번 남의 공유 ID 를 내면 셋째 ID 가 붙고, 세 번 모두 남의 ID 면 `ShareIdConflictError` 로 거부되며 그 뽑기의 공유 행이 0개이고 남의 행은 그대로다. 같은 뽑기에 두 번·`Promise.all` 다섯 번 부르면 모두 같은 값이고 `listShareRows` 가 1행이다. `loadResultView` 는 토큰 null·다른 토큰·없는 회차에서 null, 맞는 토큰에서 `shareId` 가 12자 꼴이고 두 번 불러도 같다. `rg -n "UNIQUE constraint failed" apps/web/server/omikuji` 가 0줄이다.
- [ ] V4: ADR-0042 6절이 「늘어나는 것」 으로 적은 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 `context/TASK-0a.md` 4절 표 차례로 심볼과 상태(실제 값·스텁)를 한 줄씩 적는다. 뽑기 화면을 `remaining={3}` 으로 그리면 `ux.omikuji_draw_i3.01.sound_toggle` 이 0개다(스텁이라 그리지 않는다)는 단언을 기존 패널 비인수 시험 자리에 하나 둔다.
- [ ] V5: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 (가)~(차) 각각의 답이 한 줄씩 있다. (나)의 지운 문장은 `git log -p -1 8714abcb -- apps/web/i18n/legal` 출력의 지워진 줄 글자 그대로 옮긴다. 무인 권한으로 볼 수 없는 항목은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다. 단 (가)에서 합칠 커밋이 남았으면 3절대로 멈춘다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- lite 규칙(TASK-0a 가 인수 테스트를 함께 쓴다)과 이 저장소의 소유 규칙이 어긋나 인수 테스트는 TASK-0d 가 쓴다(INDEX N절 「lite 에서 바꾼 것」). 이 task 의 `authors` 는 비었다.
- 더하기만 하는 까닭: 앞 증분 인수 시험(TC-omikuji-draw-i2-007·013·020 과 걷을 시험)이 `seedOmikujiBurn`·`mode`·`burned` 를 쓴다. 엔지니어 task 는 그 시험을 고칠 수 없어서 TASK-0d 가 시험을 먼저 정리하고 TASK-1 이 코드를 걷는다(sdlc-plan 처리 절차 4, 시험을 고치는 QA task 를 앞에 둔다).
- `loadResultView`·`ensureShareId` 를 이 task 가 채우는 까닭: 결과 화면(TASK-2)·저장과 공유(TASK-3)의 TC 와 TC-008(TASK-1)이 모두 기댄다. 한 구현 task 에 두면 다른 task 가 그 task 에 매인다. 이 값만으로 green 이 되는 인수 TC 는 없다. TC-008 은 `burned` 칸이 남아 있어 (4)·(6)에서 red 다.
- 뽑기 화면 소리 자리를 이 task 가 놓는 까닭: 뽑기 화면 파일을 TASK-1(소리)과 TASK-2(Key·재시도)가 나란히 고치지 않게 한다. TASK-1 은 `SoundToggle.tsx`·`sound.ts` 만 채운다.
- 남은 위험: `ensureShareId` 의 대상 없는 `on conflict do nothing` 이 `sqliteD1()` 대역에서 `share_id` 유일 제약까지 받는지 V3 가 본다. 받지 않으면 `BLOCK_REASON=spec_gap` 으로 멈추고 대역의 동작을 적는다.
