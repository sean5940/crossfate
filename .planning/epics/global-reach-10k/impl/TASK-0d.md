<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: global-reach-10k
task-id: TASK-0d
input-docs:
  - .planning/epics/global-reach-10k/brief.md
  - .planning/epics/global-reach-10k/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 TC 열아홉과 고정 파일 넷, 앞 에픽 기대값 고침

## 판정 요약

- 만드는 것: `test/acceptance/global-reach-10k/` 에 시험 13파일 40건과 고정 파일 넷을 둔다. 스텁 위에서 39건이 단언 실패로 red 이고 TC-global-reach-10k-013 만 통과한다.
- 고친 앞 에픽 TC: TC-epic-20261104-029·042, TC-epic-20261115-2-002·003·005, TC-omikuji-draw-i3-007. 042 는 지금도 green 이고 나머지는 구현 전이라 red 다.
- 지금 판정할 것: 카카오 주소의 기대값이 task 문구와 다르다. task 2절은 `withShareMarker(<지금 기대값>, <surface>)` 로 적었다. ADR-0076 2.4 는 카카오 주소에 utm 을 붙이지 않는다. ADR 을 따라 표지만 붙은 주소를 기대한다. 이대로 구현하면 카카오 공유의 utm 유입 집계가 끊긴다.
- 함께 판정할 것: 유형 쪽의 언어 기대가 승인된 계획 문구보다 느슨하다. 계획의 TC-global-reach-10k-003·021 은 유형 쪽 전체에 영어 hreflang 0개와 `/en` 링크를 요구한다. 시험은 등록표에 영어 짝이 있으면 그 짝을 기대한다.
- 남은 위험: 그룹 화면이 상자를 `ShareViewTracker` 로 실제로 감쌌는지는 보지 못한다. 이벤트 시험이 상자를 직접 감싸 그린다. 그룹 화면이 `surface` 를 넘기는지는 `share-group-page.test.ts` 가 보이는 주소로 본다. 결과·궁합·뽑기는 화면을 통째로 그려 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 카카오 주소에서 utm 을 빼는 기대값 | PR 리뷰 | ADR-0076 2.4 대로 둘지 utm 을 남길지 정한다. 남기면 TC-global-reach-10k-012, TC-epic-20261104-029, TC-epic-20261115-2-003 을 고친다 |
| TASK-2 2절은 초대 화면도 `surface` 를 넘긴다고 적었다. 계획의 공유 화면은 넷이고 초대 화면이 없다 | TASK-2 | 초대 화면에 표지를 붙이면 TC-epic-20261115-2-004 가 깨진다. 붙이지 않거나 이 시험의 기대값을 QA 가 고친다 |
| 유형 쪽(`type`)의 언어 | PR 리뷰 | 등록표를 따를지 한국어 전용으로 할지 정한다. 근거는 아래 「유형 쪽 언어」. 한국어 전용이면 TC-global-reach-10k-002·003·021 과 TC-seo-geo-aeo-006 을 함께 고친다. 배포 뒤 수동 TC 의 「영어 유형 쪽 주소가 없다」도 이 판정을 따른다 |
| 틀 표지를 달 수 있는 요소가 계획의 목록(T04·T05·T07)뿐이다 | TASK-1 | `impl/TASK-0a.md` 가 후보로 든 라벨·출처 줄·체계 이름 `p` 에는 표지를 달 수 없다. 같은 문단으로 잡히면 `p` 가 아닌 요소로 바꾸거나 계획 목록을 고친다 |
| `share-events-omikuji.test.ts`·`share-group-page.test.ts` 가 TASK-2 V4 명령에 없다 | TASK-2 | TC-global-reach-10k-017 과 012 라 V4 를 볼 때 함께 돌린다 |
| V7 의 「그 밖의 앞 에픽 TC 는 green」 이 base 부터 거짓이다 | PR 리뷰 | base red 를 이 task 의 회귀로 세지 않는지 확인한다. 아래 「base 부터 red」 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 새 인수 시험과 고정 파일 | V2 충족 · integration·widget 39건 실패, 모두 단언 실패. import 오류·TypeError 0건, skip 0건<br>V3 충족 · TC-global-reach-10k-013 통과<br>V4 충족 · static 서로 다른 TC 19종, 007·020 없음<br>V5 충족 · static 두 확인 모두 0건<br>V6 충족 · static 고정 파일을 계획 표와 `impl/TASK-0a.md` 값에 눈으로 대조했다 | 제품 코드를 바꾸지 않아 묻지 않았다 | 스텁 위의 red 가 그 확인이다. 구현 뒤 green 은 아직 볼 수 없다 | 테스트(`test/acceptance/global-reach-10k/`): `sitemap.test.ts` 색인 못 할 주소가 사이트맵에 실림. `hreflang.test.ts` 되가리키지 않는 대체 언어와 등록표 밖 메타데이터. `language-links.test.ts` 없는 언어 짝으로 가는 언어 링크. `body-overlap.test.ts` 겹치는 본문과 잘못 단 틀 표지. `related.test.ts` 이어 읽기 링크의 부족과 언어 섞임. `share-marker.test.ts` 표지가 주소의 나머지를 바꿈. `share-links.test.tsx`·`share-group-page.test.ts` 나가는 주소에 표지가 빠짐. `share-events.test.tsx`·`share-events-omikuji.test.ts` 공유 이벤트의 누락과 중복. `entry.test.ts` 유입 갈래 오판. `entry-beacon.test.tsx` 유입 이벤트의 누락과 중복. `consent.test.tsx` 동의 전에 이벤트가 나감<br>테스트 이름: TC-ID 를 앞머리에 두고 보는 동작을 한국어 문장으로 적었다<br>케이스 판단: 테스트 계획의 표 행을 모두 돈다. 스텁에서 이미 맞는 단언만으로 된 시험은 013 말고는 두지 않았다<br>주석 문체: 점검함 |
| 앞 에픽 기대값 고침 | V7 부분 충족 · 전체 인수 실행에서 110 실패, 2092 통과, 28 skip. 110 은 새 시험 38, 고친 앞 에픽 시험 7, 그 밖 65 다. 단언 아닌 실패는 0건. 이 수치는 72a310ba 에서 쟀다. 그 뒤 새 시험이 하나 늘었고 바꾼 파일만 다시 돌렸다<br>V8 충족 · static 확인 8 표의 다섯 파일만 바꿨다 | 해당 없음 | 고친 TC 는 스텁 위에서 red 가 됐다. TC-epic-20261104-042 는 green 을 지켰다 | 테스트: `test/acceptance/epic-20261104/task5-match-share.test.tsx`, `test/acceptance/epic-20261115-2/share-result-box.test.tsx`·`share-match-box.test.tsx`·`share-group-box.test.tsx`, `test/acceptance/omikuji-draw-i3/task3-share.test.tsx`<br>테스트 이름: 바꾸지 않음<br>케이스 판단: 표지를 하나 떼어 확인한 뒤 기존 골든과 견준다. 골든 파일은 고치지 않았다<br>주석 문체: 점검함 |

