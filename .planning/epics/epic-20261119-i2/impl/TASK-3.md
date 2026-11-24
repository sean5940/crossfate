<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-24
last-reviewed: 2026-11-24
status: active
epic-key: epic-20261119-i2
task-id: TASK-3
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
  - .planning/epics/epic-20261119-i2/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 TASK-2 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

## 판정 요약

- 만드는 것: 앞 증분(omikuji-draw-i2~i5) 인수 시험 12개 파일이 새 Key `ux.epic_20261119_i2.<NN>.<element>` 를 찾게 고친다. Key 도우미 3개 파일(i2·i3·i4)에 새 Key 를 내는 길을 더하고 i5 는 그 길을 다시 내보낸다. env 시험 3개는 바뀐 도우미 값에 맞춘다. 중흉 픽스처로 본편 길 이벤트를 보던 시험 두 곳은 길 단계 픽스처로 바꾼다. 지금 red 는 69건(12개 파일)이고 env 4개는 green 이다.
- 지금 판정할 것: (1) i3 task3-events·i4 task3-events 의 본편 길 이벤트 시험은 두 가지를 함께 한다. 중흉 결과에서는 본편 길이 0개이고 보기 이벤트가 0건임을 단언한다(테스트 계획 5절 (4), 근거 R6·R4). 보기·누름 이벤트 단언은 지우지 않고 대운 픽스처로 옮긴다(TASK-3.md 2절, 근거 R3·R4). 0개 단언만 두면 TC-i3-010·TC-i4-008 의 보기·누름 이벤트 단언이 지워지고 픽스처만 바꾸면 계획 5절 (4) 의 글자와 어긋나서 둘 다 둔다. 중흉 0개 단언은 파일마다 본편 길 보기 이벤트를 재는 시험 한 곳((2)·(다))에 둔다. (2) 옛 이름 4쌍(`todo_line`→`today_task`, `saju_cta`→`main_path`, `native_share`→`share_button`, `try_draw`→`join_draw`)은 호출처에서 새 이름으로 바꾼다. 근거는 3절 R5. 구현 코드를 읽지 않고 레지스트리 설명과 TC 원문으로 짝을 정했으므로 게이트가 확인한다.
- 남은 위험: 레지스트리 밖 요소(`share_box`·`share_url`·`sijo_*`·`redraw_past`·`copy_manual_*`·`not_found_message`·`03.result_art`)는 앞 Key 를 그대로 둔다는 ADR-0050 2.1 문장만 믿는다. 구현이 어긋나 있으면 batch 끝 게이트에서 드러난다. 그때 목록 밖 파일이 원인이면 blocker 로 올린다. 게이트 배정 검사(`verify_gate_mapping.py`)는 이 가지에 task 파일이 없어 `GATE_MAPPING=skipped` 였다. V1~V3 가 4절에 빠짐없이 있고 게이트 값이 static·integration 임을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 오라클은 계획 원문이다. 새 Key 값은 `brief.md` 의 레지스트리(167~178·280~292·335~341행)와 `context/TASK-0p.md` TC-011 의 레지스트리 32개에서 가져온다. 구현 코드(`apps/web/**`)는 읽지 않았다.
- A2: 이 worktree 가지에는 `tasks/TASK-3.md` 가 없다(epic worktree 에만 있다). 4절에 V1~V3 를 원문 그대로 옮겼으므로 워커는 이 문서만 본다.
- A3: 도우미 값은 요소 이름이 같은 짝(`grade_name` 등)을 도우미 안에서 새 Key 로 바꾸고, 이름이 달라진 4쌍과 `save_status` 의 i5 글자째 Key 는 호출처에서 바꾼다. 이유: `o3`·`i2`·`k5`·`legacyKey` 는 「옛 Key 가 0개」 를 보는 부정 단언에도 쓰여 바꾸면 그 단언이 무의미해진다. 그래서 이 넷은 손대지 않는다.
- A4: 새 도우미 `e2(nn)` 는 레지스트리 32개 밖 값이면 던진다. 오타가 조용히 부정 단언을 통과시키지 않게 한다. `E2_KEY_HEAD`(`ux.epic_20261119_i2.`) 상수도 함께 내보낸다.
- A5: 옛 문자열 `ux.epic_20261119.` 는 시험 파일에 글자째 적지 않는다(TC-epic-20261119-i2-012). 새 접두 `ux.epic_20261119_i2.` 만 쓴다.
- A6: 골든·스냅숏이 없다. i2~i5 디렉토리에 `__golden__`·`.snap`·`toMatchSnapshot` 이 0건이다. 다시 뽑을 것이 없고 목록 밖 파일 변경도 없다.
- A7: 쓰기 범위는 2절 파일 19개와 이 문서다. 이 문서의 batch 가 편집하는 파일은 18개이고 `omikuji-draw-i3/task1-server.test.ts` 는 도우미만 고치면 닫혀 편집이 없다(검증만 한다).

## 2. 영향 파일

