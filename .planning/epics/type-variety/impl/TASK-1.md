<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: type-variety
task-id: TASK-1
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 새 가르는 값으로 유형 글자를 가르고 유형 자료를 다시 뽑는다

## 판정 요약

- 만드는 것: 재생성 스크립트가 가르는 값을 정한다. 유형 키와 시기 제목과 시기 문장이 그 값을 함께 읽는다.
- 지금 판정할 것: 앞 에픽 인수 시험 6개가 옛 자료를 전제로 한다(아래 「고쳐야 할 인수 시험」).
- 다르게 간 결정: 회귀 기준을 뽑는 도구의 결함 두 개를 함께 고쳤다(아래 「덤프 도구 결함」). task 범위에 적히지 않은 파일이다.
- 남은 위험: 가장 큰 유형이 11.75% 다. 합격선 12% 까지 0.25%p 남는다. 12,000건 표본에서는 12.01% 였다.
- 남은 위험: 가르는 규칙과 0.45 하한을 고를 때 표본 B 도 보았다. 표본 B 의 수치는 처음 보는 표본의 성적이 아니다.
- 남은 위험: 유형 글자와 문장의 쪽이 갈리는 결과가 있다(아래 「글자와 문장 쪽이 갈리는 비율」).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 한 절에 유형 글자와 반대쪽인 문장이 섞인다 | PO·엔지니어(설계) | 문장의 기준을 0 으로 둘지 새 가르는 값으로 옮길지 정한다 |
| 앞 에픽 인수 시험 6개의 전제가 새 자료와 다르다 | QA | 아래 표의 단언을 새 자료에 맞춘다 |
| 공유 그림 기준 파일을 다시 뽑지 못했다 | 사람(Docker 가 도는 장비) | `node apps/web/scripts/dump-share-image-baseline.ts` 를 돌려 커밋한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 실효 유형 수 15.46 → 23.10, 가장 큰 유형 28.42% → 11.75%, 작은 글자 비율 A 46.25 / B 49.00 / C 46.75 / D 42.67 / E 47.08%<br>V2 충족 · `--check` 가 「생성 파일 7개가 저장소와 같다」 로 끝났고 003·004 가 통과했다<br>V3 충족 · `timingDirectionOf(` 검색 0줄. 표본 B 1,200건의 방향이 모두 같다<br>V4 충족 · 두 파일 통과<br>V5 충족 · 008 통과, `apps/web/app` 변경 0<br>V6 충족 · 아래 표. 서술·축 시험은 351건 통과에서 355건 통과가 됐다<br>V7 충족 · `dump-subtype-regression.ts --check` 가 「기준과 다른 경로가 없다」. 공유 그림 기준은 미갱신이다<br>V8 · 제품 결함 0건. 아래 「인수 시험의 새 실패」<br>V9 · 게이트 결과는 PR 확인 기록에 적는다 | 바꾼 심볼의 호출처를 확인했다. `typeKeyOf` 를 쓰는 공유 그림 두 곳은 기본값을 따른다 | 구현 전 `keys.test.ts` 와 `type-variety-letters.test.ts` 19건 가운데 6건이 실패했다 | 테스트: `packages/axes/src/__tests__/keys.test.ts`(옛 규칙과 새 기본값), `packages/axes/src/__tests__/subtypes.test.ts`(새 세부형 표), `packages/narrate/src/__tests__/subtype-sentences-17-32.test.ts`(세부형 글 수), `packages/narrate/src/__tests__/subtype-sentences-missing.test.ts`(자료 없는 유형의 빈 목록), `apps/web/components/result-layout/__tests__/shared-sentences.test.tsx`(나눌 수 없는 유형의 화면), `apps/web/lib/analytics/__tests__/events.test.ts`(나눌 수 없는 유형의 이벤트), `apps/web/server/result-view/__tests__/follow-type-page.test.ts`(유형 페이지 문장 따르기), `apps/web/server/result-view/__tests__/result-reading.test.ts`(결과 조립), `apps/web/server/result-view/__tests__/subtypes.test.ts`(세부형 고르기), `apps/web/server/result-view/__tests__/type-sentence-index.test.ts`(유형 문장 색인), `apps/web/server/result-view/__tests__/undivided-reads-type-page.test.ts`(나눌 수 없는 유형), `apps/web/test-support/__tests__/adr-0053-exports.test.ts`(시험용 내보내기), `apps/web/test-support/__tests__/subtype-regression.test.ts`(회귀 견줌), `apps/web/test-support/__tests__/subtype-sample.test.ts`(합성 표본), `apps/web/test-support/__tests__/subtype-sample-undivided.test.ts`(표를 비운 표본), `apps/web/test-support/__tests__/type-variety-cuts.test.ts`(가르는 값), `apps/web/test-support/__tests__/type-variety-letters.test.ts`(시기 방향 일치), `apps/web/test-support/__tests__/subtype-fixtures.test.ts`(기준 커밋), `apps/web/scripts/ops/__tests__/subtype-type-page-ux-keys.test.ts`(유형 페이지 Key), `apps/web/scripts/ops/__tests__/subtype-plain-renderer.test.ts`(유형 페이지 글 뽑기)<br>테스트 이름: 한국어 서술형<br>케이스 판단: 나눌 수 없는 유형이 새 표에 없어 단위 시험은 표를 비워 끼운 뒤 그 갈래를 본다<br>주석 문체: 한국어 평서문 |