## N. Notes

### base 부터 red

- 비교한 base 는 dae9591c 다. 같은 명령으로 65 실패, 2098 통과, 28 skip 이 나왔다.
- 두 판의 「그 밖」 65건을 이름으로 견줬다. 64건이 같고 한 건이 다르다.
- 다른 한 건은 `test/acceptance/epic-20261220/render.test.ts` 안에서 갈렸다. 이 판은 TC-epic-20261220-006, base 는 008 이 실패했다. 이 판에서 그 파일만 돌리면 통과한다. 전체 실행의 부하 때문에 흔들린 것으로 보고 원인은 더 파지 않았다.
- base red 는 나이 제한, omikuji-draw 계열, global-launch, result-expectation-gap, auto-deploy-s6, epic-20261102, epic-20261116 계열, epic-20261119 계열, svg-css-8-280ms, type-intro-pages-32 에 있다.

### 고치지 않은 확인 8 의 시험

- 사이트맵과 공개 주소 목록 시험은 유형 허브와 뽑기를 이미 한국어 전용으로 기대한다. 지울 영어 주소가 없다.
- `share-invite-box.test.tsx` 는 초대 화면이라 그대로 뒀다. 결과 화면의 그룹 자리도 네 화면 밖이라 표지 없는 주소를 기대한다.

