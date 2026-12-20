<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-21
last-reviewed: 2026-12-21
status: draft
epic-key: epic-20261220
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/tasks/TASK-0d.md
  - .planning/epics/epic-20261220/context/TASK-0d.md
related:
  - .planning/epics/epic-20261220/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 육각 상자·쪽지·무료 열기 인수 시험 비계(red 먼저)

## 판정 요약

- 만드는 것: TC-001~020 을 `test/acceptance/epic-20261220/` 아래 시험 8개 파일과 지원 2개 파일로 쓴다. 제품 파일은 고치지 않는다.
- base 결과: 002·003·018 은 green 이다. 나머지 17개 TC 는 모두 AssertionError 로 red 다.
- 첫 실패 단언은 TC 마다 다르다(6절). 한 자리에서 모두 멈추지 않는다.
- 기본 갈래 1(유료 자리 목록): TASK-0a 가 목록을 확정해 그 표를 `paid.test.ts` 머리에 옮겼다. ADR 2.8 네 자리로 물러서지 않았다.
- 기본 갈래 2(TC-008 소리): SwiftShader 에서 `start` 가 불리지 않을 수 있다. 시험이 사용자 동작 뒤 `resume()` 을 부른다(`window.__audioResume`).
- 기본 갈래 3(TC-004 ②): 장면 청크를 실제로 7초 늦춘다. 가짜 시계를 쓰지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 그룹 상세의 브라우저 열람 | TASK-2 또는 QA 후속 | 그룹 저장소 시드가 따로 필요하다. 지금은 결제 화면 주소(TC-020)로만 본다 |
| `@portone/browser-sdk` 청크 검사의 양성 대조 | TASK-3 | base 빌드 청크에 이 문자열이 남는지 재지 못했다. TC-020 이 앞 단언(307)에서 먼저 멈추기 때문이다 |

## 1. 가정·전제

- A1: 시험용 D1 은 서버 작업 폴더의 파일 `DrawStore`(`omikuji-draws.json`)다. 시험이 같은 파일을 `createFileDrawStore(dataDir)` 로 읽고 쓴다. wrangler·miniflare 는 쓰지 않는다.
- A2: 계획 Key 와 지금 DOM Key 가 다른 곳은 `support/kit.ts` 의 `KEYS` 가 둘을 함께 받는다(예: `saju_cta` ↔ `main_path`).
  - 예외로 계획 Key `ux.omikuji_draw.01.hold_button` 은 받지 않고 `hold_draw` 만 본다. ADR-0050 2.1 이 옮긴 옛 문자열이라 단위 시험 「omikuji moved keys leave no old strings」 가 `test/` 까지 훑어 막는다.
