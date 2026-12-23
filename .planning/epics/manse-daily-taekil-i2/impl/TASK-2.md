<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: manse-daily-taekil-i2
task-id: TASK-2
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
  - .planning/epics/manse-daily-taekil-i2/tasks/TASK-2.md
  - .planning/epics/manse-daily-taekil-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 첫 화면·개인 결과의 입구와 검색 노출

## 판정 요약

- 만드는 것: 한국어 첫 화면과 한국어 개인 결과에 만세력·오늘의 일진·택일 입구를 연다. 세 주소를 공개 페이지 등록표에 올리고 제목·설명·WebPage 자료를 붙인다.
- 지금 판정할 것: 앞 에픽 시험 하나(TC-global-reach-10k-003)가 새로 실패한다. 이 시험은 등록표의 모든 한국어 쪽에 `x-default` 를 요구한다. 이번 세 쪽은 대체 언어 주소를 달지 않기로 정했다. 두 요구는 함께 지킬 수 없다.
- 남은 위험: 입구 조각의 글자와 높이가 화면 명세의 숫자와 다르다(아래 「명세와 다른 점」).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `test/acceptance/global-reach-10k/hreflang.test.ts` 106~117행이 세 쪽에도 `x-default` 를 요구한다 | QA | 대체 언어 주소가 없는 쪽을 이 검사 대상에서 뺀다 |
| 입구 이름 16px·조각 높이 약 86px 가 명세의 15px·56px 와 다르다 | 디자이너 | 신년 입구와 같은 모양을 유지할지 정한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 검색 노출 | V3·V5 충족. V8 새 위반 0건 | 다시 지음(22982 노드) | 구현 전에 단위 시험 12건과 메타 시험 6건이 실패했다 | `public-pages.test.ts` ← V5, `page-seo.test.ts` ← V5, `sitemap-entries.test.ts` ← V5, `llms-txt.test.ts` ← V5, `alternates.test.ts` ← V5, `date-tool-pages.test.tsx` ← V3 |
| 입구와 이벤트 | V1·V2·V4·V5 충족. V9 새 위반 0건 | 같은 그래프 | 연속 누름 막기·노출 한 번 막기를 빼고 택일 줄을 비우면 9건이 실패했다 | `date-tool-entry-link.test.tsx` ← V5, `date-tool-entry-tracker.test.tsx` ← V1, `feature-entries.test.ts` ← V5, `home-first-screen.test.tsx` ← V5, `result-page-element.test.ts` ← V1, `adr-0081-exports.test.ts` ← V5 |

- V4: 이번 에픽과 앞 증분의 인수 시험 28건이 모두 통과했다.
- V6: 미충족이다. 새 실패가 한 건 있다(위 표 첫 줄). 견준 커밋은 7f059f9c 이고 그때는 206건 중 10건이 실패했다. 지금은 앞의 10건이 통과하고 TC-global-reach-10k-003 만 실패한다.
- V7: 게이트 래퍼는 install·관련 단위 시험·typecheck·lint 네 가지가 green 이다. 래퍼가 뺀 전체 단위 시험(7753건)과 빌드는 따로 돌려 통과했다.
- V8: `cf:build` 가 성공했다. `aic-seo-static` 은 시작 커밋과 같은 오류 10건이고 새 위반은 0건이다. 세 쪽은 요청 때 그려져 이 검사에 잡히지 않는다. 실제 HTML 은 TC-008 이 본다.
- V9: `aic-ui-lint` 는 시작 커밋과 같은 3건이고 새 위반은 0건이다.

- 결정 기록 (2026-12-23, 하네스): `test/acceptance/global-reach-10k/hreflang.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-3(PR #1106)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-3 -->

## N. Notes

### 명세와 다른 점

- 입구 이름은 16px, 조각 높이는 약 86px 다. 화면 명세의 숫자는 15px·56px 다. 같은 명세가 「기존 기능 입구 조각을 더한다」고 해서 신년 입구와 모양을 맞췄다. 56px 는 최소 높이로 지킨다.

### 스스로 정한 점

- 새 탭으로 여는 누름과 가운데 버튼 누름도 `date_tool_entry_click` 으로 센다. 명세가 「누를 때마다」라고 적었기 때문이다. 이때 브라우저의 기본 동작은 막지 않는다. 오른쪽 버튼은 세지 않는다.
- 입구 노출은 `DateToolEntryTracker` 가 요소를 직접 관찰한다. task 의 기본 갈래를 따랐다.
- 대체 언어 주소를 비우는 판단은 `pageAlternates` 한 곳에만 둔다. 메타와 사이트맵이 같은 값을 쓴다.
- 검색 설명은 화면 제목 아래 문장과 다른 글이다.

### 배치 대조

- 첫 화면: 신년·만세력·오늘의 일진·택일 순서다. 1280 폭에서는 오른쪽 단에 놓인다. 명세와 같다.
- 개인 결과: 공유 줄 아래와 결과 지우기 위에 「이어서 보기」가 놓인다. 명세와 같다.
- 첫 화면·만세력·개인 결과를 375·1280·다크로 찍었다. 아홉 장 모두 가로 넘침과 콘솔 오류가 없다.
- 첫 방문의 375 폭에서는 쿠키 안내와 아래 내비가 입구 일부를 덮는다. 기존 동작이다.

### 이 PR 뒤에도 red 인 인수 시험

- TC-global-reach-10k-003 한 건이다.
- `integration_test/acceptance/epic-20261116-i2`·`i3`·`i4` 의 `type-page-overlap.test.ts` 는 앞 에픽이 미룬 시험이라 건너뛰었다. 통과로 세지 않는다.
