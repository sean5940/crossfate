<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i4
task-id: TASK-0a
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0044 6절의 새 심볼을 스텁으로 두고 공용 값은 실제로 채우며 확인 항목 일곱을 적는다

## 판정 요약

- 만드는 것: ADR-0044 6절 가운데 이 task 몫 심볼을 더합니다. 여러 task 와 시험이 함께 견주는 값(i4 Key 이름·`redrawPast` 문구·robots 상수·`isPast` 칸·`stubAudio`·흉 끝맺음 상수)은 실제 값이고 나머지(`formatPastRoundLine`·`lastWordOf`·`hyungClosingViolations`)는 스텁입니다. 앞 증분 export 는 바꾸지 않았습니다.
- 지금 판정할 것: 수묵화 확장자는 `.webp` 그대로 둡니다(확인 항목 3). 판정이 필요한 미결 사안은 없습니다.
- 남은 위험: 이 세션은 바꿀 파일이 셋을 넘지만 batch 가 하나이고 대부분 상수·스텁 추가라 impl-plan·impl-worker subagent 없이 직접 구현했습니다(PR 본문 가정 절에 적음).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 스텁 함수는 인자를 `void` 로 받아 lint 의 미사용 인자 경고를 피합니다.
- A2: `OmikujiResultCopy` 에 `redrawPast` 문자열 칸을 더하면 기존 시험 `omikuji.test.ts` 의 문구 칸 전체 `toEqual` 이 깨져 그 객체에 한 줄을 더했습니다(목록 밖 파일, 기대값에 새 칸만 더함).
- A3: `stubAudio` 는 `delay`·`reject` 두 옵션을 받습니다. ADR 6절 꼴(`created`·`plays`·`restore`)은 그대로입니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `OmikujiI4Screen`·`uxKeyI4` | read |
| `apps/web/components/omikuji/copy.ts` | 수정 | `redrawPast` 칸·값, `formatPastRoundLine` 스텁 | read |
| `apps/web/server/omikuji/paths.ts` | 수정 | `OMIKUJI_RESULT_ROBOTS` | read |
| `apps/web/server/omikuji/result-view.ts` | 수정 | `isPast` 칸, `loadResultView` 는 `false` | read |
| `apps/web/server/omikuji/verses.ts` | 수정 | 끝맺음 상수 둘, `lastWordOf`·`hyungClosingViolations` 스텁 | read |
| `apps/web/test-support/omikuji.ts` | 수정 | `stubAudio` | read |
| `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` | 수정 | 뷰 리터럴에 `isPast: false` | read |
| `apps/web/server/omikuji/__tests__/omikuji.test.ts` | 수정 | 문구 칸 기대값에 `redrawPast` | read |
| `apps/web/server/omikuji/__tests__/omikuji-i4.test.ts` | 신규 | 공용 값 단언(V2) | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | i4 공용 심볼과 시험 | 위 아홉 파일 | `gate_verify.sh` 다섯 명령 green, `omikuji-i4.test.ts` 통과 |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i4` green. 인수 시험 경로 diff 없음 |
| V2 | 1 | unit | `omikuji-i4.test.ts` 통과, 건너뜀 0 |
| V3 | 1 | static | typecheck green, 심볼 표는 PR 본문 |
| V4 | 1 | static | 이 문서 7절과 PR 본문의 확인 항목 일곱 |

## 5. 리스크·트레이드오프

- `formatPastRoundLine` 스텁이 빈 글을 돌려주므로 TASK-1 이 채우기 전에는 쓰는 곳이 없어야 합니다. 이 PR 에서는 어디서도 부르지 않습니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `gate_verify.sh` `GATE_VERIFY_RESULT=green checks=5`(첫 회차는 `omikuji.test.ts` 문구 칸 기대값이 새 칸 때문에 red 였고 기대값에 한 줄을 더해 green). V2 충족 · `omikuji-i4.test.ts` 통과. V3 충족 · typecheck green. V4 충족 · 7절 | skip: worktree 에 graph.json 이 없다. 바뀐 export 는 칸·상수 추가뿐이라 호출처가 깨질 일이 없고 typecheck 로 확인 | 미실행: 상수·스텁 추가라 되돌릴 판정 로직이 없다 | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i4.test.ts` ← V2 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·상수 값 4·대역 동작 3<br>테스트 이름: 신규 파일이라 기존 제목과 겹침 없음<br>기존 시험 수정: `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` 뷰 리터럴에 `isPast: false` 한 줄(타입 맞춤), `apps/web/server/omikuji/__tests__/omikuji.test.ts` 문구 칸 기대값에 `redrawPast` 한 줄 — 새 판정 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V2 문장에 대응<br>주석 문체: 직역·의인화·자리 0건 |