- A3: TC-005 는 `fakeBoxSceneModule` 대신 rAF 를 100ms 씩 늦춰 프레임 저하를 만든다. 운영 빌드에 시험 스위치 없이 모듈을 갈아 끼울 자리가 없다.
- A4: TC-011 은 `.open-next` 대신 `.next/server` 를 훑는다. 시험 하네스가 OpenNext 빌드를 돌리지 않는다. 뽑기 라우트가 그 안에 있는지 먼저 본다.
- A5: TC-017 은 「slip 행 수 그대로」가 뜻이 있도록 양성 대조(새 쪽지 한 장 저장)를 마지막에 둔다. base 에서는 이 대조만 실패한다.
- A6: TC-017 의 「처음 결과」는 다시 열어도 같은 글이 나오는지와 등급 이름 표로 본다. 옛 시 본문을 시험에 옮겨 적지 않았다.
- A7: 건강 문구 기준표는 낱말 목록(`HEALTH_FORBIDDEN`)과 진단형 정규식으로 옮겼다. "의사" 는 "의사소통" 을 잡아 뺐다.
- A8: TC-012 의 `itemLines` 는 모두 1 이다. 순번이 0 부터든 1 부터든 유효한 값이다.
- A9: TC-019 는 결과·궁합 상세를 브라우저로 연다. 기간 상세 셋은 결과 상세 안에 그려지고 열어보기 단계도 같은 화면이다.
- A10: TC-019 의 A·B 는 같은 지어낸 생년월일이다. 구매 기록은 결과 아이디에 붙으므로 B 결과에만 확정 구매를 넣고 서술이 같은지 본다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/epic-20261220/support/web.ts` | 신규 | 현재 트리를 가짜 GA4·사이트 주소로 빌드해 `next start` 로 띄운다 | read |
| `test/acceptance/epic-20261220/support/kit.ts` | 신규 | Key 별칭·문자 표·탐침 스크립트·탭 도우미 | read |
| `test/acceptance/epic-20261220/draw-flow.test.ts` | 신규 | TC-001·002·003·018 | read |
| `test/acceptance/epic-20261220/render.test.ts` | 신규 | TC-004·005·006·007·008 | read |
| `test/acceptance/epic-20261220/sound-sync.test.ts` | 신규 | TC-009 | read |
| `test/acceptance/epic-20261220/draw-distribution.test.ts` | 신규 | TC-010 | read |
| `test/acceptance/epic-20261220/seeded-random.test.ts` | 신규 | TC-011 | read |
| `test/acceptance/epic-20261220/result.test.ts` | 신규 | TC-012·013·014·017 | read |
| `test/acceptance/epic-20261220/slip-pool.test.ts` | 신규 | TC-015·016 | read |
| `test/acceptance/epic-20261220/paid.test.ts` | 신규 | TC-019·020 | read |

**손대지 말 것**: `apps/web/**` 제품 파일, 다른 에픽의 인수 시험.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 인수 시험 비계 | 2절 전부와 이 문서 | 파일마다 `--only` 실행, 전체 게이트 green |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | acceptance | 8개 파일을 `--only` 로 돌린다 | TC 20개가 모두 돌고 skip·todo 가 0 이다 |
| V2 | 1 | acceptance | 같은 실행 | 002·003·018 만 green 이고 나머지는 AssertionError 다 |
| V3 | 1 | acceptance | 같은 실행의 첫 실패 줄 | 첫 실패 단언이 TC 마다 다르다 |
| V4 | 1 | static | `git grep -n "1600" -- test/acceptance/epic-20261220` | `kit.ts` 의 `GRADE_TABLE` 줄이 나온다 |
| V5 | 1 | static | `aic-gate-verify run --base origin/epic/epic-20261220` | `GATE_VERIFY_RESULT=green` |
| V6 | 1 | static | `git diff --stat origin/epic/epic-20261220...HEAD` | `apps/web` 파일이 0개다 |

## 5. 리스크·트레이드오프

- 리스크: 브라우저 시험이 운영 빌드를 한 번 만들고 실제 시간을 기다려 느리다(파일마다 1~10분).
- 대응: 빌드는 stamp 로 캐시하고 시험 한도는 파일 머리에서 올린다.
- 리스크: 계획 Key 와 DOM Key 를 함께 받는 별칭은 구현이 옛 Key 를 남겨도 통과시킨다.
- 대응: 별칭은 지금 DOM 에 있는 Key 만 더했고 머리 단언은 Key 있음만 본다.

## 6. 자가검증 기록

base sha `23a70193`, 파일마다 `aic-gate-verify run --only <파일>` 로 돌렸다.

| 파일 | 결과 | 첫 실패 단언 |
|---|---|---|
| `draw-flow.test.ts` | 3 통과(002·003·018), 2 실패 | TC-001 두 갈래 모두 `box_scene` 머리 단언 |
| `render.test.ts` | 10 실패 | TC-007 은 `fallback_box` 머리, TC-008 은 `box_scene` 머리. TC-004·005·006 은 출력이 잘려 첫 줄을 못 봤고 `aic-tc-preview` 가 assertion_red 로 판정했다 |
| `sound-sync.test.ts` | 5 실패 | 지연 0.25·baseLatency·1.2초는 `effectiveOutputLatency`, 0초·없음은 신호 묶음 수 |
| `draw-distribution.test.ts` | 1 실패 | 쪽지 행 수 10000(받은 값 0) |
| `seeded-random.test.ts` | 1 실패 | Rapier 청크 양성 대조(0개). 소스 검색은 0줄로 맞다 |
| `result.test.ts` | 13 실패 | TC-012·013 은 `stick_line` 머리, TC-014 는 `saju_cta` 머리, TC-017 은 마지막 양성 대조 |
| `slip-pool.test.ts` | 2 실패 | TC-015 는 칸마다 줄 수, TC-016 은 그림 수(daikichi 0개) |
| `paid.test.ts` | 2 실패 | TC-019 는 `report_area` 머리, TC-020 은 결제 화면 307(받은 값 200) |

- 모든 실패가 AssertionError 다. import 실패·시간 초과는 없었다.
- `aic-tc-preview --epic epic-20261220 --task TASK-0d` 는 `TC_PREVIEW=green` 이다(002·003·018 green, 나머지 17개 assertion_red, 인수 밖 실행 green).
- 첫 회차 미리보기는 `red_first_missing` 이었다. `kit.ts` 별칭의 옛 Key `hold_button` 이 단위 시험 「omikuji moved keys leave no old strings」 에 걸렸다. 별칭을 지운 뒤 그 시험과 i5 짝 시험이 green 이다.
- 전체 게이트 `aic-gate-verify run --base origin/epic/epic-20261220` 는 `GATE_VERIFY_RESULT=green` 이다.
- TC-019 시드 확인: 같은 빌드에 `store.json` 을 넣고 `/ko/result/tcfree-r1` 을 받았다. 유형 블록과 섹션 목록이 그려졌다. 시드 모양이 맞고 red 는 Key 부재 때문이다.

### 리뷰 1회차에서 고친 것

`/review --base origin/epic/epic-20261220` 가 구현 뒤에도 헛돌거나 영영 red 로 남을 단언을 찾았다.

| 파일 | 고친 것 | 이유 |
|---|---|---|
| `result.test.ts` TC-012 | 그림 선택자를 별칭마다 따로 만든다 | 묶은 선택자 뒤에 `img` 를 붙이면 마지막 별칭에만 붙어 `figure` 가 잡혔다 |
| `result.test.ts` TC-017 | 대조 slip 을 `findSlipByDay` 로 다시 찾는다 | 늘 null 을 돌려주는 조회도 앞의 null 단언을 통과한다 |
| `render.test.ts` TC-007 | WebGL 갈래를 HTML 이 처음 싣는 스크립트 검사로 바꿨다 | 장면 청크를 끊고 받은 본문을 보면 단언이 늘 참이다 |
| `render.test.ts` TC-008 | 소리 묶음을 `when` 대신 귀에 닿는 시각으로 묶는다 | `start(0)` 으로 바로 부르면 딸깍·열림이 한 묶음으로 합쳐진다 |
| `slip-pool.test.ts` TC-016 | XML 선언·주석이 앞에 있는 SVG 도 받는다 | 정상 SVG 를 떨어뜨리지 않게 한다 |
| `paid.test.ts` TC-019 | `main` 이 없으면 `body` 글을 읽는다 | 빈 글이면 가격 단언이 헛돈다 |
| `seeded-random.test.ts` TC-011 | three 청크에서는 mulberry32 상수를 세지 않는다 | three 의 `MathUtils.seededRandom` 이 같은 상수를 쓴다. 이름 검사는 그대로 둔다 |

- 고친 다섯 파일을 `--only` 로 다시 돌렸다. 모두 AssertionError 로만 red 이고 첫 실패 줄은 위 표와 같다.

## N. Notes

- 테스트 이름: `TC-epic-20261220-NNN <시나리오>`. 한 TC 의 갈래는 이름 끝 괄호로 나눈다.
- 문자 표(등급 10행·항목·흉 금지어·옛 결제 Key·결제 대행 주소)는 시험 파일 안에 둔다.
- `FREE_OPEN` 은 TC-019·020 만 관측한다. 다른 TC 는 무료 열기를 가정하지 않는다.