### 유형 쪽 언어

- 계획의 TC-global-reach-10k-003·021 원문은 유형 쪽을 모두 영어 짝 없는 쪽으로 다룬다.
- ADR-0076 2.1·2.10 은 「영어 짝 없는」 쪽에만 그 규칙을 건다.
- `impl/TASK-0a.md` 의 감사는 영어 유형 32쪽에서 문제를 찾지 못했다. 한국어 전용 후보는 뽑기와 유형 허브 둘이다.
- TASK-1 V4 는 TC-seo-geo-aeo-006 이 green 이기를 요구한다. 그 시험은 유형 쪽에 영어 hreflang 이 있기를 기대한다.
- 두 요구가 함께 설 수 없어 시험이 등록표를 읽고 판정하게 했다.

### 가정

- 그룹 화면의 초대 링크 `href` 는 표지 없는 주소로 둔다. TC-fortune-calendar-037 이 그 주소를 지킨다.
- `ShareViewTracker` 의 자식은 DOM 요소 하나로 본다. 상자와 화면이 둘 다 감싸면 `share_view` 가 두 건이 되어 시험이 red 가 된다.
- T07 선택자는 `main > section:last-of-type` 이다. 구현이 섹션 순서를 바꾸면 다른 요소를 가리킨다.
- 이어 읽기의 `korean-only-guide` 행은 실제 한국어 전용 글이 없어 어느 언어에도 없는 slug 로 대신했다.

- 표지 이름은 `share` 다. 상류 확인 1 은 `page_type` 없이 보내는 갈래를, 상류 확인 2 는 대상 페이지를 좁히지 않는 갈래를 따랐다.
- 영어 판이 없는 한국어 해설 글이 없어 TC-global-reach-10k-021 의 그 행은 건너뛰었다. 시험 이름 뒤에 적었다.
- 뽑기와 그룹은 영어 화면이 없다. TC-global-reach-10k-012 의 영어 판은 같은 상자를 영어 문구로 그린다.
- 그룹 상자에는 아직 `surface` 칸이 없다. 시험은 `surface` 라는 이름으로 넘긴다. TASK-2 가 같은 이름으로 받아야 한다.
- 기기 공유가 없을 때 「공유」 버튼을 감추는 상자(궁합)는 링크 복사로 본다.
- TC-epic-20261104-042 의 관찰자 threshold 는 중복을 뺀 목록이 `[0.5]` 인지 본다. `share_view` 관찰자가 하나 더 붙어도 된다.
- 화면의 뽑기 공유 Key 머리는 `ux.omikuji_draw_i3.` 이다. brief 의 레지스트리는 `ux.omikuji_draw.02.share_url` 로 적었다. 시험은 화면을 따른다.

### 구현 코드를 본 범위

QA 는 구현 코드를 읽지 않는 것이 규칙이다. 이번에는 아래가 보였다.

- `apps/web/lib/analytics/events.ts` 의 일부(195~250행)를 읽었다.
- 심볼을 찾는 검색 결과로 공유 상자 네 파일(`ShareBar.tsx`·`OmikujiShareBox.tsx`·`GroupInviteLink.tsx`·`SendLinkBox.tsx`)의 props 와 본문 일부가 보였다.
- `AnalyticsLoader.tsx` 의 script 줄과 `GuideArticleView.tsx`·`GuideCompareBlock.tsx`·`ux-key.ts` 의 Key 줄이 보였다.
- 새 동작의 구현은 아직 없어 기대값은 계획과 ADR 에서만 옮겼다.
