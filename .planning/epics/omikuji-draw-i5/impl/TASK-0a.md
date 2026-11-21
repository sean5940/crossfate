<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i5
task-id: TASK-0a
input-docs:
  - .planning/epics/omikuji-draw-i5/brief.md
  - .planning/epics/omikuji-draw-i5/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0046 6절 새 심볼을 두고 공용 값을 채우며 확인 항목 여섯을 적는다

## 판정 요약

- 만드는 것: `uxKeyI5`·`OmikujiI5Screen` 은 실제 값이고 `MOVED_UX_KEYS` 는 빈 배열 스텁입니다. `hyungPoolWithClosings` 는 실제 값입니다. 앞 증분 export 는 바꾸지 않았습니다.
- 지금 판정할 것: 없습니다. 확인 항목 값이 S4a 주와 다른 곳은 5번 하나이고 아래에 적었습니다.
- 남은 위험: 이 세션은 바꾼 파일이 셋이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 직접 구현했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 실제 단계 이름은 `daeun`·`jungun`·`soun`·`botong`·`sohyung`·`junghyung`·`daehyung` 입니다. task 본문의 「길·보통」 은 흉 셋을 뺀 나머지 네 단계로 읽어 모두 빈 목록으로 둡니다.
- A2: `hyungPoolWithClosings` 는 `closings` 를 소흉·중흉·대흉에 돌아가며 나눕니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `OmikujiI5Screen`·`uxKeyI5`·`MOVED_UX_KEYS` | read |
| `apps/web/test-support/omikuji.ts` | 수정 | `hyungPoolWithClosings` | read |
| `apps/web/test-support/__tests__/omikuji-i5-exports.test.ts` | 신규 | V2 단언 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | i5 공용 심볼과 시험 | 위 세 파일 | `gate_verify.sh` 다섯 명령 green |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | static | `gate_verify.sh --base origin/epic/omikuji-draw-i5` green. 인수 시험 경로 diff 없음 |
| V2 | 1 | unit | `omikuji-i5-exports.test.ts` 통과 |
| V3 | 1 | static | typecheck green. 심볼 표는 PR 본문 |
| V4 | 1 | static | 이 문서 7절 |

## 5. 리스크·트레이드오프

- `MOVED_UX_KEYS` 가 빈 배열이라 TASK-1 이 채우기 전까지 이 값을 읽는 시험은 아무것도 검사하지 않습니다. 인수 TC-001 이 쌍의 존재로 red 가 되는 것이 의도입니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `gate_verify.sh` `GATE_VERIFY_RESULT=green checks=5`. V2 충족 · `omikuji-i5-exports.test.ts` 통과. V3 충족 · typecheck green. V4 충족 · 7절 | skip: worktree 에 graph.json 이 없다. 바뀐 것은 export 추가뿐이라 typecheck 로 확인 | 미실행: 상수·순수 함수 추가라 되돌릴 판정 로직이 없다 | 테스트: `apps/web/test-support/__tests__/omikuji-i5-exports.test.ts` ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·상수 값 1·대역 동작 1<br>테스트 이름: 신규 파일이라 기존 제목과 겹침 없음<br>기존 시험 수정: 없음<br>케이스 판단: V2 문장 둘 = 케이스 둘<br>주석 문체: 직역·의인화·자리 0건 |

## 7. TASK-0a 확인 항목 여섯 (context/TASK-0a.md 3절)

1. 옛 Key 문자열: `ux.omikuji_draw.01.hold_button`·`ux.omikuji_draw_i3.02.save_status` 글자째는 `apps/web`·`test/`·`integration_test/` 어디에도 없습니다(탐침 grep 0건). 저장 상태 문단 Key 를 읽는 시험은 `test/acceptance/omikuji-draw-i3/task3-share.test.tsx:154`·`test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx:143,146`(`02.save_status` 를 조각으로 이음)과 `integration_test/acceptance/omikuji-draw/support/constants.ts:106` 입니다. `test/acceptance/omikuji-draw-i2/support/constants.ts` 는 이 grep 범위에서 옛 Key 상수가 나오지 않았습니다. `uxKeyI3("02", ...)` 는 컴포넌트 `OmikujiResult.tsx:26`·`OmikujiSaveButton.tsx:24`·`OmikujiShareBox.tsx:24`·`OmikujiSajuCta.tsx:40`·`OmikujiResultNotFound.tsx:25` 와 시험 `omikuji-i3.test.ts:418` 에서 부릅니다.
2. `HYUNG_CLOSING_CLEAR_MAX` 는 `verses.ts:56` 에서 2 입니다. 이를 견주는 시험은 `omikuji-i4.test.ts:29`(`toBe(2)`)와 `omikuji-i4-verses.test.ts:58`(`index <= HYUNG_CLOSING_CLEAR_MAX`)이고 TASK-1 이 0 으로 바꿀 때 함께 고칩니다. 「걷혀요」 풀이는 S4a 주대로 0편입니다(이 세션이 풀 끝 어절을 다시 세지는 않았습니다: 확인 못함, 값은 S4a 주). `hyungClosingViolations(pool = OMIKUJI_VERSES_KO)` 가 `pool` 인자를 받고 `validateOmikujiVerses` 안에서 불리는 것은 `verses.ts:86` 에서 확인했고 호출 줄(149)은 S4a 주를 따릅니다.
3. `OmikujiSaveButton.tsx:83` 의 저장 상태 문단은 항상 DOM 에 있고 `aria-live="polite"`, 클래스 `empty:hidden`, `role` 칸 없음입니다. `role="alert"` 는 `OmikujiDrawPanel.tsx:265` 의 뽑기 화면 실패 안내(`fail_message`)에 있고 저장 상태 문단에는 없습니다. 인수 시험에서 저장 실패를 일으키는 진입점은 `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx:143` 의 `failedScreen` 입니다.
4. `sound.ts:94~101` 의 `unlock()` 은 요소를 음소거(`muted = true`)로 재생한 뒤 `muted = false` 로 되돌립니다. 풀린 요소를 기억하는 칸은 이 grep 에서 보이지 않아 두 번째 호출도 다시 재생합니다(S4a 주와 같음). `OmikujiDrawPanel.tsx` 는 `unlockIfOn`(149~151)을 167·173·177행에서 부릅니다. 이 세션은 `await` 앞인지 줄 순서까지 읽지 않았습니다(확인 못함: TASK-2 몫). `stubAudio()` 의 `plays` 는 모든 `play()` 를 세고 `muted` 칸이 없습니다(`test-support/omikuji.ts` 에서 확인).
5. `omikuji_draw` 매개변수 키는 `grade`·`draw_index`·`input`·`visit` 이고 `visit` 허용 값은 `first`·`return`·`repeat` 입니다(`events-omikuji-i2.test.ts:25,29~34`). `stubGtag()` 는 `apps/web`·`integration_test` 어디에도 없습니다(탐침 grep 0건). 이 task 는 만들지 않았고 인수 시험은 `installGtagProbe` 를 쓴다는 task 본문을 따릅니다(`installGtagProbe` 도 `integration_test` grep 에서 나오지 않았으므로 TASK-0d 가 위치를 확인해야 합니다). 동의 허용 상태를 만드는 방법은 확인 못함: 이 세션이 `lib/analytics` 의 동의 모듈을 열지 않았습니다.
6. `.github/workflows/ci.yml:61` 에 `cic-0002-acceptance` job 이 있고 92행에 artifact `ultra-acceptance-report` 업로드가 있습니다.
