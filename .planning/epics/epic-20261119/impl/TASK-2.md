<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-21
last-reviewed: 2026-11-21
status: draft
epic-key: epic-20261119
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 세 화면 겉모습·결과/공유 화면 Key·이벤트 규격 통합

## 판정 요약

- 만드는 것: `globals.css` 의 `@theme` 에 `--radius-calm: 8px` 를 더하고 `data-calm="true"` 가 있는 문서에서만 바탕 빛을 끈다. `calm.ts` 세 상수를 DESIGN.md 값으로 채우고 세 화면 컴포넌트가 그 상수를 쓴다. 결과·공유 화면 Key 스물(옛 Key 짝 열아홉, 새 Key `shared_date` 하나)을 레지스트리 값으로 옮긴다. 게이트 시험 둘을 새 파일 `omikuji-epic-20261119-keys.test.ts` 에 둔다.
- 지금 판정할 것(task·context 와 다르게 가는 곳):
  1. V6 와 범위가 부딪친다. V6 은 `apps/web/components`·`apps/web/app` 아래 바뀐 파일을 `components/omikuji/` 와 세 라우트 파일로만 한정한다. 그런데 테마 토큰과 바탕 빛 끄기는 `apps/web/app/globals.css` 를 고쳐야 한다. 이 파일은 V6 경로 안에 있고 허용 목록 밖이다. 이 문서는 `globals.css` 를 V6 허용 목록에 넣어 읽는다. 근거는 셋이다. (가) task 2절과 context 1절이 「테마 파일의 토큰 하나」와 「바탕 빛을 끄는 CSS」를 범위로 적었다. (나) Tailwind 4 라 `tailwind.config.*` 가 없고 토큰은 `globals.css` 의 `@theme` 에 둔다. TC-001 도 `globals.css` 를 테마 파일 후보로 받는다(`tc-001-calm-source.test.ts:36-39`). (다) 바탕 빛은 `globals.css:58-67` 의 `body` 배경이다. 라우트 파일 안에서는 `body` 배경을 끌 수 없다. `globals.css` diff 는 `@theme` 한 줄과 `body:has([data-calm="true"])` 규칙 하나로 한정하고 6절에 diff 를 옮긴다.
  2. task 2절의 테마 파일 `apps/web/tailwind.config.*` 는 없다(Glob 0건). 새로 만들지 않는다. `globals.css` 의 `@theme` 에 둔다.
  3. 결과 라우트의 `data-calm="true"` 는 `resolveOmikujiResultPage` 가 `<OmikujiResult … data-calm="true" />` 로 props 에 실어 넘기고 `OmikujiResult` 가 루트 `main` 에 붙인다. 반환 요소를 `div` 로 감싸지 않는다. 감싸면 게이트 시험 `apps/web/app/__tests__/omikuji-result-route.test.ts` 의 `element.type` 단언(:76·:96·:145)이 깨진다(batch 1 에서 :145 가 red 로 드러나 batch 2 에서 이 꼴로 바꿨다). TC-001 은 라우트 소스 글자만 보고 TC-002 는 결과 화면의 `data-calm` 을 보지 않는다.
  4. `omikuji moved keys leave no old strings` 는 지금 `omikuji-i5.test.ts:45-64` 에 있다. 새 파일로 옮기고 i5 파일에서는 지운다. 두 파일에 같은 이름을 두면 V2 명령이 어느 쪽을 보는지 흐려진다. 훑는 범위는 그대로 둔다(`apps/web` 은 시험 파일 포함, V2 문구보다 넓다).
  5. 404 화면 두 컴포넌트(`OmikujiResultNotFound`·`OmikujiShareNotFound`)의 `main` 에도 `data-calm="true"` 를 단다. 404 는 `notFound()` 가 `not-found.tsx` 를 그려 라우트 틀을 거치지 않는다. 화면 명세 `empty` 상태가 세 화면의 일부라 바탕 빛을 함께 끈다. 두 컴포넌트는 `components/omikuji/` 안이라 V6 안이다.
- 남은 위험: (1) 옛 Key 로 결과·공유 화면을 찾는 앞 증분 QA 인수 시험 후보가 21파일이다(Grep 기준). QA 소유라 고치지 않는다. 실제 red 수는 batch 4 뒤 실행해 6절에 적는다. (2) `body:has()` 를 못 읽는 브라우저(Firefox 121 미만)에서는 세 화면에 바탕 빛이 남는다. 다른 화면은 어느 브라우저에서도 바뀌지 않는다. (3) 소스 훑기 시험은 글자 그대로만 찾는다. `uxKeyI4("02", "grade_name")` 같은 호출 꼴은 못 잡아 batch 마다 Grep 으로 따로 본다(5절). (4) V7 측정 값(가로 넘침·대비)은 S5 가 잰다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V6 허용 목록에 `apps/web/app/globals.css` 를 넣어 읽는다(판정 1) | 승인자(task V6 문구와 2절 범위가 어긋난다) | 승인하면 그대로 간다. 거절하면 바탕 빛 끄기와 `rounded-calm` 토큰을 할 자리가 없어 task 를 다시 써야 한다(멈춤 조건) |
| 옛 결과·공유 Key 를 찾는 앞 증분 QA 인수 시험이 red 가 된다(후보 21파일, 5절 목록) | 앞 증분 TC 소유 QA | 이 task 는 고치지 않고 PR 발견 목록과 시험 수정 요청에 적는다. QA 가 Key 를 새 값으로 바꾼다 |

## 1. 가정·전제

- A1: 새 화면·뷰가 아니라 있는 세 화면의 겉모습과 Key 를 바꾼다. 컨테이너 대안 판정은 해당 없다. 결함 수정 task 가 아니라 근본 원인 표를 뺀다.
- A2: 문구(`copy.ts`)·연출(`draw-stage.ts`·`PullBucket.tsx`)·이벤트(`trackEvent` 호출과 매개변수)·`components/ui.ts` 는 고치지 않는다. 세 화면이 `ui.ts` 의 `card`·`buttonPrimary` 를 import 하던 곳은 `calm.ts` 상수와 이 파일 안 클래스로 바꾼다.
- A3: Tailwind 4 기본 반경 값을 쓴다. `rounded-xs` 2px(화선지 판·낙관), `rounded-sm` 4px(게이지·기다림 점), `rounded-calm` 8px(컨트롤·링크 상자·실패 안내)다. 높이 52 는 `min-h-13`, 44 는 `min-h-11` 이다. `rounded-xs` 가 빌드 CSS 에 없으면 `rounded-[2px]` 로 바꾸고 6절에 적는다.
- A4: DESIGN.md 사본(brief 4.5)에 값이 없는 것은 지금 값을 둔다. 예를 들면 「오늘 해 볼 일」의 글자 굵기, 남은 횟수 줄 굵기, `denied_notice` 바탕이다. 새 색은 쓰지 않고 `var(--color-*)` 토큰만 쓴다.
- A5: 앞 증분 시험이 기대는 클래스는 남긴다. 소리 토글의 `px-4`·1px 테두리·켜짐과 꺼짐의 같은 너비 클래스(`omikuji-draw-i5/task2-sound.test.tsx:169-173`)가 그 예다. 수묵화 틀의 `aspect-[2/1] w-full`(`omikuji-result.test.tsx:133-134`, `omikuji-draw-i4/task1-result-server.test.ts:290-295`)도 남긴다.
- A6: 이 세 화면에는 렌더 HTML 골든이 없다(`{test,integration_test}/acceptance/{omikuji*,epic-20261119}/**/__golden__/**` Glob 0건). 그래서 골든을 다시 뽑지 않는다.

