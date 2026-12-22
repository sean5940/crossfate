<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: reading-accuracy-fix
task-id: TASK-4
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/tasks/TASK-4.md
  - .planning/epics/reading-accuracy-fix/context/TASK-4.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 덤프 비교 한도와 앞 에픽 인수 시험 기대값 맞추기

## 판정 요약

- 만드는 것: TC-002·010 의 1e-9 비교, 새 계산에 맞춘 앞 에픽 인수 시험 기대값, 다시 뽑은 렌더 골든 42개.
- 지금 판정할 것: V2 를 글자 그대로 지키지 못한 것을 받아들일지. 세 시험이 `1d9abb11` 의 실패 자리로 돌아가지 않고 통과한다.
- 남은 위험: 기준 파일이 지금 판에서 뽑혀 일부 앞 에픽 회귀 시험은 이 에픽의 변화를 더는 가리지 못한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V2 의 세 시험(epic-20261116 TC-004, i2 TC-006, i3 TC-003)이 머리에서 통과한다. `1d9abb11` 에서는 `compat.p01.ko` 등 여덟 자리가 옛 기준과 달라 실패했다. 기준 파일을 새로 뽑은 TASK-3 뒤에 차이가 없어졌다 | 리뷰어 | 통과를 V2 충족으로 볼지 정한다. 일부러 다시 실패시키지 않았다 |
| V7 의 두 정적 검사가 0건이 아니다. 모두 이 에픽이 건드리지 않은 자리다 | 리뷰어 | 기존 위반으로 볼지 정한다 |
| i3 `changed-expectations`, i4 `kept-sentences`·`type-page-overlap` 이 지금과 지금을 견주는 빈 비교가 될 수 있다(TASK-3 예고) | S5 | 시험마다 남길지 정한다 |

고른 갈래:

- 유형 페이지 메타의 대표 값 변화는 ADR-0073 2.6 재생성의 결과로 보았다. 단언은 고치지 않았다.
- 골든은 시험의 갱신 길(`-u`)로 다시 뽑고 차이를 읽었다. 결과 골든 10개는 문장과 순서만 바뀌었고 태그·Key·class 는 그대로다. 유형 페이지 32개는 대표 값과 그 설명, 예시 생년월일, 그 값을 묻는 질문만 바뀌었다.
- 골든을 뽑을 때 파일 경로를 준 명령 둘은 권한 규칙에 막혔다. 허용된 전체 인수 명령에 `-t` 로 네 시험만 골라 뽑았다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 이 에픽 두 시험 | V3 충족 · TC 001~020 모두 통과, `1e-9` 가 두 파일에 있다 | 제품 코드 변경 없음 | `1d9abb11` 에서 이 에픽 TC 열 건이 red | 테스트: `test/acceptance/reading-accuracy-fix/timing.test.ts`, `test/acceptance/reading-accuracy-fix/sky.test.ts` |
| 2 앞 에픽 기대값 | V1 충족 · 새 실패 0, 건너뜀 28 대 28<br>V2 글자와 다름 · 세 시험이 통과한다<br>V5 충족 · 출처는 아래 표 | 제품 코드 변경 없음 | 고치기 전 머리에서 새 실패 12건 | 테스트: `integration_test/acceptance/epic-20261116-i4/acceptance-baseline.test.ts`, `integration_test/acceptance/epic-20261116/reaction-items.test.ts`, `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx`, `integration_test/acceptance/e2-e3-54-23/task5-result-view.test.ts`, `integration_test/acceptance/e2-e3-54-23/task5-timing-block.test.ts`, `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts`, `test/acceptance/epic-20261104/task4-selection-golden.test.ts`, `test/acceptance/epic-20261115-i2/regression.test.ts` |
| 3 골든 다시 뽑기 | V1 충족 · `-u` 없이 전체 인수에서 통과 | 제품 코드 변경 없음 | 고치기 전 머리에서 네 TC 가 red | 테스트: `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`, `test/acceptance/seo-geo-aeo/golden-body-text.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts` |

V4·V6 과 TC 미리보기 결과는 PR 확인 기록에 적는다.

### 전체 인수 결과

| 판 | 전체 | 통과 | 실패 | 건너뜀 |
|---|---|---|---|---|
| `1d9abb11` | 2114 | 2008 | 78 | 28 |
| 고치기 전 머리(`60488d3f`) | 2114 | 2007 | 77 | 30 |
| 고친 뒤 머리 | 2114 | 2021 | 65 | 28 |

`1d9abb11` 의 78건은 앞 에픽 등 68건과 이 에픽 TC 10건이다. 머리의 65건은 모두 그 68건 안에 있다. 빠진 셋은 V2 의 세 시험이다.

### 기대값의 새 출처

