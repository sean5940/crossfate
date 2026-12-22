<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: epic-20261220-i2
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/tasks/TASK-1.md
  - .planning/epics/epic-20261220-i2/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 새 뽑기 2판 발급과 화면 글·궁합 무료 안내

## 판정 요약

- 만드는 것: 새 뽑기를 열 항목 2판으로 발급하고 결과 글을 판 번호로 고른다. 뽑기 화면 글과 궁합 공유 상자 안내도 바꾼다.
- 지금 판정할 것: 앞 에픽 인수 시험이 옛 글과 옛 화면을 기대해 red 다. 아래 표의 첫 두 줄이다.
- 남은 위험: 이관 0014 를 실제 D1 엔진(miniflare)에서 확인하지 못했다. Node SQLite 에서만 봤다.
- 남은 위험: 화면(375·1280·다크)과 3D 막대 숫자를 눈으로 보지 않았다. 연기 시험도 돌리지 않았다.
- 남은 위험: TC-epic-20261220-003 이 한 번 실패했다. 다시 돌리면 통과했고 원인은 모른다(N절).
- 건강 칸: 「진료」·「치료」 를 쓰지 않는다. 금지 낱말과 부딪히는 시안 문구를 쓰지 않았다.
- 공유 상자: 무료 안내 한 줄만 그린다. 링크 저장과 받은 사람 열람을 말하던 두 문장도 빠진다.
- 무료 열기를 끄면 옛 결제 안내가 나온다. 그래서 옛 `ui.json` 키를 지우지 않았다.
- 한국어 밖 여덟 언어의 무료 안내는 원어민 검수를 받지 않았다.
- 결과를 열지 못한 화면: 옛 「찾을 수 없음」 화면을 새 오류 상태로 바꿨다. 저장소 오류도 이 화면으로 받는다.
- 공유 페이지: 문구를 찾지 못한 쪽지는 404 로 끝낸다. 명세가 이 갈래를 정하지 않아 고른 것이다.
- `/omikuji` 에는 원래 og 태그가 없다. 이번에 더하지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 앞 에픽 인수 시험의 옛 기대값(N절 목록) | QA | 새 입구 글과 새 오류 상태에 맞춰 고친다 |
| TASK-0e 의 `match-m-fc-x.closed.html` 골든 변경 | QA(TASK-0e) | 이 골든 변경을 빼거나 시험의 무료 판정 대체를 켠다. 시험이 무료 열기를 끄므로 옛 안내가 맞다 |
| 이관 0014 의 로컬 D1 적용 | 사람 | `corepack pnpm --filter @crossfate/web d1:local` 을 돌린다. 무인 권한이 막았다 |
| V4 의 `aic-seo-static` | S4a | 검사 방법을 다시 정한다. 도구는 폴더 바로 아래 `index.html` 을 찾는데 OpenNext 빌드에는 없다 |
| V5 의 색 위반 5건 | S4a | base 에도 같은 5건이 있다. 0건으로 볼지 새 위반 0건으로 볼지 정한다 |
| 이사·구설 문구와 배포 뒤 화면 | 사람 | TC-epic-20261220-i2-022 와 023 에 서명한다 |

## 6. 자가검증 기록

