<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: reading-accuracy-fix
task-id: TASK-0a
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/tasks/TASK-0a.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 새 심볼 스텁·시험 도움·바꾸기 전 덤프 스크립트와 Source 확인 기록

## 판정 요약

- 만드는 것: ADR-0073 6절 심볼, 시험 도움 모듈, 바꾸기 전 덤프 명령, 확인 항목 1~6 의 답. 운영 결과 값은 바꾸지 않는다.
- 지금 판정할 것: 아래 표의 한 건.
- 남은 위험: 덤프 명령을 평 `node` 로 띄워 본 적이 없다. 모듈 해석은 vitest 와 다르다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V4 의 `node apps/web/scripts/dump-reading-base.ts …` 직접 실행. 무인 권한이 `node <스크립트>` 를 거절했다 | 사람 또는 권한이 있는 세션 | V4 명령을 두 번 돌리고 `cmp` 로 견준다 |

고른 갈래:

- 문장 코드는 출력 타입에 칸을 더하지 않고 이미 있는 문장 출처(`SentenceSource`)에서 만든다. 글에서 거꾸로 찾을 일이 없어 `code?` 칸이 필요 없었다.
- 공유 표본의 행은 운영 만들기 경로(`d1Store`·`createD1GroupStore`)로 만든다. 시험용 `sqliteD1()` 이 D1 바인딩을 대신한다. 무작위 아이디와 만든 시각만 고정 값으로 바꾼다.
- 모순 후보에서 모든 그룹과 궁합의 둘째 사람부터를 뺀다. 빼지 않으면 한 사람이 같은 그룹에 두 번 들어가 덤프가 멈출 수 있다. 테스트 계획의 공유 표본 규칙에는 이 조건이 없다.
- `timing-reconcile.ts` 의 코드 목록은 `timingSentenceEntries(locale)` 로 narrate 에 둔다. `timingSentenceCatalog` 는 거기에 글이 적힌 자리를 붙인다.
- `READING_REGEN_OUTPUTS` 는 빈 목록이고 `READING_REGEN_GOLDEN_BASE` 는 빈 문자열이다. 재생성을 구현하는 task 가 채운다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 패키지 심볼 | V3 충족 · unit `reading-accuracy-exports.test.ts`<br>V2 충족 · 골든 두 파일 diff 없음. `calibrate-subtypes --check` 직접 실행은 권한이 거절했다. 같은 표 대조를 Node 로 띄우는 기존 시험 `calibrate-subtypes.test.ts` 가 green 이다 | grep 으로 확인: `thaiBirthDay` 를 부르는 곳은 태국 엔진과 그 시험뿐이라 `thaiDayKeyOf` 로 옮겨도 부르는 쪽은 그대로다 | 구현 전 red 확인(모듈 없음) | 테스트: `apps/web/test-support/__tests__/reading-accuracy-exports.test.ts`<br>케이스 판단: 태국 요일은 표본 1,200건 전부, 제목 방향은 200건, 시기 문장은 ko·en 카탈로그 전부를 본다<br>주석 문체: 점검함 |
| 2 시험 도움·스크립트 | V4 부분 충족 · unit 이 `main` 을 두 번 불러 종료 코드 0, 개수, 두 파일의 바이트가 같음을 본다. 평 `node` 실행은 미실행(위 미결 사안)<br>V6 충족 · 인수 시험과 `.github` 를 건드리지 않았다 | 새 파일이라 부르는 곳 없음 | 구현 전 red 확인(모듈 없음) | 테스트: 위와 같은 파일<br>케이스 판단: 공유 결과는 개인·그룹·궁합 한 건씩 심고 열어 덤프 값과 견준다<br>모킹: `server-only` 만 빈 모듈로 대체<br>주석 문체: 점검함 |
| 3 확인 기록 | V5 충족 · 아래 N절 | 해당 없음 | 해당 없음 | 해당 없음 |
| 4 CI 실패 고침 | V1 · `saveReading` 호출 파일 목록 시험이 새 덤프 스크립트를 목록 밖 호출로 잡아 CIC-0001 이 실패했다. 덤프 스크립트는 메모리 DB 에만 쓰므로 요청 경로가 아닌 파일 목록에 더했다 | 소스 글을 읽는 시험이라 import 관계로 고르는 관련 시험 실행에는 걸리지 않는다 | 고치기 전 전체 실행에서 red 1건 확인 | 테스트: `apps/web/server/smoke-marker/__tests__/result-row-writers.test.ts` |