| TC | 새 출처 |
|---|---|
| epic-20261116-i4-004 | 앞 기준 커밋 `337c2cf9` 를 시험에 글자 상수로 고정 |
| epic-20261116-006 | 유형 페이지 문장 자료(`typePageSentences`). 나눌 수 없는 결과에 쓴다 |
| epic-20261116-007 | 시기 항목의 화면 Key 셋(글·맞다·저장됨) |
| e2-e3-54-23-016·020 | ADR-0073 2.2 를 시험이 따로 계산한 `shownTimingBandExpected` 와 고정 문장 표 |
| result-expectation-gap-013 | 값은 그대로. 키 순서를 보지 않는 비교로 바꿈 |
| epic-20261104-033 | TASK-3·TASK-1 재생성 기준과 소축 점수로 따로 계산한 유형 키 |
| epic-20261115-i2-006 | TASK-1 재생성 기준(`1d9abb11`) |
| fortune-calendar-025·050, seo-geo-aeo-010·015 | 새 계산으로 다시 뽑은 렌더 골든 |

### 정적 검사(V7)

- `cf:build`: 성공.
- `aic-seo-static`: 10건. `faq_missing`, `description_missing`, `jsonld_missing`, `legal_link_missing`, `og_missing`, `static_text_empty`, `title_missing`, `llms_missing`, `robots_missing`, `sitemap_missing`.
  - 페이지가 동적 렌더라 `.open-next` 에 `index.html` 이 없다. 앞 에픽 구현 문서(svg-css-8-280ms TASK-1 등)도 같은 10건을 적었다. 이번에 `1d9abb11` 을 빌드해 견주지는 않았다.
- `aic-ui-lint`: `design_color_drift` 5건. `app/globals.css` 17·23·25·311 줄과 `lib/design/pastel-tokens.ts` 13 줄이다. `1d9abb11` 도 같은 5건이다.

### `1d9abb11` 부터 실패하던 시험

머리에서도 실패하는 65건은 리포트의 첫 단언 메시지가 두 판에서 같다. type-intro-pages-32-006 은 메시지 머리에 임시 경로가 찍혀 그 뒤를 견주지 못했다.