### 옛 Key → 새 Key 짝 (머지본 3060e040 에서 확인)

새 Key 는 `uxKeyE20261119(화면, 요소)` 로 단다. `MOVED_SCREEN_02_03` 의 `from` 은 `["ux.omikuji_draw_i4", "02", "grade_name"].join(".")` 꼴 조각 이어 붙이기로 쓴다.

| # | 옛 Key(완성 문자열) | 새 요소 | 자리 |
|---|---|---|---|
| 1 | `ux.omikuji_draw_i4.02.grade_name` | `02.grade_name` | `OmikujiResult.tsx:54` |
| 2 | `ux.omikuji_draw_i4.02.result_art` | `02.result_art` | `OmikujiResult.tsx:57` |
| 3 | `ux.omikuji_draw_i4.02.ink_art` | `02.ink_art` | `OmikujiResult.tsx:75` |
| 4 | `ux.omikuji_draw_i4.02.reading` | `02.reading` | `OmikujiResult.tsx:83` |
| 5 | `ux.omikuji_draw_i3.02.todo_line` | `02.today_task` | `OmikujiResult.tsx:86` |
| 6 | `ux.omikuji_draw_i4.02.redraw` | `02.redraw` | `OmikujiResult.tsx:96` |
| 7 | `ux.omikuji_draw_i3.02.saju_cta` | `02.main_path` | `OmikujiSajuCta.tsx:40` |
| 8 | `ux.omikuji_draw_i4.02.save_image` | `02.save_image` | `OmikujiSaveButton.tsx:74` |
| 9 | `ux.omikuji_draw_i5.02.save_status` | `02.save_status` | `OmikujiSaveButton.tsx:84` |
| 10 | `ux.omikuji_draw_i3.02.native_share` | `02.share_button` | `OmikujiShareBox.tsx:99` |
| 11 | `ux.omikuji_draw_i3.02.copy_link` | `02.copy_link` | `OmikujiShareBox.tsx:102` |
| 12 | `ux.omikuji_draw_i4.02.not_found_title` | `02.not_found_title` | `OmikujiResultNotFound.tsx:22` |
| 13 | `ux.omikuji_draw_i4.02.not_found_link` | `02.not_found_link` | `OmikujiResultNotFound.tsx:28` |
| 14 | `ux.omikuji_draw_i2.03.grade_name` | `03.grade_name` | `OmikujiShared.tsx:35` |
| 15 | `ux.omikuji_draw_i2.03.ink_art` | `03.ink_art` | `OmikujiShared.tsx:40` |
| 16 | `ux.omikuji_draw_i4.03.reading_summary` | `03.reading_summary` | `OmikujiShared.tsx:53` |
| 17 | `ux.omikuji_draw_i2.03.try_draw` | `03.join_draw` | `OmikujiShared.tsx:58` |
| 18 | `ux.omikuji_draw_i2.03.not_found_title` | `03.not_found_title` | `OmikujiShareNotFound.tsx:19` |
| 19 | `ux.omikuji_draw_i2.03.not_found_link` | `03.not_found_link` | `OmikujiShareNotFound.tsx:25` |
| - | (옛 Key 없음) | `03.shared_date` | `OmikujiShared.tsx:34` 날짜 줄에 새로 단다. 짝에 넣지 않는다 |

옛 Key 를 그대로 두는 요소: 결과 `sijo_chojang`·`sijo_jungjang`·`sijo_jongjang`(i3, `share-image.ts:21` 선택자가 읽는다), `redraw_past`(i4), `not_found_message`(i3), `share_box`·`share_url`·`copy_manual_note`·`copy_manual_field`(i3). 공유 `result_art`·`sijo_*`·`not_found_message`(i2). 공유 화면 `result_art` 는 레지스트리 03 에 없다.

## 2. 영향 파일