- 가르는 값: A 0.34375, B 0.1666666667, C 0.1770833333, D 0.28125, E -0.1232638889.
- 영향 보고 줄: `TYPE_VARIETY_IMPACT sample=1200 typeKeyChanged=0.6825 letterChanged=A:0.2767,B:0.1842,C:0.1683,D:0.2558,E:0.1508 effectiveBefore=15.4610 effectiveAfter=23.1048 unreachableCells=9`

- 결정 기록 (2026-12-23, 하네스): `integration_test/acceptance/epic-20261116-i4/support/fixture-results.ts`, `test/acceptance/epic-20261116-i4/events.test.tsx`, `integration_test/acceptance/epic-20261116/reaction-items.test.ts`, `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx`, `test/acceptance/epic-20261104/task4-selection-golden.test.ts`, `test/acceptance/crossfate-s3-design-md/indexed-pages.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-3(PR #1107)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-3 -->

## N. Notes

### 세부형 표가 바뀐 유형

- 코드 `K01`~`K32` 는 `packages/narrate/src/subtypes/data/` 의 상수 이름이다. 번호는 `TYPE_KEYS` 순서를 따른다.
- 새 표에는 나눌 수 없는 유형이 없다. 옛 표에서는 19·27·28번이 그랬다. 세부형 코드는 61개에서 64개가 됐다.
- 제품 코드의 나눌 수 없는 유형 갈래는 남겼다. 표를 다시 뽑으면 또 생길 수 있어서다.

| 유형 | 옛 소축·값 | 새 소축·값 | 글 |
|---|---|---|---|
| 1 | A3 | B2 0.75 | `K01` 새로 씀 |
| 2 | D1 | A4 1 | `K02` 새로 씀 |
| 3 | A3 0.5 | A3 0.5 | `K03` 그대로 |
| 4 | A2 | A1 0.75 | `K04` 성격은 옛 11번 글을 옮기고 재물은 새로 씀 |
| 5 | A3 | A1 0.75 | `K05` 성격은 옛 13번 글을 옮기고 재물은 새로 씀 |
| 6 | B1 | A1 0.75 | `K06` 새로 씀 |
| 7 | A3 | A1 1.25 | `K07` 새로 씀 |
| 8 | A2 | A1 1 | `K08` 새로 씀 |
| 9 | A1 | A4 1 | `K09` 새로 씀 |
| 10 | B4 | A1 1 | `K10` 옛 9번 글을 옮김 |
| 11 | A1 | A2 0.5 | `K11` 성격은 옛 4번 글을 옮기고 재물은 새로 씀 |
| 12 | A1 0.25 | A1 1.25 | `K12` 그대로(소축이 같다) |
| 13 | A1 | A2 0.25 | `K13` 새로 씀 |
| 14 | B1 | B2 1 | `K14` 새로 씀 |
| 15 | A1 0.5 | A1 1 | `K15` 그대로(소축이 같다) |
| 16 | C1 | A2 0.75 | `K16` 성격은 옛 8번 글을 옮기고 재물은 새로 씀 |
| 17 | A3 | A1 0 | `K17` 옛 21번 글을 옮김 |
| 18 | D1 | A1 0 | `K18` 옛 22번 글을 옮김 |
| 19 | 없음 | A1 0 | `K19` 새로 씀 |
| 20 | A1 -0.25 | A1 0 | `K20` 그대로(소축이 같다) |
| 21 | A1 | B1 0.5 | `K21` 새로 씀 |
| 22 | A1 | C2 0.333 | `K22` 새로 씀 |
| 23 | A2 | A1 0 | `K23` 옛 24번 글을 옮김 |
| 24 | A1 | A2 0.25 | `K24` 옛 23번 글을 옮김 |
| 25 | A1 | A2 0.25 | `K25` 옛 32번 글을 옮김 |
| 26 | B1 0 | B1 0 | `K26` 그대로 |
| 27 | 없음 | A1 -0.25 | `K27` 옛 25번 글을 옮김 |
| 28 | 없음 | A1 0 | `K28` 새로 씀 |
| 29 | A4 | A1 0.25 | `K29` 옛 31번 글을 옮김 |
| 30 | A1 -0.25 | A1 0 | `K30` 그대로(소축이 같다) |
| 31 | A1 | C3 -0.25 | `K31` 새로 씀 |
| 32 | A2 | C1 0 | `K32` 새로 씀 |

- 옮긴 글 가운데 새 유형 글자와 부딪히거나 다른 유형과 겹치는 문장은 리뷰 뒤 고쳤다(6·21·24·25·29번).
- 유형 페이지 한국어 풀이와 자주 묻는 말은 32유형 모두 새 표에 맞춰 다시 썼다(`type-pages.ko.ts`).

### 글자와 문장 쪽이 갈리는 비율

- 유형 글자는 새 가르는 값을 쓴다. A~D 영역 문장은 지금처럼 0 을 기준으로 고른다(task N절 기본 갈래).
- 표본 B 에서 갈리는 비율: A 27.67%, B 18.42%, C 16.83%, D 25.58%.
- C·D 는 그 절의 영역 문장이 유형 글자와 다른 쪽으로 나온다.
- A·B 는 한 절에 두 쪽 문장이 섞인다. 세부형 글은 영역 문장만 바꾸고 소축 문장은 그대로 두기 때문이다(`apps/web/server/result-view/subtype-reading.ts:31`).
- 실제 사례는 회귀 기준의 `t21-1` 이다. 축적 유형의 성격 절에 「약속 없는 금요일 저녁이 제일 심심해요.」가 함께 나온다.
- 재물 절(B)은 코드 길이 같다. 실제 사례는 찾아보지 않았다.
- 기준을 어디로 맞출지는 상류가 정한다. 이 task 는 기본 갈래를 지켜 코드를 바꾸지 않았다.

### 덤프 도구 결함

- 두 결함 모두 공통 틀을 들인 커밋 `e44cca9c` 때 생겼다. 인수 시험의 지원 코드만 고치고 덤프 도구는 고치지 않았다.
- `subtype-type-page-ux-keys.ts` 가 공통 틀의 Key 까지 유형 페이지 Key 로 셌다. 이제 뺀다.
- `subtype-plain-renderer.ts` 가 유형 페이지 글을 회귀 시험과 다르게 뽑았다. 맨 앞 서비스 이름이 어긋나 32장이 모두 다르게 나왔다. 이제 같은 규칙으로 뽑는다.
- 기준 파일은 이 둘과 리뷰 지적을 고친 커밋 `c2b12dd2` 에서 뽑았다. 그 뒤 제품 코드는 바꾸지 않았다.

### 앞 에픽 렌더 스냅숏

- `test/acceptance/` 의 골든 35장을 vitest `-u` 로 다시 뽑았다.
- 유형 페이지 본문 32장은 새로 쓴 풀이가 들어왔다.
- 결과 화면 3장은 유형과 세부형 문장이 바뀌었다. `en.result.html` 과 `result-r-x.closed.html` 은 바뀐 글자를 따로 뽑아 보았고 세부형 문장 여섯 자리뿐이었다.

### 인수 시험의 새 실패

- 명령: `corepack pnpm test test/acceptance integration_test/acceptance` 를 둘로 나눠 돌렸다.
- 결과: 통과 2,279, 실패 20, 건너뜀 28. 시작 상태에서 앞 에픽 시험의 실패는 0건이었다.
- 앞 단언에 가린 뒤 단언은 전제 줄만 잠시 바꿔 끝까지 보았다. 바꾼 줄은 모두 되돌렸다. 제품 결함은 없었다.

| 시험 | 실패한 단언 | 원인 |
|---|---|---|
| TC-type-variety-005·006·007·009·010·011·012·013 | 자기 칸이 없다 | TASK-2 몫 |
| TC-epic-20261116-004, i2-006, i3-003 | 새 픽스처의 공유 그림 해시가 기준에 없다 | 공유 그림 기준 미갱신 |
| TC-epic-20261116-i2-007, i3-005 | 공유 그림 해시가 기준과 다르다 | 공유 그림 기준 미갱신 |
| i4 `env.test.ts`, TC-epic-20261116-i4-006(2건), TC-epic-20261116-006 | 나눌 수 없는 유형이 1개 이상이다 | 시험 전제가 낡음 |
| TC-epic-20261116-007 | 첫 픽스처의 종류가 `subtype-trait` 이다 | 시험 전제가 낡음 |
| TC-epic-20261104-033 | 골든의 쌍 수가 104 다 | 시험 전제가 낡음 |
| TC-crossfate-s3-design-md-008 | 유형 페이지 본문·제목이 옛 판과 같다 | 시험 전제가 낡음 |

### 고쳐야 할 인수 시험

| 자리 | 무엇이 낡았나 |
|---|---|
| `integration_test/acceptance/epic-20261116-i4/support/fixture-results.ts:66` | 나눌 수 없는 유형 결과가 1개 이상이라고 본다. 새 표에는 0개다 |
| `test/acceptance/epic-20261116-i4/events.test.tsx:69` | 위와 같다 |
| `integration_test/acceptance/epic-20261116/reaction-items.test.ts:93` | 위와 같다 |
| `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx:182,189` | 첫 결과의 종류를 고정했다. 새 자료에서는 서로 다른 결과로 여긴 둘이 같은 항목이라 두 번째 누름이 취소가 된다 |
| `test/acceptance/epic-20261104/task4-selection-golden.test.ts:140,144` | 쌍 수 104 를 박았고 영역 글자를 0 기준으로 센다. 이제 130쌍이고 새 가르는 값을 쓴다 |
| `test/acceptance/crossfate-s3-design-md/indexed-pages.test.ts:70` | 한국어 유형 페이지 본문 32장과 제목 30개가 옛 판과 같다고 본다 |

- 로컬에서 건너뛴 시험에도 같은 전제가 있다. `test/acceptance/epic-20261116-i4/` 의 `type-page-overlap.test.ts:359` 와 `regression.test.ts:130,137,203` 이다. 돌려 보지 못했다.

### 공유 그림 기준 미갱신

- `context/reference/share-image-baseline.json` 이 없다.
- `dump-share-image-baseline.ts` 는 「docker 가 종료 코드 1 로 끝나 기준 파일을 쓰지 않는다」 로 끝났다.
- task N절 기본 갈래대로 옛 파일을 두었다.