base 는 `32f21068d500a5777ba00512c0182f66805623e3` 다. 따로 적지 않은 경로는 `apps/web/` 아래다.

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 일부 · acceptance TC 001~019 green. 앞 증분 TC-epic-20261220-001 은 이름이 바뀐 세 등급이 뽑히면 red 다(N절)<br>V2 충족 · static 전체 게이트 다섯 명령<br>V3 충족 · static `content/omikuji/slips.ko.ts` diff 없음<br>V4 미충족 · static `cf:build` 는 성공. `aic-seo-static` 은 `index.html` 이 없다며 10건<br>V5 미충족 · static `aic-ui-lint` 5건. base 와 같은 5건이고 새 위반은 없다<br>V6 일부 · static `test/acceptance` diff 없음. 궁합 골든은 TASK-0e 가 합쳐져야 모두 green<br>V7 충족 · static 빌드 자산에 「길흉상반」 0건. 같은 검색으로 「산가지」 는 2건 나와 검색이 도는 것을 확인 | 미사용. worktree 에 그래프가 없어 `git grep` 으로 호출부를 봤다 | base worktree 에서 TC 001~012·016~019 가 red 이고 이 브랜치에서 green 이다. 013·014·015 는 회귀 시험이라 양쪽 다 green 이다 | 테스트: `server/omikuji/__tests__/slip-edition2.test.ts`, `server/omikuji/__tests__/slip-store.test.ts`, `server/omikuji/__tests__/handle-draw.test.ts`, `server/omikuji/__tests__/omikuji.test.ts`, `server/omikuji/__tests__/slip-draw.test.ts`, `server/seo/__tests__/page-seo.test.ts`, `app/__tests__/omikuji-result-route.test.ts`, `app/__tests__/omikuji-shared-route.test.ts`, `components/__tests__/match-share-box.test.tsx`, `components/home/__tests__/home-omikuji-entry.test.tsx`, `components/omikuji/__tests__/bucket-slot-visibility.test.tsx`, `components/omikuji/__tests__/draw-panel-box-flow.test.tsx`, `components/omikuji/__tests__/omikuji-result-not-found.test.tsx`, `test-support/__tests__/adr-0055-exports.test.ts`, `test-support/__tests__/omikuji-ko-strings.test.ts`<br>테스트 이름: 한국어 서술형<br>케이스 판단: 문구 규칙·난수 차례·판 갈래·오류 갈래를 본다. `slip-draw.test.ts` 의 옛 `slipContent` 시험은 `slip-edition2.test.ts` 가 대신해 지웠다<br>주석 문체: 한국어 평서문 |

- 인수 시험 전체는 리뷰 고침 뒤 코드로 두 번 더 돌렸다. 두 번 모두 2115건 중 90건이 red 다. base 에도 있는 red 를 뺀 나머지는 N절에 적었다.
- `cf:build` 와 V7 은 리뷰 고침 전 빌드로 봤다. 그 뒤 오류 로그 두 줄과 건강 문구 한 줄이 바뀌었다.

- 결정 기록 (2026-12-22, 하네스): `integration_test/acceptance/ko-omikuji-2026-11/support/constants.ts`, `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts`, `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts`, `test/acceptance/omikuji-draw-i4/task3-events.test.tsx`, `test/acceptance/epic-20261119-i3/tc-008-calm-controls.test.tsx`, `test/acceptance/epic-20261220/support/kit.ts`, `test/acceptance/seo-geo-aeo`, `test/acceptance/fortune-calendar/__golden__/match-m-fc-x.closed.html` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-3(PR #1044)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-3 -->

## N. Notes

### 낡은 앞 에픽 인수 시험

base 와 이름으로 견줘 이 브랜치에서만 red 인 시험이다. 경로는 저장소 루트 기준이다.

| 시험 | 옛 기대 |
|---|---|
| `integration_test/acceptance/ko-omikuji-2026-11/tc-001-entry.test.tsx`, `tc-003-overflow.test.tsx` | `support/constants.ts` 21~22행의 옛 첫 화면 입구 글 |
| `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` | 옛 「찾을 수 없음」 화면의 제목·안내·링크 |
| `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts`, `task3-events.test.tsx` | 같은 화면의 제목·링크 |
| `test/acceptance/epic-20261119-i3/tc-008-calm-controls.test.tsx` | 같은 화면의 링크 컨트롤 |
| `test/acceptance/seo-geo-aeo` 의 비공개 페이지 골든 | 옛 결제 안내. TASK-0e 가 고친다 |
| `test/acceptance/epic-20261220/draw-flow.test.ts` 의 TC-epic-20261220-001 | `support/kit.ts` 94~105행의 옛 등급 이름표 |

마지막 줄은 뽑기 결과에 따라 갈린다. 이름이 바뀐 `hankichi`·`suekichi`·`sueshokichi` 는 확률 합이 26% 다. 이 셋이 뽑힌 갈래만 red 다.

### 원인을 밝히지 못한 간헐 실패

- TC-epic-20261220-003 이 전체 실행 한 번에서 red 였다. 결과 주소에 닿은 뒤 15초 안에 등급 이름이 보이지 않았다.
- 같은 코드로 다시 돌린 전체 실행에서는 통과했다. 리뷰 고침 전 실행에서도 통과했다.
- 발급과 렌더가 같은 문구 풀을 쓰므로 문구를 못 찾은 오류로 보기는 어렵다. 실패한 화면이 남지 않아 원인은 모른다.