V1(전체 게이트) 결과는 PR 확인 기록에 적는다.

## N. Notes

### 확인 항목 1. 시기 영역에 드는 소축과 양수의 뜻

- `packages/axes/src/keys.ts` 의 `typeKeyOf` 가 `domainAverage(verdicts, "E")` 로 E1·E2·E3 의 `average` 를 부호를 맞추지 않고 평균한다. 0 이상이면 「만기」다.
- `definitions.ts` 의 양수 뜻은 E1 「만기형」, E2 「일찍 핌」, E3 「갈수록 넓어짐」이다. ADR 2.1 표와 같다.

### 확인 항목 2. 문장 코드

`apps/web/test-support/reading-accuracy.ts` 의 `sentenceCodeOf` 가 문장 출처를 코드로 옮긴다. `packages/narrate/src/timing-reconcile.ts` 의 `timingSentenceEntries` 가 같은 코드를 쓴다.

| 문장 | 출처 `system:verdict:slot` | 코드 |
|---|---|---|
| 시기 한 줄 | `axis_e2:<band>:0` | `timing.<band>` |
| E1·E3 문장 | `axis:E1_positive:n` 등 | `e1.<positive\|negative>.<n>`, `e3.<positive\|negative>.<n>` |
| E2 문장 | `axis:E2_positive\|negative:n` | `e2.early\|late.<n>` |
| 갈림·설명 | `axis:E#_split\|about:0` | `e#.split.0`, `e#.about.0` |
| 시기 영역 설명 | `domain:E_positive\|negative\|nuance:n` | `domain.E_<쪽>.<n>` |
| 중립 문장 | 아직 결과에 없음 | `neutral.E1`·`neutral.E2`·`neutral.E3` |
| 그 밖 | `<system>:<verdict>:<slot>` | `<system>.<verdict>.<slot>` |
| 상세 리포트 | 대운 십신·전환점 | `report.luck.<십신>[.child].<칸>`, `report.turn.<out_in\|in_out>`, `report.now` |

글을 유형 페이지 문장으로 바꾸는 유형(`followTypePageSentences`)도 출처는 그대로다. 그래서 코드는 같고 글의 방향은 유형 키의 시기 칸을 따른다. 이 글은 `timingSentenceCatalog` 에 없다. `reconcileTimingSentence` 를 결과에 꽂는 작업은 바꿀 필요가 없는 문장의 원래 글을 그대로 둬야 한다. 카탈로그 글로 덮으면 유형 페이지 글이 사라진다.

`TIMING_NEUTRAL_SENTENCES` 는 아직 결과에 실리지 않아 문체 검사가 모으는 문장(`apps/web/server/results/korean-sentences.ts`)에 없다. 결과에 싣는 작업이 함께 넣는다.

### 확인 항목 3. 시기 제목 방향을 정하는 곳

