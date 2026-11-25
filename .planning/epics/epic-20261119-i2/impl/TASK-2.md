<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-22
last-reviewed: 2026-11-22
status: active
epic-key: epic-20261119-i2
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
  - .planning/epics/epic-20261119-i2/tasks/TASK-2.md
  - .planning/epics/epic-20261119-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 결과·공유 화면 Key·흉 결과 본편 길·넘침 방지·Key 정리

## 판정 요약

- 만드는 것: 결과(02) 열세 개와 공유(03) 일곱 개 UX Key 를 `uxKeyE20261119I2` 값으로 옮긴다. 흉 결과에서 본편 길 묶음을 `showsMainPath` 로 뺀다. 세 화면에 `CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER` 를 적용한다. 옛 `uxKeyE20261119`·`EPIC_20261119_KEYS` 를 지우고 `MOVED_UX_KEYS` 를 다시 짠다. 게이트 시험 여섯을 더한다.
- 지금 판정할 것:
  - V2 는 이 task 안에서 닫히지 않는다. 앞 증분 인수 시험(QA 소유) 열두 파일이 결과·공유 요소를 옛 Key 로 찾거나 중흉 결과에서 본편 길을 찾는다. V7 이 `test/` 수정을 막아 QA 시험 수정을 요청했다. 근거와 탐침 결과는 「6. 자가검증 기록」의 결정 기록에 있다.
  - task 문구와 다르게 가는 곳이 셋이다. (1) 「`omikuji-i5.test.ts` 의 `to` 단언」 은 실제로 `omikuji-i5-exports.test.ts` 에 있다. `omikuji-i5.test.ts` 는 고치지 않는다. (2) 대체하라는 `omikuji epic keys unique` 시험은 `apps/web` 에 없다. 새 시험만 더한다. (3) 게이트 시험의 「소스 0건」 은 두 겹으로 훑는다. `test/` 의 QA 시험이 옛 문자열 일곱 곳을 글자째 갖고 있어 한 겹으로는 red 다(1절 A6).
  - brief 4.2·4.3 과 다르게 가는 곳이 하나다. 결과·공유 버튼이 알약(`rounded-full`)이라 화면 명세의 반경 8 과 다르다. 이 task 명세에 모양 변경이 없어 TASK-1 과 같게 유지한다. 판정은 S5 시각 대조로 넘긴다.
  - 저장 이미지 틀은 안이 빈 `aria-hidden` 0×0 상자로 둔다. 이미지를 canvas 로 그려 DOM 틀이 없다. TC-002 가 틀 요소 하나를 요구한다(A7).
