<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: omikuji-draw-i3
task-id: TASK-0a
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
  - .planning/epics/omikuji-draw-i3/tasks/TASK-0a.md
  - .planning/epics/omikuji-draw-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0042 6절 새 심볼 스텁과 공용 값 · 뽑기 화면 소리 자리 · main 합치기와 확인 항목

## 판정 요약

- 만드는 것: 공유 ID 충돌 재시도(세 저장소)·공유 주소 검색어·`loadResultView`·i3 Key·새 문구 다섯·소리 상수·시험 세계를 실제 값으로 채운다. 결과·공유 쪽 새 심볼은 스텁으로 놓는다. 뽑기 화면에는 소리 자리를 놓는다. 더하기만 한다. 불태우기 코드·`burned` 칸·`seedOmikujiBurn`·`mode` 인자는 지우지 않는다. 인수 시험 경로·`.github/`·`ultra.config.json` 은 손대지 않는다.
- 지금 판정할 것 (task V·brief·청사진과 다르게 가는 곳 포함):
  1. batch 를 권장 3개가 아니라 8개로 쪼갰다. 권장 꼴은 한 batch 에 파일 13개가 들어가 5개 상한을 넘는다. 위험이 가장 큰 공유 ID 충돌(아)은 첫 batch 로 올려 `spec_gap` 을 일찍 본다.
  2. 결과 라우트 `page.tsx` 에 `dynamic`·`generateMetadata` 도 스텁으로 놓는다(`robots: { index: false }`). task 2절 본문은 `resolveOmikujiResultPage`·`not-found.tsx` 만 적었다. 정본인 `context/TASK-0a.md` 4절 표와 V4(「늘어나는 심볼 모두 export」)는 둘을 포함한다.
  3. V4 의 「기존 패널 비인수 시험 자리」 가 없다. `components/omikuji/__tests__` 에 패널 시험이 없고 뽑기 화면 시험은 인수 경로에만 있다. `sound_toggle` 0개 단언은 새 파일 `draw-panel-sound-slot.test.tsx` 에 둔다.
  4. brief 4.1 대조: 「오늘 남은 뽑기 N번」 오른쪽 배치와 소진(`empty`)에서 토글 없음은 4.1 과 같게 간다. 다른 점은 `SoundToggle` 이 스텁이라 4.1 의 `default`·`sound_on` 에서도 토글이 화면에 안 보인다는 것이다(TASK-1 이 채운다). task 가 정한 일이다.
  5. 새 `not-found.tsx`(null)가 놓이면 결과 주소의 404 가 사이트 공통 404 화면에서 빈 본문으로 바뀐다. 응답 코드는 같다. 에픽 브랜치에서만 보이고 운영 배포는 TASK-2 가 채운 뒤 2026-11-25 이후다.
  6. D1 `ensureShareId` 의 앞쪽 읽기(`existing`)는 남긴다. ADR (다)는 insert 뒤 select 로 적었다. 기존 시험이 이미 붙은 뽑기에는 insert 를 보내지 않는다고 못 박아 두었고 의미는 같다.
  7. `ShareIdConflictError`·`SHARE_ID_MAX_ATTEMPTS` 는 ADR 대로 `draw-store.ts` 에 둔다. 세 구현이 값으로 import 하므로 값 import 순환이 생기지만 함수 안에서만 읽어 안전하다고 보고 간다(리스크 2).
  8. 멈춤 조건 둘. (가) main 합치기는 해소됨이다(합칠 커밋 없음. Notes 확인 항목 (가)). (아) `sqliteD1()` 대역이 대상 없는 `on conflict do nothing` 으로 `share_id` 유일 제약 충돌을 오류 없이 넘기지 못하면 `BLOCK_REASON=spec_gap` 으로 멈추고 대역의 동작을 적는다. batch 1 의 첫 시험이 이를 본다.