- `packages/axes/src/keys.ts` `typeKeyOf`: 유형 키. 유형 이름, OG 그림, `result-reading.ts` 의 `typeKey` 가 이것을 쓴다.
- `packages/narrate/src/profile.ts` `buildProfile`: 시기 섹션의 `domainCopy("E", 평균)` 과 같은 방향 소축의 points.
- `packages/narrate/src/emblem.ts`: 유형 키의 다섯째 칸.
- `apps/web/server/result-view/sentence-sources.ts` `domainSentences`·`domainAverage` 와 이를 부르는 `result-reading.ts` `averageOf`.
- `apps/web/app/[locale]/type/[slug]/page.tsx`, `follow-type-page.ts`: 유형 키를 따른다.
- `apps/web/server/result-view/subtypes.ts`: 영역 평균의 부호가 유형 키의 칸과 같다고 전제한다.
- 제목과 무관한 곳: `server/results/timing-reading.ts`(E2 밴드로 고름), `result-view/timing-item.ts`(반응 키).
- 상세 리포트에는 E 소축으로 고르는 시기 문단이 없다. `packages/narrate/src/premium/luckReport.ts` 는 대운 십신으로 고르고 `matchReport.ts` 의 `timingNote` 는 두 사람의 지금 대운 십신으로 고른다.
- `packages/match/src/index.ts` 의 궁합 축이 E1 을 쓴다.

### 확인 항목 4. 표와 생성 파일

| 대상 | 경로 | 꼴 |
|---|---|---|
| 세부형 표 | `packages/axes/src/subtypes.ts` `SUBTYPE_SPEC` | 손 상수. `apps/web/scripts/calibrate-subtypes.ts --check` 가 견준다 |
| 세부형·유형 페이지 문장 | `packages/narrate/src/subtypes/data/` | 손 상수 |
| 유형 페이지 체계 자료 | `apps/web/content/type-pages/type-system-profiles.generated.json` | 생성 파일 |
| 결과 골든 | `apps/web/server/results/__fixtures__/selection-base.json` | `scripts/ops/dump-selection.ts --out` 이 만든다 |
| 판정 회귀 골든 | `apps/web/test-support/__fixtures__/judgment-regression-base.json` | `scripts/dump-judgment-regression.ts --out` 이 만든다 |
| 시기 보정 상수 | `packages/axes/src/timing/calibration.generated.ts` | 손 상수이던 것을 이 변경이 옮겼다 |

### 확인 항목 5. 저장된 계산 값과 캐시

- `readings` 는 `id`·`nickname`·`input`·`created_at`, `matches` 는 `id`·`reading_a`·`reading_b`·`created_at` 뿐이다. 계산 값이 없다.
- `work_groups`·`work_group_members` 에도 계산 값이 없다.
- 계산 본문이 든 칸은 `period_deep_snapshots.content` 와 `group_deep_kept_peers.content` 다. 둘 다 ADR-0006·0007 에 따라 다시 쓰지 않는다.
- 결과 OG 이미지(`app/[locale]/result/[id]/opengraph-image.tsx`)와 궁합 OG 이미지는 요청마다 저장된 입력으로 다시 계산한다. 코드에 캐시 키와 `revalidate` 가 없다.
- 시험용 저장소 도움: `sqliteD1`·`sqliteD1UpTo`(`apps/web/lib/__tests__/sqliteD1.ts`), `seedLegacyResults`(`apps/web/test-support/legacy-results.ts`), `loadFileDb`·`saveFileDb`(`apps/web/lib/db/file.ts`), `createMemoryGroupStore`(`apps/web/server/groups/memory-group-store.ts`).
- `seedLegacyShares` 는 `sqliteD1()` 을 Cloudflare 실행 맥락 자리에 건다. 결과를 처음 읽기 전에 불러야 하고 늦으면 던진다.

### 확인 항목 6. 골든 `baseCommit`

- `scripts/ops/dump-selection.ts` 는 `git rev-parse HEAD` 를 `baseCommit` 에 적기만 한다. 다시 쓰기를 막는 가드는 코드에 없다.
- `diffSelectionSnapshots` 는 `referenceTime`·`snapshots` 만 견준다.
- 판정 회귀 골든은 상수 `REGRESSION_BASE_COMMIT`(`apps/web/test-support/judgment-regression.ts`)을 적는다.
- 재생성 스크립트도 git 을 읽지 않고 상수 `READING_REGEN_GOLDEN_BASE` 를 적어야 두 번 돌린 바이트가 같다.
