<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-21
last-reviewed: 2026-11-21
status: active
epic-key: omikuji-draw-i6
task-id: TASK-0a
input-docs:
  - .planning/epics/omikuji-draw-i6/brief.md
  - .planning/epics/omikuji-draw-i6/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0048 6절 새 심볼을 두되 공용 값은 채우고 판정 함수는 스텁으로 두며 확인 항목 여섯을 적는다

## 판정 요약

- 만드는 것: ADR-0048 6절 가운데 이 task 몫 심볼 일곱을 더합니다. `uxKeyI6`·`save-gap.ts` 상수와 여백 함수는 실제 값이고 `gapBetween`·`saveGapVerdict` 는 스텁입니다. 앞 증분 export 와 `MOVED_UX_KEYS` 는 바꾸지 않았습니다.
- 지금 판정할 것: 없습니다. 확인 항목 여섯은 모두 S4a 값과 같았고(항목 3 은 결과 화면을 여는 길을 더 적음) 미결 사안은 없습니다.
- 남은 위험: 바꾼 파일이 셋(`ux-key.ts`·`save-gap.ts`·`save-gap-check.ts`)이고 시험 하나를 더했으며 batch 가 하나라 impl-plan·impl-worker subagent 없이 직접 구현했습니다(PR 본문 가정 절에 적음).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 스텁 함수의 인자 이름 앞에 밑줄을 붙여 미사용 인자 경고를 피합니다. lint 는 오류 0으로 통과했습니다.
- A2: `SaveGapRow`·`SaveGapVerdict` 인터페이스를 `save-gap-check.ts` 에서 export 합니다. ADR 6절 시그니처의 인라인 객체 타입과 구조가 같습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `OmikujiI6Screen`·`uxKeyI6` | read |
| `apps/web/components/omikuji/save-gap.ts` | 신규 | `SAVE_GAP_PX`·`SAVE_NOTE_MARGIN_CLASS`·`saveStatusMarginClass` | read |
| `apps/web/scripts/qa/save-gap-check.ts` | 신규 | `gapBetween`·`saveGapVerdict` 스텁 | read |
| `apps/web/test-support/__tests__/omikuji-i6-exports.test.ts` | 신규 | 공용 값·export 단언(V2) | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | i6 공용 심볼과 시험 | 위 네 파일 | `gate_verify.sh` 다섯 명령 green, `omikuji-i6-exports.test.ts` 통과 |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i6` green. 인수 시험 경로 diff 없음 |
| V2 | 1 | unit | `omikuji-i6-exports.test.ts` 통과, 건너뜀 0 |
| V3 | 1 | static | typecheck green, 심볼 표는 PR 본문 |
| V4 | 1 | static | 이 문서 7절과 PR 본문의 확인 항목 여섯 |

## 5. 리스크·트레이드오프

- `saveGapVerdict` 스텁이 늘 통과라 TASK-1 이 채우기 전에는 쓰는 곳이 없어야 합니다. 이 PR 에서는 어디서도 부르지 않습니다.
- `OmikujiSaveButton.tsx` 는 바꾸지 않았으므로 `-mt-2` 구조가 그대로 남아 있습니다. 새 상수 둘은 아직 컴포넌트가 쓰지 않습니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `gate_verify.sh` `GATE_VERIFY_RESULT=green checks=5`. V2 충족 · `omikuji-i6-exports.test.ts` 통과. V3 충족 · typecheck green. V4 충족 · 7절 | skip: worktree 에 graph.json 이 없다. 새 export 추가뿐이라 호출처가 깨질 일이 없고 typecheck 로 확인 | 미실행: 상수·스텁 추가라 되돌릴 판정 로직이 없다 | 테스트: `apps/web/test-support/__tests__/omikuji-i6-exports.test.ts` ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·상수 값 2·export 확인 1<br>테스트 이름: 신규 파일이라 기존 제목과 겹침 없음<br>기존 시험 수정: 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2 문장에 대응<br>주석 문체: 직역·의인화·자리 0건 |

## 7. TASK-0a 확인 항목 여섯 (context/TASK-0a.md 3절)

1. 저장 영역은 `apps/web/components/omikuji/OmikujiSaveButton.tsx` 한 파일입니다. `OmikujiResultActions.tsx:26` 이 `<OmikujiSaveButton grade copy />` 로 부르기만 하고 저장 영역 마크업은 갖지 않습니다. 컨테이너 `<div aria-busy className="flex flex-col gap-2">`(69행)가 부모 `gap-2` 로 세 자식 간격 8px 을 줍니다. 자식 순서는 버튼 → 저장 안내(`copy.saveNote`, 82행) → 저장 상태 문단(83~89행)입니다. `-mt-2 min-h-0` 는 상태 문단 `className` 에 `statusText === null` 일 때만 붙습니다(86행). S4a 값과 같습니다.
2. 버튼은 `uxKeyI4("02", "save_image")`(`ux.omikuji_draw_i4.02.save_image`), 상태 문단은 `uxKeyI5("02", "save_status")`(`ux.omikuji_draw_i5.02.save_status`)입니다. `ux.epic_20261119.02.*` 는 컴포넌트에 달려 있지 않고 `EPIC_20261119_KEYS` 목록에만 있습니다. 저장 안내 `<p>`(82행)에는 `data-ux-key` 가 없습니다. S4a 값과 같습니다.
3. `first-view-check.ts` 의 `FIRST_VIEW_TARGETS` 는 `result-p1`·`result-p2`·`invite` 뿐이고 `seed-fixtures.ts` 에 `omikuji` 가 0건이라 뽑기 결과 화면(`/omikuji/result/<날짜>/<회차>`) 픽스처는 없습니다. 기록을 만드는 길은 `apps/web/test-support/omikuji.ts:38` 의 `createOmikujiTestWorld({ now, db })` 입니다. TASK-1 은 이 세계로 기록 한 건을 만든 뒤 결과 주소를 여는 시드를 `scripts/qa/` 에 새로 둬야 합니다. Playwright 는 루트 `package.json` 24행 `"playwright": "^1.63.0"` 개발 의존성이고 `first-view-check.ts` 는 이름을 변수에 담아 동적으로 불러옵니다(156~168행). `save-gap-check.ts` 도 같은 방식을 따르면 됩니다.
4. `-mt-2`·`min-h-0` 를 글자로 단언하는 시험은 없습니다. `apps/web`·`test`·`integration_test` 의 `.ts`·`.tsx` 를 훑으면 두 문자열은 `OmikujiSaveButton.tsx:86` 한 곳에만 있습니다.
5. `stubGtag()` 는 `apps/web` 에 없습니다. 인수 시험은 `installGtagProbe` 를 씁니다(`test/acceptance/**` 여러 파일). `unlock()` 의 `WeakSet` 처리는 `components/omikuji/sound.ts:77`(`unlocked`)과 `:100~101` 에 있고 시험 `omikuji sound unlock is silent and runs once` 가 `apps/web/server/omikuji/__tests__/omikuji-i5-sound.test.ts:54` 에 있습니다. 이 시험은 게이트 두 번째 명령에서 통과했습니다.
6. `.github/workflows/ci.yml` 에 `CIC-0002 acceptance` job(62행)이 있고 artifact `ultra-acceptance-report`(92행)가 `if: always()`(89행)·`if-no-files-found: ignore`(94행)로 올라갑니다. 이 PR 은 워크플로를 바꾸지 않았습니다.