- 남은 위험: (아)는 SQLite 문법상 받는 꼴이지만 이 세션에서 돌려 보지 못했다. TASK-0d 가 고치기 전까지 `test/acceptance/omikuji-draw-i2/task2-draw-panel.test.tsx` 의 소리 경로 머리 단언이 `.mp3` 기대로 red 다. V5 는 문서 검사 수단이 저장소에 없어 Grep 으로 센다. `verify_gate_mapping.py` 는 `GATE_MAPPING=red`(`task 에 없는 V 번호가 있다: V2, V3`)를 낸다. task 파일이 `- [ ] V2 [unit]:` 꼴이라 스크립트의 V 줄 정규식(`V(\d+)` 바로 뒤 `:`)이 두 줄을 못 읽은 것이다. task 에는 V1~V5 가 모두 있고 이 표는 다섯을 다 배정했다. task 는 시점 박제라 고치지 못한다. 가짜 행을 지워 green 을 만들지도 않았다. 손으로 확인했다. 패널 소리 자리는 ref 를 렌더 밖에서만 읽는 모양이어야 린트(react-hooks)를 넘는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 작업 위치는 cwd worktree(`feat/omikuji-draw-i3-TASK-0a` · cut base `origin/epic/omikuji-draw-i3` = 966b759e)다. 메인 체크아웃과 다른 worktree 는 읽지도 고치지도 않는다.
- A2: 새 SQL 은 익명 `?` 자리표시만 쓴다. `d1-draw-store.ts` 머리 주석에 로컬 `node:sqlite` 가 `?1` 꼴을 못 묶는다고 적혀 있다. ADR 의 `?1` 은 글 꼴이고 문장 의미는 같다. insert 는 `values (?, ?, ?)` 이고 select 는 `where draw_id = ?` 하나라 같은 값을 두 번 묶을 일이 없다.
- A3: D1 `ensureShareId` 는 `existing` 읽기 뒤에 insert(`on conflict do nothing`)와 `select share_id … where draw_id` 를 `SHARE_ID_MAX_ATTEMPTS` 번 되풀이한다. 행이 끝내 없으면 `ShareIdConflictError` 를 던진다. insert 가 `draw_id` 충돌로 넘어간 동시 렌더도 같은 select 로 그 값을 읽는다. 오류 글을 읽는 `isShareIdCollision` 은 지운다.
- A4: 파일·메모리 구현은 판정과 쓰기 사이에 `await` 가 없는 지금 구조를 그대로 둔다. 리터럴 3 만 `SHARE_ID_MAX_ATTEMPTS` 로 바꾸고 오류를 `ShareIdConflictError` 로 바꾼다. 던질 때 `save`·`push` 전이라 공유 행이 늘지 않는다.
- A5: `loadResultView` 는 `deps.store ?? getDrawStore()` 로 `findDraw(token, kstDay, drawIndex)` 를 읽고 `verseFor` 로 글을 찾는다. 토큰 null·행 없음·글 없음이면 null 이다. 있으면 `ensureShareId(record.drawId)` 와 `remainingFor(store, token, kstDay)` 로 `shareId`·`remainingToday` 를 채운다. `burned` 는 `false` 다. `gradeName`·`inkSrc`·`inkAlt` 는 `loadSharedView` 와 같은 출처(`OMIKUJI_GRADE_NAMES_KO`·`inkArtSrc`·`OMIKUJI_RESULT_COPY_KO.inkAlt`)를 쓴다. `clock`·`cookieHeader`·`siteOrigin` 은 읽지 않는다. `ShareIdConflictError` 는 잡지 않고 던진다. 확률이 무시할 만하고 오류 경계는 TASK-2 가 정한다.
- A6: 뽑기 화면 소리 자리는 `useState(false)` 하나와 ref 셋(`soundOnRef`·`playerRef`·`gateRef`)으로 만든다. 서버 렌더와 첫 클라이언트 렌더가 같은 글을 내도록 초기값은 꺼짐이다. 마운트 효과에서 `readSoundPreference` 로 읽어 상태를 맞춘다. 플레이어와 게이트도 마운트 효과에서 만든다. `createSoundPlayer()` 가 `document` 를 건드릴 수 있어 렌더 중에 부르지 않는다. 기본 저장소는 `window.localStorage` 를 `try` 로 감싸 접근 오류면 null 로 둔다. 기본 `nav` 는 `window.navigator` 다.
- A7: 이 task 는 새 화면을 띄우지 않는다(스텁은 null). 결과 화면의 컨테이너는 ADR-0042 가 이미 기존 라우트와 `not-found.tsx` 로 정했고 대안 비교는 TASK-2 소관이다.
- A8: 결함 수정 task 가 아니라 근본 원인 표는 뺐다.
- A9: 이 worktree 에서 graphify MCP 가 막혀 영향 범위는 Read 와 단일 경로 Grep 으로 확인했다. 출처 칸은 모두 `read` 다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/omikuji/paths.ts` | 수정 | `OMIKUJI_SHARE_QUERY` 의 `utm_campaign` 을 `omikuji-draw-i3` 로 바꾼다. `OMIKUJI_BURNED_PREVIEW_PATH` 는 둔다 | read |
| `apps/web/server/omikuji/draw-store.ts` | 수정 | `SHARE_ID_MAX_ATTEMPTS`·`ShareIdConflictError` 추가와 `ensureShareId` 주석 갱신 | read |
| `apps/web/server/omikuji/d1-draw-store.ts` | 수정 | `INSERT_SHARE` 를 대상 없는 `on conflict do nothing` 으로 바꾸고 `isShareIdCollision` 을 지우고 재시도 루프를 단다 | read |
| `apps/web/server/omikuji/file-draw-store.ts` | 수정 | 재시도 상수와 오류 클래스 | read |
| `apps/web/server/omikuji/memory-draw-store.ts` | 수정 | 재시도 상수와 오류 클래스 | read |
| `apps/web/server/omikuji/result-view.ts` | 수정 | `loadResultView` 를 채우고(`burned: false`) 머리 주석을 갱신한다. `loadSharedView`·타입·`burns`·`config` 는 그대로다 | read |
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `OmikujiI3Screen`·`uxKeyI3` 추가(`uxKeyI2` 그대로) | read |
| `apps/web/components/omikuji/copy.ts` | 수정 | `OmikujiResultCopy`·`OMIKUJI_RESULT_COPY_KO` 새 칸 다섯 | read |
| `apps/web/components/omikuji/sound.ts` | 수정 | `OMIKUJI_SOUND_SRC` 를 `.wav` 로 바꾸고 `OMIKUJI_SOUND_MAX_MS` 를 더한다. 함수는 스텁 그대로다 | read |
| `apps/web/test-support/omikuji.ts` | 수정 | `omikujiPageDeps` 의 `siteOrigin` 인자와 `stubMonetizationMode` | read |
| `apps/web/components/omikuji/share-actions.ts` | 신규 | `copyShareUrl`·`canNativeShare`·`nativeShare` 스텁(`'denied'`·`false`·`'failed'`) | read |
| `apps/web/components/omikuji/share-image-context.tsx` | 신규 | `OmikujiShareImageProvider`(children 그대로)와 `useShareImage` 스텁 | read |
| `apps/web/components/omikuji/OmikujiSaveButton.tsx` | 수정 | props 를 `{ grade, copy, save? }` 로 맞춘다(`spec` 을 뺀다). null 유지 | read |
| `apps/web/components/omikuji/OmikujiShareBox.tsx` | 수정 | `OmikujiShareBoxProps` 로 `{ url, grade, copy, nav? }` 를 맞춘다(`imageReady` 를 뺀다). null 유지 | read |
| `apps/web/components/omikuji/OmikujiResultNotFound.tsx` | 신규 | props `{ copy?, drawHref? }` 스텁(null) | read |
| `apps/web/components/omikuji/OmikujiResult.tsx` | 수정 | props 를 `{ view, shareUrl, sajuHref, redrawHref, copy? }` 로 맞춘다(`burnBlock` 을 뺀다). null 유지 | read |
| `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx` | 수정 | `resolveOmikujiResultPage`·`OmikujiResultPageOutcome`·`dynamic`·`generateMetadata` 스텁을 더한다. `renderOmikujiResultPage` 와 기본 export 의 `notFound()` 는 그대로다 | read |
| `apps/web/app/[locale]/omikuji/result/[day]/[n]/not-found.tsx` | 신규 | 기본 export `NotFound` 가 `OmikujiResultNotFound` 를 그린다(지금은 null) | read |
| `apps/web/components/omikuji/OmikujiDrawPanel.tsx` | 수정 | props `sound?`·`storage?`·`nav?` 와 소리 상태·토글 자리·`unlock()`·게이트 두 자리 | read |
| `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` | 신규 | V2·V3 필수 게이트 시험과 6절 export 줄 검사. batch 마다 자기 몫을 더한다 | read |
| `apps/web/components/omikuji/__tests__/draw-panel-sound-slot.test.tsx` | 신규 | V4 의 `sound_toggle` 0개 단언과 소리 자리 배선 시험 | read |
| `apps/web/server/omikuji/__tests__/omikuji.test.ts` | 수정 | 공유 주소 `it` 과 결과 문구 칸 `it` 의 기대값을 새 값으로 바꾼다 | read |
| `apps/web/server/omikuji/__tests__/omikuji-i2.test.ts` | 수정 | 공유 주소 `it` 과 소리 상수 `it` 의 기대값을 새 값으로 바꾼다 | read |

**손대지 말 것**: `components/omikuji/SoundToggle.tsx` 와 `sound.ts` 의 함수(`readSoundPreference`·`writeSoundPreference`·`createSoundPlayer`·`vibrate`·`createFeedbackGate`)는 TASK-1 몫이다. 불태우기 파일 전부(`OmikujiBurn*.tsx`·`burn-client.ts`·`burn*.ts` 서버 파일·`app/api/omikuji/burns/**`)와 `OMIKUJI_BURN_COPY_KO`·`OmikujiSharedCopy` 의 `burned*`·`OMIKUJI_BURNED_PREVIEW_PATH`·`events.ts`·`loadSharedView`·`OmikujiResultView.burned`·`OmikujiPageDeps.burns`·`.config` 는 TASK-1 이 걷는다. `handleDrawRequest`·`DrawRecord`·`OMIKUJI_DRAW_COLUMNS`·`DrawStore` 메서드 시그니처와 `renderOmikujiSharedPage` 도 그대로 둔다. 뽑기 화면의 옛 Key `ux.omikuji_draw.01.*`·`if (!replay)` 줄·기다림·실패·다시 시도 Key 는 TASK-2 몫이다. `test/acceptance/**`·`integration_test/acceptance/**`·`.github/`·`ultra.config.json`·`apps/web/i18n/legal/**` 도 건드리지 않는다. 기존 `share-store.test.ts`·`omikuji-world.test.ts`·`omikuji-page-client-props.test.ts` 는 고치지 않는다(Notes 시험 목록).

## 3. Commit 로드맵

각 batch 끝에서 그 batch 시험과 `corepack pnpm typecheck` 를 돌린다. 마지막 batch 뒤에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i3` 를 돌린다. `~` 를 절대 경로로 풀지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공유 ID 충돌 재시도(세 저장소 · ADR 2.1 (다)) | `draw-store.ts` · `d1-draw-store.ts` · `file-draw-store.ts` · `memory-draw-store.ts` · `omikuji-i3.test.ts`(신규) | `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i3.test.ts apps/web/server/omikuji/__tests__/share-store.test.ts apps/web/server/omikuji/__tests__/d1-draw-store.test.ts apps/web/server/omikuji/__tests__/file-draw-store.test.ts` |
| 2 | 공유 주소 검색어와 소리 상수 | `paths.ts` · `sound.ts` · `omikuji.test.ts` · `omikuji-i2.test.ts` · `omikuji-i3.test.ts` | `corepack pnpm test apps/web/server/omikuji/__tests__` |
| 3 | i3 Key 와 새 문구 다섯 | `ux-key.ts` · `copy.ts` · `omikuji.test.ts` · `omikuji-i3.test.ts` | `corepack pnpm test apps/web/server/omikuji/__tests__ apps/web/lib/copy/__tests__/haeyo.test.ts` |
| 4 | `loadResultView` 채우기 | `result-view.ts` · `omikuji-i3.test.ts` | `corepack pnpm test apps/web/server/omikuji/__tests__ apps/web/test-support/__tests__/omikuji-world.test.ts` |
| 5 | 시험 세계(`siteOrigin` · `stubMonetizationMode`) | `test-support/omikuji.ts` · `omikuji-i3.test.ts` | `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i3.test.ts apps/web/test-support/__tests__/omikuji-world.test.ts` |
| 6 | 공유 쪽 스텁(TASK-3 자리) | `share-actions.ts` · `share-image-context.tsx` · `OmikujiSaveButton.tsx` · `OmikujiShareBox.tsx` · `omikuji-i3.test.ts` | 위 i3 시험과 `corepack pnpm typecheck` 와 `omikuji-i2.test.ts` 의 `omikuji client modules avoid node builtins` |
| 7 | 결과 쪽 스텁(TASK-2 자리) | `OmikujiResultNotFound.tsx` · `OmikujiResult.tsx` · `page.tsx` · `not-found.tsx` · `omikuji-i3.test.ts` | 위 i3 시험과 `corepack pnpm typecheck` 와 `exports.test.ts` · `exports-i2.test.ts` |
| 8 | 뽑기 화면 소리 자리 | `OmikujiDrawPanel.tsx` · `draw-panel-sound-slot.test.tsx`(신규) | `corepack pnpm test apps/web/components/omikuji/__tests__ apps/web/app/__tests__/omikuji-page-client-props.test.ts` 와 마지막에 `gate_verify.sh` 전체 |

batch 별 작업 메모(워커가 코드를 쓸 때 보는 자리).

- **batch 1**: `draw-store.ts` 에 `export const SHARE_ID_MAX_ATTEMPTS = 3` 과 `export class ShareIdConflictError extends Error`(`name` 지정)를 더한다. `ensureShareId` 주석의 「두 번까지 다시」 는 상수 기준으로 고친다. D1 은 A3 대로 파일·메모리는 A4 대로 쓴다. 시험 `omikuji share id retries on collision` 은 `it` 하나 안에서 `sqliteD1()` 위 D1·임시 디렉터리 파일·메모리 세 저장소를 차례로 돈다. `expect` 마다 저장소 이름을 메시지로 단다. `it` 이름은 V3 와 글자가 같아야 한다.
  - 단언 1: 앞 두 번 남의 ID 를 내는 생성기면 셋째 ID 가 붙고 생성기 호출은 3번이다.
  - 단언 2: 세 번 모두 남의 ID 면 `ShareIdConflictError`(`instanceof`)로 거부된다. 생성기 호출은 `SHARE_ID_MAX_ATTEMPTS` 번이고 그 뽑기의 공유 행은 0개이며 남의 행은 그대로다.
  - 단언 3: 같은 뽑기에 두 번과 `Promise.all` 다섯 번은 모두 같은 값이고 `listShareRows` 가 1행이다.
  - 단언 4: D1 은 `prepare` 를 감싸 `insert into omikuji_draw_shares` 문장을 모아 모두 `on conflict do nothing` 이고 `on conflict (draw_id)` 가 없다고 본다. 대상을 되돌리는 회귀를 잡는다.
  - **첫 시험이 (아)다.** D1 충돌 케이스가 `UNIQUE constraint failed` 로 던지거나 공유 행이 어긋나면 `BLOCK_REASON=spec_gap` 으로 멈춘다. `sqliteD1()` 의 동작을 적는다.
  - 끝나면 Grep 으로 `apps/web/server/omikuji` 의 `UNIQUE constraint failed` 가 0줄인지 센다. 기존 `share-store.test.ts` 는 `toThrow()` 와 `startsWith("insert")` 만 보므로 고치지 않아도 통과해야 한다.
- **batch 2**: `paths.ts` 의 상수 한 줄과 `sound.ts` 의 두 상수만 바꾼다. `sound.ts` 머리 주석의 「TASK-2 가 채울 때까지」 는 TASK-1 로 고친다. 기존 시험은 이름을 두고 기대값만 바꾼다(Notes 시험 목록). i3 시험에 V2 의 첫째·넷째 단언(공유 주소·소리 상수)을 더한다.
- **batch 3**: `OmikujiI3Screen = "01" | "02"` 이고 `uxKeyI3` 는 `ux.omikuji_draw_i3.<NN>.<element>` 를 낸다. 문구 다섯은 6절 값 그대로이고 `copyManualFieldLabel` 타입은 리터럴 `"공유 주소"` 다. `omikuji.test.ts` 의 문구 칸 `toEqual` 에 다섯 키를 더한다. i3 시험에 같은 다섯을 `context/TASK-0a.md` 3절 글자 그대로 단언한다. 흉 문구 시험(`OMIKUJI_RESULT_COPY_KO` 값 전체 금지 낱말 검사)과 해요체 목록은 새 값을 자동으로 훑는다.
- **batch 4**: `result-view.ts` 머리 주석의 「TASK-2 가 채운다」 를 고치고 A5 대로 채운다. 시험은 세 세계(`createOmikujiTestWorld({ db })` 의 `memory`·`sqlite`·`file`)에서 본다.
  - null: 토큰 null · 다른 토큰 · 없는 회차 · 풀에 없는 글 번호(`seedOmikujiDraw` 의 `verseNo` 로 넣는다).
  - 맞는 토큰: `shareId` 가 `SHARE_ID_PATTERN` 을 맞추고 두 번 불러도 같다. `remainingToday`(두 번째 회차면 1) · `burned: false` · `gradeName` · `inkSrc` 가 맞다.
  - `result-view.ts` 가 `server-only` 를 import 하므로 `vi.mock("server-only", () => ({}))` 와 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 를 `omikuji-world.test.ts` 처럼 머리에 둔다.
- **batch 5**: `omikujiPageDeps` 의 `input` 에 `siteOrigin?: string` 을 더하고 `siteOrigin: input.siteOrigin ?? TEST_SITE_ORIGIN` 으로 쓴다. `stubMonetizationMode(mode)` 는 두 키의 이전 값(없음 포함)을 모아 둔다. `adModeEnv(mode)` 값으로 `process.env` 를 바꾼다(값이 `undefined` 면 `delete`). 되돌리는 함수를 낸다. 시험은 다섯을 본다.
  - `'ad'` 뒤 `MONETIZATION_MODE` 가 `'ad'` 이고 `AD_REWARDED_UNIT_PATH` 가 문자열이다.
  - 돌려받은 함수를 부르면 앞 값으로 돌아간다. 없던 값은 없음으로 돌아간다.
  - `'pay'` · `'unset'` 도 같은 복귀를 한다.
  - `omikujiPageDeps` 에 `siteOrigin` 을 주면 그 값이다.
  - 안 주면 `https://crossfate.example` 다. `mode` · `burns` · `seedOmikujiBurn` 은 그대로다.
- **batch 6**: 스텁은 6절 시그니처 그대로 타입 기본값을 돌려준다. `OmikujiSaveButton` 은 `import type { saveShareImage } from "./share-image"` 로 `save?: typeof saveShareImage` 를 받는다. `ShareImageSpec` import 는 빼서 미사용 린트를 피한다. `OmikujiShareBox` 는 `OmikujiShareBoxProps` 를 `export interface` 로 낸다. 반환 타입 `JSX.Element | null` 은 TASK-3 이 좁힌다. i3 시험에 이 파일들의 export 줄 검사 행을 더한다. 정규식은 `^export (type|interface|const|function|async function|class) 이름` 꼴이다. `exports-i2.test.ts` 와 같은 방식이고 `class` 를 더 받는다.
- **batch 7**: `page.tsx` 에 네 가지를 더한다. 첫째 `export const dynamic = "force-dynamic"`. 둘째 `export type OmikujiResultPageOutcome`. 셋째 `export async function resolveOmikujiResultPage(params: { day: string; n: string }, deps?)`(지금은 `{ kind: "not_found", element: <></> }`). 넷째 `export async function generateMetadata(): Promise<Metadata>`(`{ robots: { index: false } }`). 파일 머리 주석을 맞춰 고친다. `OmikujiResult` 스텁에는 불태우기 모듈 import 가 없어 뺄 것이 없다(Grep 확인). i3 시험에 export 줄 검사 행과 `not-found.tsx` 기본 export 행을 더한다.
- **batch 8**: 아래 5절 배선 표대로 쓴다. 남은 횟수 줄은 `<div className="flex items-center justify-between gap-3">` 안에 둔다. 그 안에 `<p remaining>` 과 `{phase !== "exhausted" && <SoundToggle label={copy.soundToggle} on={soundOn} onChange={onSoundChange} />}` 를 놓는다. `SoundToggle` 이 null 이라 보이는 모습은 지금과 같다. 시험은 `// @vitest-environment jsdom` 이고 협력자 둘만 대체한다. 하나는 `vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))` 이고 다른 하나는 `../sound` 부분 대체(원본을 펼치고 `readSoundPreference`·`writeSoundPreference`·`createFeedbackGate` 만 `vi.fn`)다. `afterEach(cleanup)` 을 둔다.
  - 시험 1: `remaining={3}` 으로 그리면 `ux.omikuji_draw_i3.01.sound_toggle` 이 0개다. `ux.omikuji_draw.01.remaining` 은 「오늘 남은 뽑기 3번」 이다.
  - 시험 2: 주입한 `storage` 로 `readSoundPreference` 가 마운트 뒤 한 번 불린다. `createFeedbackGate` 는 한 번 만들어진다.
  - 시험 3: `readSoundPreference` 가 꺼짐이면 「꾹 눌러서 뽑기」 `pointerdown` 에서 주입한 `sound.unlock` 이 0번이다. 켜짐이면 1번이다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 8 | unit | `gate_verify.sh` 안의 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다(건너뜀 0) | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/omikuji-draw-i3 -- test/acceptance integration_test/acceptance` 출력이 비어 있다). |
| V1 | 8 | static | `gate_verify.sh` 의 install · typecheck · lint · build 와 `git diff --stat origin/epic/omikuji-draw-i3 -- test/acceptance integration_test/acceptance` 출력이 비어 있다 | 같은 문구 |
| V2 | 2, 3, 5 | unit | `omikuji-i3.test.ts` 가 건너뜀 0 으로 통과한다. 공유 주소 전체 글자와 소리 상수 둘은 batch 2 가 본다. `uxKeyI3('02', 'copy_manual_field')` 와 새 문구 다섯 글자 일치는 batch 3 이 본다. `stubMonetizationMode('ad')` 설정과 복귀는 batch 5 가 본다 | `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` 가 통과하고 건너뜀이 0 이다. 그 파일이 다음을 단언한다. `omikujiShareUrl('https://x.example', 'k7Qm2xPa9cZZ')` 가 `https://x.example/omikuji/s/k7Qm2xPa9cZZ?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3` 다. `uxKeyI3('02', 'copy_manual_field')` 가 `ux.omikuji_draw_i3.02.copy_manual_field` 다. `OMIKUJI_RESULT_COPY_KO` 의 새 칸 다섯이 `context/TASK-0a.md` 3절 값과 글자까지 같다. `OMIKUJI_SOUND_SRC` 가 `{ shake: '/omikuji/sound/shake.wav', open: '/omikuji/sound/open.wav' }`, `OMIKUJI_SOUND_MAX_MS` 가 `{ shake: 400, open: 800 }` 이다. `stubMonetizationMode('ad')` 뒤 `process.env.MONETIZATION_MODE` 가 `'ad'` 이고 돌려받은 함수를 부르면 앞 값으로 돌아간다. |
| V3 | 1, 4 | unit | batch 1 은 `omikuji share id retries on collision` 이다(세 저장소. 두 번 겹침은 셋째 ID. 세 번 겹침은 `ShareIdConflictError` 와 공유 행 0 과 남의 행 그대로. 두 번과 `Promise.all` 다섯 번은 같은 값과 1행). batch 4 는 `loadResultView` 시험이다(null 셋. 12자 꼴 `shareId`. 두 번 같은 값) | 같은 파일의 `omikuji share id retries on collision` 이 `sqliteD1()`·임시 디렉터리 파일 저장소·메모리 저장소 각각에서 통과한다. 생성기가 앞 두 번 남의 공유 ID 를 내면 셋째 ID 가 붙고, 세 번 모두 남의 ID 면 `ShareIdConflictError` 로 거부되며 그 뽑기의 공유 행이 0개이고 남의 행은 그대로다. 같은 뽑기에 두 번·`Promise.all` 다섯 번 부르면 모두 같은 값이고 `listShareRows` 가 1행이다. `loadResultView` 는 토큰 null·다른 토큰·없는 회차에서 null, 맞는 토큰에서 `shareId` 가 12자 꼴이고 두 번 불러도 같다. `rg -n "UNIQUE constraint failed" apps/web/server/omikuji` 가 0줄이다. |
| V3 | 1 | static | `apps/web/server/omikuji` 를 `UNIQUE constraint failed` 로 Grep 해 0줄이다(소스를 읽어 세는 검사) | 같은 문구 |
| V4 | 1, 2, 3, 5, 6, 7 | unit | `omikuji-i3.test.ts` 의 export 줄 검사 표가 6절 「늘어나는 것」 심볼을 batch 마다 자기 몫만큼 본다(`draw-store.ts` · `sound.ts` · `ux-key.ts` · `test-support/omikuji.ts` · `share-actions.ts` · `share-image-context.tsx` · `OmikujiShareBox.tsx` · `OmikujiResultNotFound.tsx` · `page.tsx` · `not-found.tsx`) | ADR-0042 6절이 「늘어나는 것」 으로 적은 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 `context/TASK-0a.md` 4절 표 차례로 심볼과 상태(실제 값·스텁)를 한 줄씩 적는다. 뽑기 화면을 `remaining={3}` 으로 그리면 `ux.omikuji_draw_i3.01.sound_toggle` 이 0개다(스텁이라 그리지 않는다)는 단언을 기존 패널 비인수 시험 자리에 하나 둔다. |
| V4 | 6, 7, 8 | static | `corepack pnpm typecheck` 가 green 이다(스텁 props 와 `OmikujiDrawPanelProps` 의 새 칸이 컴파일된다). PR 본문 표는 Notes 의 「PR 본문용 심볼 표」 를 쓴다 | 같은 문구 |
| V4 | 8 | widget | `draw-panel-sound-slot.test.tsx` 가 `remaining={3}` 으로 그려 `sound_toggle` Key 요소 수 0 을 본다. 마운트 뒤 `readSoundPreference` 1회와 게이트 1회를 본다. 켜짐일 때만 `unlock` 1회(`pointerdown`)를 본다. 협력자 대체는 `next/navigation` 과 `../sound` 둘이다 | 같은 문구 |
| V5 | 8 | static | 이 문서 Notes 의 확인 항목 (가)~(차) 열 줄이 모두 있는지 Grep 으로 센다(`^- \((가\|나\|다\|라\|마\|바\|사\|아\|자\|차)\)`). 저장소에 커밋된 검사 스크립트는 없다(5절 리스크 7). (다)와 (아)는 batch 8 뒤 값으로 채운 줄이어야 한다 | `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 (가)~(차) 각각의 답이 한 줄씩 있다. (나)의 지운 문장은 `git log -p -1 8714abcb -- apps/web/i18n/legal` 출력의 지워진 줄 글자 그대로 옮긴다. 무인 권한으로 볼 수 없는 항목은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다. 단 (가)에서 합칠 커밋이 남았으면 3절대로 멈춘다. |

## 5. 리스크·트레이드오프

- 리스크 1: `on conflict do nothing` 이 `sqliteD1()` 에서 `share_id` 유일 제약까지 받는지(아). 대응은 batch 1 첫 시험이다. SQLite 문서상 대상 없는 `DO NOTHING` 은 모든 유일 제약 충돌을 넘긴다. 이 세션에서는 돌려 보지 못했다(무인 권한이 `node -e` 를 막는다). 안 받으면 `spec_gap` 으로 멈춘다.
- 리스크 2: 값 import 순환(`draw-store.ts` 와 세 구현). 세 구현은 지금 `draw-store` 를 `import type` 으로만 쓴다. `ShareIdConflictError`·`SHARE_ID_MAX_ATTEMPTS` 는 `ensureShareId` 함수 안에서만 읽어 모듈 평가 때 닿지 않는다. 대응은 진입점을 양쪽에서 돌리는 것이다. 구현 쪽은 `share-store.test.ts` 이고 `draw-store` 쪽은 `result-view` 를 거치는 i3 시험이다. 초기화 순서 오류가 나면 두 심볼을 `share-id.ts`(순수 모듈이고 세 구현이 이미 import 한다)에 정의한다. `draw-store.ts` 에서는 `export { … } from "./share-id"` 로 다시 내보낸다. 이때 export 줄 검사 정규식에 `export {` 꼴을 더하고 Notes 에 적는다.
- 리스크 3: 인수 시험 영향. 소리 경로가 `.wav` 로 바뀌면 `test/acceptance/omikuji-draw-i2/task2-draw-panel.test.tsx` 207줄 머리 단언이 red 가 된다. QA 소유라 고치지 않는다. TASK-0d 가 옛 시험을 걷을 때 함께 간다(CIC-0002 는 필수 체크가 아니다). 공유 주소 `utm_campaign` 값을 견주는 인수 시험은 Grep 에 없다(`task2-draw-server.test.ts` 는 `utm_source` 만 본다).
- 리스크 4: 패널 린트. `useRef` 를 렌더 중에 읽으면 react-hooks 규칙이 걸릴 수 있다. 대응은 ref 를 이벤트 처리기와 효과 안에서만 읽고 쓰는 것이다. 렌더에는 상태 `soundOn` 만 쓴다.
- 리스크 5: `startShaking` 은 iOS 때문에 `requestMotionPermission` 호출이 처리기 첫 문장이어야 한다. 대응은 `unlock()` 을 그 호출 뒤 같은 동기 처리기 안에서 부르는 것이다.
- 리스크 6: 새 `not-found.tsx` 가 빈 본문이다(판정 요약 5). 대응은 에픽 브랜치에서만 보이게 두고 TASK-2 가 채우는 것이다.
- 리스크 7: V5 는 문서 확인이라 저장소에 남는 검사가 없다. 대응은 확인 항목 답을 PR 본문에도 옮겨 사람이 맞추는 것이다.
- fan-in 확인: graphify 는 worktree 에서 막혀 skip 했다. 대신 Grep 으로 호출처를 셌다. 호출된다고 아는 심볼 `ensureShareId` 로 같은 Grep 을 먼저 돌려 대조했다. 모든 심볼의 caller 가 5곳 이하이고 새 props 는 선택이라 호환 전략이 따로 필요 없다.
  - `ensureShareId` 는 운영 호출처가 세 구현 정의뿐이고 시험 호출처가 넷이다. 시그니처가 같다.
  - `OmikujiResult` · `OmikujiSaveButton` · `OmikujiShareBox` 의 호출처는 `exports.test.ts` 의 export 줄 검사 하나뿐이다.
  - `OmikujiResultCopy` 의 구현체는 `OMIKUJI_RESULT_COPY_KO` 하나뿐이다.
  - `OMIKUJI_SOUND_SRC` 는 비인수 시험 하나와 인수 시험 하나(리스크 3)다. `omikujiShareUrl` 은 `paths.ts` · 비인수 시험 둘 · 인수 시험 하나(`utm_source` 만 견줌)다.
  - `OmikujiDrawPanel` 은 `page.tsx` · `omikuji-page-client-props.test.ts` · 인수 시험 렌더 도우미 둘이다. `page.tsx` 는 서버에서 함수를 넘기지 않는다(그 시험이 지킨다).
- 트레이드오프: batch 가 8개로 늘면 커밋이 늘어난다. 각 batch 가 한 책임이라 되돌리기와 리뷰가 쉽다.

패널 소리 배선(batch 8).

| 자리 | 하는 일 |
|---|---|
| 마운트 효과 | 저장소 · `nav` · 플레이어를 정한다. `readSoundPreference(storage)` 로 상태와 ref 를 맞춘다. `createFeedbackGate({ enabled: () => soundOnRef.current, player, nav })` 를 `gateRef` 에 둔다 |
| 토글 `onChange(on)` | 상태와 ref 를 갱신한다. `writeSoundPreference(on, storage)` 를 부른다. `on` 이면 `unlock()` 을 부른다 |
| 「흔들기 시작」 `startShaking` | `requestMotionPermission` 호출 뒤 켜짐이면 `unlock()` 을 부른다 |
| 「꾹 눌러서 뽑기」 | `hold` 처리기를 감싼다. `onPointerDown` 과 (`repeat` 아닌 Space·Enter)`onKeyDown` 에서 켜짐이면 `unlock()` 한 뒤 원래 처리기를 부른다 |
| `fill(type, gauge)` | `dispatch` 와 함께 `gateRef.current?.onGauge(gauge, performance.now())` 를 부른다. 켜짐 판정은 게이트 몫이다 |
| 발급 응답 | `if (!replay) rememberFreshDraw(...)` 줄은 그대로다. `dispatch` 뒤 `gateRef.current?.onIssued()` 를 부르고 그다음 `router.replace(resultPath)` 를 부른다 |

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · unit `omikuji-i3.test.ts` 의 `omikuji share id retries on collision`(세 저장소. 래퍼 `--only` 4파일 `GATE_PARTIAL_RESULT=green`)<br>V3 static 충족 · `apps/web/server/omikuji` 의 `UNIQUE constraint failed` Grep 0줄<br>V4 일부 충족 · unit `omikuji-i3.test.ts` export 줄 검사에 `draw-store.ts` 두 심볼(`SHARE_ID_MAX_ATTEMPTS`·`ShareIdConflictError`) 행. 나머지 심볼은 뒤 batch 몫<br>V1·V2·V4 widget 은 이 batch 에 배정되지 않음(2·3·5·8 에서 본다) | skip: 새 export 둘(`SHARE_ID_MAX_ATTEMPTS`·`ShareIdConflictError`)만 더했고 기존 export 의 시그니처·이름은 그대로다. `ensureShareId` 시그니처 불변. 이 worktree 에서 graphify MCP 가 막혀 호출하지 못했다 | D1 `INSERT_SHARE` 를 `on conflict (draw_id) do nothing` 으로 임시 되돌림 → `omikuji share id retries on collision` red(`UNIQUE constraint failed: omikuji_draw_shares.share_id`, `d1-draw-store.ts` 의 `ensureShareId` 에서 던짐, `GATE_PARTIAL_RESULT=red`). 되돌린 뒤 같은 4파일 green | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` ← V3, V4 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(나머지 1개는 export 줄 존재 검사로 V4 대응, 결함 종류 해당 없음)<br>테스트 이름: 제목 2개 대조(`omikuji share id retries on collision`·`server/omikuji/draw-store.ts 에 표의 이름마다 export 줄이 있다`), 걸린 것 없음. 앞 제목은 V3 가 글자를 정해 영어 그대로 둔다<br>케이스 판단: 시나리오 2개 = 케이스 2개. 앞 케이스는 세 저장소를 한 `it` 안에서 차례로 돈다(`expect` 메시지에 저장소 이름을 달았다). 두 번 겹침·세 번 겹침·동시 호출 같은 값·D1 문장 꼴은 V3 한 이름이 묶은 단언이다. 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 일부 충족 · unit `omikuji-i3.test.ts` 의 공유 주소 전체 글자와 소리 상수 둘(`OMIKUJI_SOUND_SRC` `.wav`·`OMIKUJI_SOUND_MAX_MS`) 단언. 래퍼 `--only` 3파일(`omikuji-i3`·`omikuji`·`omikuji-i2`) `GATE_PARTIAL_RESULT=green`. 새 문구 다섯·`uxKeyI3` 는 batch 3, `stubMonetizationMode` 는 batch 5 몫<br>V4 일부 충족 · unit export 줄 검사에 `sound.ts` 두 심볼(`OMIKUJI_SOUND_SRC`·`OMIKUJI_SOUND_MAX_MS`) 행 추가<br>기존 시험 기대값 변경: `omikuji.test.ts` 공유 주소 `it` 과 `omikuji-i2.test.ts` 의 공유 주소·소리 상수 `it`(이름은 그대로) | skip: 상수 값만 바꾸고(`utm_campaign`·`.mp3`→`.wav`) 새 상수 `OMIKUJI_SOUND_MAX_MS` 를 더했다. 이름 변경·삭제 없음. 이 worktree 에서 graphify MCP 가 막혀 호출하지 못했고 호출처는 구현 문서 5절 fan-in 의 Grep 결과(`OMIKUJI_SOUND_SRC` 비인수 시험 1·인수 시험 1, `omikujiShareUrl` 비인수 시험 2·인수 시험 1)를 따른다 | `paths.ts` 의 `utm_campaign` 을 `omikuji-draw-i2` 로 임시 되돌림 → `omikuji-i3.test.ts` 의 `공유 주소의 유입 표시 캠페인은 omikuji-draw-i3 이다` red(`...utm_campaign=omikuji-draw-i2` 로 받음, `GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` ← V2, V4 — 이 batch 가 더한 케이스 3개(공유 주소·소리 상수·`sound.ts` export 행) / 경계값 0·단위 변환 1(길이 상한 ms 값)·판정 순서 0·null 빈값 0·화면 동작 0. 나머지는 상수 값 고정과 export 줄 존재로 V 대응<br>테스트 이름: 제목 3개 대조(`공유 주소의 유입 표시 캠페인은 omikuji-draw-i3 이다`·`효과음 경로는 wav 이고 길이 상한은 흔들기 400ms 열기 800ms 다`·`components/omikuji/sound.ts 에 표의 이름마다 export 줄이 있다`), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V 대응. 기존 두 파일은 이름을 두고 기대값만 바꿨다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 일부 충족 · unit `omikuji-i3.test.ts` 의 `uxKeyI3('02', 'copy_manual_field')` 단언과 새 문구 다섯(`context/TASK-0a.md` 3절 글자) 단언. 래퍼 `--only` 4파일(`omikuji-i3`·`omikuji`·`omikuji-i2`·`haeyo`) `GATE_PARTIAL_RESULT=green`. 흉 문구 금지 낱말 시험과 해요체 시험이 새 값을 훑고 통과<br>V4 일부 충족 · unit export 줄 검사에 `ux-key.ts` 두 심볼(`OmikujiI3Screen`·`uxKeyI3`) 행 추가<br>기존 시험 기대값 변경: `omikuji.test.ts` 의 `결과 화면 문구 칸과 수묵화 대체 텍스트 일곱이 화면 명세 표와 글자까지 같다` `toEqual` 에 새 키 다섯(이름은 그대로) | skip: 새 export(`OmikujiI3Screen`·`uxKeyI3`)와 `OmikujiResultCopy` 의 새 칸 다섯만 더했다. 기존 시그니처 변경 없음. 이 worktree 에서 graphify MCP 가 막혀 호출하지 못했다. `OmikujiResultCopy` 구현체가 `OMIKUJI_RESULT_COPY_KO` 하나뿐이라 새 필수 칸이 다른 구현을 깨지 않는 것은 구현 문서 5절 fan-in Grep 으로 확인했고 typecheck 는 마지막 전체 게이트가 돈다 | `OMIKUJI_RESULT_COPY_KO.notFoundLink` 를 `…가요` 로 임시 바꿈 → `직접 복사 안내와 찾을 수 없음 문구 다섯이 화면 명세 표와 글자까지 같다` red(`notFoundLink` 한 칸 차이, `GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` ← V2, V4 — 이 batch 가 더한 케이스 3개(UX Key 이름·문구 다섯·`ux-key.ts` export 행) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 문구 글자와 이름 꼴을 고정하는 케이스라 결함 종류 다섯에는 해당하지 않고 V2·V4 가 글자·이름을 직접 요구해 둔다<br>테스트 이름: 제목 3개 대조(`결과 화면의 UX Key 는 ux.omikuji_draw_i3 머리에 화면 번호와 요소 이름을 붙여 만든다`·`직접 복사 안내와 찾을 수 없음 문구 다섯이 화면 명세 표와 글자까지 같다`·`components/omikuji/ux-key.ts 에 표의 이름마다 export 줄이 있다`), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V 대응(V2 가 값 글자까지 요구). 기존 `omikuji.test.ts` 는 이름을 두고 `toEqual` 에 키만 더했다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 일부 충족 · unit `omikuji-i3.test.ts` 의 `결과 화면 값 읽기(memory·sqlite·file 세계)` — 토큰 null·다른 토큰·없는 회차·풀에 없는 글 번호는 null, 맞는 토큰은 `shareId` 가 12자 꼴이고 두 번 읽어도 같다. 래퍼 `--only` 4파일(`omikuji-i3`·`omikuji`·`result-view-shared`·`omikuji-world`) `GATE_PARTIAL_RESULT=green`<br>V4: 이 batch 는 새 심볼이 없다(`loadResultView` 는 앞 증분부터 export)<br>V1·V2·V4 widget 은 이 batch 에 배정되지 않음 | skip: `loadResultView` 의 시그니처·반환 타입은 그대로이고 본문만 null 스텁에서 실제 값으로 채웠다. export 추가·삭제·이름 변경 없음. graphify MCP 도 이 worktree 에서 막혀 있다 | `result-view.ts` 의 `ensureShareId` 호출을 `shareId: ""` 로 임시 바꿈 → `맞는 토큰으로 읽으면 12자 꼴 공유 ID 가 붙고 두 번 읽어도 같다` 가 세 세계 모두 red(`expected '' to match /^[0-9A-Za-z]{12}$/`, `GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` ← V3 — 이 batch 가 더한 시나리오 3개(세계 3개에서 같은 시나리오를 돌려 각각 3개 실행) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0. 협력자 대체는 `server-only` 모듈 대체 하나(저장소는 실제 구현 3종)<br>테스트 이름: 제목 3개 대조(`토큰이 없거나 다른 토큰이거나 없는 회차거나 풀에 없는 글 번호면 null 이다`·`맞는 토큰으로 읽으면 12자 꼴 공유 ID 가 붙고 두 번 읽어도 같다`·`맞는 토큰으로 읽으면 남은 횟수와 단계 이름과 그림 경로가 그 뽑기 값이고 재 상태가 아니다`), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개. null 네 갈래는 같은 결과(null)를 보는 한 시나리오로 묶고 양성 대조 한 줄을 짝으로 뒀다. 공유 ID 와 나머지 칸 값은 결과가 달라 나눴다. 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족(이 batch 몫) · unit `omikuji-i3.test.ts` — `stubMonetizationMode('ad')` 뒤 `MONETIZATION_MODE` 가 `'ad'` 이고 광고 단위 경로가 문자열, 되돌리는 함수는 앞 값 복귀(없던 값은 없음 복귀, `pay`·`unset` 도 복귀), `omikujiPageDeps` 의 `siteOrigin` 주면 그 값·안 주면 `https://crossfate.example`. 래퍼 `--only` 2파일(`omikuji-i3`·`omikuji-world`) `GATE_PARTIAL_RESULT=green`. V2 는 batch 2·3·5 가 나눠 본 것이 모두 끝났다(전체 게이트는 마지막에 따로)<br>V4 일부 충족 · unit export 줄 검사에 `test-support/omikuji.ts` 의 `stubMonetizationMode` 행 추가<br>`mode`·`burns`·`seedOmikujiBurn` 은 그대로(`omikuji-world.test.ts` 통과) | `omikujiPageDeps` 의 `input` 에 선택 칸 `siteOrigin?` 을 더하고 새 export `stubMonetizationMode` 를 더했다. 기존 caller 는 호환(선택 칸). 이 worktree 에서 graphify MCP 가 막혀 호출하지 못했다. 호출처는 구현 문서 5절 fan-in 의 Grep 과 같다 | `stubMonetizationMode` 의 되돌리는 함수 본문을 빈 함수(`void before`)로 임시 바꿈 → 복귀 세 시나리오(`되돌리는 함수를 부르면 …`·`바꾸기 전에 없던 값은 …`·`결제 모드와 미설정 모드도 …`)가 red(`expected [ 'pay', undefined ] to deeply equal [ 'ad', '/before/unit' ]` 등 3건, `GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` ← V2, V4 — 이 batch 가 더한 케이스 6개(광고 모드 설정·복귀·없던 값 복귀·결제와 미설정 복귀·사이트 주소·`omikuji.ts` export 행) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3(없던 값 복귀·`pay` 의 단위 경로 없음·`unset`)·화면 동작 0<br>테스트 이름: 제목 6개 대조(`광고 모드를 고르면 모드 값이 ad 이고 광고 단위 경로가 글자로 들어간다`·`되돌리는 함수를 부르면 바꾸기 전 두 값으로 돌아간다`·`바꾸기 전에 없던 값은 되돌린 뒤에도 없다`·`결제 모드와 미설정 모드도 되돌리면 앞 값으로 돌아간다`·`사이트 주소를 주면 그 값이고 주지 않으면 시험용 기본 주소다`·`test-support/omikuji.ts 에 표의 이름마다 export 줄이 있다`), 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응. 환경값을 바꾸는 시험이라 `afterEach` 가 두 값을 원래대로 돌린다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V4 일부 충족 · unit `omikuji-i3.test.ts` export 줄 검사에 네 파일 행 추가(`share-actions.ts` 의 `CopyOutcome`·`copyShareUrl`·`canNativeShare`·`NativeShareOutcome`·`nativeShare`, `share-image-context.tsx` 의 `OmikujiShareImageProvider`·`useShareImage`, `OmikujiSaveButton.tsx` 의 `OmikujiSaveButton`, `OmikujiShareBox.tsx` 의 `OmikujiShareBoxProps`·`OmikujiShareBox`). 래퍼 `--only` 2파일(`omikuji-i3`·`omikuji-i2`, `omikuji client modules avoid node builtins` 포함) `GATE_PARTIAL_RESULT=green`<br>V4 static 충족(이 batch 몫) · `--only` 없는 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=bf102fbe`(typecheck·lint·build 포함, 스텁 props 가 컴파일됨)<br>V1·V2·V3·V4 widget 은 이 batch 에 배정되지 않음 | skip: graphify MCP 가 이 worktree 에서 막혀 호출하지 못했다. 대신 `apps/web` 을 `OmikujiSaveButton\|OmikujiShareBox\|imageReady` 로 Grep 했다. 호출처는 `exports.test.ts` 의 export 줄 검사 행 둘뿐이다(정의 파일 밖 렌더 호출 0). props 변경(`spec`·`imageReady` 를 빼고 `save?`·`nav?` 를 더함)이 깨는 caller 는 없고 typecheck green 이다. 새 파일 두 개는 새 export 만 낸다 | `OmikujiShareBox.tsx` 의 `export interface OmikujiShareBoxProps` 에서 `export` 를 임시로 뺌 → `components/omikuji/OmikujiShareBox.tsx 에 표의 이름마다 export 줄이 있다` red(`expected [ 'OmikujiShareBoxProps' ] to deeply equal []`, `GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` ← V4 — 이 batch 가 더한 케이스 4개(`it.each` 표 행 넷) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 스텁은 판정이 없어 결함 종류에 해당하지 않고 V4 가 「심볼이 그 경로에서 export 된다」 를 직접 요구해 둔다<br>테스트 이름: 제목 4개 대조(`components/omikuji/share-actions.ts 에 표의 이름마다 export 줄이 있다`·`components/omikuji/share-image-context.tsx 에 …`·`components/omikuji/OmikujiSaveButton.tsx 에 …`·`components/omikuji/OmikujiShareBox.tsx 에 …`), 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V4 대응. 파일마다 실패 메시지가 따로 나오게 표 행을 나눴다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V4 일부 충족 · unit `omikuji-i3.test.ts` export 줄 검사에 두 파일 행 추가(`OmikujiResultNotFound.tsx` 의 `OmikujiResultNotFound`, 결과 라우트 `page.tsx` 의 `dynamic`·`OmikujiResultPageOutcome`·`resolveOmikujiResultPage`·`generateMetadata`)와 `not-found.tsx` 기본 export 케이스 하나. `OmikujiResult` 는 앞 증분부터 export 라 `exports.test.ts` 가 본다<br>V4 static 충족(이 batch 몫) · `--only` 없는 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=220dd3e6`(전체 단위 시험에 `exports.test.ts`·`exports-i2.test.ts` 포함, typecheck·lint·build green)<br>V1·V2·V3·V4 widget 은 이 batch 에 배정되지 않음 | skip: graphify MCP 가 이 worktree 에서 막혀 호출하지 못했다. 대신 `apps/web`·`test/acceptance`·`integration_test/acceptance` 를 `burnBlock\|OmikujiResult\b\|OmikujiResultNotFound\|resolveOmikujiResultPage` 로 Grep 했다. `OmikujiResult` 를 렌더하는 호출처는 0이고(인수 쪽은 `test/acceptance/omikuji-draw/support/render.ts` 22줄 주석 하나), `burnBlock` 을 넘기는 곳도 0이다. `renderOmikujiResultPage` 와 기본 export 는 그대로 뒀다 | 첫 회: `generateMetadata` 의 `export` 와 `not-found.tsx` 의 `default` 를 함께 임시로 뺌 → `page.tsx` 행만 red(`expected [ 'generateMetadata' ] to deeply equal []`). `not-found.tsx` 행은 `export function NotFound` 도 받아 통과해 기본 export 를 못 보는 것을 알았다. 그래서 not-found 행을 표에서 빼고 `export default function NotFound` 를 보는 케이스로 따로 뒀다. 둘째 회: `default` 만 뺌 → `결과 라우트의 not-found.tsx 는 NotFound 함수를 기본 export 로 낸다` red(`GATE_PARTIAL_RESULT=red`). 되돌린 뒤 전체 래퍼 green | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` ← V4 — 이 batch 가 더한 케이스 3개(`it.each` 표 행 둘·기본 export 케이스 하나) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 스텁은 판정이 없어 결함 종류에 해당하지 않고 V4 가 「심볼이 그 경로에서 export 된다」 를 직접 요구해 둔다<br>테스트 이름: 제목 3개 대조(`components/omikuji/OmikujiResultNotFound.tsx 에 표의 이름마다 export 줄이 있다`·`app/[locale]/omikuji/result/[day]/[n]/page.tsx 에 …`·`결과 라우트의 not-found.tsx 는 NotFound 함수를 기본 export 로 낸다`), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V4 대응. 기본 export 는 이름 export 정규식으로 가려지지 않아 따로 나눴다(revert-to-red 첫 회 근거)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 unit 충족 · `--only` 없는 전체 래퍼의 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` ok(실패 0, 새 시험 파일에 `skip`·`todo` 0)<br>V1 static 충족 · 같은 래퍼의 install·typecheck·lint·build 모두 ok, `GATE_VERIFY_RESULT=green checks=5 sha=3e540b6e tree=79f3e649fe7d0d8b0ef358d034b082340d8c5de1`. `git diff --stat origin/epic/omikuji-draw-i3 -- test/acceptance integration_test/acceptance` 출력 빈 줄<br>V4 widget 충족 · `draw-panel-sound-slot.test.tsx` — `remaining={3}` 에서 `ux.omikuji_draw_i3.01.sound_toggle` 0개와 남은 횟수 줄 「오늘 남은 뽑기 3번」, 마운트 뒤 `readSoundPreference` 1회(넘긴 저장소)와 `createFeedbackGate` 1회, 꺼짐이면 「꾹 눌러서 뽑기」 `pointerdown` 에서 `unlock` 0회·켜짐이면 1회. 래퍼 `--only` 2파일(`draw-panel-sound-slot`·`omikuji-page-client-props`) `GATE_PARTIAL_RESULT=green`<br>V4 static 충족 · typecheck green(`OmikujiDrawPanelProps` 의 `sound`·`storage`·`nav` 컴파일)<br>V5 static 충족 · Notes 확인 항목 (가)~(차) 열 줄이 모두 있고 (다)는 이 batch 뒤 전체 래퍼 값으로, (아)는 batch 1 값으로 채운 줄이다 | skip: graphify MCP 가 이 worktree 에서 막혀 호출하지 못했다. `OmikujiDrawPanelProps` 에 선택 칸 셋만 더해 기존 caller(구현 문서 5절 fan-in: `page.tsx`·`omikuji-page-client-props.test.ts`·인수 렌더 도우미 둘)는 그대로 컴파일된다. `omikuji-page-client-props.test.ts` green(서버 페이지가 함수 props 를 넘기지 않는다) | `unlockIfOn` 의 `if (soundOnRef.current)` 조건을 임시로 뺌 → `소리를 꺼 둔 채 꾹 눌러서 뽑기를 누르면 소리를 열지 않는다` red(`expected "spy" to be called +0 times, but got 1 times`, `GATE_PARTIAL_RESULT=red`). 다른 세 케이스는 통과. 되돌린 뒤 green | 테스트: `apps/web/components/omikuji/__tests__/draw-panel-sound-slot.test.tsx` ← V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4(토글 조건부 렌더·마운트 뒤 저장소 읽기와 게이트 생성·꺼짐 누름 결과·켜짐 누름 결과)<br>테스트 이름: 제목 4개 대조(`남은 뽑기 3번으로 그리면 소리·진동 켜기 토글은 아직 하나도 없다`·`그리고 나면 넘긴 저장소에서 소리 선택을 한 번 읽고 소리 게이트를 하나 만든다`·`소리를 꺼 둔 채 꾹 눌러서 뽑기를 누르면 소리를 열지 않는다`·`소리를 켜 둔 채 꾹 눌러서 뽑기를 누르면 소리를 한 번 연다`), 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V4 대응. 꺼짐·켜짐은 결과가 달라(0회·1회) 나눴고 꺼짐 부정 단언의 양성 대조가 켜짐 케이스다. 토글 0개 단언은 `SoundToggle` 이 스텁이라 양성 대조를 둘 수 없다(TASK-1 이 토글을 그리면 이 단언을 고친다). 모듈 대체는 `next/navigation`·`../sound` 둘이고 jsdom 에 없는 `matchMedia` 를 늘 거짓으로 채웠다(마운트 때 센서 판정이 던지지 않게 하는 환경 채움이고 판정 협력자 대체가 아니다)<br>주석 문체: 직역·의인화·자리 0건 |

인수 시험 대조(batch 8 뒤, 메인이 직접 돌림). `corepack pnpm test test/acceptance/omikuji-draw test/acceptance/omikuji-draw-i2 test/acceptance/ad-open-global` 을 head(d001f3fd)와 cut base(966b759e) worktree 에서 JSON 리포트로 받아 실패 testcase 이름으로 견줬다. 둘 다 322건이고 base 는 실패 74건, head 는 실패 72건이다. head 의 실패 72건은 모두 base 에서도 실패다(새로 깨뜨린 시험 0건). base 에서만 실패인 2건은 `TC-omikuji-draw-i2-006 공유 ID … (sqlite)`·`(file)` 이고 `loadResultView` 를 채워 green 이 됐다. 지켜야 할 시험(TC-omikuji-draw-001~004·007, TC-omikuji-draw-i2-007·013·020, ad-open-global)은 양쪽 모두 통과다. `TC-omikuji-draw-i2-012` 다섯 건은 base 에서도 실패였고 head 에서는 머리 단언(`.mp3` 기대)에서 먼저 멈춘다.

리뷰 뒤 보강(메인이 직접 함). 리뷰가 변경필요 0건, 확인필요 3건을 냈다. (1) 위 표와 확인 항목 (다)의 게이트 값은 batch 7 커밋(3e540b6e) 것이다. batch 8 커밋(d001f3fd)에서 메인이 전체 래퍼를 다시 돌려 `GATE_VERIFY_RESULT=green checks=5 sha=d001f3fd tree=de558a5a696ed91a55d86d47e85d9f1685548228` 을 받았다. 이 문단과 아래 시험을 커밋한 마지막 head 의 값은 PR 본문 확인 기록에 적는다. (2) 결과 라우트 `generateMetadata` 의 `robots: { index: false }` 는 ADR-0042 6절 글자대로 두고 `follow: false` 를 더할지는 PR 본문에서 사람에게 묻는다. (3) 소리 배선을 지키는 시험이 얇다는 지적에 `draw-panel-sound-slot.test.tsx` 에 두 건을 더했다: `소리를 켜 둔 채 Space 를 누르고 있으면 처음 누를 때 한 번만 소리를 열고 다른 키에는 열지 않는다`, `누르고 있어 게이지가 다 차면 소리 게이트에 게이지 100 을 넘긴다`(가짜 타이머, 응답 없는 `fetch` 대역). 래퍼 `--only` 로 그 파일 6건 green 이다. 흔들기 시작의 권한 요청 순서와 발급 응답 뒤 `onIssued` 가 `router.replace` 보다 먼저인지는 시험으로 고정하지 않았다(jsdom 에 움직임 센서가 없고 발급 응답 대역이 인수 시험 쪽에만 있다). TASK-1 이 소리 함수를 채울 때 TC 로 덮인다.

## N. Notes

착수 지점: 966b759e

revert-to-red 권장 판별자(워커는 되돌리기에 `git checkout`·`git stash` 를 쓰지 않고 Edit 로 임시 복구한다). batch 1 은 D1 insert 를 `on conflict (draw_id) do nothing` 으로 되돌리는 것이다. 충돌 케이스가 `UNIQUE constraint failed` 로 red 가 된다. batch 4 는 `ensureShareId` 호출을 빼는 것이다. `shareId` 12자 단언이 red 가 된다. batch 8 은 `if (soundOnRef.current)` 조건을 빼는 것이다. 꺼짐 케이스의 `unlock` 0번 단언이 red 가 된다.

### 확인 항목 (가)~(차) 답 (`context/TASK-0a.md` 5절)

- (가) 합칠 커밋 없음. `git log origin/epic/omikuji-draw-i3..origin/main --oneline` 출력이 비어 있다(3절 명령의 로컬 `epic/omikuji-draw-i3` 대신 이 worktree 의 기준 `origin/epic/omikuji-draw-i3` 로 돌렸다). `git log --oneline -1 8714abcb` 는 `8714abcb fix: 처리방침 11월 6일 이전 판에 되살아난 만 14세 미만 문장을 지운다` 다. `git merge-base --is-ancestor 8714abcb HEAD` 종료 코드가 0 이라 이 브랜치의 조상이다. 멈춤 조건은 해소됐다.
- (나) 8714abcb 가 `apps/web/i18n/legal/KR.ko.json` 의 처리방침 이전 판(2026-11-06 판)에서 지운 줄은 둘이다. `git log -p -1 8714abcb -- apps/web/i18n/legal` 의 지워진 줄 글자 그대로다. 하나는 조항 소제목 `"heading": "만 14세 미만 아동"` 과 그 문단 `"만 14세 미만의 생년월일로는 결과를 만들지 않고 저장하지도 않습니다."` 이다. 다른 하나는 「이용자의 권리와 행사 방법」 문단 `"만 14세 미만 아동의 법정대리인도 같은 권리를 행사할 수 있습니다."` 이다. TC-016 의 `MINOR_SENTENCE` 후보는 이 두 문장이다. 현재 `KR.ko.json` 에서 `14세` 는 0건이다(지금 판과 지난 판 모두).
- (다) batch 8 뒤 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i3`(`--only` 없음)가 `GATE_VERIFY_RESULT=green checks=5 sha=3e540b6e tree=79f3e649fe7d0d8b0ef358d034b082340d8c5de1 tests=unset` 이다. 다섯 명령이 모두 ok 다: `corepack pnpm install --frozen-lockfile --prefer-offline` ok, `corepack pnpm test --exclude '**/acceptance/**'` ok(실패 0), `corepack pnpm typecheck` ok, `corepack pnpm --filter @crossfate/web lint` ok(오류 0, 기존 경고만), `corepack pnpm build` ok. 시험 파일 수와 건수는 래퍼가 세지 않았다(`ultra.config.json` 에 `test_report` 키가 없어 `tests=unset`. 그 파일은 이 task 가 손대지 않는다). 이 task 가 더한 시험 파일은 `omikuji-i3.test.ts`(batch 1~7)와 `draw-panel-sound-slot.test.tsx`(batch 8, 4건)다. PR #676 에서 red 였던 단위 시험 5건은 이름을 확인 못함(`gh pr view 676` 은 머지된 마지막 회차의 `CIC-0001 local gates` 가 SUCCESS 라는 것만 보여 준다). 둘째 명령 전체가 실패 0 으로 green 이라 그 5건도 green 이다.
- (라) 광고 스크립트는 없다. `app/[locale]/layout.tsx` 는 광고 모듈이나 `getMonetizationConfig` 를 import 하지 않는다. `apps/web` 에서 `securepubads`·`googletagservices`·`GPT_SCRIPT_SRC` 가 든 소스는 `components/ad-unlock/rewarded-ad.ts` 와 그 시험과 `test-support/ad-unlock.ts` 뿐이다. 사이트 머리·바닥은 링크 다섯(홈 · `/birth` · 약관 · 개인정보 · 환불 방침)이고 숫자 뒤 「원」 이나 결제 화면 링크가 없다. 하위 공통 컴포넌트(`ConsentProvider`·`CookieSettingsButton`)는 열지 않았다(분석 동의 쪽이라 광고와 무관하다고 보지만 확인한 것은 아니다).
- (마) `location.assign` 이다. `trackEventThen` 을 쓰는 기존 화면 셋이 모두 그렇다. `home/HomeCardLink.tsx` 와 `type-pages/TypeCtaLink.tsx` 는 `window.location.assign(href)` 이고 `invite/InviteFormClient.tsx` 는 `location.assign(...)` 이다. `router.push` 는 `trackEventThen` 을 안 쓰는 `ad-unlock/RewardUnlockPanel.tsx` 에만 있다.
- (바) 뽑기 화면 기본 export(`OmikujiPage`)는 `next/headers` 의 `cookies()` 만 대체하면 부를 수 있다. `pageContext` 는 headers 를 읽지 않는다. `getDrawStore` 는 토큰이 있을 때만 닿는다. 기존 `omikuji-page-client-props.test.ts` 가 `server-only` 와 `next/headers`(`headers` · `cookies`)만 대체해 이를 그대로 부른다. 결과 라우트 기본 export 는 지금 `notFound()` 만 던져 판정할 의존성이 아직 없다. 확인 못함이고 TASK-2 가 채운 뒤 본다. `result-view.ts` 가 `import "server-only"` 라 그 경로를 부르는 시험은 `server-only` 대체가 필요하다. `getDrawStore` 는 `deps.store` 를 주면 건너뛴다.
- (사) 제목 글자는 「처리하는 개인정보 항목」 이다. `KR.ko.json` 은 배열이고 `slug: "privacy"` 항목의 `updatedAt: "2026-11-25"` 와 `sections[0].heading` 이 지금 판이다. 같은 항목의 `changeSummary.previousDate` 가 `"2026-11-06"` 이다. `previous[0]`(`updatedAt: "2026-11-06"` · `title: "2026년 11월 6일부터 적용한 방침"`)이 지난 판이고 `sections` 를 따로 가진다.
- (아) 넘긴다. `sqliteD1()` 에서 대상 없는 `on conflict do nothing` 은 `share_id` 유일 제약 충돌을 오류 없이 넘기고 그 행만 넣지 않는다. batch 1 시험 `omikuji share id retries on collision` 이 D1·파일·메모리 세 저장소에서 green 이다(두 번 겹치면 셋째 ID, 세 번 겹치면 `ShareIdConflictError` 와 공유 행 그대로). 같은 시험에서 문장을 `on conflict (draw_id) do nothing` 으로 되돌리면 `UNIQUE constraint failed: omikuji_draw_shares.share_id` 로 던져 red 가 된다. 멈춤 조건(`spec_gap`)에 해당하지 않는다.
- (자) 바뀌는 값을 글자로 견주는 시험은 아래 「바뀌는 값을 글자로 견주는 시험」 목록이다. 비인수 4건은 이 PR 이 고치고 인수 쪽은 TASK-0d 가 고친다.
- (차) 같다. 불태우기 컴포넌트 · 서버 파일 · 라우트 · `burned.png` · 시험 목록이 「S4a 가 본 값」 과 일치한다. `public/omikuji/burn/` 은 없고 이관은 `0001`~`0012` 뿐이며 `handlers.ts` 에 `burn`·`omikuji` 글자가 0건이다. `events-omikuji-i2.test.ts` 도 `apps/web/lib/analytics/__tests__/` 에 있다. 다른 점이 하나 있다. ADR 6절이 없앤다고 적은 시험 `omikuji burn assets exist` 와 `omikuji sound assets exist` 는 `apps/web` 어디에도 `it` 이름으로 없다(Grep 0건). 걷을 것이 줄어든다.

### 바뀌는 값을 글자로 견주는 시험 (확인 항목 (자))

비인수(이 PR 이 해당 batch 에서 고친다).

| 파일 | `it` 이름 | 바뀌는 값 | batch |
|---|---|---|---|
| `apps/web/server/omikuji/__tests__/omikuji.test.ts` | `공유 주소는 결과별 공유 페이지 주소에 유입 표시만 붙인다`(describe `공유 주소`) | `utm_campaign=omikuji-draw-i3` | 2 |
| `apps/web/server/omikuji/__tests__/omikuji.test.ts` | `결과 화면 문구 칸과 수묵화 대체 텍스트 일곱이 화면 명세 표와 글자까지 같다`(describe `두 화면 고정 문구`) | `toEqual` 에 새 문구 다섯 키 추가 | 3 |
| `apps/web/server/omikuji/__tests__/omikuji-i2.test.ts` | `공유 주소는 공유 페이지 경로에 유입 표시를 붙이고 뽑기 토큰·ID 를 싣지 않는다`(`OMIKUJI_SHARE_QUERY` · `omikujiShareUrl` 두 단언) | `utm_campaign=omikuji-draw-i3` | 2 |
| `apps/web/server/omikuji/__tests__/omikuji-i2.test.ts` | `소리·진동 상수가 ADR-0041 2.7 의 값과 같다` | `OMIKUJI_SOUND_SRC` 의 `.mp3` 를 `.wav` 로 | 2 |

영향은 점검했으나 고치지 않는 비인수 시험: `share-store.test.ts`(`toThrow()` 로 오류 종류를 안 견주고 A3 의 앞 읽기로 「새 행을 넣지 않고 그 값을 낸다」 도 통과한다) · `omikuji-world.test.ts` · `omikuji-page-client-props.test.ts` · `exports.test.ts` · `exports-i2.test.ts` · `events-omikuji-i2.test.ts`(`.mp3`·`utm` 값이 없다).

인수(QA 소유라 고치지 않는다. TASK-0d 몫). `test/acceptance/omikuji-draw-i2/task2-draw-panel.test.tsx` 207줄 `머리: OMIKUJI_SOUND_SRC` 가 `.mp3` 두 경로를 기대한다. 같은 디렉터리 `env.test.tsx` 259·261·267·275줄은 `new Audio("…mp3")` 를 직접 만들어 상수와 무관하다. `utm_campaign` 을 견주는 인수 시험은 없다. 해요체 출처 목록은 `lib/copy/haeyo.ts` 가 `copy.ts` 를 읽어 모으므로 새 문구가 자동으로 들어간다.

### PR 본문용 심볼 표 (V4 · `context/TASK-0a.md` 4절 차례)

| 심볼·파일 | 상태 |
|---|---|
| `OMIKUJI_SHARE_QUERY`·`omikujiShareUrl` | 실제 값 |
| `SHARE_ID_MAX_ATTEMPTS`·`ShareIdConflictError`·세 저장소 `ensureShareId` | 실제 값 |
| `loadResultView` | 실제 값(`burned: false` 칸 유지) |
| `OmikujiResultView.burned`·`OmikujiSharedView.burned`·`OmikujiPageDeps.burns`·`.config`·`loadSharedView` 불태우기 읽기 | 그대로 남음(TASK-1) |
| `uxKeyI3`·`OmikujiI3Screen`·`OmikujiResultCopy` 새 칸 다섯·`OMIKUJI_SOUND_SRC`(`.wav`)·`OMIKUJI_SOUND_MAX_MS` | 실제 값 |
| `omikujiPageDeps` 의 `siteOrigin`·`stubMonetizationMode` | 실제 값(`mode`·`burns` 남음) |
| `OmikujiDrawPanelProps` 의 `sound`·`storage`·`nav` 와 소리 자리 | 자리만(스텁 위라 소리 없음) |
| `SoundToggle`·`readSoundPreference`·`writeSoundPreference`·`createSoundPlayer`·`vibrate`·`createFeedbackGate` | 스텁 그대로(TASK-1) |
| `omikuji share id retries on collision` | 통과 |
| `resolveOmikujiResultPage`·결과 라우트 기본 export·`generateMetadata`·`dynamic`·`not-found.tsx`·`OmikujiResult`·`OmikujiResultNotFound` | 스텁(TASK-2) |
| `copyShareUrl`·`canNativeShare`·`nativeShare`·`OmikujiShareImageProvider`·`useShareImage`·`OmikujiSaveButton`·`OmikujiShareBox` | 스텁(TASK-3) |

이 task 가 만들지 않는 항목(`synthesizeCue`·두 WAV·`events.ts` 불태우기 값 제거 등)은 4절 표 그대로 「없음 또는 그대로(TASK-1)」 로 적는다.