| 시험 | `1d9abb11` 실패 이유 | 머리 실패 이유 |
|---|---|---|
| epic-20261116-004 | 옛 기준과 다른 자리 8(`compat.p01.ko` 등) | 통과 |
| epic-20261116-i2-006 | 옛 기준과 다른 자리 8(두 절 밖) | 통과 |
| epic-20261116-i3-003 | 옛 기준과 다른 자리 8(두 절 밖) | 통과 |
| age-limit-off-001 | B13k 결과 화면의 나이 제한 글 개수가 다르다 | 같다 |
| global-launch-014 | 결과 페이지에 열어보기 버튼이 0개 | 같다 |
| global-launch-015 | 국내 결제 시작이 `free_open` 으로 거절 | 같다 |
| global-launch-016 운세 | `ux.open_to_unlock.01.toc` 가 없다 | 같다 |
| global-launch-016 궁합 | `ux.open_to_unlock.02.toc` 가 없다 | 같다 |
| global-launch-017 luck-deep | 열어보기 버튼이 없다 | 같다 |
| global-launch-017 match-deep | 열어보기 버튼이 없다 | 같다 |
| global-launch-045 여덟 화면 | 안내·문의처가 리포트 자리에 없다 | 같다 |
| global-launch-045 네 화면 | 국내 결제 시작이 거절 | 같다 |
| omikuji-draw-003 (d1) | DAY0 행이 0건(기대 3) | 같다 |
| omikuji-draw-003 (file) | DAY0 행이 0건(기대 3) | 같다 |
| omikuji-draw-004 | 첫 요청 뒤 저장소 행이 1개가 되지 않는다 | 같다 |
| omikuji-draw-007 (d1) | 저장된 행의 단계가 `undefined` | 같다 |
| omikuji-draw-007 (file) | 저장된 행의 단계가 `undefined` | 같다 |
| result-expectation-gap-001 | 직계 자식 덩어리가 5(기대 4) | 같다 |
| result-expectation-gap-035 | 덩어리 Key 직계 자식이 4(기대 3) | 같다 |
| result-expectation-gap-036 | 배치가 `split`(기대 `single`) | 같다 |
| type-intro-pages-32-006 | 자식 vitest 종료 코드가 기대와 다르다 | 같은 단언 |
| auto-deploy-s6-005 | 구매 버튼이 없어도 종료 코드 0(기대 1) | 같다 |
| auto-deploy-s6-009 넷째만 실패 | 넷째 확인이 통과로 나온다 | 같다 |
| auto-deploy-s6-009 셋째·넷째 실패 | 넷째 확인이 통과로 나온다 | 같다 |
| epic-20261102-027 측정 아이디 없음 | 결제 확인 칸이 없다 | 같다 |
| epic-20261102-027 콜백 없이 막힘 | 결제 확인 칸이 없다 | 같다 |
| epic-20261102-027 gtag 가 던짐 | 결제 확인 칸이 없다 | 같다 |
| epic-20261102-032 | `checkout_view` 0건(기대 1) | 같다 |
| epic-20261102-035 | 결제 버튼이 없다 | 같다 |
| epic-20261102-036 | `04.restriction_sentence` 가 없다 | 같다 |
| epic-20261102-038 | 결제 확인 칸이 없다 | 같다 |
| epic-20261119-012 | 저장소 행의 단계가 `undefined` | 같다 |
| epic-20261119-015 | `checkout_view` 0건, 결제 확인 칸 없음 | 같다 |
| epic-20261119-i2-003 | 저장소 행의 단계가 `undefined` | 같다 |
| epic-20261119-i2-007 | `checkout_view` 0건 | 같다 |
| epic-20261119-i3-005 (sqlite) | 그날 기록이 0건(기대 3) | 같다 |
| epic-20261119-i3-005 (file) | 그날 기록이 0건(기대 3) | 같다 |
| epic-20261119-i3-007 | 저장소의 첫 뽑기 행이 없다 | 같다 |
| omikuji 가짜 서버 env: drop 모드 | 발급된 행이 0건(기대 1) | 같다 |
| omikuji-draw-i3-001 (sqlite) | 저장된 첫 행이 없다 | 같다 |
| omikuji-draw-i3-001 (file) | 저장된 첫 행이 없다 | 같다 |
| omikuji-draw-i3-002 연결 끊김 | 다시 시도 뒤 행이 0건 | 같다 |
| omikuji-draw-i3-002 서버 실패 | `01.fail_message` 가 0개 | 같다 |
| omikuji-draw-i3-009 (가) | 저장소 행이 없다 | 같다 |
| omikuji-draw-i3-009 (나) | 둘째 뽑기 행이 없다 | 같다 |
| omikuji-draw-i3-009 (다) | 셋째 회차 행이 0건 | 같다 |
| omikuji-draw-i3-009 (라) | 거부 문맥에서 발급된 행이 0건 | 같다 |
| omikuji-draw-i3-010 (1) | `omikuji_share_view.grade` 목록이 17개(기대 7) | 같다 |
| omikuji-draw-i3-010 (2) | 위와 같은 머리 단언 | 같다 |
| omikuji-draw-i3-010 (3) | 위와 같은 머리 단언 | 같다 |
| omikuji-draw-i3-010 (4) | 위와 같은 머리 단언 | 같다 |
| omikuji-draw-i3-010 (5) | 위와 같은 머리 단언 | 같다 |
| omikuji-draw-i3-010 (6) | 위와 같은 머리 단언 | 같다 |
| omikuji-draw-i3-010 (7)(8) | 위와 같은 머리 단언 | 같다 |
| omikuji-draw-i3-010 (9) | 위와 같은 머리 단언 | 같다 |
| omikuji-draw-i3-013 | `checkout_view` 0건 | 같다 |
| omikuji-draw-i4-008 | 저장소 행의 단계가 `undefined` | 같다 |
| omikuji-draw-i4-010 | `checkout_view` 0건 | 같다 |
| omikuji-draw-i5-006 (가)(나)(다) | 저장소 행의 단계가 `undefined` | 같다 |
| omikuji-draw-i5-006 (마) | 거부 문맥에서 발급된 행이 0건 | 같다 |
| omikuji-draw-i5-009 (나) | `checkout_view` 0건 | 같다 |
| omikuji-draw-i6-006 (가)(나)(다) | 저장소 행의 단계가 `undefined` | 같다 |
| omikuji-draw-i6-006 (마) | 거부 문맥에서 발급된 행이 0건 | 같다 |
| omikuji-draw-i6-008 (나) | `checkout_view` 0건 | 같다 |
| svg-css-8-280ms-003 | `data-paper` 가 없다(기대 `folded`) | 같다 |
| svg-css-8-280ms-004 | `data-paper` 가 없고 연출 합이 `NaN` | 같다 |
| svg-css-8-280ms-005 | 렌더 직후 판이 기대와 다르다 | 같다 |
| svg-css-8-280ms-006 | `data-paper` 가 없다(기대 `folded`) | 같다 |

## N. Notes

- PR #1042(옛 TASK-2 가지)의 고침은 읽고 새 가지에 다시 적었다. 다시 뽑은 골든 42개는 그 가지의 것과 글자까지 같다.
- epic-20261104-033 은 문장과 출처 칸의 차이를 허용한다. 출처까지 견주는 것은 판정이 그대로인 두 쌍뿐이다. 나머지 76쌍의 문장은 이 시험이 지키지 않는다.
- `cf:build` 는 `.next/standalone` 과 `.open-next` 에 단위 시험 사본을 남긴다. TC 미리보기가 그 사본 때문에 한 번 red 였다. 사본을 지우고 다시 돌려 green 을 받았다.
- 전체 인수를 돌리면 `next dev` 가 `apps/web/tsconfig.json` 을 바꾼다. 이 변경은 되돌렸고 커밋하지 않았다.