- 남은 위험: V8 의 폭 375·1280 넘침과 대비 4.5:1 은 이 task 가 재지 못한다(S5 몫). 흉 결과에서 본편 길을 찾던 앞 증분 시험 다섯 곳이 B1 뒤 red 다(R1). ui_lint 기준선과 인수 시험 red 기준선을 이 세션에서 돌리지 못했다(N절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V2(인수 시험 전체 실패 0)가 앞 증분 인수 시험 때문에 안 닫힌다. 결과·공유 요소를 옛 Key 로 찾는 시험이 `test/acceptance/omikuji-draw-i2`~`i5` 에 남아 있다 | QA | (a)로 갔다. 이 task 는 `test/` 를 건드리지 않았고 draft PR 로 올린다. QA 가 열두 파일을 새 Key 와 길 단계 픽스처로 고치면 V2 가 닫힌다(6절 결정 기록) |

## 1. 가정·전제

- A1: 바꿀 파일이 열일곱 개고 batch 가 여섯이라 작은 변경 예외를 쓰지 않는다. 구현은 batch 마다 impl-worker 가 맡는다.
- A2: qmd MCP 연결이 실패했다. graphify MCP 는 worktree 에서 막혔다. Read 와 경로를 좁힌 Grep 으로만 조사했다. 영향 파일 출처는 모두 `read` 다.
- A3: 선행 TASK-0m·TASK-1 은 머지돼 있다. `ux-key.ts` 에 `uxKeyE20261119I2`·`EPIC_20261119_I2_KEYS` 가 있다. 뽑기 패널 파일은 이미 새 함수를 쓴다. 옛 `uxKeyE20261119` 의 호출처는 `ux-key.ts` 안(`MOVED_SCREEN_01`) 둘뿐이다(Grep 확인).
- A4: `showsMainPath` 는 지금 `return true` 스텁이다. 호출처는 0곳이다. 흉 판정 분기는 서버 컴포넌트 `OmikujiResult.tsx` 한 곳에 둔다. `OmikujiSajuCta`·`OmikujiResultActions` 는 시그니처와 분기가 그대로다. task 6절의 파일 목록은 Key·CALM 변경 대상이라는 뜻으로 읽는다.
- A5: 단계는 서버 응답(`view.grade`)이 정한다. 화면은 그 값만 쓴다(ADR-0035). 이벤트 추적기 `OmikujiSajuCta` 가 묶음 안에 있다. 묶음을 안 그리면 `omikuji_saju_cta_view` 도 나지 않는다.
- A6: 옛 문자열 훑기 범위다. TC-012 는 `apps/web`·`test`·`integration_test` 의 `.ts .tsx .js .mjs .json .md` 에서 `ux.epic_20261119.<NN>.<요소>` 32개를 찾는다. `node_modules`·`.next`·`.open-next`·`coverage` 는 뺀다. 지금 걸리는 곳은 `ux-key.ts`(삭제 대상)와 `omikuji-i5-exports.test.ts` 둘이다. `test/`·`integration_test/` 는 0건이다(TASK-0p). 게이트 시험의 훑기는 두 겹이다. (나)의 19개와 (가)의 첫 두 짝 밖 앞 증분 짝은 `apps/web` 만 본다. ADR-0046 두 짝과 (다)의 32개는 세 경로 모두 본다. 이유는 QA 시험이 아래 문자열을 글자째 갖기 때문이다. `ux.omikuji_draw_i5.02.save_status`(`omikuji-draw-i3/task3-share`·`omikuji-draw-i4/task1-save-image`·`omikuji-draw-i5/task1-save-status`). `ux.omikuji_draw_i4.03.reading_summary`(`omikuji-draw-i2/task1-shared-page`). `ux.omikuji_draw_i3.02.saju_cta`(`epic-20261119-i2/tc-009`·`tc-010` 의 옛 값 후보). 기존 `omikuji-i5.test.ts` 가 같은 두 겹 방식이다.
- A7: 저장 이미지는 `renderShareImage` 가 canvas 로 그린다. DOM 틀이 없다. TC-002 (2) 는 `CALM_CAPTURE_HOLDER` 낱말을 모두 가진 요소가 정확히 1개이고 `aria-hidden="true"` 이길 요구한다. `OmikujiShareImageProvider` 가 빈 틀 하나를 그린다. canvas 에는 닿지 않는다.
- A8: 렌더 HTML 골든(`owns.qa.snapshots`)을 찾았다. `test/acceptance/**/__golden__` 는 다른 에픽 것뿐이다. 오미쿠지 세 화면의 Key·클래스를 담은 골든은 없다. `apps/web` 아래 `__snapshots__` 도 없다. 갱신할 골든과 갱신 명령이 없다. `result-expectation-gap/__golden__/paid-slot.*.ko.html` 둘이 비슷한 낱말을 갖지만 이 task 가 그 페이지를 바꾸지 않는다.
- A9: UI task 라 Figma Contract 대신 brief 4.2·4.3 의 상태별 명세와 UX Key 표를 대조했다. 흉 결과 `hyung`·`hyungbottom` 상태(본편 묶음 없음. 「다시 뽑기」 가 마지막)는 B1 이 만든다. 공유 `default` 의 날짜 줄·단계 이름·판·풀이 요약·「나도 뽑아 보기」 차례는 현재 코드 배치와 같다. 다른 곳은 판정 요약의 알약 버튼 하나뿐이다. 문구는 바꾸지 않는다.
- A10: 프로젝트 DESIGN.md 는 brief 에 「4.6 프로젝트 DESIGN.md」 절이 있다(승인 blob `ea86fa1a1b67ff36e218eda2f3c3eecd85070efa`). 저장소에는 `DESIGN.md` 파일이 없다. impl-worker brief 의 `design_md:` 값은 `.planning/epics/epic-20261119-i2/brief.md` 의 4.6 절이다. 색은 테마 토큰 클래스(`var(--color-*)`)만 쓴다. 색 리터럴을 더하지 않는다.
- A11: 새 화면이나 뷰가 아니라 기존 라우트 안 요소 변경이다. 컨테이너 대안 비교는 해당 없음.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/omikuji/grades.ts` | 수정 | `showsMainPath` 를 `HYUNG_GRADES` 에 없을 때만 true 로 채운다 | read |
| `apps/web/components/omikuji/OmikujiResult.tsx` | 수정 | 본편 안내·`main_path`·위 선 묶음을 `showsMainPath(view.grade)` 로 감싼다. Key 일곱을 옮긴다. `CALM_WRAP` 을 단다 | read |
| `apps/web/components/omikuji/OmikujiSajuCta.tsx` | 수정 | Key 를 `main_path` 로 옮기고 `CALM_WRAP` 을 단다 | read |
| `apps/web/components/omikuji/OmikujiResultNotFound.tsx` | 수정 | Key 둘(`not_found_title`·`not_found_link`)을 옮기고 `CALM_WRAP` 을 단다 | read |
| `apps/web/components/omikuji/OmikujiSaveButton.tsx` | 수정 | Key 둘(`save_image`·`save_status`)을 옮긴다. `-mt-2` 를 없애고 `CALM_WRAP` 을 단다 | read |
| `apps/web/components/omikuji/OmikujiShareBox.tsx` | 수정 | Key 둘(`share_button`·`copy_link`)을 옮긴다. 주소 줄에 `CALM_URL_LINE` 을 달고 문구에 `CALM_WRAP` 을 단다 | read |
| `apps/web/components/omikuji/share-image-context.tsx` | 수정 | 빈 `aria-hidden` 틀(`CALM_CAPTURE_HOLDER`)을 그린다 | read |
| `apps/web/components/omikuji/OmikujiShared.tsx` | 수정 | Key 다섯(`shared_date` 신규·`grade_name`·`ink_art`·`reading_summary`·`join_draw`)을 단다. `CALM_WRAP` 을 단다 | read |
| `apps/web/components/omikuji/OmikujiShareNotFound.tsx` | 수정 | Key 둘을 옮기고 `CALM_WRAP` 을 단다 | read |
| `apps/web/app/[locale]/omikuji/page.tsx` | 수정 | 뽑기 라우트의 제목·소개 문단에 `CALM_WRAP` 을 단다. `page_title` Key 는 레지스트리 밖이라 그대로다 | read |
| `apps/web/components/omikuji/ux-key.ts` | 수정 | 옛 `uxKeyE20261119`·`EPIC_20261119_KEYS` 삭제. `MOVED_SCREEN_01`·`MOVED_SCREEN_02_03`·`MOVED_UX_KEYS` 재작성 | read |
| `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` | 수정 | 흉 결과 단언 변경. Key 도우미를 새 값으로 | read |
| `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx` | 수정 | Key 도우미를 새 값으로 | read |
| `apps/web/components/omikuji/__tests__/shared-view.test.tsx` | 수정 | Key 도우미를 새 값으로(`try_draw` 는 `join_draw`) | read |
| `apps/web/server/omikuji/__tests__/omikuji-i2.test.ts` | 수정 | 179줄의 옛 문자열(`try_draw`)을 시조 줄 예시로 바꾼다 | read |
| `apps/web/test-support/__tests__/omikuji-i5-exports.test.ts` | 수정 | 옛 문자열 셋을 없애고 `MOVED_UX_KEYS` 의 `to` 단언을 새 목록에 맞춘다 | read |
| `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts` | 수정 | 게이트 시험 여섯을 더한다(TASK-1 의 하나는 유지) | read |

**변경 없음 확인**: `OmikujiResultActions.tsx`(시그니처 그대로)와 `result/[day]/[n]/page.tsx`·`s/[shareId]/page.tsx`(Key 가 없다. `OmikujiResult`·`OmikujiShared` 를 부를 뿐이다)와 `omikuji-i5.test.ts`(`MOVED_SCREEN_*`·`MOVED_UX_KEYS` 이름을 그대로 읽는다).

**손대지 말 것**: `test/` 아래 모든 파일(QA 소유 V7). `calm.ts` 상수 정의. `share-image.ts` 의 시조 선택자(`sijo_*` 는 레지스트리 밖). 뽑기 패널·`PullBucket`·`SoundToggle`(TASK-1). 문구(`copy.ts`·`verses.ko.ts`)와 확률표와 분석 이벤트 규격(`lib/analytics/events.ts`). 사이트 공통 틀(머리·바닥). 틀 안에서 가격이나 구매 링크를 보면 고치지 않고 발견 목록에 적는다.

### 요소별 옛 Key → 새 Key

새 값은 모두 `uxKeyE20261119I2(화면 요소)` 로 만든다. 요소 이름이 틀리면 `EpicKeyElement` 타입이 컴파일에서 막는다.

화면 02 결과(열세 개):

| 새 요소 | 옛 Key(파일) | 비고 |
|---|---|---|
| `grade_name` | `uxKeyI4("02" "grade_name")`(OmikujiResult `h1`) | 이름 같음 |
| `result_art` | `uxKeyI4`(OmikujiResult `figure`) | 이름 같음 |
| `ink_art` | `uxKeyI4`(OmikujiResult `img`) | 이름 같음 |
| `reading` | `uxKeyI4`(OmikujiResult) | 이름 같음 |
| `today_task` | `uxKeyI3("02" "todo_line")`(OmikujiResult) | 이름 바뀜 |
| `save_image` | `uxKeyI4`(OmikujiSaveButton) | 이름 같음 |
| `save_status` | `uxKeyI5("02" "save_status")`(OmikujiSaveButton) | 이름 같음 |
| `share_button` | `uxKeyI3("02" "native_share")`(OmikujiShareBox) | 이름 바뀜 |
| `copy_link` | `uxKeyI3("02" "copy_link")`(OmikujiShareBox) | 이름 같음 |
| `redraw` | `uxKeyI4("02" "redraw")`(OmikujiResult) | 이름 같음 |
| `main_path` | `uxKeyI3("02" "saju_cta")`(OmikujiSajuCta) | 이름 바뀜 |
| `not_found_title` | `uxKeyI4`(OmikujiResultNotFound) | 이름 같음 |
| `not_found_link` | `uxKeyI4`(OmikujiResultNotFound) | 이름 같음 |

화면 03 공유(일곱 개):

| 새 요소 | 옛 Key(파일) | 비고 |
|---|---|---|
| `shared_date` | 없음(OmikujiShared 의 날짜 `p`) | 새로 단다. 이 Key 가 스무 번째다 |
| `grade_name` | `uxKeyI2("03" "grade_name")` | 이름 같음 |
| `ink_art` | `uxKeyI2("03" "ink_art")` | 이름 같음 |
| `reading_summary` | `uxKeyI4("03" "reading_summary")` | 이름 같음 |
| `join_draw` | `uxKeyI2("03" "try_draw")` | 이름 바뀜 |
| `not_found_title` | `uxKeyI2`(OmikujiShareNotFound) | 이름 같음 |
| `not_found_link` | `uxKeyI2`(OmikujiShareNotFound) | 이름 같음 |

레지스트리에 없어 앞 Key 를 그대로 두는 요소는 아래와 같다. 02 는 `sijo_chojang`·`sijo_jungjang`·`sijo_jongjang`·`share_box`·`share_url`·`copy_manual_note`·`copy_manual_field`·`not_found_message`(I3)와 `redraw_past`(I4)다. 03 은 `result_art`·`sijo_*`·`not_found_message`(I2)다. TC-017 이 대운 화면의 Key 집합에서 `main_path` 만 뺀 것을 흉 화면의 집합과 견준다. 그래서 새 Key 를 더 달지 않는다.

`MOVED_UX_KEYS` 의 `from` 과 `to`(B6)는 아래와 같다. 모든 `from` 은 `[...].join(".")` 조각 이어 붙이기로 만든다. 소스에 `from` 전체가 글자째 없어야 한다.

| 묶음 | `from` | `to` | 개수 |
|---|---|---|---|
| ADR-0046 두 짝 | 첫 증분 뽑기 화면 `hold_button`과 I3 `02.save_status` | `uxKeyE20261119I2("01" "hold_draw")`와 `("02" "save_status")` | 2 |
| `MOVED_SCREEN_01` | I4 `01.hold_draw`와 첫 증분 `01.exhausted_message` | `hold_draw`와 `sold_out_message` | 2 |
| `MOVED_SCREEN_02_03`(이번 task 가 옮기는 옛 Key) | 위 표의 옛 Key 열아홉(02 에서 열셋 03 에서 여섯. `shared_date` 는 옛 Key 가 없다) | 각 새 요소 | 19 |
| 앞 에픽 접두 32개(새 export `MOVED_PREV_EPIC`) | `EPIC_20261119_I2_KEYS` 의 각 값에서 새 접두를 옛 접두(조각 이어 붙이기)로 바꾼 것 | 그 값 | 32 |

합계 55짝이다. TC-011 (5) 는 마지막 묶음 32짝이 모두 있고 모든 `to` 가 새 목록 안이길 본다. `omikuji-draw-i5/task1-keys-verses` 는 `from=hold_button` 이고 `to=ux.epic_20261119_i2.01.hold_draw` 인 짝을 정확히 하나로 센다. 중복 `from` 을 만들지 않는다.

## 3. Commit 로드맵

의존 순서는 B1 → B2 → B3 → B4 → B5 → B6 이다. 옛 함수를 지우는 B6 이 마지막이라 사용처가 먼저 옮겨져 있다. 뽑기 패널은 TASK-1 이 이미 옮겼다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 흉 결과에서 본편 길 묶음을 뺀다 | `apps/web/server/omikuji/grades.ts` `apps/web/components/omikuji/OmikujiResult.tsx` `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts` | 게이트 시험 `omikuji main path only for non-hyung grades`와 `omikuji hyung pool has no burn or price words`. `omikuji-result.test.tsx`(흉 셋에서 본편 길·안내 문단·선 0개. 길·보통 넷은 1개). 래퍼 `--only` 로 두 파일. `corepack pnpm test test/acceptance/epic-20261119-i2/tc-008-main-path-verdict.test.ts` green |
| 2 | 결과 화면 본문·본편 길·찾을 수 없음 Key 와 `CALM_WRAP` | `apps/web/components/omikuji/OmikujiResult.tsx` `apps/web/components/omikuji/OmikujiSajuCta.tsx` `apps/web/components/omikuji/OmikujiResultNotFound.tsx` `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx` | 두 시험 파일이 새 Key 로 green(래퍼 `--only`). `tc-010-main-path-link.test.tsx` green(baseline 유지) |
| 3 | 결과 화면 저장 버튼·링크 상자·저장 틀 | `apps/web/components/omikuji/OmikujiSaveButton.tsx` `apps/web/components/omikuji/OmikujiShareBox.tsx` `apps/web/components/omikuji/share-image-context.tsx` | `tc-001-calm-source.test.ts` green(`-mt-2` 제거로 닫힌다). `tc-005`·`tc-009` green. `tc-002` 의 (2) 결과 화면 단언 green(전체 it 는 B4 뒤) |
| 4 | 공유 페이지 Key 와 `CALM_WRAP` | `apps/web/components/omikuji/OmikujiShared.tsx` `apps/web/components/omikuji/OmikujiShareNotFound.tsx` `apps/web/components/omikuji/__tests__/shared-view.test.tsx` | `shared-view.test.tsx` green. `tc-002-keys-render.test.tsx` 전체 green. `tc-006` green |
| 5 | 뽑기 라우트 제목·소개 `CALM_WRAP` | `apps/web/app/[locale]/omikuji/page.tsx` | `tc-001`·`tc-004`(page view baseline) green |
| 6 | Key 정리와 게이트 시험 | `apps/web/components/omikuji/ux-key.ts` `apps/web/test-support/__tests__/omikuji-i5-exports.test.ts` `apps/web/server/omikuji/__tests__/omikuji-i2.test.ts` `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts` | 게이트 시험 `omikuji i2 keys unique and complete`·`omikuji moved keys leave no old strings`·`omikuji screens have no overflow-prone classes`·`omikuji draw params exclude personal values` green. `tc-011`·`tc-012` green. 마지막에 래퍼 게이트 전체 |

batch 가 판정을 바꾸는 곳과 시험은 아래와 같다.

- B1: 조건부 렌더(화면 동작 판정)와 경계(단계 일곱)를 바꾼다. 시험 파일 둘이 B1 포함 파일에 있다.
- B6: Key 상수와 `MOVED_UX_KEYS` 짝(경계값)을 바꾼다. 게이트 시험과 `omikuji-i5-exports.test.ts` 가 포함 파일에 있다.

batch 별 구현 메모다. 코드 전체가 아니라 판단이 갈리는 곳만 적는다.

- B1 `showsMainPath`: 본문은 `return !(HYUNG_GRADES as readonly OmikujiGrade[]).includes(grade);` 한 줄이다. 스텁의 `void grade` 를 지운다. `OmikujiResult` 는 `<div className="mt-8 border-t ...">`(안내 `p` 와 `OmikujiSajuCta`)를 `showsMainPath(view.grade) && (...)` 로 감싼다. 그 위 어디에도 요소를 더하지 않는다. 시험이 `main > p` 첫 요소를 회차 줄로 읽는다. `omikuji-result.test.tsx` 의 흉 단언은 `hrefs` 가 `[DRAW_PATH]` 뿐임과 `saju_cta` 가 0개임과 `copy.sajuLead` 글이 없음으로 바꾼다. 클라이언트 경계 시험에 흉 변형(`OmikujiDrawTracker`와 `OmikujiResultActions` 둘)을 더한다. B1 시점의 Key 도우미는 옛 값 그대로다.
- B1 게이트 시험: `omikuji main path only for non-hyung grades` 는 일곱 단계에서 `showsMainPath` 를 본다. `daeun`·`jungun`·`soun`·`botong` 은 true 이고 `HYUNG_GRADES` 셋은 false 다. `omikuji hyung pool has no burn or price words` 는 `OMIKUJI_VERSES_KO` 흉 셋의 모든 항목(은퇴 포함)에서 시조·풀이·`todo` 에 「불태」 와 `PRICE_PATTERN`(`verses.ts`)이 0건임을 본다. 일곱 단계 모든 항목에서 `todo.trim()` 이 비어 있지 않음도 본다. 걸리면 그 문구만 고친다. 문구는 바꾸지 않는 것이 기본이다.
- B2: `key("sijo_*")` 같은 앞 Key 도우미는 남긴다. 레지스트리 요소는 `uxKeyE20261119I2("02" …)` 로 옮긴다. `break-keep` 이 든 클래스는 `CALM_WRAP`(`min-w-0 break-keep [overflow-wrap:anywhere]`)로 바꾼다. `CALM_WRAP` 대상은 회차 줄·`h1`·시조 세 줄·풀이·오늘 해 볼 일·다시 뽑기 링크·안내 문단·본편 길 링크·찾을 수 없음의 제목과 안내와 버튼이다. TC-002 (2) 는 `grade_name` 과 `reading` 이 `min-w-0` 과 `break-keep` 을 갖는지 본다. `omikuji-result.test.tsx` 의 Key 도우미는 레지스트리 요소를 새 값으로 읽는다. `todo_line` 은 `today_task` 로 `saju_cta` 는 `main_path` 로 읽는다.
- B3 `OmikujiSaveButton`: 바깥 `div` 의 `gap-2` 를 뺀다. 저장 안내 `p` 에 `mt-2` 를 준다. 저장 상태 문단은 문구가 있을 때만 `mt-2` 를 갖는다. 비어 있어도 DOM 에는 남겨 `aria-live` 자리를 지킨다. `save_status` 는 평소에도 정확히 1개여야 한다. `-mt-2` 는 쓰지 않는다(TC-001 (2)).
- B3 `OmikujiShareBox`: 주소 `p`(`share_url` 앞 Key)의 `break-all` 을 `CALM_URL_LINE` 으로 바꾼다. `whitespace-nowrap` 은 이 상수로만 들어온다. TC-002 는 화면의 nowrap 요소 집합이 `CALM_URL_LINE` 요소 집합과 같기를 요구한다. 다른 곳에 nowrap 을 두지 않는다. 버튼 둘과 라벨과 안내 문단에 `CALM_WRAP` 을 단다.
- B3 `share-image-context.tsx`: Provider 가 자식 뒤에 `<div aria-hidden="true" className={CALM_CAPTURE_HOLDER} />` 를 그린다. 자식 앞에 두지 않는다. 래퍼의 `empty:hidden` 을 건드리지 않는다.
- B4: `OmikujiShared` 의 날짜 `p` 에 `shared_date` Key 를 단다. `try_draw` 는 `join_draw` 로 옮긴다. `result_art` 와 `sijo_*` 는 앞 Key(I2)를 둔다. `shared-view.test.tsx` 의 도우미는 레지스트리 요소만 새 값으로 읽는다.
- B5: 뽑기 라우트 `h1` 과 소개 `p` 클래스에 `CALM_WRAP` 을 단다. 다른 줄은 건드리지 않는다.
- B6 `ux-key.ts`: `uxKeyE20261119` 와 `EPIC_20261119_KEYS` 를 지운다. 옛 접두는 `["ux" "epic_" + "20261119"].join(".") + "."` 같은 꼴로 만든다. V6 정규식 `ux\.epic_20261119\.` 에 안 걸린다. (다) 32짝은 `EPIC_20261119_I2_KEYS.map` 으로 파생한다. `uxKeyI2`~`uxKeyI5` 는 레지스트리 밖 요소가 쓰므로 남긴다. 주석에도 옛 문자열을 글자째 적지 않는다. 지우기 전에 `uxKeyE20261119\b` 와 `EPIC_20261119_KEYS` 를 `apps/web`·`test`·`integration_test` 에서 다시 센다.
- B6 `omikuji-i5-exports.test.ts`: 10줄은 `["ux.omikuji_draw_i5" "02" "save_status"].join(".")` 로 바꾼다. 13~18줄의 `to` 단언은 앞 네 개를 `uxKeyE20261119I2` 값으로 고정한다. 전체 55개가 `EPIC_20261119_I2_KEYS` 안임도 본다. `omikuji-i2.test.ts` 177~179줄은 `try_draw` 예시를 `sijo_chojang` 으로 바꾼다.
- B6 게이트 시험: `omikuji i2 keys unique and complete` 는 32개와 중복 없음과 `ux.epic_20261119_i2.` 접두와 화면별 12·13·7과 `uxKeyE20261119I2` 결과 일치를 본다. 기대 목록은 시험 안에 `keys.md` 2절 값을 글자째 적는다. `omikuji moved keys leave no old strings` 는 A6 의 두 겹 훑기와 `to` 가 새 목록 안임을 본다. `omikuji screens have no overflow-prone classes` 는 `components/omikuji/`(`__tests__` 와 `ux-key.ts` 제외)와 세 라우트의 주석 뺀 소스를 훑는다. 고정 px 폭과 음수 margin 과 인라인 px width 는 0건이어야 한다. `whitespace-nowrap` 은 `calm.ts` 한 곳뿐이어야 한다. 세 상수는 비어 있지 않아야 하고 `CALM_WRAP` 에 `break-keep` 과 `overflow-wrap:anywhere` 가 있어야 한다. `omikuji draw params exclude personal values` 는 `ANALYTICS_EVENT_PARAMS.omikuji_draw` 가 `grade`·`draw_index`·`input` 을 모두 갖고 키가 그 셋과 `visit` 안에 있음을 본다. `ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw` 의 `input` 은 구조(`shake`·`alt`)만 본다. 나머지 칸은 생년월일·소원·토큰·`idle`·`shake`·`pull`·`done` 글자가 없음을 본다.

## 4. 검증 매핑

래퍼는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119-i2` 한 줄이다. batch 중간 확인은 같은 명령에 `--only <시험 파일>` 을 붙인다. 인수 시험은 래퍼가 빼므로 `corepack pnpm test <경로>` 로 돌린다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~6 | integration | `corepack pnpm test test/acceptance/epic-20261119-i2` 중 TC-001(소스 검사)·008(`showsMainPath`와 문구 풀)·011(Key 상수 32개와 옛 이름 없음과 55짝의 `to`)·012(옛 문자열 0건)·013(확률표 baseline) | `corepack pnpm test test/acceptance/epic-20261119-i2` 에서 TC 열일곱 전부 green 이다(TC-001·002·003·005·006·007·008·009·010·011·012 가 이 task 몫이고 TC-004·013~017 이 그대로 green 이다) |
| V1 | 1~4 | widget | 같은 명령 중 TC-002(세 화면 Key 정확히 1개와 저장 틀 하나와 nowrap 집합이 `CALM_URL_LINE` 집합과 같음)·003·005·006·009(흉 결과 본편 길과 이벤트 0)·010·004·007·014~017 | `corepack pnpm test test/acceptance/epic-20261119-i2` 에서 TC 열일곱 전부 green 이다(TC-001·002·003·005·006·007·008·009·010·011·012 가 이 task 몫이고 TC-004·013~017 이 그대로 green 이다) |
| V2 | 6 | integration | `corepack pnpm test test/acceptance integration_test/acceptance`. 시작 전에 같은 명령으로 red 기준선을 뜬다. 끝난 뒤 차이를 비교한다. 새 red 가 R1 목록 밖이면 원인을 가른다 | `corepack pnpm test test/acceptance integration_test/acceptance` 가 실패 0건이다(앞 증분 인수 시험 열두 파일 포함. 게이트 층: integration·widget) |
| V2 | 6 | widget | 같은 명령의 jsdom 시험(`omikuji-draw-i2`~`i5`·`epic-20261119`). 결과·공유 요소를 옛 Key 로 찾는 시험의 red 는 R1 과 미결 사안이 다룬다 | `corepack pnpm test test/acceptance integration_test/acceptance` 가 실패 0건이다(앞 증분 인수 시험 열두 파일 포함. 게이트 층: integration·widget) |
| V3 | 1·6 | unit | `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts`. B1 에서 둘 B6 에서 넷이 늘어 TASK-1 의 하나와 합쳐 일곱이다 | `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts` 에서 ADR-0050 6절 필수 게이트 시험 일곱(TASK-1 의 하나 포함)이 모두 green 이다 |
| V4 | 6 | static | 래퍼 게이트 한 줄이 단위 테스트(인수 제외)와 `corepack pnpm typecheck`와 `corepack pnpm --filter @crossfate/web lint`와 `corepack pnpm build` 를 돈다. 결과 줄은 `GATE_VERIFY_RESULT=green` 이다 | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다 |
| V5 | 6 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 0줄. 시작 전에 기준선을 떠서 이 task 가 만든 줄과 기존 줄을 가른다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 0건이다(`ai_tell_hex`·`raw_color`·`design_color_drift` 포함. 이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적는다) |
| V6 | 6 | static | Grep 패턴 `ux\.epic_20261119\.` 를 `apps/web`·`test`·`integration_test` 의 `.ts`·`.tsx` 에서 센다(`node_modules`·`.next`·`.open-next` 제외). 0건이다. 짝 검사는 TC-012 와 게이트 시험 `omikuji moved keys leave no old strings` 가 맡는다 | `grep -rnE "ux\.epic_20261119\." apps/web test integration_test --include=*.ts --include=*.tsx --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.open-next` 가 0건이다(`ux-key.ts` 의 옛 문자열도 조각 이어 붙이기로만 남는다) |
| V7 | 6 | static | `git diff --name-only origin/epic/epic-20261119-i2` 경로 검사. 허용 경로는 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/`·`apps/web/server/omikuji/`·`apps/web/**/__tests__`·이 구현 문서(`.planning/epics/epic-20261119-i2/impl/TASK-2.md`)다. `test/` 변경은 0 이다 | `git diff --name-only epic/epic-20261119-i2` 의 경로가 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/`·`apps/web/server/omikuji/`·옛 Key 이름 바꾸기가 필요한 `apps/web/**/__tests__` 아래에만 있다(`test/` 아래와 세 화면 밖 겉모습 변경 없음) |
| V8 | 3·6 | static | 코드 구조 조건만 본다. 게이트 시험 `omikuji screens have no overflow-prone classes` 와 TC-001 이 고정 폭 없음과 `CALM_*` 정의를 본다. TC-002 가 `CALM_WRAP` 낱말과 주소 한 줄과 저장 틀을 본다. 색은 토큰 클래스만 쓴다 | S5 에서 폭 375·1280 가로 넘침 0(`scrollWidth <= innerWidth`)과 본문 대비 4.5:1 이상을 `scripts/sdlc/web/measure.mjs` 와 `apps/web/scripts/qa/contrast-audit.ts` 가 잰다. 이 task 는 코드 구조 조건(고정 폭 없음 `CALM_*` 상수 사용 토큰 색만)만 지키고 측정 값은 S5 판정에 맡긴다(jsdom 이 재지 못한다) |
| V8 | - | out-of-scope | 폭 375·1280 넘침과 본문 대비 측정은 V 줄이 S5 에 맡긴다고 적었다. jsdom 이 재지 못한다 | S5 에서 폭 375·1280 가로 넘침 0(`scrollWidth <= innerWidth`)과 본문 대비 4.5:1 이상을 `scripts/sdlc/web/measure.mjs` 와 `apps/web/scripts/qa/contrast-audit.ts` 가 잰다. 이 task 는 코드 구조 조건(고정 폭 없음 `CALM_*` 상수 사용 토큰 색만)만 지키고 측정 값은 S5 판정에 맡긴다(jsdom 이 재지 못한다) |

TC 별 기대값과 이 문서의 연결은 아래와 같다.

| TC | 기대 | 닫는 batch |
|---|---|---|
| 001 | 컴포넌트와 세 라우트 소스에 고정 px·음수 margin·인라인 px width·색 리터럴이 0건이다. `whitespace-nowrap` 은 `calm.ts` 한 곳뿐이다 | B3(`-mt-2`) |
| 002 | 세 화면 Key 가 정확히 1개다. 저장 틀이 1개(`aria-hidden`)다. 주소 한 줄만 nowrap 이다. `grade_name` 과 `reading` 에 `min-w-0` 과 `break-keep` 이 있다. 옛 접두 Key 는 0개다 | B2·B3·B4 |
| 003·005·006 | 이벤트 키·값·시점이다. 새 Key 로 요소를 찾는다. 이벤트 코드는 건드리지 않는다 | B3·B4 |
| 007·010·013·004·014~017 | baseline 이다. 앞 정의 그대로 green 이다 | 회귀 확인 |
| 008 | `showsMainPath` 일곱 단계와 흉 문구 풀과 「오늘 해 볼 일」 | B1 |
| 009 | 흉 셋 결과에 불태우기·가격·구매 링크·본편 길·안내 문단이 0개다. `omikuji_saju_cta_view` 가 0이다. `today_task` 1개 `save_image`·`share_button`·`copy_link`·`redraw` 각 1개다 | B1·B2·B3 |
| 011 | `EPIC_20261119_I2_KEYS` 32개. 옛 두 이름 내보내기 없음. (다) 32짝 | B6 |
| 012 | 옛 문자열 32개가 0건이다 | B6 |

## 5. 리스크·트레이드오프

- R1 앞 증분 인수 시험이 red 로 바뀐다. (가) 결과·공유 요소를 옛 Key 로 찾는 시험이다. `omikuji-draw-i4/task1-result-server` 는 `k4("02.not_found_title")`(I4 접두)로 찾는다. `omikuji-draw-i2/task1-shared-page` 는 I4 `reading_summary` 를 글자째 쓴다. 같은 꼴이 `omikuji-draw-i3/task2-result-server`·`task2-result`·`task3-events`·`task3-share`와 `omikuji-draw-i4/task1-save-image`·`task3-events`와 `omikuji-draw-i5/task1-events`·`task1-save-status` 에도 있다. Grep 으로 옛 요소 이름이 걸린 파일이다. 정확한 red 목록은 기준선 차이로 낸다. TASK-0p 는 옛 에픽 접두만 바꿨다. (나) 흉 결과에서 본편 길을 찾는 시험이다. `omikuji-draw-i3/task3-events`(줄 161·235·333)와 `omikuji-draw-i4/task3-events`(221·262)가 중흉 결과로 찾는다(TASK-0p 발견 목록). 대응은 이렇다. `test/` 를 고치지 않는다(V7). 시작 전 기준선과 B6 뒤를 비교한다. `open-to-unlock` 두 건은 base 부터 red 라 회귀로 세지 않는다. 새 red 는 파일과 줄로 발견 목록에 적는다. CI 의 인수 job(`CIC-0002`)은 머지 기준이 아니다. 미결 사안 첫 행의 결정을 따른다.
- R2 V8 측정은 이 task 가 하지 않는다. 대응은 구조 조건(고정 폭 0 `CALM_*` 토큰 색)을 TC-001·002 와 게이트 시험이 지키는 것이다. 측정은 S5 가 한다.
- R3 인수 시험 red 가 네 갈래(확률표·Key·이동 시점·흉 결과 본편 길) 밖이면 고치지 않고 발견 목록에 적는다. 색이 필요하면 값을 지어내지 않는다. 있는 테마 토큰을 쓰거나 상류 결함으로 적는다.
- R4 사이트 공통 틀(머리·바닥)은 바꾸지 않는다(UXDR-0039). 틀 안에 가격이나 구매 링크가 있으면 고치지 않고 발견 목록에 적는다. 공유 ID 가 페이지 주소 칸에 남는지는 시험이 보지 않는다(ADR-0050 2.8 의 배포 직후 점검).
- R5 공용 심볼 fan-in 이다. graphify skip 사유는 graphify MCP 가 worktree 에서 hook 으로 막혀 Grep 으로 대체한 것이다. `showsMainPath` 호출처는 `apps/web` 에서 0곳(정의만)이다. 시험은 `tc-008`(import)이다. 대조군으로 `OmikujiResult` 를 같은 방식으로 세면 라우트 1곳과 시험 파일 셋(`omikuji-result.test.tsx`·`omikuji-result-route.test.ts`·`omikuji-i3.test.ts`)이 나온다. `uxKeyE20261119I2` 호출 파일은 지금 셋(`OmikujiDrawPanel`·`PullBucket`·`SoundToggle`)이다. 일곱 컴포넌트가 더해져 열이 된다(5 초과). 시그니처가 그대로이고 batch 가 B2~B4 로 나뉘어 있다. 삭제 대상 `uxKeyE20261119` 호출처는 `ux-key.ts` 안 둘이다. `MOVED_UX_KEYS`·`MOVED_SCREEN_*` 를 읽는 파일은 `omikuji-i5.test.ts`·`omikuji-i5-exports.test.ts` 와 QA 시험 둘(`task1-keys-verses`·`env`)이다. 이름과 `{from to}` 모양을 유지한다.
- R6 `from` 두 겹 훑기는 `test/` 의 (나) 문자열을 못 본다. QA 가 그 시험을 새 Key 로 옮기면 (나)도 세 경로로 넓히는 후속을 발견 목록에 적는다.
- R7 저장 틀이 비어 있다. 나중에 DOM 으로 이미지를 그리게 바뀌면 이 틀 안에 둔다. 지금 레이아웃 폭에는 영향이 없다(0×0 `absolute`).
- R8 알약 버튼은 유지한다(판정 요약). `CALM_PRIMARY`·`CALM_OUTLINE` 로 바꿀지는 S5 시각 대조에서 판정한다.
- R9 새 Key `shared_date` 는 날짜 `p` 에 속성 하나만 더한다. 화면 모양은 안 바뀐다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 일부 충족 · integration `tc-008`·`tc-009` green(base 리포트에서는 red)<br>V3 일부 충족 · unit 게이트 시험 둘 green | skip: graphify MCP 가 worktree 에서 막혀 Grep 으로 대체. `showsMainPath` 호출처는 `OmikujiResult.tsx` 한 곳이다 | base(2aa5468d, 구현 전 리포트 `.task2-base-acc.json`)에서 `TC-epic-20261119-i2-008`·`009` 가 failed 이고 구현 뒤 리포트에서 passed 다. base 의 `showsMainPath` 는 `return true` 스텁이었다 | - 테스트: apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts ← V3 — `omikuji main path only for non-hyung grades`·`omikuji hyung pool has no burn or price words` 케이스 2개 / 경계값 1·null 빈값 1<br>- 테스트: apps/web/components/omikuji/__tests__/omikuji-result.test.tsx ← V1 — 「흉 결과를 그리면 본편 길·본편 안내 문단·그 위 구분선이 없다」·「길·보통 결과를 그리면 구분선 아래 본편 안내 문단과 본편 길이 하나씩 나온다」·「흉 결과 본문은 본편 길 없이 클라이언트 컴포넌트 둘만 둔다」 케이스 3개 / 화면 동작 3 |
| 2 | V1 일부 충족 · integration `tc-010` green 유지, `tc-002` 의 결과 화면 Key 단언 green | skip: 위와 같다. 컴포넌트 시그니처와 props 는 그대로다 | base 리포트에서 `TC-epic-20261119-i2-002` failed(결과 화면 Key 0개), 구현 뒤 passed | - 테스트: apps/web/components/omikuji/__tests__/omikuji-result.test.tsx ← V1 — Key 도우미를 새 값으로 바꿨다(케이스 수 변화 없음)<br>- 테스트: apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx ← V1 — Key 도우미를 새 값으로 바꿨다(케이스 수 변화 없음) |
| 3 | V1 일부 충족 · integration `tc-001`·`tc-005`·`tc-006` green(base 리포트에서는 red)<br>V8 구조 조건 충족 · `-mt-2` 제거, 주소 줄만 `CALM_URL_LINE` | skip: 위와 같다 | base 리포트에서 `TC-epic-20261119-i2-001`·`005`·`006` failed, 구현 뒤 passed | - 테스트: 새 시험 없음. 인수 시험 `tc-001`·`tc-002`·`tc-005` 가 이 batch 를 본다 |
| 4 | V1 일부 충족 · integration `tc-002` 전체 green, `tc-006` green | skip: export 시그니처·props·공용 상수를 바꾸지 않았다 | `OmikujiShared.tsx` 의 `shared_date` 속성을 Edit 로 빼자 `tc-002` 가 `ux.epic_20261119_i2.03.shared_date: 0개` 로, `shared-view.test.tsx` 가 `expected [] to have a length of 1` 로 red. 복구 뒤 열여섯 파일 green | - 테스트: apps/web/components/omikuji/__tests__/shared-view.test.tsx ← V1 — 「공유 보기를 그리면 날짜 줄·단계 이름·시조 세 줄·풀이 첫 문장·뽑으러 가기 링크가 나온다」 케이스 1개(기존 케이스에 날짜 줄 단언을 더함) / 화면 동작 1 |
| 5 | V1 일부 충족 · integration `tc-001`·`tc-004` green | skip: 클래스 문자열만 바꿨다 | 해당 없음. 판정을 바꾸지 않는 클래스 변경이다 | - 테스트: 새 시험 없음 |
| 6 | V1 충족 · integration test/acceptance/epic-20261119-i2 열일곱 파일 green(래퍼 `--only` 열일곱, `GATE_PARTIAL_RESULT=green`)<br>V3 충족 · unit apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts 일곱 it green<br>V4 충족 · static 래퍼 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`<br>V5 충족 · static `ui_lint.py apps/web` 출력 0줄<br>V6 충족 · static Grep 옛 접두 `apps/web`·`test` 0건, TC-012 green<br>V7 충족 · static `git diff --name-only` 에 `test/` 0건<br>V8 구조 조건 충족 · unit 게이트 시험 `omikuji screens have no overflow-prone classes`, 측정은 out-of-scope(S5)<br>V2 미충족(not-yet) · integration 앞 증분 인수 시험 `omikuji-draw-i2`~`i5`·`epic-20261119` 마흔세 파일 중 열세 파일 red(실패 70건). 그중 `omikuji-draw-i2`~`i5` 후보 열한 파일에서 열 파일이 red(66건)이고 R1(가) 목록과 같다. `integration_test/acceptance` 는 돌리지 않았다. 미결 사안 첫 행의 결정을 기다린다 | skip: graphify MCP 가 worktree 에서 막혀 Grep 으로 대체. 삭제한 `uxKeyE20261119`·`EPIC_20261119_KEYS` 의 `apps/web` 호출처는 `ux-key.ts` 안 둘 외 0곳이다. `MOVED_*` 를 읽는 파일은 `omikuji-i5.test.ts`·`omikuji-i5-exports.test.ts` 와 QA 시험 둘(`task1-keys-verses`·`env`)이다. 이름과 `{from, to}` 모양은 그대로다. 새로 내보낸 `MOVED_PREV_EPIC` 의 호출처는 `ux-key.ts` 안 한 곳이다 | 시험 넷 모두 red 확인 후 복구. 키 목록 값 하나를 `main_pathx` 로 바꿔 `omikuji i2 keys unique and complete`(`toEqual(KEYS_MD_REGISTRY)`)와 `omikuji moved keys leave no old strings`(`to` 가 목록 밖) red. 옛 `try_draw` 문자열을 `omikuji-i2.test.ts` 에 되돌려 `omikuji moved keys leave no old strings` red(`옛 Key ux.omikuji_draw_i2.03.try_draw 가 남은 파일`). `OmikujiShareNotFound.tsx` 의 `main` 에 `whitespace-nowrap` 을 더해 `omikuji screens have no overflow-prone classes` red(`OmikujiShareNotFound.tsx=1`). `events.ts` 의 `draw_index` 값에 `done` 을 더해 `omikuji draw params exclude personal values` red(`draw_index: done`). 모두 Edit 로 복구했고 복구 뒤 `omikuji-epic-20261119-i2.test.ts` 일곱 it green | - 테스트: apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts ← V3 — 케이스 4개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>- 테스트: apps/web/test-support/__tests__/omikuji-i5-exports.test.ts ← V1 — 기존 케이스의 `to` 단언을 새 목록에 맞게 바꿨다(케이스 수 변화 없음)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음(it 이름은 ADR-0050 6절이 정했다)<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |

batch 6 행의 V2 숫자는 워커가 부분 실행으로 센 것이다. 전체 실행 결과는 아래 결정 기록이 정본이다.

### 결정 기록: 앞 증분 인수 시험은 QA 시험 수정을 요청한다 (2026-11-23)

- 인수 시험 전체(`corepack pnpm test test/acceptance integration_test/acceptance`)를 구현 전(base 2aa5468d)과 구현 뒤에 JSON 리포트로 받아 testcase 이름으로 견줬다. base 는 1880건 중 26건 failed, 구현 뒤는 78건 failed 다.
- base 에서 failed 였다가 구현 뒤 passed 가 된 것은 14건이다. `TC-epic-20261119-i2-001`·`002`·`005`·`006`·`008`·`009`·`011`·`012`, `TC-epic-20261119-002`·`014`·`015`·`016`·`017`, `TC-omikuji-draw-i5-001` 이다.
- base 부터 failed 이고 그대로인 것은 9건이다. 다른 에픽의 시험 8건(`TC-epic-20261104-034`, `TC-epic-20261115-i2-002`·`003`·`004`·`007`, `TC-epic-20261116-i2-005`·`008`, `TC-result-expectation-gap-035`)과 `TC-epic-20261119-001` 이다. 뒤의 것은 세 라우트의 `data-calm` 표시·`rounded-full` 0번·calm 반경 토큰을 요구한다. 네 갈래 밖이라 고치지 않았다(발견 목록).
- 구현 뒤 새로 failed 인 것은 앞 증분 인수 시험 열두 파일의 66건이고 `TC-omikuji-draw-i3-003` 흉 3건은 base 부터 failed 다. 모두 이 task 가 의도해 바꾼 동작의 옛 기대값이다. (가) 결과·공유 요소를 옛 Key 로 찾는다(ADR-0050 2.1 이 Key 를 `ux.epic_20261119_i2.<NN>.<element>` 로 옮기라고 정했다). (나) 중흉 결과에서 본편 길을 찾는다(ADR-0050 2.3 과 UXDR-0042 가 흉 결과의 본편 길을 뺐다).
- 열두 파일: `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts`, `omikuji-draw-i3/task1-server.test.ts`·`task2-result-server.test.ts`·`task2-result.test.tsx`·`task3-events.test.tsx`·`task3-share.test.tsx`, `omikuji-draw-i4/task1-result-server.test.ts`·`task1-save-image.test.tsx`·`task2-verses.test.ts`·`task3-events.test.tsx`, `omikuji-draw-i5/task1-events.test.tsx`·`task1-save-status.test.tsx`.
- 임시 탐침(커밋하지 않은 시험 수정)으로 시험만 고치면 닫히는지 확인했다. 도우미 `test/acceptance/omikuji-draw-i2`~`i5` 의 `support/constants.ts` 넷(`key`·`i2Key`·`k4`·`o3`·`i2`·`k5`)이 옮긴 요소를 새 Key 로 내게 하고 글자째 적힌 옛 Key 네 파일을 새 값으로 바꿨다. 네 묶음 332건 중 324건이 passed 였다. 남은 8건 중 3건은 도우미 값을 고정한 `env.test.ts`(i3·i4·i5)이고 5건은 중흉 결과에서 본편 길을 찾는 `task3-events`(i3 의 161·235·333줄, i4 의 221·262줄)다. 뒤의 두 파일의 픽스처 단계를 `junghyung` 에서 `jungun` 으로 바꾸자 13건 모두 passed 였다. 탐침은 모두 되돌렸고 `git diff --stat -- test integration_test` 가 비었다.
- 그래서 `test/` 는 고치지 않고(V7) QA 시험 수정을 요청한다. V2 는 그 수정 뒤에 닫힌다.

### 리뷰 반영 (2026-11-23)

- 넘침 게이트 시험의 정규식이 `sm:-mx-4` 처럼 접두가 붙은 음수 margin 과 `style={{ maxWidth: 320 }}` 같은 숫자 너비를 놓친다는 지적이 맞았다. 음수 margin 식을 앞 글자 기준으로 바꾸고 「인라인 숫자 너비」 식을 더했다. 양성 견본 여섯과 음성 견본 넷(캔버스 크기 객체 포함)을 시험에 넣었다.
- revert-to-red: `OmikujiShareNotFound.tsx` 의 `main` 에 `sm:-mx-4` 를 임시로 넣자 `omikuji screens have no overflow-prone classes` 가 `음수 margin이 든 파일: OmikujiShareNotFound.tsx: -mx-4` 로 red 였다. 고치기 전 식은 이 꼴을 못 잡는다. Edit 로 복구했다.
- `omikuji-i5.test.ts` 의 같은 이름 시험이 쉰다섯 짝을 모든 파일에 훑어 10.6초 걸렸다. 옛 Key 머리가 든 파일만 남기는 사전 필터를 넣어 1.4초가 됐다. 머리는 `from` 의 앞 두 마디라 `from` 을 가진 파일은 반드시 남는다. 한도 60초는 병렬 부하 여유로 둔다.
- `MOVED_PREV_EPIC` 은 ADR-0050 6절 공개 목록에 없고 밖에서 읽는 곳이 없어 `export` 를 뺐다. 2절 표의 「새 export」 는 모듈 안 상수로 읽는다.
- 넘기는 것: 게이트 시험의 훑기를 세 경로로 넓히는 후속(R6)에서는 `test/acceptance/epic-20261119-i2/tc-009`·`tc-010` 이 옛 `saju_cta` 값을 부재 단언용 글자로 갖고 있다는 점을 QA 와 함께 정한다.

### 화면 확인 (2026-11-23)

- `web_shot.py` 로 세 경로를 375·1280·375 다크로 찍었다. `/omikuji` 는 세 장 모두 HTTP 200, `scrollWidth` 가 폭과 같고 콘솔 오류 0건이다.
- `/omikuji/result/2026-11-22/1` 과 `/omikuji/s/k7Qm2xPa9c` 는 기록이 없어 찾을 수 없음 화면이다. HTTP 404 가 의도된 응답이고 콘솔 1건은 그 404 다. 여섯 장 모두 `scrollWidth` 가 폭과 같다. 래퍼 끝 줄은 404 때문에 `WEB_SHOT_RESULT=fail shots=9` 다.
- 뽑은 결과 화면과 공유 화면은 개발 서버에 뽑기 기록이 없어 찍지 못했다(미확인). jsdom 인수 시험 `tc-002`·`tc-009` 가 요소와 클래스를 본다.
- `ui_lint.py apps/web` 출력 0줄이다.

### 발견 목록

- `test/acceptance/epic-20261119/tc-001-calm-source.test.ts` 가 base 부터 red 다. 세 라우트 틀의 `data-calm="true"`, `rounded-full` 0번, 테마의 calm 반경 8px 토큰을 요구한다. 이 task 범위(Key·넘침·본편 길) 밖이다.
- 사이트 공통 바닥 틀에 「취소·환불 정책」 링크가 있다. 가격 글이나 구매 링크는 보지 못했다. 틀은 고치지 않았다.
- `omikuji-i5.test.ts` 의 소스 훑기에 낱말 경계를 넣었다. 새 `from` 인 `…i4.02.redraw` 가 남겨 둔 Key `…i4.02.redraw_past` 에 부분 문자열로 걸려서다. 같은 시험의 한도를 60초로 올렸다(쉰다섯 짝을 훑는다).
- QA 가 앞 증분 시험을 새 Key 로 옮긴 뒤에는 게이트 시험의 두 겹 훑기에서 `apps/web` 만 보던 짝도 세 경로로 넓힐 수 있다(R6).

- 결정 기록 (2026-11-25, 하네스): `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts`, `test/acceptance/omikuji-draw-i3/task1-server.test.ts`, `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts`, `test/acceptance/omikuji-draw-i3/task2-result.test.tsx`, `test/acceptance/omikuji-draw-i3/task3-events.test.tsx`, `test/acceptance/omikuji-draw-i3/task3-share.test.tsx`, `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts`, `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx`, `test/acceptance/omikuji-draw-i4/task2-verses.test.ts`, `test/acceptance/omikuji-draw-i4/task3-events.test.tsx`, `test/acceptance/omikuji-draw-i5/task1-events.test.tsx`, `test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx`, `test/acceptance/omikuji-draw-i2/support/constants.ts`, `test/acceptance/omikuji-draw-i3/support/constants.ts`, `test/acceptance/omikuji-draw-i4/support/constants.ts`, `test/acceptance/omikuji-draw-i5/support/constants.ts`, `test/acceptance/omikuji-draw-i3/env.test.ts`, `test/acceptance/omikuji-draw-i4/env.test.ts`, `test/acceptance/omikuji-draw-i5/env.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-3(PR #833)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-3 -->

## N. Notes

- 조사 한계: qmd MCP 연결이 실패했다. graphify MCP 는 막혔다. 인수 시험 red 기준선은 구현 전에 `.task2-base-acc.json` 으로 떴다(커밋하지 않는다).
- 선행 발견 승계: TASK-1 발견 목록의 `-mt-2`(B3)와 `ux-key.ts` 옛 함수·상수와 `omikuji-i5-exports.test.ts` 옛 문자열(B6)을 이 task 가 닫는다. 주 버튼 알약은 R8 이다.
- 워커 brief 에 넣을 값: `design_md: .planning/epics/epic-20261119-i2/brief.md`(4.6 절). `stack_references: ~/.ai-config/stacks/nextjs/ui-guidelines.md` 와 `~/.ai-config/references/ui-quality.md`.
