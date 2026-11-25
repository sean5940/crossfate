# TASK-0a 정본 사본

워커는 Product 를 읽지 못하므로 이 task 가 따르는 ADR-0050 해당 절과 값을 옮겼다.

- 원본: `product:decisions/adr/0050-close-launch-blockers.md` (입력 매니페스트 `git_blob` 4221c87ab42d3d436b2f9844470730b25fbfd982)
- 원본: `product:epics/epic-20261119-i2/ux/keys.md` (`git_blob` 264bc131d74a96fb35729bc5d297693d5d8fd70e)

## 1. 레지스트리 32개 (`EPIC_20261119_I2_KEYS`)

값은 `ux.epic_20261119_i2.<NN>.<element>` 다. 앞 증분 목록(`EPIC_20261119_KEYS`)과 화면·요소 이름이 같고 접두만 다르다.

- 01: remaining, sound_toggle, bucket, pulled_stick, gauge, shake_start, hold_draw, waiting_message, fail_message, retry_button, sold_out_message, last_result_link (12)
- 02: grade_name, result_art, ink_art, reading, today_task, save_image, save_status, share_button, copy_link, redraw, main_path, not_found_title, not_found_link (13)
- 03: shared_date, grade_name, ink_art, reading_summary, join_draw, not_found_title, not_found_link (7)

## 2. ADR-0050 6절 사본 (이 task 가 세우는 것만)

```text
apps/web/components/omikuji/ux-key.ts
  export function uxKeyE20261119I2<S extends EpicKeyScreen>(screen: S, element: EpicKeyElement<S>): string   // 'ux.epic_20261119_i2.<NN>.<element>'
  export const EPIC_20261119_I2_KEYS: readonly string[]   // 위 32개. 중복 없음

apps/web/components/omikuji/calm.ts
  export const CALM_WRAP: string          // 'min-w-0 break-keep [overflow-wrap:anywhere]'
  export const CALM_URL_LINE: string      // 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap'. 링크 상자 주소 한 줄에만
  export const CALM_CAPTURE_HOLDER: string   // 'pointer-events-none absolute left-0 top-0 h-0 w-0 overflow-hidden'. 저장 이미지 화면 밖 틀의 부모(aria-hidden)

apps/web/server/omikuji/grades.ts
  export function showsMainPath(grade: OmikujiGrade): boolean   // 스텁은 true. 구현은 HYUNG_GRADES 에 없으면 true

apps/web/components/omikuji/draw-stage.ts
  export function resultEffectsDue(prev: DrawStageState, next: DrawStageState, alreadyFired: boolean): boolean   // 스텁은 false. 구현은 next.stage === 'done' && prev.stage !== 'done' && !alreadyFired
```

스텁 규칙(ADR 6절 머리와 같다): 새 이름만 더하고 기존 값·함수는 바꾸지 않는다. 옛 `uxKeyE20261119`·`EPIC_20261119_KEYS`·`MOVED_UX_KEYS` 는 이 task 에서 지금 모양 그대로 둔다.

## 3. 확인 항목 (ADR-0050 N절 「첫 task 확인 항목」 사본)

앱 코드 쪽을 확인해 task N절에 적는다: 1 `SHAKE_TARGET_FACTOR`·확률표·`drawStageReducer` 머지본 값, 3 `OmikujiDrawPanel` 이 소리·진동·남은 횟수를 응답 시점에 부르는 줄의 위치와 개수, 4 소리·진동 켜기 상태를 읽는 방법과 진동 호출 자리, 5 옛→새 Key 짝의 머지본 실제 문자열, 6 사이트 공통 틀(머리·바닥)의 가격·구매 링크 유무, 7 문구 풀의 이름과 「오늘 해 볼 일」 칸 이름, 8 저장 이미지 화면 밖 틀 요소와 링크 상자 주소 줄 요소, 9 main 의 CIC-0002 리포트 단계(`ultra-acceptance-report` 업로드) 유무.