모든 경로를 Read·Grep 으로 확인했다. 줄 번호는 착수 지점 99cb5a15 기준이다. 현재 red 는 래퍼로 직접 돌려 측정했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/omikuji-draw-i2/support/constants.ts` | 수정 | 레지스트리 02·03 요소 이름을 새 Key 로 내는 `e2`·`E2_KEY_HEAD` 를 더하고 `key()` 가 레지스트리 요소를 새 Key 로 바꾼다. 값은 지금 green 인 env 가 고정한 `key("02.share_url")` 등에 영향이 없다 | read |
| `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` | 수정 | red 7/24: TC-i2-007 첫째·둘째 시험 각 (sqlite)(file) 4건, 찾을 수 없음 화면 1건, TC-i2-020 (sqlite)(file) 2건. 단계 이름이 `''` 이고 제목 태그가 `undefined`. 184·185~188 줄과 193·329 줄을 고친다 | read |
| `test/acceptance/omikuji-draw-i3/support/constants.ts` | 수정 | `key()`·`i2Key()` 가 레지스트리 요소를 새 Key 로 바꾸고 `e2`·`E2_KEY_HEAD` 를 더한다. `oldKey`·`legacyKey` 는 그대로 | read |
| `test/acceptance/omikuji-draw-i3/env.test.ts` | 수정 | 지금 green. 238 줄이 `i2Key("03.grade_name")` 의 옛 값을 고정한다. 새 값으로 바꾸고 `e2` 와 레지스트리 밖 요소 유지를 고정하는 줄을 더한다 | read |
| `test/acceptance/omikuji-draw-i3/task1-server.test.ts` | 검증만 | red 2/9: TC-i3-008 (sqlite)(file) 의 「(6) 03.grade_name 글: expected '' to be '대운'」. 197 줄 `i2Key("03.grade_name")` 이 도우미 변경으로 닫힌다. 편집 없음 | read |
| `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` | 수정 | red 16/16: TC-i3-001·005 의 (sqlite)(file) 전부. 226 줄 이름 목록의 `02.saju_cta` 를 `02.main_path` 로 바꾼다. 나머지는 도우미로 닫힌다 | read |
| `test/acceptance/omikuji-draw-i3/task2-result.test.tsx` | 수정 | red 8/8: TC-i3-003 일곱 단계 7건과 대운 본편 길 누름 1건. 135~145·203~204 줄의 `todo_line`·`saju_cta` 이름과 라벨을 바꾼다. 흉 결과의 본편 길 0개 단언(139~143)은 이미 있어 그대로 | read |
| `test/acceptance/omikuji-draw-i3/task3-events.test.tsx` | 수정 | red 7/8: TC-i3-010 (2)·(3)·(4)·(5)·(6)·(7)(8)·(9). 161·235·333 줄 `saju_cta`→`main_path`, 217·280 줄 `native_share`→`share_button`, (2)·(6)·(9) 의 픽스처를 중흉에서 대운으로 바꾼다 | read |
| `test/acceptance/omikuji-draw-i3/task3-share.test.tsx` | 수정 | red 8/9: TC-i3-006·007. 154 줄 글자째 Key `ux.omikuji_draw_i5.02.save_status` 와 212·229·319 줄 `native_share` 를 바꾼다 | read |
| `test/acceptance/omikuji-draw-i4/support/constants.ts` | 수정 | `k4()` 가 레지스트리 요소를 새 Key 로 바꾸고 `e2`·`E2_KEY_HEAD` 를 더해 내보낸다. i5 가 이 파일에서 다시 내보낸다. `o3`·`i2`·`old01` 은 그대로 | read |
| `test/acceptance/omikuji-draw-i4/env.test.ts` | 수정 | 지금 green. 208~210 줄은 `k4("02.redraw_past")`·`o3`·`i2` 의 옛 값을 고정해 그대로 둔다. `k4("02.save_image")` 의 새 값과 `e2` 를 고정하는 줄을 더한다 | read |
| `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts` | 수정 | red 5/5: TC-i4-001·002·003. 202 줄 `o3("02.todo_line")` 를 `k4("02.today_task")` 로 바꾼다. 나머지 `k4` 호출은 도우미로 닫힌다. 79·346 줄 부정 단언은 그대로 | read |
| `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx` | 수정 | red 1/1: TC-i4-004 「daeun (2) 02.save_image 개수」. 143·146 줄 글자째 `ux.omikuji_draw_i5.02.save_status` 를 `e2("02.save_status")` 로 바꾼다. 134 줄 부정 단언은 그대로 | read |
| `test/acceptance/omikuji-draw-i4/task2-verses.test.ts` | 수정(없을 수도 있다) | red 1/2: TC-i4-006 (sqlite) 「sohyung #1 (3) 03.reading_summary 개수」. 190·191 줄 `k4` 가 도우미로 닫힌다. 편집이 필요 없으면 검증만 한다 | read |
| `test/acceptance/omikuji-draw-i4/task3-events.test.tsx` | 수정 | red 3/5: TC-i4-008 (다)(라)(마). 221·262 줄 `o3("02.saju_cta")` 를 `k4("02.main_path")` 로, `pastWorld`(162~168)와 `GRADE`(89)를 대운으로 바꾼다 | read |
| `test/acceptance/omikuji-draw-i5/support/constants.ts` | 수정 | i4 상수 파일에서 `e2`·`E2_KEY_HEAD` 를 다시 내보낸다(11~38 줄 목록). 다른 값은 그대로 | read |
| `test/acceptance/omikuji-draw-i5/env.test.ts` | 수정 | 지금 green. 118 줄 `k5` 값은 그대로 둔다. `k4("02.save_image")`·`e2("02.save_status")` 의 새 값을 고정하는 줄을 더한다 | read |
| `test/acceptance/omikuji-draw-i5/task1-events.test.tsx` | 수정 | red 10/11: TC-i5-007·008·009. 163~164 줄 `o3("02.copy_link")`·`o3("02.native_share")` 를 `k4("02.copy_link")`·`k4("02.share_button")` 로, 521 줄 `o3("02.saju_cta")` 를 `k4("02.main_path")` 로 바꾼다. 165 줄 `o3("02.copy_manual_field")` 는 레지스트리 밖이라 그대로 | read |
| `test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx` | 수정 | red 1/1: TC-i5-003 「첫 화면 (1) 저장 상태 문단 개수」(메인이 먼저 돌려 본 것과 같다). 61 줄 `ST` 를 `e2("02.save_status")` 로 바꾸고 20 줄 import 에 `e2` 를 더한다. 133 줄 `OLD_ST` 부정 단언은 그대로 | read |

**손대지 말 것**: 2절 밖의 모든 파일. `apps/web/**` 구현·`test/acceptance/epic-20261119-i2/**`(TC-002·009·010·011·012 소유 시험)·i2 의 `env.test.ts`·`env.test.tsx`·i3~i5 의 `env.test.tsx`·테스트 계획 문서. 새 TC 를 쓰지 않고 TC-ID(`it` 이름 앞머리)와 TC 개수를 바꾸지 않는다. skip·todo 나 단언 삭제로 맞추지 않는다. `o3`·`i2`·`k5`·`legacyKey`·`oldKey`·`old01`·`OLD_ST` 는 그대로 둔다.

## 3. Commit 로드맵

도우미 의존: i2 와 i3 는 서로 import 하지 않는다. i4 상수 파일은 i3 에서 다른 이름만 다시 내보내고 `e2` 는 자기 것을 둔다. i5 상수 파일은 i4 에서 다시 내보내므로 batch 6 은 batch 4 뒤에 온다. 모든 batch 는 시험 파일만 바꾸며 화면 batch 가 아니다. 새 시험 파일은 없다. 이 변경이 새로 쓰는 결함 종류(경계값·판정 순서 등)도 없다.

고칠 줄을 묶는 계획 원문 근거(워커는 6절 자가검증 기록에 실제 고친 줄마다 이 코드를 옮겨 적는다).

| 근거 | 위치 | 내용 |
|---|---|---|
| R1 | `context/TASK-2.md` 2절 16~17행(ADR-0050 2.1) | Key 를 `ux.epic_20261119_i2.<NN>.<element>` 로 옮긴다. 허용 값은 레지스트리 32개뿐. 레지스트리에 없는 요소(`wish_hint`·`shake_prompt`·`permission_note`·`alt_hint`·`denied_notice`·`share_box`·`share_url`·`sijo_*`·`redraw_past` 등)는 앞 Key 를 그대로 둔다 |
| R2 | `brief.md` 167~178·280~292·335~341행, `context/TASK-0p.md` 2절 TC-011(99~104행) | 레지스트리 32개: 화면 01 열두 개, 02 열세 개(`grade_name`·`result_art`·`ink_art`·`reading`·`today_task`·`save_image`·`save_status`·`share_button`·`copy_link`·`redraw`·`main_path`·`not_found_title`·`not_found_link`), 03 일곱 개(`shared_date`·`grade_name`·`ink_art`·`reading_summary`·`join_draw`·`not_found_title`·`not_found_link`) |
| R3 | `context/TASK-2.md` 3절 23~27행(ADR-0050 2.3, UXDR-0042) | 흉이면 본편 안내 문단·`main_path`·`omikuji_saju_cta_view` 를 그리지 않는다. 길(대운·중운·소운)·보통 결과의 아래쪽 묶음과 이벤트는 앞 증분 그대로다 |
| R4 | `context/TASK-0p.md` 2절 TC-009(85~90행)·TC-010(92~97행) | 흉 셋 결과에서 `main_path` 0개·`omikuji_saju_cta_view` 0건. 길·보통 네 단계는 본편 길 보기 1건·누름 1건이 앞 정의 그대로 나가고 누름이 이동보다 앞이다 |
| R5 | `context/TASK-2.md` 2절 17행(ADR-0047 2.5 이름 짝 `today_task`·`share_button`·`main_path`), `brief.md` 284·287·290·339행의 요소 설명, 같은 QA 소유 시험 `test/acceptance/epic-20261119-i2/tc-009-hyung-result.test.tsx` 81행과 `tc-010-main-path-link.test.tsx` 80행의 옛 값 `ux.omikuji_draw_i3.02.saju_cta` | 옛 이름→새 이름 4쌍. `todo_line`→`today_task`(설명 「오늘 해 볼 일」 한 줄, 시험은 `오늘 해 볼 일: ${verse.todo}`), `saju_cta`→`main_path`(TC-010 이 옛 값으로 `saju_cta` 를 직접 든다), `native_share`→`share_button`(설명 「공유」 공유 시트를 연다, 시험은 `navigator.share` 호출을 본다), `try_draw`→`join_draw`(설명 「나도 뽑아 보기」, 시험 문구 `TRY_BUTTON`) |
| R6 | `context/TASK-0p.md` 1절 25행(회귀 보존 (2)(4)) | 앞 증분 시험은 옛 Key 이름을 `ux.epic_20261119_i2.*` 로 고치고, 흉 결과에 본편 길이 있기를 기대한 단언은 0개로 고친다. 그 밖 단언은 바꾸지 않는다 |
| R7 | `context/TASK-0p.md` 2절 TC-012(106~111행) | 시험 파일에 옛 접두 `ux.epic_20261119.` 를 글자째 적지 않는다 |
| R8 | `context/TASK-0p.md` 1절 13행 | 시험은 레지스트리 값을 `[data-ux-key]` 로 찾는다. 레지스트리에 없는 요소는 단언하지 않지만 앞 증분 시험이 이미 단언하던 것은 앞 Key 로 계속 찾는다 |

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | i2 공유 페이지 시험을 새 Key 로 | `omikuji-draw-i2/support/constants.ts`, `omikuji-draw-i2/task1-shared-page.test.ts` | 래퍼 `--only` 로 `task1-shared-page.test.ts`·`i2/env.test.ts` 를 돌려 green(7건 red 해소). 근거 R1·R2·R5·R6 |
| 2 | i3 도우미와 결과·공유 서버 시험 | `omikuji-draw-i3/support/constants.ts`, `omikuji-draw-i3/env.test.ts`, `omikuji-draw-i3/task1-server.test.ts`(검증만), `omikuji-draw-i3/task2-result-server.test.ts`, `omikuji-draw-i3/task2-result.test.tsx` | `--only` 로 위 4개와 `i3/env.test.ts` green(26건 red 해소: 2+16+8). 근거 R1·R2·R3·R5·R6 |
| 3 | i3 이벤트·공유 버튼 시험 | `omikuji-draw-i3/task3-events.test.tsx`, `omikuji-draw-i3/task3-share.test.tsx` | `--only` 로 두 파일 green(15건 red 해소: 7+8). 근거 R1·R2·R3·R4·R5·R6 |
| 4 | i4 도우미와 결과·저장·풀이 시험 | `omikuji-draw-i4/support/constants.ts`, `omikuji-draw-i4/env.test.ts`, `omikuji-draw-i4/task1-result-server.test.ts`, `omikuji-draw-i4/task1-save-image.test.tsx`, `omikuji-draw-i4/task2-verses.test.ts` | `--only` 로 위 4개와 env green(7건 red 해소: 5+1+1). 근거 R1·R2·R5·R6 |
| 5 | i4 이벤트 시험 | `omikuji-draw-i4/task3-events.test.tsx` | `--only` 로 green(3건 red 해소). 근거 R3·R4·R5·R6 |
| 6 | i5 도우미와 이벤트·저장 상태 시험 | `omikuji-draw-i5/support/constants.ts`, `omikuji-draw-i5/env.test.ts`, `omikuji-draw-i5/task1-events.test.tsx`, `omikuji-draw-i5/task1-save-status.test.tsx` | `--only` 로 세 파일 green(11건 red 해소: 10+1). 마지막에 12개 시험 파일과 env 4개와 `epic-20261119-i2/tc-011·tc-012` 를 한 번에 돌려 green. 근거 R1·R2·R5·R6 |

batch 1~6 의 줄별 계획(착수 지점 줄 번호).

- 도우미(i2·i3·i4 공통 모양): `E2_KEY_HEAD = "ux.epic_20261119_i2."`. 레지스트리 02·03 요소 이름 20개 집합. `e2(nn)` 는 32개 밖이면 던지고 안이면 `E2_KEY_HEAD + nn`. `key()`(i2·i3)·`i2Key()`(i3)·`k4()`(i4)는 `nn` 이 02·03 레지스트리 이름 집합에 있으면 `e2(nn)` 을 먼저 낸다. 01 요소는 지금 표(`E0119_MOVED_01`)를 그대로 쓴다. 옛 이름 4쌍(`todo_line`·`saju_cta`·`native_share`·`try_draw`)은 집합에 넣지 않는다.
- batch 1: `task1-shared-page.test.ts` 184 줄 글자째 `ux.omikuji_draw_i4.03.reading_summary` 를 `key("03.reading_summary")`. 185~188 줄 `key("03.try_draw")` 3곳을 `key("03.join_draw")`(변수 `tryDraw` 이름은 그대로 둬도 된다). 193 줄 filter 에 `|| name.startsWith(E2_KEY_HEAD + "02.")` 를 더하고 329 줄에도 같게 더한다(공유 페이지에 결과 화면 Key 가 없다는 단언이 새 Key 도 막게 한다). 165~170·208·293~299·322 줄은 도우미로 닫힌다.
- batch 2: `task2-result-server.test.ts` 226 줄 `"02.saju_cta"`→`"02.main_path"`. `task2-result.test.tsx` 135~137 줄 `02.todo_line`→`02.today_task`(변수·라벨 문자열 포함), 138·141·144~145 줄과 203~204 줄 `02.saju_cta`→`02.main_path`(라벨 포함). `env.test.ts` 238 줄 기대값을 `ux.epic_20261119_i2.03.grade_name` 으로, 235 줄 제목은 「key·i2Key 는 레지스트리 요소를 새 Key 로 바꾸고」 뜻으로 고친다. 새 줄: `key("02.save_image")`·`i2Key("03.join_draw")`·`e2("02.main_path")` 의 새 값, `key("02.share_url")` 와 `key("02.todo_line")` 가 앞 머리로 남는 것, `e2("02.share_url")` 이 던지는 것.
- batch 3: `task3-events.test.tsx` 에 `daeunWorld()`(대운 기록 1건)·`GRADE_OK = { grade: "daeun" }` 을 더한다. (2) 152~174 와 (6) 225~241 와 (9) 316~350 이 `junghyungWorld()` 대신 `daeunWorld()` 를 쓴다. (2)·(6) 의 `toEqual(GRADE)` 는 `GRADE_OK`. (6) 의 `expectNoIdentifiers`(119~128)는 단계 인자를 받게 해 대운 글을 본다(기본값은 중흉이라 (3)~(5) 호출은 그대로). 161·235·333 줄 `02.saju_cta`→`02.main_path`, 217·280 줄 `02.native_share`→`02.share_button`. (1)·(3)·(4)·(5)·(7)(8) 은 중흉 그대로. (2) 는 대운 화면을 그리기 전에 중흉 화면을 따로 그려 `key("02.main_path")` 0개와 `reveal` 뒤 `omikuji_saju_cta_view` 0건을 단언하고 정리한 뒤 대운으로 넘어간다(근거 R6·R4). `task3-share.test.tsx` 154 줄 글자째 Key 를 `key("02.save_status")`, 212·229·319 줄 `02.native_share`→`02.share_button`(라벨 포함).
- batch 4: `k4` 변경. `task1-result-server.test.ts` 202 줄 `o3("02.todo_line")`→`k4("02.today_task")`(라벨 포함). `task1-save-image.test.tsx` 143·146 줄→`e2("02.save_status")` 와 import. `task2-verses.test.ts` 편집 없음을 먼저 확인한다. `env.test.ts` 새 줄: `k4("02.save_image")`·`k4("03.reading_summary")`·`e2("02.save_status")` 의 새 값, 208~210 줄 세 기대값은 그대로.
- batch 5: `task3-events.test.tsx`(i4) 89 줄 `GRADE`→`{ grade: "daeun" }`, 162~168 줄 `pastWorld` 의 `grade: "junghyung"`→`"daeun"`(함수 설명 줄의 「중흉」도 맞춘다), 221·262 줄 `o3("02.saju_cta")`→`k4("02.main_path")`(라벨 포함). 280 줄 (마) 의 중흉 시드는 찾을 수 없음 화면만 보므로 그대로. (다) 는 대운 화면을 그리기 전에 중흉 기록의 결과 화면을 따로 그려 `k4("02.main_path")` 0개와 `reveal` 뒤 `omikuji_saju_cta_view` 0건을 단언하고 정리한 뒤 대운으로 넘어간다(근거 R6·R4). 파일 안에서 `GRADE`·`pastWorld` 를 쓰는 다른 줄이 있으면 같이 본다.
- batch 6: i5 `constants.ts` 11~38 줄 목록에 `E2_KEY_HEAD`·`e2` 를 더한다. `task1-events.test.tsx` 163·164 줄 `o3`→`k4`·`02.native_share`→`02.share_button`, 521 줄 `o3("02.saju_cta")`→`k4("02.main_path")`, 파일 머리 주석 11 줄과 라벨 문자열의 `o3.02.*` 표기를 맞춘다. 35 줄 import 의 `o3` 는 165 줄이 계속 쓴다. `task1-save-status.test.tsx` 61 줄 `ST = e2("02.save_status")`, 20 줄 import 에 `e2`. `env.test.ts` 새 줄: `k4("02.save_image")`·`e2("02.save_status")` 의 새 값, 118 줄은 그대로.

골든: 없음(A6). 다시 뽑을 명령도 없다. 목록 밖 파일을 바꿔야 풀리는 red 가 batch 끝에 남으면 계획에 넣지 않고 blocker 로 올린다(5절 R-b).

## 4. 검증 매핑

task 의 V1~V3 를 원문 그대로 옮겼다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1,2,3,4,5,6 | static | 각 batch 의 고친 줄을 3절 근거 R1~R8 에 잇는 표를 6절에 적는다. 기계 검사는 `test/acceptance/epic-20261119-i2/tc-012-no-old-keys.test.ts`(옛 접두 글자째 0건)·`tc-011-ux-key-constants.test.ts` 를 batch 6 에서 돌린다 | V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다. |
| V2 | 1 | integration | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2 --only test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts --only test/acceptance/omikuji-draw-i2/env.test.ts` 끝 줄 `GATE_PARTIAL_RESULT=green` | V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다. |
| V2 | 2 | integration | `--only` 로 i3 의 `task1-server`·`task2-result-server`·`task2-result`·`env` 를 한 번에 돌린다 | V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다. |
| V2 | 3 | integration | `--only` 로 i3 의 `task3-events`·`task3-share` | V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다. |
| V2 | 4 | integration | `--only` 로 i4 의 `task1-result-server`·`task1-save-image`·`task2-verses`·`env` | V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다. |
| V2 | 5 | integration | `--only` 로 i4 의 `task3-events` | V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다. |
| V2 | 6 | integration | `--only` 로 i5 의 `task1-events`·`task1-save-status`·`env`. 이어 12개 시험 파일과 env 4개와 `epic-20261119-i2/tc-011`·`tc-012` 를 `--only` 로 한 번에 돌려 `GATE_PARTIAL_RESULT=green`. 골든은 없다(A6)고 6절에 적는다 | V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다. |
| V3 | 6 | static | `git diff --name-only origin/feat/epic-20261119-i2-TASK-2` 가 2절 파일 중 편집 대상과 `.planning/epics/epic-20261119-i2/impl/TASK-3.md` 뿐인지 대조한다. 2절 밖 파일이 있으면 되돌린다 | V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다. |

## 5. 리스크·트레이드오프

- R-a 도우미 변경의 호출처(fan-in): `key`(i3)는 8개 파일, `k4`(i4)는 6개 파일, `key`(i2)는 2개 파일이 쓴다. 5개를 넘으므로 호환 전략을 적는다. 도우미는 02·03 레지스트리 이름 20개만 바꾸고 나머지 값은 옛 그대로다. 2절 밖 호출처는 i3 `task2-draw-panel.test.tsx` 176 줄 하나(`key("02.grade_name")` 이 뽑기 화면에서 0개) 뿐이고 새 Key 로 바뀌어도 0개라 통과를 유지한다. i2 `env.test.ts` 242~245 줄은 `02.share_url`·`01.*` 이라 영향이 없다. graphify skip 사유: 시험 도우미라 공용 심볼 export 가 아니고, worktree 에서 graphify MCP 가 훅으로 막혀 Grep 으로 호출처를 세었다.
- R-b 구현이 레지스트리 밖 요소의 앞 Key 를 바꿨을 가능성: ADR-0050 2.1 문장만 근거다. 해소: 각 batch 끝 게이트가 증거다. 지원 안 되는 red 가 남고 원인이 목록 밖 파일이면 계획에 넣지 말고 blocker 로 올린다(`BLOCK_REASON=needs_human`).
- R-c 이름 짝 추정: R5 의 4쌍은 구현을 읽지 않고 정했다. 틀리면 해당 `one()` 호출이 「개수: expected [] to have a length of 1」 로 닫히지 않고 드러난다. 그때 다른 이름을 지어내지 말고 멈춘다.
- R-d 부정 단언 약화: `o3("02.ink_art")`(i4 task1-result-server 346)·`o3("02.save_image")`(i4 task1-save-image 134)·`expectNoOldKeys`(79) 는 옛 머리를 그대로 두어 「옛 Key 0개」 의미가 유지된다. `task3-events` 두 곳의 새 Key 접두 검사(공유 페이지에 02 Key 없음)는 batch 1 에서 `E2_KEY_HEAD + "02."` 를 더해 지킨다.
- R-e 픽스처 변경: 중흉→대운 변경은 (2)(6)(9) 와 (다)(라) 만 닿는다. 단계 이름이 바뀌어도 이 단언들은 `GRADE_OK`·`GRADE` 로 단계를 같이 바꿔 맞춘다. 대운 글을 쓰는 `expectNoIdentifiers` 는 단계 인자로 맞춘다.
- R-f 동시 실행 flake: 게이트가 `Unexpected end of JSON input` 나 시간 초과로 첫 회차만 실패하면 그 파일만 다시 돌려 가른다(AGENTS.md 검증 절). `GATE_SLOT_BUSY`(75)는 red 가 아니니 같은 명령을 다시 부른다. `GATE_REPEAT_STOP` 가 나오면 멈춘다.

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

이 task 의 추가 기록: V1 은 batch 마다 「고친 줄(파일:줄) → 근거 R1~R8」 목록을 이 표 아래에 덧붙인다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(batch 1 몫) · static: 아래 「batch 1 고친 줄」 목록이 줄마다 근거 R 번호를 단다. V2 충족 · integration `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2 --only test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts --only test/acceptance/omikuji-draw-i2/env.test.ts` 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=99cb5a15 files=2`. 골든은 없다(A6) | skip: 시험 도우미(`key`·`e2`·`E2_KEY_HEAD`)라 공용 심볼 export 가 아니다. graphify MCP 가 worktree 에서 훅으로 막혀 Grep 으로 호출처를 확인했다. `key`(i2)는 `task1-shared-page.test.ts`·`env.test.ts` 두 파일이 쓰고 `env.test.ts` 호출은 `01.*`·`02.share_url`·`03.grade_name`·`03.reading_summary`·`03.none` 이라 값이 맞물려 영향이 없다 | 착수 지점 red 7건(TC-007 첫째·둘째 시험 각 (sqlite)(file) 4건, 찾을 수 없음 화면 1건, TC-020 (sqlite)(file) 2건) → 수정 뒤 green. 같은 래퍼 명령 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=99cb5a15 files=2`. 새 접두 필터(194~196·332 줄)는 `E2_KEY_HEAD + "02."` 를 `"03."` 으로 임시로 바꿔 돌리니 TC-020 (sqlite)(file) 이 `ux.epic_20261119_i2.03.shared_date` 외 4개를 잡아 red(`GATE_PARTIAL_RESULT=red`)였고 되돌린 뒤 같은 명령이 green 이다 | 테스트: `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` ← V1·V2 — 새 케이스 0개(기존 24개 그대로, 화면 동작 판정의 Key 이름만 바꿈), TC-ID 와 개수 불변<br>테스트 이름: `it` 제목 24개 대조, 바꾼 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 24개 = 케이스 24개, 삭제·합침·나눔 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 몫) · static: 아래 「batch 2 고친 줄」 목록이 줄마다 근거 R 번호를 단다. V2 충족 · integration `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2 --only test/acceptance/omikuji-draw-i3/task1-server.test.ts --only test/acceptance/omikuji-draw-i3/task2-result-server.test.ts --only test/acceptance/omikuji-draw-i3/task2-result.test.tsx --only test/acceptance/omikuji-draw-i3/env.test.ts --only test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx` 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=99cb5a15 files=5`. `task2-draw-panel.test.tsx`(2절 밖 호출처, 편집 없음)도 같은 명령에서 green. 골든은 없다(A6) | skip: 시험 도우미(`key`·`i2Key`·`e2`·`E2_KEY_HEAD`)라 공용 심볼 export 가 아니다. graphify MCP 가 worktree 에서 훅으로 막혀 Grep 으로 호출처를 확인했다(구현 문서 5절 R-a). i3 `key` 호출 파일 8개, 2절 밖 호출처는 `task2-draw-panel.test.tsx` 하나이고 래퍼에서 green 이다 | 착수 지점 red 26건(task1-server 2/9, task2-result-server 16/16, task2-result 8/8) → 수정 뒤 green. 같은 래퍼 명령 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=99cb5a15 files=5`. env 새 고정 줄은 도우미를 잠깐 틀리게 바꿔 확인했다. `key()` 가 `02.todo_line`(레지스트리 밖)을 새 Key 로 내게 하면 `key("02.todo_line")` 줄이 red(`expected 'ux.epic_20261119_i2.02.todo_line' to be 'ux.omikuji_draw_i3.02.todo_line'`), `e2()` 의 던지는 검사를 지우면 `expect(() => e2("02.share_url")).toThrow()` 줄이 red(`expected [Function] to throw an error`)였고 되돌린 뒤 같은 명령이 green 이다. `key("02.save_image")`·`i2Key("03.grade_name")`·`i2Key("03.join_draw")`·`e2("02.main_path")` 의 새 값 줄은 값을 직접 단언하는 줄이라 따로 틀리게 하지 않았다 | 테스트: `test/acceptance/omikuji-draw-i3/env.test.ts` ← V1·V2 — 새 케이스 0개(기존 `it` 하나 안의 단언 줄만 더하고 제목을 고침), TC-ID 와 개수 불변. `task2-result-server.test.ts`·`task2-result.test.tsx` 는 Key 이름만 바꿔 케이스 수 불변<br>테스트 이름: 바꾼 제목 1개(env 의 key 줄) 대조, 나머지 제목은 그대로이고 걸린 것 없음<br>케이스 판단: 시나리오 수 불변, 삭제·합침·나눔 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(batch 3 몫) · static: 아래 「batch 3 고친 줄」 목록이 줄마다 근거 R 번호를 단다. 옛 접두 `ux.epic_20261119.` 글자째 0건을 두 파일에서 Grep 으로 확인했다. V2 충족 · integration `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2 --only test/acceptance/omikuji-draw-i3/task3-events.test.tsx --only test/acceptance/omikuji-draw-i3/task3-share.test.tsx` 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=ba0d358e files=2`. 골든은 없다(A6) | skip: 시험 파일만 바꿔 공용 심볼 변경 없음. i3 도우미 `key`·`e2` 는 batch 2 가 끝냈고 이 batch 는 읽기만 한다 | 착수 지점 red 15건(task3-events 7/8, task3-share 8/9) → 수정 뒤 green(위 래퍼 끝 줄). 새 중흉 0개 단언은 (2) 의 `junghyungWorld()` 를 `daeunWorld()` 로 잠깐 바꿔 돌리니 `(2) 중흉 02.main_path 개수: expected [ <a …(3)></a> ] to have a length of +0 but got 1` 로 red(`GATE_PARTIAL_RESULT=red checks=1 sha=ba0d358e files=1`)였고 되돌린 뒤 같은 두 파일 명령이 green 이다 | 테스트: `test/acceptance/omikuji-draw-i3/task3-events.test.tsx`·`task3-share.test.tsx` ← V1·V2 — 새 케이스 0개(기존 8+9개 그대로). (2) 한 `it` 안에 중흉 0개 단언 세 줄을 더했고 단언은 하나도 지우지 않았다, TC-ID 와 개수 불변<br>테스트 이름: `it` 제목 17개 대조, 바꾼 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 수 불변, 삭제·합침·나눔 없음. 흉 결과 본편 길 0개는 (2) 안의 갈래이고 새 TC 가 아니다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족(batch 4 몫) · static: 아래 「batch 4 고친 줄」 목록이 줄마다 근거 R 번호를 단다. 옛 접두 `ux.epic_20261119.` 글자째 0건을 `test/acceptance/omikuji-draw-i4` 에서 Grep 으로 확인했다. V2 충족 · integration `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2 --only test/acceptance/omikuji-draw-i4/task1-result-server.test.ts --only test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx --only test/acceptance/omikuji-draw-i4/task2-verses.test.ts --only test/acceptance/omikuji-draw-i4/env.test.ts` 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=99cb5a15 files=4`. 골든은 없다(A6). `task2-verses.test.ts` 는 도우미만으로 닫혀 편집이 없다 | skip: 시험 도우미(`k4`·`e2`·`E2_KEY_HEAD`)라 공용 심볼 아님. graphify MCP 가 worktree 에서 훅으로 막혀 Grep 으로 호출처를 확인했다(구현 문서 5절 R-a). `k4` 는 i4 의 6개 파일이 쓰고 이 batch 밖 호출처(`task3-events`·i5 두 파일)는 batch 5·6 몫이다 | 착수 지점 red 7건(task1-result-server 5/5, task1-save-image 1/1, task2-verses 1/2) → 수정 뒤 green(위 래퍼 끝 줄). env 새 줄은 도우미 레지스트리의 `"02.save_image"` 를 `"02.save_imagex"` 로 임시로 바꿔 돌리니 `env: k4 는 레지스트리 02·03 요소를 새 Key 로 바꾸고 …` 가 `expected 'ux.omikuji_draw_i4.02.save_image' to be 'ux.epic_20261119_i2.02.save_image'` 로 red(`GATE_PARTIAL_RESULT=red`)였고 되돌린 뒤 같은 4개 명령이 green 이다 | 테스트: `test/acceptance/omikuji-draw-i4/env.test.ts` ← V1·V2 — 새 케이스 1개(도우미 값 고정, 새 TC 아님), 판정 순서 0·경계값 0·단위 변환 0·null 빈값 0·화면 동작 0(도우미 값 고정이라 결함 종류 밖이고 V1 근거 R2 의 레지스트리 집합을 지킨다). 나머지 세 파일은 새 케이스 0개(기존 5+1+2개 그대로, Key 이름만 바꿈), TC-ID 와 개수 불변<br>테스트 이름: `it` 제목 1개(새 줄) 대조, 걸린 것 없음<br>케이스 판단: 새 시나리오 1개 = 케이스 1개(도우미가 레지스트리 02·03 을 새 Key 로 내고 밖이면 던지는 한 결과), 삭제·합침·나눔 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족(batch 5 몫) · static: 아래 「batch 5 고친 줄」 목록이 줄마다 근거 R 번호를 단다. 옛 접두 `ux.epic_20261119.` 글자째 0건을 이 파일에서 Grep 으로 확인했다. V2 충족 · integration `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2 --only test/acceptance/omikuji-draw-i4/task3-events.test.tsx` 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=ba0d358e files=1`. 골든은 없다(A6) | skip: 시험 파일만 바꿔 공용 심볼 변경 없음(export 변경 0). graphify MCP 가 worktree 에서 훅으로 막혀 있다 | 착수 지점 red 3건(TC-i4-008 (다)(라)(마) 중 구현 문서 N 측정 3/5) → 수정 뒤 green(위 래퍼 끝 줄). 새 중흉 0개 단언은 `pastWorld("junghyung")` 를 `pastWorld("daeun")` 으로 임시로 바꿔(본편 길 1개) 돌리니 (다) 가 `(다) 중흉 결과의 02.main_path 개수: expected [ <a …(3)></a> ] to have a length of +0 but got 1` 로 red(`GATE_PARTIAL_RESULT=red checks=1 sha=ba0d358e files=1`)였고 되돌린 뒤 같은 명령이 `GATE_PARTIAL_RESULT=green checks=1 sha=ba0d358e files=1` 이다 | 테스트: `test/acceptance/omikuji-draw-i4/task3-events.test.tsx` ← V1·V2 — 새 케이스 0개(기존 5개 그대로, (다)에 단언 줄만 더함), TC-ID 와 개수 불변. 판정 순서 0·경계값 0·단위 변환 0·null 빈값 0·화면 동작 1(중흉 결과에 본편 길이 없는 조건부 렌더 게이트, TC-009 몫을 계획 5절 (4)로 보존)<br>테스트 이름: `it` 제목 5개 대조, 바꾼 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 삭제·합침·나눔 없음. (다)의 중흉 대조는 같은 `it` 안에서 먼저 그리고 `cleanup`·`restore` 로 비운 뒤 대운으로 넘어가 이벤트 기록을 흐리지 않는다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족(batch 6 몫) · static: 아래 「batch 6 고친 줄」 목록이 줄마다 근거 R 번호를 단다. 옛 접두 `ux.epic_20261119.` 글자째 0건을 `test/acceptance/omikuji-draw-i5` 에서 Grep 으로 확인했다. V2 충족(i5 몫) · integration `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2 --only test/acceptance/omikuji-draw-i5/task1-events.test.tsx --only test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx --only test/acceptance/omikuji-draw-i5/env.test.ts` 끝 줄 `GATE_PARTIAL_RESULT=green checks=1 sha=ba0d358e files=3`. 골든은 없다(A6). 12개 시험 파일 전체와 tc-011·tc-012 를 한 번에 돌리기와 V3 대조(`git diff --name-only`)는 다른 워커가 도는 중이라 메인이 세 워커가 끝난 뒤 실행 | skip: 시험 도우미(`e2`·`E2_KEY_HEAD` 다시 내보내기)라 공용 심볼 아님, MCP 차단으로 Grep 으로 호출처 확인. i5 상수 파일 import 는 i5 의 `env.test.ts`·`task1-events.test.tsx`·`task1-save-status.test.tsx` 세 파일이고 i4 상수 파일 값은 고치지 않았다 | 착수 지점 red 11건(task1-events 10/11, task1-save-status 1/1) → 수정 뒤 green(위 래퍼 끝 줄). env 새 고정 줄은 `k4("02.save_image")` 기대값을 `ux.omikuji_draw_i4.02.save_image` 로 잠깐 틀리게 바꿔 `--only` env 로 돌리니 `expected 'ux.epic_20261119_i2.02.save_image' to be 'ux.omikuji_draw_i4.02.save_image'` 로 red(`GATE_PARTIAL_RESULT=red checks=1 sha=ba0d358e files=1`)였고 되돌린 뒤 세 파일 명령이 `GATE_PARTIAL_RESULT=green checks=1 sha=ba0d358e files=3` 이다. i4 상수 파일은 고치지 않았다 | 테스트: `test/acceptance/omikuji-draw-i5/task1-events.test.tsx`·`task1-save-status.test.tsx`·`env.test.ts` ← V1·V2 — 새 케이스 0개(`env.test.ts` 는 기존 `it` 안에 단언 세 줄만 더하고 제목을 고침, 나머지 두 파일은 Key 이름만 바꿈), TC-ID 와 개수 불변(events 11, save-status 1). 판정 순서 0·경계값 0·단위 변환 0·null 빈값 0·화면 동작 0(Key 이름 교체와 도우미 값 고정)<br>테스트 이름: 바꾼 제목 1개(env 의 Key 도우미 `it`, 끝에 「k4·e2 는 레지스트리 요소를 새 Key 로 바꾼다」를 이음) 대조, TC 제목 0개 변경, 걸린 것 없음<br>케이스 판단: 시나리오 수 불변, 삭제·합침·나눔 없음. `task1-events.test.tsx` 의 본편 길 찾는 곳(`CTA`, TC-009 (가)·(다))은 모두 `worldWith("daeun")` 이라 흉 단계 픽스처가 없다. 계획과 같아 픽스처 변경 0건<br>주석 문체: 직역·의인화·자리 0건 |

### batch 1 고친 줄

- `test/acceptance/omikuji-draw-i2/support/constants.ts:86~139` — `E2_KEY_HEAD`·`e2()` 를 더하고 `key()` 가 레지스트리 02·03 요소 20개를 새 Key 로 내게 했다. 01 요소 12개와 합친 32개 밖이면 `e2()` 가 던진다. 01 은 이 파일에서 `e2()` 의 허용 집합으로만 쓴다 → 근거 R1·R2
- `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts:35` — import 에 `E2_KEY_HEAD` 를 더했다 → 근거 R1
- `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts:185` — 글자째 옛 Key 를 `key("03.reading_summary")` 로 바꿨다 → 근거 R1·R2·R7(옛 접두를 글자째 적지 않음)
- `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts:186·189` — `key("03.try_draw")` 를 `key("03.join_draw")` 로 바꿨다(변수 `tryDraw` 이름은 그대로) → 근거 R5(`try_draw`→`join_draw`)
- `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts:187` — `tryDraw` 변수만 쓰는 줄이라 값 변경 없음. 위 186 줄과 한 묶음이다 → 근거 R5
- `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts:194~196` — 공유 페이지에 결과 화면 Key 가 없다는 부정 단언 필터에 `E2_KEY_HEAD + "02."` 를 더했다 → 근거 R1·R8
- `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts:332` — 같은 부정 단언 필터(쿠키별 세 화면)에 `E2_KEY_HEAD + "02."` 를 더했다 → 근거 R1·R8
- 도우미로 닫힌 줄(편집 없음, 값만 새 Key): `task1-shared-page.test.ts` 의 `key("03.grade_name")`·`key("03.ink_art")`·`key("03.not_found_title")`·`key("03.not_found_link")` 호출 → 근거 R2. `03.result_art`·`03.sijo_*`·`03.not_found_message` 는 레지스트리 밖이라 앞 Key 그대로다 → 근거 R1·R8

### batch 2 고친 줄

- `test/acceptance/omikuji-draw-i3/support/constants.ts:120~153` — `E2_KEY_HEAD`·`e2()` 와 레지스트리 이름 집합을 더하고 `key()`·`i2Key()` 가 02·03 레지스트리 요소 20개를 새 Key 로 내게 했다. 01 열두 개와 합친 32개 밖이면 `e2()` 가 던진다. `oldKey`·`legacyKey`·`MOVED_TO_I4` 는 그대로 → 근거 R1·R2
- `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts:226` — 이름 목록의 `02.saju_cta` 를 `02.main_path` 로 바꿨다 → 근거 R5(`saju_cta`→`main_path`)
- `test/acceptance/omikuji-draw-i3/task2-result.test.tsx:135~137` — `02.todo_line` 을 `02.today_task` 로 바꿨다(키·라벨 문자열 포함) → 근거 R5(`todo_line`→`today_task`)
- `test/acceptance/omikuji-draw-i3/task2-result.test.tsx:138·141·144~145` — `02.saju_cta` 를 `02.main_path` 로 바꿨다(라벨 포함). 흉 결과의 본편 길 0개 단언(139~143)은 이미 있어 그대로 → 근거 R3·R4·R5·R6
- `test/acceptance/omikuji-draw-i3/task2-result.test.tsx:203~204` — 대운 화면의 본편 길 누름 시험이 `02.main_path` 로 찾게 했다(라벨 포함) → 근거 R4·R5
- `test/acceptance/omikuji-draw-i3/env.test.ts:23·44` — import 에 `E2_KEY_HEAD`·`e2` 를 더했다 → 근거 R1
- `test/acceptance/omikuji-draw-i3/env.test.ts:236~246` — `i2Key("03.grade_name")` 기대값을 새 Key 로 바꾸고 제목을 「레지스트리 요소를 새 Key 로 바꾸고」 뜻으로 고쳤다. `E2_KEY_HEAD`·`key("02.todo_line")` 이 앞 머리로 남는 것·`key("02.save_image")`·`i2Key("03.join_draw")`·`e2("02.main_path")` 새 값·`e2("02.share_url")` 이 던지는 것을 같은 `it` 안에 더했다 → 근거 R1·R2·R8
- `test/acceptance/omikuji-draw-i3/task1-server.test.ts` — 편집 없음. `i2Key("03.grade_name")` 197 줄이 도우미로 닫힌다 → 근거 R2
- 도우미로 닫힌 줄(편집 없음, 값만 새 Key): `task2-result-server.test.ts`·`task2-result.test.tsx` 의 `key("02.grade_name")`·`key("02.result_art")`·`key("02.reading")`·`key("02.save_image")`·`key("02.redraw")` 호출 → 근거 R2. `02.share_box` 는 레지스트리 밖이라 앞 Key 그대로다 → 근거 R1·R8

### batch 3 고친 줄

- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:77` — `GRADE_OK = { grade: "daeun" }` 을 더했다 → 근거 R3·R4
- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:107~113` — `daeunWorld()`(대운 기록 1건)를 더했다. 흉 결과에는 본편 길이 없어 본편 길 이벤트는 길 단계 픽스처로 잰다 → 근거 R3·R4
- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:126~128` — `renderDaeun()` 을 더했다 → 근거 R3·R4
- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:131~134` — `expectNoIdentifiers` 가 단계 인자(기본 `junghyung`)를 받아 대운 글을 본다. (3)~(5) 호출은 그대로 → 근거 R3·R4
- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:170~178` — (2) 에 중흉 결과 화면을 따로 그려 `key("02.main_path")` 0개와 보임 뒤 `omikuji_saju_cta_view` 0건을 단언하고 정리(`cleanup`·기록 비우기)한 뒤 대운으로 넘어가게 했다 → 근거 R6·R4
- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:180~195` — (2) 본편 길 보기 시험이 대운 세계로 그리고 `02.saju_cta` 를 `02.main_path` 로 바꿨다. `toEqual` 은 `GRADE_OK` → 근거 R3·R4·R5
- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:239` — (5) `02.native_share` 를 `02.share_button` 으로 바꿨다(라벨 포함). 중흉 그대로 → 근거 R5
- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:254~262` — (6) 본편 길 누름 시험이 대운 세계·`02.main_path`·`GRADE_OK` 를 쓰고 `expectNoIdentifiers` 에 `"daeun"` 을 넘긴다 → 근거 R3·R4·R5
- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:302` — (7) 공유 시트 닫기 문맥의 `02.native_share` 를 `02.share_button` 으로 바꿨다(라벨 포함). 중흉 그대로 → 근거 R5
- `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:344~355` — (9) 동의 거부 시험이 대운 세계로 양성 대조·거부 문맥을 그리고 `02.saju_cta` 를 `02.main_path` 로 바꿨다(라벨 포함) → 근거 R3·R4·R5
- `test/acceptance/omikuji-draw-i3/task3-share.test.tsx:154` — 글자째 `ux.omikuji_draw_i5.02.save_status` 를 `key("02.save_status")` 로 바꿨다 → 근거 R1·R2·R7
- `test/acceptance/omikuji-draw-i3/task3-share.test.tsx:212·229·319` — `02.native_share` 를 `02.share_button` 으로 바꿨다(라벨 포함) → 근거 R5
- 도우미로 닫힌 줄(편집 없음, 값만 새 Key): 두 파일의 `key("02.save_image")`·`key("02.copy_link")` 호출 → 근거 R2

### batch 4 고친 줄

- `test/acceptance/omikuji-draw-i4/support/constants.ts:71~130` — `E2_KEY_HEAD`·`e2()` 를 더하고 `k4()` 가 레지스트리 02·03 요소 20개를 새 Key 로 내게 했다. 01 요소 12개와 합친 32개 밖이면 `e2()` 가 던진다. `o3`·`i2`·`old01` 은 그대로 → 근거 R1·R2
- `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts:202` — `o3("02.todo_line")` 을 `k4("02.today_task")` 로, 라벨도 `02.today_task 글` 로 바꿨다 → 근거 R5(`todo_line`→`today_task`)
- `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx:23` — import 에 `e2` 를 더했다 → 근거 R1
- `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx:143·146` — 글자째 `ux.omikuji_draw_i5.02.save_status` 를 `e2("02.save_status")` 로 바꿨다 → 근거 R1·R2·R7
- `test/acceptance/omikuji-draw-i4/env.test.ts:34` — import 에 `e2` 를 더했다 → 근거 R1
- `test/acceptance/omikuji-draw-i4/env.test.ts:214~221` — 도우미 값 고정 줄을 더했다. 워커가 새 `it` 로 썼던 것을 메인이 바로 위 `it` 안의 단언 줄로 옮겨 테스트 개수를 착수 지점과 같게 했다(아래 「메인 확인」). `k4("02.save_image")`·`k4("03.reading_summary")`·`e2("02.save_status")` 의 새 값, `k4("02.redraw_past")` 가 앞 Key 로 남는 것, `e2("02.redraw_past")` 가 던지는 것. 208~210 줄 세 기대값은 그대로 → 근거 R1·R2
- 도우미로 닫힌 줄(편집 없음, 값만 새 Key): `task1-result-server.test.ts` 의 `k4("02.grade_name")`·`k4("02.reading")`·`k4("02.result_art")` 등 호출, `task2-verses.test.ts:190·191` 의 `k4("03.reading_summary")` → 근거 R2. 부정 단언(`task1-result-server.test.ts:79·346` 의 `o3`, `task1-save-image.test.tsx:134` 의 `o3("02.save_image")`, `task2-verses.test.ts:192` 의 `i2`)은 옛 머리라 그대로다 → 근거 R6

### batch 5 고친 줄

- `test/acceptance/omikuji-draw-i4/task3-events.test.tsx:10` — 머리 주석의 본편 길 Key 설명을 새 Key 와 「본편 길은 대운에만 있다」 로 맞췄다 → 근거 R3·R5
- `test/acceptance/omikuji-draw-i4/task3-events.test.tsx:32` — import 에서 안 쓰게 된 `o3` 를 뺐다 → 근거 R5
- `test/acceptance/omikuji-draw-i4/task3-events.test.tsx:89` — `GRADE` 를 `{ grade: "daeun" }` 으로 바꿨다. 보기·누름 이벤트 단언은 하나도 지우지 않았다 → 근거 R3·R4
- `test/acceptance/omikuji-draw-i4/task3-events.test.tsx:161~167` — `pastWorld` 가 대운 기록을 기본으로 시드한다. 흉 대조용으로 `grade` 인자를 받는다(설명 줄도 맞춤) → 근거 R3·R4
- `test/acceptance/omikuji-draw-i4/task3-events.test.tsx:212~222` — (다) 에 중흉 대조를 더했다. 중흉 결과의 `k4("02.main_path")` 0개, `reveal` 뒤 `omikuji_saju_cta_view` 0건을 단언하고 `cleanup`·`restore` 로 비운 뒤 대운으로 넘어간다. 양성 대조로 저장 버튼 보기 이벤트 1건을 함께 본다 → 근거 R6·R4
- `test/acceptance/omikuji-draw-i4/task3-events.test.tsx:234` — (다) 의 본편 길 요소를 `k4("02.main_path")` 로 찾는다(라벨 포함). 대운 픽스처에서 보기·누름 이벤트를 잰다 → 근거 R3·R4·R5
- `test/acceptance/omikuji-draw-i4/task3-events.test.tsx:275` — (라) 의 본편 길 요소를 `k4("02.main_path")` 로 찾는다(라벨 포함). 대운 픽스처(`pastWorld` 기본값)를 쓴다 → 근거 R3·R4·R5
- `test/acceptance/omikuji-draw-i4/task3-events.test.tsx:293` — (마) 는 중흉 시드가 찾을 수 없음 화면만 보므로 그대로다 → 근거 R3

### batch 6 고친 줄

- `test/acceptance/omikuji-draw-i5/support/constants.ts:16·34` — i4 상수 파일에서 `E2_KEY_HEAD`·`e2` 를 다시 내보내는 목록에 더했다. 다른 값은 그대로 → 근거 R1·R2
- `test/acceptance/omikuji-draw-i5/task1-events.test.tsx:11` — 머리 주석의 Key 표기를 새 레지스트리 Key(`k4.02.*`)로 맞추고 레지스트리 밖 `o3.02.copy_manual_field` 는 앞 Key 라고 적었다 → 근거 R5·R8
- `test/acceptance/omikuji-draw-i5/task1-events.test.tsx:163~164` — `o3("02.copy_link")` 를 `k4("02.copy_link")` 로, `o3("02.native_share")` 를 `k4("02.share_button")` 으로 바꿨다. 165 줄 `o3("02.copy_manual_field")` 는 레지스트리 밖이라 그대로 → 근거 R1·R2·R5·R8
- `test/acceptance/omikuji-draw-i5/task1-events.test.tsx:226·242·268·277·432·434·502·503` — `one()` 라벨의 `o3.02.copy_link`·`o3.02.native_share` 를 `k4.02.copy_link`·`k4.02.share_button` 으로 맞췄다 → 근거 R5
- `test/acceptance/omikuji-draw-i5/task1-events.test.tsx:521` — `o3("02.saju_cta")` 를 `k4("02.main_path")` 로 바꿨다. 보기·누름 단언 픽스처는 이미 `daeun`(길 단계)이라 그대로다 → 근거 R3·R4·R5
- `test/acceptance/omikuji-draw-i5/task1-events.test.tsx:549·571·578` — 라벨의 `o3.02.saju_cta` 를 `k4.02.main_path` 로 맞췄다 → 근거 R5
- `test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx:20` — import 에 `e2` 를 더했다 → 근거 R1
- `test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx:61` — 글자째 `ST` 를 `e2("02.save_status")` 로 바꿨다. `OLD_ST`·133 줄 부정 단언은 그대로 → 근거 R1·R2·R7
- `test/acceptance/omikuji-draw-i5/env.test.ts:18` — import 에 `E2_KEY_HEAD`·`e2`·`k4` 를 더했다 → 근거 R1
- `test/acceptance/omikuji-draw-i5/env.test.ts:115·119~121` — Key 도우미 `it` 안에 `E2_KEY_HEAD`·`k4("02.save_image")`·`e2("02.save_status")` 의 새 값 단언 세 줄을 더하고 제목을 고쳤다. 118 줄 `k5` 값은 그대로 → 근거 R1·R2

### 메인 확인 (여섯 batch 뒤)

- i4 `env.test.ts` 의 새 `it` 를 없앴다. batch 4 워커가 도우미 값 고정을 새 `it` 하나로 썼고 메인이 그 단언 다섯 줄을 바로 위 `it` 안으로 옮겼다. 위 표 batch 4 행의 「새 케이스 1개」 는 이 옮김 전 기록이다. 옮긴 뒤 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2 --only test/acceptance/omikuji-draw-i4/env.test.ts` 끝 줄은 `GATE_PARTIAL_RESULT=green checks=1 sha=6c247dba files=1` 이다. 이 task 가 더하거나 뺀 `it` 는 0개다.
- V2 전체 한 번 돌리기: 2절의 시험 12개와 env 를 포함해 `test/acceptance/omikuji-draw-i2`·`i3`·`i4`·`i5`·`epic-20261119-i2` 의 시험 파일 46개를 래퍼 `--only` 46개로 한 번에 돌렸다. 끝 줄은 `GATE_PARTIAL_RESULT=green checks=1 sha=ba0d358e files=46` 이다(batch 3·5·6 변경이 작업트리에 있는 상태). `tc-011-ux-key-constants`·`tc-012-no-old-keys` 가 이 안에 있다. 착수 지점의 red 69건이 모두 닫혔다.
- V2 골든: 다시 뽑을 골든·스냅숏이 없다(A6).
- V3 대조: `git diff --name-only origin/feat/epic-20261119-i2-TASK-2` 가 시험 파일 17개를 냈고 모두 task 2절 목록 안이다. 2절 목록 가운데 `omikuji-draw-i3/task1-server.test.ts`·`omikuji-draw-i4/task2-verses.test.ts` 는 도우미 변경으로 닫혀 편집이 없다. 여기에 이 구현 문서가 더해진다.
- 전체 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2` 끝 줄은 `GATE_VERIFY_RESULT=green checks=5 sha=2f504ca0 tree=f7646dd3578d8f48b309d1f0b6959800104a2e5f tests=unset` 이다. 설치·비인수 시험·타입 검사·린트·빌드 다섯이 돌았다(`gate mode: full`).
- 줄 번호 밀림: 아래 리뷰 반영으로 i3 `task3-events.test.tsx` 의 175 줄 뒤가 두 줄씩 밀렸다. 「batch 3 고친 줄」 의 그 파일 줄 번호 가운데 180 이후는 지금 파일에서 두 줄 뒤다(180~195 는 182~197, 239 는 241, 254~262 는 256~264, 302 는 304, 344~355 는 346~357). 170~178 묶음은 170~180 이 됐다.
- 리뷰 반영: 사전 리뷰에 차단 소견은 없었다. 제안 하나를 받아 i3 `task3-events.test.tsx` (2) 의 중흉 대조에 양성 대조 한 줄(`omikuji_share_view` 1건)을 더했다. i4 (다) 와 같은 모양이고 보기 이벤트 0건 단언이 이벤트 대역이 죽어서 참이 되는 일을 막는다(근거 R4). 더한 뒤 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i2-TASK-2 --only test/acceptance/omikuji-draw-i3/task3-events.test.tsx` 가 green 이다.
- 계획 5절 (4) 와 task 2절의 겹침: 중흉 결과에서 본편 길을 찾던 두 시험(i3 task3-events (2), i4 task3-events (다))은 중흉 0개 단언(계획 5절 (4))과 대운 픽스처의 보기·누름 이벤트 단언(task 2절, ADR-0050 2.3)을 함께 둔다. 「판정 요약」 지금 판정할 것 (1) 이 그 까닭이다.

## N. Notes

- 착수 지점: 99cb5a15
- 지금 상태 측정(착수 지점에서 래퍼로 직접 돌림, `GATE_PARTIAL_RESULT=red`): 12개 파일에서 69건 red, env 4개(i2·i3·i4·i5)는 green, `epic-20261119-i2/tc-011`·`tc-012` 는 green. 파일별 red/전체: i2 task1-shared-page 7/24, i3 task1-server 2/9, i3 task2-result-server 16/16, i3 task2-result 8/8, i3 task3-events 7/8, i3 task3-share 8/9, i4 task1-result-server 5/5, i4 task1-save-image 1/1, i4 task2-verses 1/2, i4 task3-events 3/5, i5 task1-events 10/11, i5 task1-save-status 1/1. 실패 사유는 모두 옛 Key 로 요소를 못 찾는 것(`개수: expected [] to have a length of 1`, 단계 이름 `''`)이다.
- `tasks/TASK-3.md` 는 이 가지에 없고 epic worktree(`.worktrees/epic-epic-20261119-i2/.planning/epics/epic-20261119-i2/tasks/TASK-3.md`)에 있다. `input-docs` 경로는 epic 안의 경로를 그대로 적었다.
- 래퍼는 실패 출력의 끝 40줄만 보여 준다. 실패 testcase 이름이 모자라면 파일을 하나씩 돌린다.