실재는 Read·Grep·Glob 으로 확인했다(qmd 연결 실패, graphify `graph.json` 없음).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/globals.css` | 수정 | `@theme` 에 `--radius-calm: 8px;`(:10-29 안), `body` 규칙(:58-67) 바로 아래 `body:has([data-calm="true"]) { background: var(--color-ink); }` 하나 | read |
| `apps/web/components/omikuji/calm.ts` | 수정 | 세 상수를 DESIGN.md 값으로(3절 B1 값) | read |
| `apps/web/app/[locale]/omikuji/page.tsx` | 수정 | `main`(:62)에 `data-calm="true"`·`min-w-0`, 제목(:67) 28px 400, 소개(:70) 14px 행간 1.6 | read |
| `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx` | 수정 | `resolveOmikujiResultPage` 의 `found` 요소를 `<OmikujiResult … data-calm="true" />` 로 낸다(표지를 props 로 넘긴다). 기본 export 는 그대로 | read |
| `apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx` | 수정 | `main`(:58)에 `data-calm="true"`·`min-w-0` | read |
| `apps/web/components/omikuji/OmikujiResult.tsx` | 수정 | Key 1~6, `card`·`buttonOutline` 걷기, 제목 32px 400, 판 반경 2, 낙관 40px, 풀이 행간 1.8, 「오늘 해 볼 일」 위아래 line, 다시 뽑기 `CALM_OUTLINE`, `main` 에 `min-w-0`. 선택 props `"data-calm"?: "true"` 를 더해 루트 `main` 에 그대로 붙인다(판정 3) | read |
| `apps/web/components/omikuji/OmikujiSajuCta.tsx` | 수정 | Key 7(겉모습은 entry-link 그대로) | read |
| `apps/web/components/omikuji/OmikujiResultNotFound.tsx` | 수정 | Key 12·13, `main` 에 `data-calm="true"`·`min-w-0`, 제목 28px 400, 버튼 `CALM_PRIMARY` | read |
| `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` | 수정 | `KEY`(:28-29)를 새 Key 로, 조회 이름 `todo_line`→`today_task`(:114), `saju_cta`→`main_path`(:115,:204,:213). 단언 불변 | read |
| `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx` | 수정 | `KEY`(:17)를 새 Key 로(`not_found_message` 는 i3 그대로). 단언 불변 | read |
| `apps/web/components/omikuji/OmikujiSaveButton.tsx` | 수정 | Key 8·9, 버튼 `CALM_PRIMARY`(:77) | read |
| `apps/web/components/omikuji/OmikujiShareBox.tsx` | 수정 | Key 10·11, 링크 상자 반경 8·card 바탕(:93), 버튼 `CALM_OUTLINE`(:35-36) | read |
| `apps/web/components/omikuji/OmikujiShared.tsx` | 수정 | Key 14~17·`shared_date`, 제목 32px 400, 판 반경 2, 낙관 40px, 요약 행간 1.8, 「나도 뽑아 보기」 `CALM_PRIMARY` | read |
| `apps/web/components/omikuji/OmikujiShareNotFound.tsx` | 수정 | Key 18·19, `main` 에 `data-calm="true"`·`min-w-0`, 제목 28px 400, 버튼 `CALM_PRIMARY` | read |
| `apps/web/components/omikuji/__tests__/shared-view.test.tsx` | 수정 | `keyed`(:35-38)를 새 Key 로, `try_draw`→`join_draw`(:51). 단언 불변 | read |
| `apps/web/components/omikuji/OmikujiDrawPanel.tsx` | 수정 | 클래스만. `card`·`buttonPrimary` import(:20)와 `buttonOutline`(:64-65) 걷기, 판 상자 없이 한 열(:229), 게이지 높이 8(:264), 점(:297), 실패 안내 상자(:306), 대체 조작 위 line(:318) | read |
| `apps/web/components/omikuji/SoundToggle.tsx` | 수정 | `base`(:23-24)를 `CALM_TOGGLE` 로. `px-4`·1px 테두리 유지 | read |
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `MOVED_SCREEN_02_03`(:87)에 짝 열아홉 | read |
| `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-keys.test.ts` | 신규 | `omikuji epic keys unique`, `omikuji moved keys leave no old strings`(i5 파일에서 옮김) | read |
| `apps/web/server/omikuji/__tests__/omikuji-i5.test.ts` | 수정 | :45-64 describe 와 그것만 쓰던 import(:7-9,:13, `SELF`·`REPO_ROOT`·`SKIP_DIRS`·`SOURCE_EXT`·`sourceFiles`) 지우기. 머리 주석에 옮긴 곳 한 줄 | read |
| `apps/web/test-support/__tests__/omikuji-i5-exports.test.ts` | 수정 | `to` 목록(:13-18) 넷→스물셋. :10·:15 의 글자 `ux.omikuji_draw_i5.02.save_status` 를 조각 이어 붙이기로(짝 9 가 잡는다) | read |
| `apps/web/server/omikuji/__tests__/omikuji-i2.test.ts` | 수정 | :179 기대 글자 `ux.omikuji_draw_i2.03.try_draw` 를 조각 이어 붙이기로(짝 17 이 잡는다). 단언 값 불변 | read |

**손대지 말 것**: `test/acceptance/**`·`integration_test/acceptance/**` 전체(QA 소유). `apps/web/components/ui.ts`·`copy.ts`·`draw-stage.ts`·`PullBucket.tsx`·`share-image.ts`. 결과·공유 라우트의 `not-found.tsx` 두 파일(컴포넌트가 `data-calm` 을 단다). `apps/web/app/__tests__/omikuji-result-route.test.ts`(판정 3 으로 그대로 green).

## 3. Commit 로드맵

게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` 하나다. batch 중간에는 `--only <시험 파일>` 을 붙인다. 인수 시험은 래퍼 게이트가 안 돌아 `--only test/acceptance/epic-20261119/<파일>` 로 본다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 테마 토큰·차분한 상수·세 라우트 틀과 바탕 빛 끄기 | `globals.css`, `calm.ts`, 세 라우트 `page.tsx` | `--only tc-001-calm-source.test.ts`: (3)(5) green, (4) 상수 몫 green, (4) `rounded-full` 은 B2~B5 뒤. `--only apps/web/app/__tests__/omikuji-result-route.test.ts`·`omikuji-page-client-props.test.ts` green |
| 2 | 결과 화면 본문 Key·겉모습 | `OmikujiResult.tsx`, `OmikujiSajuCta.tsx`, `OmikujiResultNotFound.tsx`, `omikuji-result.test.tsx`, `omikuji-result-not-found.test.tsx` | `--only` 두 단위 시험, TC-015·TC-017 green |
| 3 | 결과 화면 저장·링크 상자 Key·겉모습 | `OmikujiSaveButton.tsx`, `OmikujiShareBox.tsx` | TC-014·TC-016 green, TC-002 (2) green |
| 4 | 공유 화면 Key·겉모습 | `OmikujiShared.tsx`, `OmikujiShareNotFound.tsx`, `shared-view.test.tsx` | `--only shared-view.test.tsx`, TC-002 (3) green(TC-002 전체 green) |
| 5 | 뽑기 화면 클래스를 차분한 상수로 | `OmikujiDrawPanel.tsx`, `SoundToggle.tsx` | `--only draw-panel-sound-slot.test.tsx`·`draw-panel-stage.test.tsx`·`sound-toggle.test.tsx`, TC-001 전체 green, V5 grep 0건, TC-005·006·009~012 그대로 green |
| 6 | 옮긴 짝 등록과 필수 게이트 시험 둘 | `ux-key.ts`, `omikuji-epic-20261119-keys.test.ts`(신규), `omikuji-i5.test.ts`, `omikuji-i5-exports.test.ts`, `omikuji-i2.test.ts` | V2 명령, 래퍼 전체 `GATE_VERIFY_RESULT=green`, V4 `ui_lint`, V6 diff, 인수 시험 `test/acceptance/epic-20261119` 전체 |

결함 종류 다섯 판정: B1~B5 는 클래스·Key 문자열만 바꾼다. 경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정을 새로 쓰지 않아 새 단위 시험을 두지 않는다. 화면이 레지스트리 Key 로 그려지는지는 QA 인수 시험(TC-002·014~017)이 본다. B6 은 V2 가 정한 필수 게이트 시험 파일을 포함 파일에 둔다. 위젯과 그 배치는 같은 batch 에 있다(B2~B5 모두 컴포넌트와 그 Key 를 함께 바꾼다).

batch 상세(구현자가 따를 값):

- B1 `calm.ts`(색은 토큰만, `rounded-full`·`w-[..px]` 없음):
  - `CALM_PRIMARY`: `flex min-h-13 touch-manipulation items-center justify-center rounded-calm bg-[var(--color-gold)] px-5 text-[17px] font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98] motion-reduce:transition-none disabled:bg-[var(--color-ink-soft)] disabled:text-[var(--color-muted)] aria-disabled:bg-[var(--color-ink-soft)] aria-disabled:text-[var(--color-muted)]`
  - `CALM_OUTLINE`: `flex min-h-11 touch-manipulation items-center justify-center rounded-calm border border-[var(--color-border)] bg-[var(--color-card)] px-4 text-sm font-semibold text-[var(--color-text)]` 에 PRIMARY 와 같은 눌림·disabled 꼴을 붙인다. 글자가 gold 가 아니라 text 다(DESIGN.md 「text 글자」).
  - `CALM_TOGGLE`: `inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-2 whitespace-nowrap rounded-calm border px-4 text-sm font-bold text-[var(--color-text)]`. 테두리 색·바탕은 `SoundToggle` 의 `OFF_STYLE`·`ON_STYLE` 이 붙인다. 굵기 클래스는 넣지 않는다.
  - 머리 주석의 「겉모습은 구현 task 가 다듬는다」를 지우고 DESIGN.md 「뽑기 화면의 차분한 판」 출처로 바꾼다.
- B1 `globals.css`: `@theme` 의 `--font-body` 줄 아래에 `--radius-calm: 8px;` 를 둔다. TC-001 (5)는 `calm` 줄 이웃에 `8px` 와 `radius` 가 있는지 본다. `body:has([data-calm="true"])` 규칙은 `background` 만 바꾼다(`min-height`·`padding-bottom` 은 그대로). 주석 한 줄로 UXDR-0039 출처를 단다. 색 리터럴을 새로 쓰지 않는다.
- B1 라우트: 세 파일에 글자 `data-calm="true"` 가 그대로 들어가야 한다(TC-001 은 소스를 정규식으로 센다). JSX 속성은 `data-calm="true"` 로 쓰고 `{...}` 로 만들지 않는다. 뽑기 제목은 `mt-4 break-keep font-display text-[28px] font-normal leading-tight`, 소개는 `mt-3 text-sm leading-[1.6] text-[var(--color-muted)]` 이다.
- B2 `OmikujiResult.tsx`:
  - `key`(i3)는 `sijo_*` 에만 남기고 `keyI4` 는 `redraw_past` 에만 남긴다. 나머지는 `uxKeyE20261119("02", …)` 로 단다.
  - 제목 `font-display text-[32px] font-normal leading-tight`. 판은 `rounded-xs border border-[var(--color-line)] bg-[var(--color-card)] overflow-hidden` 이고 안 여백은 위 20·좌우 20·아래 16 이다. 낙관은 `size-10 rounded-xs … text-sm` 이다.
  - 풀이는 `leading-[1.8]` 이다. 「오늘 해 볼 일」은 `mt-4 border-y border-[var(--color-line)] py-3` 를 더하고 굵기는 그대로 둔다. 다시 뽑기 두 링크는 `${CALM_OUTLINE} mt-8 w-full break-keep` 이다.
  - `card` import 와 `buttonOutline` 상수를 지운다.
- B2 `OmikujiResultNotFound.tsx`: `main` 에 `data-calm="true"` 를 단다. 제목은 `text-[28px] font-normal`, 링크는 `${CALM_PRIMARY} mt-8 w-full break-keep` 이다. `buttonPrimary` import 를 지운다.
- B2 단위 시험 이름 바꾸기: `omikuji-result.test.tsx` 의 `KEY` 는 레지스트리 요소면 `uxKeyE20261119("02", …)`, `sijo_*` 면 i3, `redraw_past` 면 i4 를 낸다. 조회 이름 `todo_line`·`saju_cta` 를 새 이름으로 바꾸고 기대값·단언 수는 그대로 둔다.
- B3 저장 버튼은 `${CALM_PRIMARY} w-full break-keep` 이다. 글자색이 card 에서 ink 로 바뀐다(DESIGN.md ink/gold 4.91). `aria-disabled:opacity-60` 는 상수의 `aria-disabled:` 꼴로 대신한다. 링크 상자는 `flex flex-col gap-3 rounded-calm border border-[var(--color-line)] bg-[var(--color-card)] p-4` 이다. 두 버튼은 `${CALM_OUTLINE} flex-1 break-keep` 이다. `textarea` 의 `rounded-md`(6)는 부모 8 을 넘지 않아 그대로 둔다.
- B4 `OmikujiShared.tsx`:
  - 날짜 `<p>` 에 `data-ux-key={uxKeyE20261119("03", "shared_date")}` 를 단다.
  - 제목·판·낙관·요약은 B2 와 같은 값이다. 판 안 여백은 `px-5 pb-4 pt-3` 그대로다.
  - 「나도 뽑아 보기」는 `${CALM_PRIMARY} mt-3 w-full break-keep` 이다. `buttonPrimary`·`card` import 를 지운다. `uxKeyI4` import 도 지운다.
- B4 `OmikujiShareNotFound.tsx` 는 B2 의 NotFound 와 같은 꼴로 바꾼다.
- B5 `OmikujiDrawPanel.tsx`:
  - `section` 은 `flex min-w-0 flex-col gap-4` 로 둔다(상자 없음). 대체 조작 안내 `alt_hint` 에 `border-t border-[var(--color-line)] pt-4` 를 더한다(새 감싸기 요소 없음).
  - 게이지는 `h-2 w-full overflow-hidden rounded-sm border border-[var(--color-border)] bg-[var(--color-card)]` 이다. 채움(:266)은 그대로 둔다.
  - 기다림 점은 `rounded-full`→`rounded-sm` 이다. `denied_notice` 는 `rounded-xl`→`rounded-calm` 이다.
  - `fail_message` 는 `flex gap-2 rounded-calm border border-[var(--color-split)] bg-[var(--color-card)] p-3 text-sm leading-relaxed` 이고 굵기는 그대로 둔다.
  - 주 버튼(`shake_start`·`retry_button`·`last_result_link`·센서 없는 `hold_draw`)은 `${CALM_PRIMARY} w-full break-keep` 이다. 센서 있는 `hold_draw` 는 `${CALM_OUTLINE} w-full break-keep` 이다. `holdGuard` 는 그대로 둔다.
  - Key·효과·핸들러·`unlockIfOn()` 줄은 건드리지 않는다.
- B5 `SoundToggle.tsx` 는 `base` 를 `CALM_TOGGLE` 로 바꾼다. `OFF_STYLE`·`ON_STYLE` 은 그대로 둔다. 머리 주석의 「반경 6」을 「반경 8(rounded-calm)」로 고친다.
- B6 `MOVED_SCREEN_02_03` 은 1절 표 1~19 순서대로 쓴다. 예: `{ from: ["ux.omikuji_draw_i3", "02", "todo_line"].join("."), to: uxKeyE20261119("02", "today_task") }`.
- B6 새 시험 파일:
  - `omikuji epic keys unique`: `EPIC_20261119_KEYS` 길이 32·`new Set` 크기 32·모두 `ux.epic_20261119.` 로 시작함을 본다. 화면별 개수 12·13·7 과 `MOVED_SCREEN_02_03` 의 `to` 열아홉이 모두 레지스트리 안이고 서로 다름도 본다.
  - `omikuji moved keys leave no old strings`: i5 파일 본문을 그대로 옮긴다. `REPO_ROOT` 는 같은 깊이라 `../../../../../` 그대로다.
- B6 `omikuji-i5-exports.test.ts` 의 기대 `to` 목록 앞 넷은 그대로다. 둘째는 `uxKeyI5("02", "save_status")` 호출로 쓴다. 뒤에 `MOVED_SCREEN_02_03` 열아홉의 `to` 를 글자째 붙인다. 새 Key 글자는 `from` 이 아니라 걸리지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 5 | integration | `test/acceptance/epic-20261119/tc-001-calm-source.test.ts`: 고정 폭 0, 색 리터럴 0, 세 라우트 `data-calm="true"`, 상수 셋, `rounded-full` 0, `globals.css` 의 calm 8px | `corepack pnpm test test/acceptance/epic-20261119` 에서 TC-001·002·013·014·015·016·017 이 green 이고 TC-004~012 도 그대로 green 이다(게이트 층: integration·widget). |
| V1 | 2, 3, 4 | widget | `tc-002-keys-render.test.tsx`(세 화면 레지스트리 Key·영상 0·인라인 px 너비 0·`role="alert"` 0), `tc-014-share-events.test.tsx`(B3), `tc-015-saju-cta.test.tsx`(B2), `tc-016-event-privacy.test.tsx`(B3), `tc-017-hyung-result.test.tsx`(B2), `tc-013-page-view.test.tsx`(baseline green 유지) | 같은 문구(위 행). |
| V1 | 6 | widget | `test/acceptance/epic-20261119` 전체를 한 번 돌려 TC-004~012 green 유지(B5 클래스 변경 회귀) | 같은 문구(위 행). |
| V2 | 6 | unit | `omikuji-epic-20261119-keys.test.ts`: 레지스트리 32·중복 0·접두, `MOVED_UX_KEYS` 의 `from` 마다 `apps/web` 소스 0건(이 에픽 짝), 앞 증분 짝은 `apps/web`·`test`·`integration_test` 0건 | `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-keys.test.ts` 에서 `omikuji epic keys unique`·`omikuji moved keys leave no old strings` 가 green 이다(게이트 층: unit). 두 번째 시험은 `MOVED_UX_KEYS` 의 모든 `from` 이 `apps/web` 소스(시험 파일 제외)에 0건임을 본다. |
| V3 | 6(매 batch 확인) | static | 래퍼 전체(test·typecheck·lint·build). 마지막 줄 `GATE_VERIFY_RESULT=green` | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static). |
| V4 | 5, 6 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 task 가 고친 파일의 위반 0, 그 밖 파일의 기존 위반은 6절 발견 목록 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 0건이다(`ai_tell_hex`·`raw_color`·`design_color_drift` 포함. 이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적는다). |
| V5 | 5 | static | `grep -rnE "rounded-full\|w-\[[0-9.]+px\]" apps/web/components/omikuji --include=*.tsx --include=calm.ts` 0건(B2·B3·B5 가 `OmikujiResult`·`OmikujiShareBox`·`OmikujiSaveButton`·`OmikujiDrawPanel` 의 `rounded-full` 을 걷는다) | `grep -rnE "rounded-full\|w-\[[0-9.]+px\]" apps/web/components/omikuji --include=*.tsx --include=calm.ts` 가 0건이다(알약 모양·px 고정 폭 없음). |
| V6 | 6 | static | `git diff --stat origin/epic/epic-20261119 -- apps/web/components apps/web/app` 의 파일이 `components/omikuji/`·세 라우트·`app/globals.css`(판정 1) 뿐. `git diff origin/epic/epic-20261119 -- apps/web/app/globals.css` 가 `@theme` 한 줄과 `body:has` 규칙 하나뿐 | `git diff --stat epic/epic-20261119 -- apps/web/components apps/web/app` 의 변경 파일이 `components/omikuji/` 와 세 라우트 파일 아래에만 있다(세 화면 밖 겉모습 변경 없음). |
| V7 | 1~5 | static | `grep -rnE "\bw-\[[0-9.]+px\]\|\b(min\|max)-w-\[[0-9.]+px\]" apps/web/components/omikuji` 0건, 세 화면 바깥 틀(`main`·결과 라우트 `div`)에 `min-w-0` 과 `max-w-md`(최대 폭이 부모 폭을 넘지 않음), TC-001 (2) 색 리터럴 0 | V7: S5 에서 폭 375·1280 가로 넘침 0(`scrollWidth <= innerWidth`)과 본문 대비 4.5:1 이상을 `scripts/sdlc/web/measure.mjs` 가 잰다. 이 task 는 코드 구조 조건(고정 폭 없음, 틀 `min-w-0`·`max-w-full`, 토큰 색만)만 지키고 측정 값은 S5 판정에 맡긴다(jsdom 이 재지 못한다). |
| V7 | - | out-of-scope | 측정 값(가로 넘침·대비)은 task V7 이 S5 판정에 맡겼다. jsdom 이 재지 못한다 | 같은 문구(위 행). |

V1 은 래퍼 게이트(acceptance 제외)가 안 돌아 `--only` 로 `test/acceptance/epic-20261119/` 의 일곱 파일(001·002·013~017)과 TC-004~012 일곱 파일을 준다.

TC 별 green 시점(지금 red 여섯: 001·002·014·015·016·017, TC-013 은 baseline green):

| TC | 지금 red 원인 | green 이 되는 batch |
|---|---|---|
| 001 | `data-calm` 0·calm 8px 토큰 없음·`rounded-full` 남음 | B5(B1 이 (3)(5), B2·B3·B5 가 `rounded-full`) |
| 002 | 화면 02·03 레지스트리 Key 0개 | B4((2)는 B3, (3)은 B4) |
| 014 | `save_image`·`share_button`·`copy_link`·`save_status` 새 Key 없음 | B3 |
| 015 | `main_path` 없음 | B2 |
| 016 | 결과 화면 버튼 새 Key 없음 | B3 |
| 017 | `today_task`·`reading`·`main_path`·`grade_name` 없음 | B2 |

verification_commands:

- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` (B6 뒤 마지막 한 번, `~` 는 글자 그대로)
- batch 중간: 같은 래퍼에 `--only <시험 파일>`
- V4·V5·V6·V7 은 래퍼가 못 보는 줄이라 위 시나리오의 `grep`·`git diff`·`ui_lint` 를 따로 돌려 6절에 적는다

## 5. 리스크·트레이드오프

- 리스크 1(V6 문구): 판정 1 이 거절되면 바탕 빛 끄기와 `rounded-calm` 토큰을 둘 자리가 없다. `main` 전체 화면 덮개는 머리·바닥 글을 가리고 공통 `layout.tsx` 는 V6·2절이 막는다. 그래서 승인 없이는 멈춤 조건이다.
- 리스크 2(QA 소유 인수 시험): 옛 결과·공유 Key 를 글자나 조각으로 가진 앞 증분 시험 후보(Grep, 파일 21):
  - `test/acceptance/omikuji-draw-i2/`: `env.test.ts`, `task1-shared-page.test.ts`
  - `omikuji-draw-i3/`: `env.test.ts`, `support/constants.ts`, `task1-server.test.ts`, `task2-draw-panel.test.tsx`, `task2-result-server.test.ts`, `task2-result.test.tsx`, `task3-events.test.tsx`, `task3-share.test.tsx`
  - `omikuji-draw-i4/`: `env.test.ts`, `support/constants.ts`, `task1-result-server.test.ts`, `task1-save-image.test.tsx`, `task2-verses.test.ts`, `task3-events.test.tsx`
  - `omikuji-draw-i5/`: `env.test.ts`, `support/constants.ts`, `task1-events.test.tsx`, `task1-save-status.test.tsx`
  - `integration_test/acceptance/omikuji-draw/support/constants.ts`(:104·:109·:112 의 `todo_line`·`native_share`·`saju_cta`)
  - Grep 은 요소 이름으로 걸러 거짓 일치가 섞인다. B4 뒤 여섯 디렉터리를 `--only` 로 돌려 red 파일과 testcase 수를 6절 결정 기록에 적는다. 이 시험들은 `apps/web` 밖이라 소스 훑기 시험(이 에픽 짝은 `apps/web` 만)을 막지 않는다.
- 리스크 3(소스 훑기의 빈틈): `MOVED_UX_KEYS` 검사는 완성 문자열만 찾는다. 컴포넌트는 `uxKeyI4("02", …)`·`key("todo_line")` 호출로 Key 를 만들어 옛 호출이 남아도 시험이 green 이다. 그래서 B2~B4 마다 `grep -nE 'uxKeyI[2-5]\("0[23]"\|key(I4)?\("' apps/web/components/omikuji/*.tsx` 를 돌린다. 남은 줄이 1절 「그대로 두는 요소」뿐인지 6절에 적는다. React 요소에는 `data-ux-key` 가 하나뿐이라 새 Key 가 달린 요소는 옛 Key 를 잃는다.
- 리스크 4(앞 증분 클래스 단언): A5 의 클래스와 판 안 `border-dashed` 없음(`omikuji-draw-i4/task1-result-server.test.ts:340`)을 지킨다. 저장 버튼 글자색(card→ink)을 단언하는 시험은 Grep 으로 찾지 못했다.
- 리스크 5(`:has()`): 지원하지 않는 브라우저에서는 세 화면에 바탕 빛이 남는다(겉모습만, 기능 영향 없음). 다른 라우트에는 `data-calm` 요소가 없어 규칙이 맞지 않는다. 그래서 한 픽셀도 바뀌지 않는다.
- 대응: batch 를 틀(B1)·결과(B2·B3)·공유(B4)·뽑기(B5)·짝 등록(B6)으로 가른다. 소스 훑기 시험을 켜는 짝 등록을 마지막에 둬 중간 batch 가 게이트 red 로 서지 않게 한다.
- 공용 심볼 fan-in: graphify skip 사유 — `.planning/graphify-out/graph.json` 이 없다(Glob 0건). 대신 Grep 으로 셌다.
  - `calm.ts` 세 상수는 지금 어디서도 import 하지 않는다. TC-001 만 읽는다.
  - `MOVED_UX_KEYS`·`MOVED_SCREEN_02_03` 소비처는 `omikuji-i5.test.ts`(B6 에서 새 파일로 옮김)와 `omikuji-i5-exports.test.ts` 둘이다. 인수 시험 쪽은 TASK-1 문서 5절이 센 `i5/task1-keys-verses.test.ts`·`i5/env.test.ts` 다.
  - `resolveOmikujiResultPage` 반환은 바꾸지 않는다(판정 3). caller 가 5 이하라 분할 전략은 위 batch 나눔이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(integration `tc-001-calm-source.test.ts`): (3) 세 라우트 `data-calm="true"`·(5) `globals.css` calm 8px·(4) 상수 셋 충족. (4) `rounded-full` 은 not-yet(남은 곳 `OmikujiDrawPanel.tsx` 하나, B5 몫)<br>V3(static 래퍼 전체): 처음에는 미충족이었다. 결과 라우트 기본 export 를 `div` 로 감싸자 `apps/web/app/__tests__/omikuji-result-route.test.ts:145` 「요청 쿠키에 자기 토큰이 있으면 결과 화면 요소를 돌려준다」가 `element.type` 을 `OmikujiResult` 로 단언해 1건 red 였다. 판정 3 의 전제(:76·:96 만 본다)가 틀렸다. 이 시험은 영향 파일 밖이라 고치지 않았다. 감싸기를 걷었다. `resolveOmikujiResultPage` 가 `<OmikujiResult … data-calm="true" />` 로 표지를 props 로 넘기고 `OmikujiResult` 가 루트 `main` 에 붙인다. 그 뒤 전체 게이트는 green 이다(batch 6 행의 마지막 줄)<br>V7(구조): 뽑기·공유·결과 `main` 에 `min-w-0 max-w-md`. 빌드 CSS 에 `.rounded-xs`·`.rounded-calm`·`.min-h-13`·`body:has([data-calm=...])` 가 나온다(A3 대체 불필요) | skip: `.planning/graphify-out/graph.json` 없음. `calm.ts` 세 상수는 값만 바뀌었고 이름·형은 그대로다. 이전 import 0곳(5절) | 공유 라우트의 `data-calm="true"` 와 `--radius-calm: 8px;` 를 지운 판으로 TC-001 을 돌렸다. (3) 「data-calm="true" 가 없는 라우트: expected [ Array(1) ]」·(5) 「rounded(radius) 아래 calm 토큰 8px 줄: expected false」로 red. 되돌린 뒤 판별자 `grep -c 'data-calm="true"'`: 세 라우트 파일 각 1, `globals.css` 1 | 테스트: 미작성 — 클래스·`data-calm` 속성·테마 토큰만 바꿨고 결함 종류 다섯을 새로 쓰지 않았다(3절 판정). 고친 시험 없음<br>실행: `tc-001-calm-source.test.ts` ((4) rounded-full 만 red), `omikuji-page-client-props.test.ts` green, `tc-013-page-view.test.tsx` green, `omikuji-result-route.test.ts` 는 표지를 props 로 넘기게 고친 뒤 12건 green(위 V3)<br>테스트 이름: 새로 쓰거나 고친 제목 0개<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(widget): `tc-015-saju-cta.test.tsx`·`tc-017-hyung-result.test.tsx` green, TC-013 green 유지. 래퍼 `--only` 다섯 파일 `GATE_PARTIAL_RESULT=green checks=1 sha=29c46a83 files=5`<br>리스크 3 grep: 결과 화면 세 파일에 남은 옛 호출은 `sijo_*`(i3)·`redraw_past`(i4)·`not_found_message`(i3) 뿐이다(1절 「그대로 두는 요소」) | skip: `graph.json` 없음. export 시그니처·props 변경 없음(Key 문자열과 클래스만) | `OmikujiSajuCta.tsx` 의 Key 를 옛 `ux.omikuji_draw_i3.02.saju_cta` 로 되돌린 판으로 TC-015 를 돌렸다. (가)·(다) 「본편 길 (ux.epic_20261119.02.main_path) 개수: expected [] to have a length of 1 but got +0」로 red. 되돌린 뒤 판별자 `grep -c 'uxKeyE20261119("02", "main_path")' OmikujiSajuCta.tsx` = 1 | 테스트: 미작성(새 시험 없음) — Key 문자열과 클래스만 바꿨다. 고친 시험 둘은 Key 조회 이름만 바꿨고 단언·기대값은 그대로다<br>- `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx`: `KEY` 를 `uxKeyE20261119`·`uxKeyI3`(sijo)·`uxKeyI4`(redraw_past)로, 조회 `todo_line`→`today_task`, `saju_cta`→`main_path`(3곳). 대상 testcase 「%s 결과를 그리면 단계 이름·화선지 판·풀이·오늘 해 볼 일·본편 길이 한 번씩 나온다」, 「본편 길을 그냥 누르면 …한 번 이동한다」, 「본편 길을 Ctrl 을 누른 채 누르면 …맡긴다」<br>- `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx`: `KEY` 를 `uxKeyE20261119`·`uxKeyI3`(not_found_message)로. testcase 이름 그대로<br>실행: 두 파일 green(래퍼 `--only`, 전체 게이트에서도 green)<br>테스트 이름: 바꾼 제목 0개<br>케이스 판단: 케이스 수 그대로<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(widget): `tc-014-share-events.test.tsx`·`tc-016-event-privacy.test.tsx` green, `tc-002-keys-render.test.tsx` 의 (2) 결과 화면 green((3) 공유 화면 Key 5건 0개는 B4 몫으로 red), TC-013 green 유지<br>리스크 3 grep: `OmikujiSaveButton.tsx` 에 옛 호출 0줄, `OmikujiShareBox.tsx` 는 `share_box`·`share_url`·`copy_manual_note`·`copy_manual_field`(i3) 뿐<br>V5 미리보기: `rounded-full` 남은 곳은 `OmikujiDrawPanel.tsx:65·264·297`(B5 몫) | skip: `graph.json` 없음. export 시그니처·props 변경 없음 | `OmikujiShareBox.tsx` 의 링크 복사 Key 를 옛 `key("copy_link")`(i3)로 되돌린 판으로 TC-014 를 돌렸다. (다)·(바) 「링크 복사 버튼 (ux.epic_20261119.02.copy_link) 개수: expected [] to have a length of 1 but got +0」로 red. 되돌린 뒤 판별자 `grep -c 'uxKeyE20261119("02", "copy_link")' OmikujiShareBox.tsx` = 1 | 테스트: 미작성 — 클래스·Key 문자열만 바꿨다. 고친 시험 없음<br>실행: TC-014·TC-016·TC-013 green, TC-002 (3) 만 red, TC-001 (4) rounded-full 만 red<br>앞 증분 QA 시험(고치지 않음) 일곱 파일 `--only`: 40 failed / 3 passed. 보인 실패는 모두 옛 Key 개수 0(`i4/task1-result-server.test.ts` 의 `k4("02.redraw")`·`k4("02.result_art")`, `i5/task1-save-status.test.tsx` 의 저장 상태 문단 등)<br>테스트 이름: 새로 쓰거나 고친 제목 0개<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(widget): `tc-002-keys-render.test.tsx` 전체 green((3) 공유 화면 포함), TC-013·014·015·016·017 green 유지. 래퍼 `--only` 여덟 파일(`shared-view.test.tsx`·`omikuji-i2.test.ts`·TC-002·013~017) `GATE_PARTIAL_RESULT=green checks=1 sha=81c99f8a files=8`<br>리스크 3 grep: 공유 두 파일에 남은 옛 호출은 `result_art`·`sijo_*`·`not_found_message`(i2) 뿐이다(1절 「그대로 두는 요소」) | skip: `graph.json` 없음. export 시그니처·props 변경 없음(Key 문자열과 클래스만) | `OmikujiShared.tsx` 의 「나도 뽑아 보기」 Key 를 옛 `key("try_draw")`(i2)로 되돌린 판으로 TC-002 를 돌렸다. 「(3) 공유 페이지 정확히 1개여야 하는데 아닌 Key 1건: ux.epic_20261119.03.join_draw: 0개: expected 1 to be +0」로 red. 되돌린 뒤 판별자 `grep -c 'uxKeyE20261119("03", "join_draw")' OmikujiShared.tsx` = 1, `grep -c 'data-calm="true"' OmikujiShareNotFound.tsx` = 1 | 테스트: 미작성(새 시험 없음) — Key 문자열과 클래스만 바꿨다. 고친 시험 하나는 Key 조회 이름만 바꿨고 단언·기대값은 그대로다<br>- `apps/web/components/omikuji/__tests__/shared-view.test.tsx`: `keyed` 를 `uxKeyE20261119("03", …)`·`uxKeyI2`(sijo)로, 조회 `try_draw`→`join_draw`. testcase 「공유 보기를 그리면 단계 이름·시조 세 줄·풀이 첫 문장·뽑으러 가기 링크가 나온다」 green<br>테스트 이름: 바꾼 제목 0개<br>케이스 판단: 케이스 수 그대로<br>주석 문체: `keyed` 주석 한 줄을 고쳤다. 직역·의인화·자리 0건 |
| 5 | V1(integration): `tc-001-calm-source.test.ts` 전체 green. (widget) TC-002·TC-004~012 일곱 파일 green 유지. 래퍼 `--only` 열두 파일(단위 셋 `draw-panel-sound-slot`·`draw-panel-stage`·`sound-toggle` 포함) `GATE_PARTIAL_RESULT=green checks=1 sha=81c99f8a files=12`<br>V5(static): `rounded-full\|w-\[[0-9.]+px\]` 를 `components/omikuji` 의 `*.tsx`·`calm.ts` 에서 0건. Bash 재귀 grep 은 검색 훅이 막아 Grep 도구로 같은 패턴을 돌렸다. `PullBucket.tsx` 에는 처음부터 0건이라 손대지 않았다<br>V7(구조): `\bw-\[..px\]\|(min\|max)-w-\[..px\]` 0건, 뽑기 판 `section` 에 `min-w-0`<br>리스크 3 grep: `OmikujiDrawPanel.tsx`·`SoundToggle.tsx` 에 옛 호출 0줄. Key·효과·핸들러·`unlockIfOn()` 줄은 diff 에 없다(클래스·import·`buttonOutline` 상수 삭제만) | skip: `graph.json` 없음. export 변경 없음(파일 안 클래스와 import 만) | 기다림 점의 `rounded-sm` 을 `rounded-full` 로 되돌린 판으로 TC-001 을 돌렸다. 「(4) rounded-full 0번 rounded-full 이 나오는 곳: expected [ Array(1) ] to deeply equal []」로 red. 되돌린 뒤 판별자 Grep `rounded-full` (`components/omikuji` `*.tsx`·`calm.ts`) = 0 | 테스트: 미작성 — 클래스만 바꿨고 결함 종류 다섯을 새로 쓰지 않았다(3절 판정). 고친 시험 없음<br>실행: `draw-panel-sound-slot.test.tsx`·`draw-panel-stage.test.tsx`·`sound-toggle.test.tsx` green<br>테스트 이름: 새로 쓰거나 고친 제목 0개<br>케이스 판단: 새 케이스 0개<br>주석 문체: `SoundToggle.tsx` 머리 주석 「반경 6」→「반경 8(rounded-calm)」 한 곳. 직역·의인화·자리 0건 |
| 6 | V2(unit): 충족. 짝을 등록한 직후에는 `omikuji moved keys leave no old strings` 가 red 였다. 「옛 Key ux.omikuji_draw_i4.02.redraw 가 남은 파일: apps/web/server/omikuji/__tests__/omikuji-i4.test.ts」였다. 그 파일 :15 의 기대 글자 `ux.omikuji_draw_i4.02.redraw_past`(그대로 두는 i4 Key)가 옮긴 Key `02.redraw` 를 앞부분으로 품어 `includes` 에 걸린 오탐이다. 그 시험 파일은 영향 파일 밖이라 고치지 않았다. 대신 새 시험의 훑기가 옛 Key 끝 경계(뒤에 영문·숫자·밑줄이 이어지지 않음)까지 보게 고쳤다. 그 뒤 두 시험이 green 이다. Grep `ux\.omikuji_draw_i[2-5]\.0[23]\.` 로 `apps/web` 를 훑어 다른 옛 글자는 없다(남은 셋 `share-image.ts:21` sijo·`omikuji-i2.test.ts:177` share_box·`omikuji-i3.test.ts:418` copy_manual_field 는 짝의 `from` 이 아니다)<br>V3(static 래퍼 전체): green. `GATE_VERIFY_RESULT=green checks=5 sha=81c99f8a tree=0eab51b95b126e755bb47c21300fa39372c7fbb5 tests=unset`(훑기 경계 수정을 얹은 작업트리에서 잰 값이다. 그 수정은 `9b0704b3` 에 커밋했다)<br>V1(integration·widget): TC-001·002·004~017 열네 파일 `--only` `GATE_PARTIAL_RESULT=green checks=1 sha=81c99f8a files=14`. 짝을 읽는 `omikuji-draw-i5/task1-keys-verses.test.ts`·`env.test.ts` 도 green<br>V4(static): `ui_lint.py --json apps/web` = `[]`(이 task 파일과 다른 파일 모두 0건)<br>V5(static): 0건(batch 5 와 같음)<br>V6(static): `git diff --stat origin/epic/epic-20261119 -- apps/web/components apps/web/app` 18파일이 모두 `components/omikuji/`·세 라우트·`app/globals.css` 다. `globals.css` diff 는 `--radius-calm: 8px;` 한 줄과 `body:has([data-calm="true"])` 규칙 하나(주석 한 줄 포함)뿐 | skip: `graph.json` 없음. 공용 상수 `MOVED_SCREEN_02_03` 에 멤버 열아홉을 더했다(이름·형은 그대로). Grep 소비처는 코드 다섯 곳이다: `ux-key.ts`(`MOVED_UX_KEYS` 펼침)·`omikuji-epic-20261119-keys.test.ts`(신규)·`omikuji-i5-exports.test.ts`·`test/acceptance/omikuji-draw-i5/task1-keys-verses.test.ts`·`env.test.ts`. 모두 이번에 돌렸고 신규 시험 1건 말고는 green | 짝 등록 전(`MOVED_SCREEN_02_03 = []`)에는 같은 본문의 i5 판이 green 이었고 등록 뒤 소스 훑기가 글자 하나를 잡아 red 로 바뀌었다(위 V2 의 오탐이다. 훑기 경계를 고쳐 green). 판별자 `grep -c 'to: uxKeyE20261119("0[23]"' ux-key.ts` = 19, `grep -c 'describe("omikuji moved keys leave no old strings"'` 는 `omikuji-i5.test.ts` 0·새 파일 1 | 테스트: `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-keys.test.ts` ← V2 — 케이스 2개 / null 빈값 0·경계값 0·판정 순서 0·단위 변환 0·화면 동작 0. 결함 종류가 아니라 V2 가 이름을 정한 필수 게이트 시험이다(`omikuji epic keys unique` 신규, `omikuji moved keys leave no old strings` 는 i5 파일 본문 그대로 옮김). 결과: 둘 다 green(훑기 경계 수정 뒤, 위 V2)<br>고친 시험: `omikuji-i5.test.ts`(옮긴 describe 와 그것만 쓰던 import·상수·`sourceFiles` 삭제, 머리 주석 두 줄 고침, 남은 「omikuji hyung closing check rejects violations」 green), `omikuji-i5-exports.test.ts`(「omikuji i5 ux key and moved keys stub are exported」 의 `to` 기대 넷→스물셋, 옛 글자 두 곳을 조각 이어 붙이기·`uxKeyI5` 호출로. green), `omikuji-i2.test.ts`(:179 기대 글자를 조각 이어 붙이기로. 「화면 번호와 요소 이름으로 ux.omikuji_draw_i2 Key 를 만든다」 green)<br>테스트 이름: 제목 2개 대조(V2 가 정한 영어 이름 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |

### 발견 목록

1. 해소한 오탐: `apps/web/server/omikuji/__tests__/omikuji-i4.test.ts:15` 의 `"ux.omikuji_draw_i4.02.redraw_past"`(그대로 두는 Key)가 옮긴 짝 6(`ux.omikuji_draw_i4.02.redraw`)의 앞부분과 같아 소스 훑기에 걸렸다. 영향 파일 밖 시험을 건드리지 않고 훑기가 Key 끝 경계까지 보게 새 시험 파일을 고쳐 풀었다. 같은 꼴의 짝(한 옛 Key 가 다른 옛 Key 의 앞부분)이 `MOVED_UX_KEYS` 에 더 있어도 같은 경계 규칙이 오탐을 막는다.
2. 앞 증분 QA 인수 시험 red(batch 4 뒤, 래퍼 `--only` 파일별 실행, 고치지 않음). 래퍼가 실패 출력의 끝 40줄만 보여 원인은 보인 실패 메시지 기준이다.

| 파일 | failed / 전체 | 원인 |
|---|---|---|
| `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` | 7 / 24 | 옛 공유 Key 0개(`03.grade_name`·`03.not_found_title`) |
| `test/acceptance/omikuji-draw-i3/task1-server.test.ts` | 2 / 9 | 옛 공유 Key 0개(`03.grade_name`) |
| `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` | 16 / 16 | 옛 결과 Key 0개(`02.grade_name`·`02.not_found_title`) |
| `test/acceptance/omikuji-draw-i3/task2-result.test.tsx` | 8 / 8 | 옛 결과 Key 0개(`02.grade_name`·`02.saju_cta`) |
| `test/acceptance/omikuji-draw-i3/task3-events.test.tsx` | 7 / 8 | 옛 결과 Key 0개(`02.save_image`) |
| `test/acceptance/omikuji-draw-i3/task3-share.test.tsx` | 8 / 9 | 옛 결과 Key 0개(`02.native_share`) |
| `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts` | 5 / 5 | 옛 결과 Key 0개(`02.redraw`·`02.result_art`) |
| `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx` | 1 / 1 | 옛 결과 Key 0개(`02.save_image`) |
| `test/acceptance/omikuji-draw-i4/task2-verses.test.ts` | 1 / 2 | 옛 공유 Key 0개(`03.reading_summary`) |
| `test/acceptance/omikuji-draw-i4/task3-events.test.tsx` | 4 / 5 | 옛 결과 Key 0개(`02.not_found_title`) |
| `test/acceptance/omikuji-draw-i5/task1-events.test.tsx` | 10 / 11 | 옛 결과 Key 0개(`02.saju_cta`) |
| `test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx` | 1 / 1 | 옛 결과 Key 0개(저장 상태 문단 i5 Key) |
| `test/acceptance/omikuji-draw-i3/task1-sound.test.tsx` | 5 / ? | 다른 이유: 뽑기 화면 옛 Key 0개(`01.hold_button`·`01.sound_toggle`). 이 task 가 옮긴 결과·공유 Key 가 아니다 |
| `test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx` | 7 / 7 | 다른 이유: 뽑기 화면 옛 Key 0개(`01.shake_start`) |
| `test/acceptance/omikuji-draw-i4/task3-sound.test.tsx` | 5 / 6 | 다른 이유: 뽑기 화면 옛 Key 0개(`01.sound_toggle`) |
| `test/acceptance/omikuji-draw-i5/task2-draw-event.test.tsx` | 2 / 3 | 다른 이유: 뽑기 화면 옛 Key 0개(`01.shake_start`) |
| `test/acceptance/omikuji-draw-i5/task2-sound.test.tsx` | 2 / ? | 다른 이유: 뽑기 화면 옛 Key 0개(`01.shake_start`·`i4 01.hold_draw`). 개수는 세 파일 묶음 실행(9 failed)에서 다른 두 파일 수를 뺀 값이다 |
| `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` | 5 / 5 | 다른 이유: 단계 가중치(`daeun` 0.375, 기대 0.1). 확률표가 바뀌었다. 이 task 가 아니다 |

- green: i2·i3·i4·i5 의 `env.test.ts`·`env.test.tsx` 여덟, `i3/task1-events`·`i3/task3-legal`·`i4/task2-shared-events`·`i5/task1-keys-verses`, `integration_test/acceptance/omikuji-draw/env.test.ts`.
- 합계: 결과·공유 Key 원인 70건(12파일), 다른 이유 26건(6파일). `i3/task1-sound` 의 전체 수는 묶음 실행이라 따로 세지 못했다.
- base 에서도 red 인지는 확인하지 않았다(지시대로 worktree 를 따로 만들지 않음). 원인 분류만 적었다.

3. ui_lint 기존 위반: 없음(`ui_lint.py --json apps/web` = `[]`).

### 결정 기록 (시험 수정 요청)

- 위 2번 표 앞 열두 파일(옛 결과·공유 Key 원인)은 이 task 가 의도해 옮긴 Key 의 옛 기대값을 단언한다. QA 소유 경로(`test/acceptance/**`)라 엔지니어가 고치지 않고 시험 수정을 요청한다(`needs_test_fix`).
- 계획 원문과의 관계: task 본문 2절과 ADR-0047 2.5 가 「옮긴 짝만 이름 바꾸기」를 정했다. 구현은 task V 와 ADR 대로 끝났다. 시험 기대값만 옛 Key 라 계획과 어긋난다.
- 원인 확인: 대표 두 파일(`omikuji-draw-i4/task1-save-image.test.tsx`·`omikuji-draw-i5/task1-save-status.test.tsx`)을 래퍼로 다시 돌려 실패가 모두 옛 Key 요소 개수 0(`toHaveLength(1)` 기대)임을 확인했다. 나머지 열 파일은 batch 4 뒤 실행 출력의 실패 메시지로만 분류했다.
- 임시 탐침(시험을 고쳐 게이트가 green 이 되는지 보는 것)은 돌리지 못했다. 편집 경계 훅이 QA 경로 편집을 막고 수정한 파일을 되돌릴 명령도 없어서다. 그래서 「이름만 바꾸면 green」 은 실행으로 확인하지 못했고 QA 시험 수정 task 가 확인한다.
- 다른 이유로 red 인 여섯 파일(뽑기 화면 옛 Key 와 단계 가중치)은 이 task 가 옮긴 Key 가 아니라서 이 요청에 넣지 않았다. base 에서 이미 red 인지는 확인하지 못했다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/design-korean.md`
- 게이트 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119`(`~` 를 글자 그대로 쓴다). V6 문구의 `epic/epic-20261119` 는 로컬 가지가 없을 수 있어 `origin/epic/epic-20261119` 로 돈다.
- Key 수: 레지스트리 02·03 은 13+7=20 개다. 옛 Key 가 있는 짝은 열아홉이고 `03.shared_date` 는 옛 Key 가 없던 날짜 줄에 새로 단다. task 1절 「Key 열아홉」은 짝 수와 같다.
- 값 출처: 컨트롤·제목·구분은 brief 4.5 「뽑기 화면의 차분한 판」(:549-552)이다. 게이지(높이 8·반경 4)·화선지 판(반경 2·안 여백 20/20/16)·낙관(40px·반경 2·14px)은 같은 절 Components(:539-541)다. 실패 안내 상자는 brief 4.1 `error`(:122)다.