## 7. TASK-0a 확인 항목 일곱 (context/TASK-0a.md 4절)

1. 결과 라우트 `generateMetadata`: `app/[locale]/omikuji/result/[day]/[n]/page.tsx:54` 가 `{ robots: { index: false } }` 만 둡니다(`follow` 없음). `OmikujiResultNotFound.tsx` 는 비어 있지 않고 제목·메시지·링크를 그리며 `<meta name="robots">` 는 아직 없습니다(TASK-1 이 더함). `not-found.tsx` 가 그것을 그리는지는 이 세션에서 파일을 열어 보지 않았습니다(확인 못함: 다른 task 몫 파일이라 읽지 않음). React 는 19.2.8, Next 는 16.3.4 라 2.1 의 헤더 대안은 필요 없습니다.
2. `remainingFor(store, token, kstDay)` 는 `OMIKUJI_DAILY_LIMIT - countDraws(token, kstDay)` 이고 `loadResultView` 가 `record.kstDay`(뽑은 날) 기준으로 부릅니다. `OmikujiResult.tsx` 는 회차 줄 `copy.ordinal(view.drawIndex)`(48행)과 `redrawCount(view.remainingToday)` 가 널이 아닐 때만 `redraw` 링크(76~78행)를 그립니다. `deps.clock` 은 `OmikujiPageDeps.clock` 에 있습니다.
3. 수묵화 확장자 결정: `.webp` 그대로 둡니다. 근거는 루트 `package.json` 25행의 `sharp ^0.35.4` 와 이 worktree 설치(`pnpm install` 출력 `+ sharp 0.35.4`)입니다. `@resvg/resvg-js` 는 `apps/web/package.json` 32행에 있습니다. `inkArtSrc`(`result-view.ts`)는 `/omikuji/ink/<grade>.webp` 이고 TASK-0a 는 이 문자열을 바꾸지 않았습니다. `renderShareImage` 는 `share-image.ts:142~147` 에서 `boxW = width - 240` 안에 `drawImage(art, ..., w, h)` 로 그리는 줄이 있고 정사각 가정 여부는 TASK-1 이 다시 읽습니다. `.png` 로 바꾸지 않았으므로 TASK-0d·TASK-1 은 `.webp` 를 따릅니다.
4. `createSoundPlayer(doc: Document = document)` 가 `sound.ts:66~67` 에서 `createElement("audio")` 와 `src` 대입을 하고 이를 만들 때 한다는 것이 지금 판입니다(`prepare` 없음). `OmikujiDrawPanel` 은 마운트 `useEffect`(114~122행)에서 `createSoundPlayer()` 와 `readSoundPreference` 를 부르고 `setSoundOn` 만 합니다. 토글 `onSoundChange`(148~153행)는 `writeSoundPreference` 뒤 켜짐이면 `unlock()` 입니다(`prepare` 없음). `SoundToggle` 의 클래스는 켜짐 `border-2 border-[var(--color-text)]`, 꺼짐 `border border-[var(--color-muted)]`, 둘 다 `px-3` 입니다(`SoundToggle.tsx:22,26`).
5. 소흉·중흉·대흉 풀은 단계마다 5편(총 15편, `retired` 0편)입니다. 마지막 문장의 마지막 어절 분포는 탐침으로 셌습니다: 와요 3·보세요 2, 그 밖 맑아져요·있어요·넉넉해요·않아요·찾아요·나와요·지나가요·날씨예요·잦아들어요·따뜻해져요 각 1. 「걷혀요」 는 0편입니다. `previewInputHash(spec)` 는 `JSON.stringify(spec)` 의 sha256 이고(`scripts/omikuji-preview/render.mts:57`) `PreviewSpec` 에 마지막 문장이 드는지는 spec 필드를 끝까지 읽지 않아 확인 못함(`sijo`·`gradeName`·`inkFile`·`footer` 는 보임). 옛(`retired`) 글은 없습니다.
6. 옮겨 갈 Key 를 찾는 앞 증분 인수 시험은 `test/acceptance/omikuji-draw-i3/` 의 `env.test.ts`(2곳)·`support/constants.ts`(2곳)·`task1-sound.test.tsx`(1곳)·`task2-draw-panel.test.tsx`(1곳)입니다. `TC-ad-open-global-009` 는 `test/acceptance/ad-open-global/task2-events.test.tsx`, `TC-omikuji-draw-i2-020` 은 `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` 에 있고 두 파일을 돌려 28건이 모두 통과했습니다. 지금 red 가 아닙니다.
7. CIC-0002 리포트 단계는 `.github/workflows/ci.yml` 92행 artifact `ultra-acceptance-report` 와 94행 `if-no-files-found: ignore` 로 있습니다.
