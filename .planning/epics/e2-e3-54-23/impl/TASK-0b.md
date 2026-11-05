<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: e2-e3-54-23
task-id: TASK-0b
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 테스트 계획의 자동 TC 32개와 골든 파일 넷을 인수 테스트로 쓰고 TASK-0a 스텁 대상에서 baseline green 넷 밖은 assertion 으로 실패하는지 확인한다

## 판정 요약

**진행할 수 있다.** 영향 파일이 경로 단위로 정해졌고 V1~V5 는 집합·해시·통과/실패 수로 단언된다. 코드는 건드리지 않고 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 와 이 문서에만 쓴다. 표기: N = `integration_test/acceptance/e2-e3-54-23/` 이고 J = `test/acceptance/e2-e3-54-23/` 이다.

- 만드는 것: 골든 뽑기 스크립트와 골든 JSON 다섯. TC 32개를 task 별로 나눈 시험 파일 열다섯(N 열 개·J 다섯 개). 공통 머리 단언 도우미 `support/headers.ts`. 프로브 컴포넌트 모듈. 시간대 probe. batch 13개.
- 지금 판정할 것(task·TASK-0d·지시와 다르게 가는 결정):
  1. **뽑기 도구는 tsx 가 아니라 vitest 다**(지시문과 다름). 기준 worktree 에 `tsx` 가 없다(`pnpm-lock.yaml` 에 항목 없음. `node_modules/.pnpm/tsx*` 없음. `vite-node` 는 vitest 전이 의존). `node x.ts` 는 확장자 없는 워크스페이스 import 를 못 읽는다(`docs/conventions.md` 75행). TASK-0d 시간대 실행기와 같은 길로 뽑기 스크립트를 vitest 시험 파일 꼴로 쓰고 전용 설정으로 돌린다. 이름에 `.test.` 를 넣지 않아 CIC-0002 가 집지 않는다.
  2. **머리 단언은 `beforeAll` 이 아니라 `beforeEach`(메모이즈한 약속 하나)에서 부른다**(TASK-0d 구현 문서 N절 1번과 다름). vitest 3.2.7 은 `beforeAll` 이 던지면 시험을 `skip` 으로 바꾼다(`@vitest/runner/dist/chunk-hooks.js:1708-1711` `markTasksAsSkipped`). V2 의 「skip 0」 이 깨진다. `beforeEach` 실패는 AssertionError 로 `fail` 이다.
  3. **문구 머리 단언을 쪼갠다.** `assertCopyEqualsAdrConstants` 는 시기 문장(TASK-3 값)과 진입 문구(TASK-6 값)를 한 번에 견줘 TASK-3~5 의 TC 가 TASK-6 때문에 끝까지 red 로 남는다. 신규 `support/headers.ts` 에 둘을 따로 둔다(task 2절 (ㄱ)). Key 단언(`assertTimingUxKeysMatch`)도 `timingUxKey` 를 채우는 TASK-5 뒤 파일 가운데 `ux.e2_e3_54_23.*` 요소를 읽는 파일에만 둔다(HK).
  4. **TC-002 에 가드 단언을 더한다.** 원문 단언은 스텁 위에서 전부 통과한다(`computeTimingIndicators` 스텁이 `saju: null`. `typeSnapshot` 스텁이 상수). task 3절은 이런 TC 를 상류 결함으로 올리라 했다(`plan-qa-04`). 기본값은 「성별 있는 P1·P3·P5·P6 의 `saju` 가 null 이 아니다」 를 첫 단언으로 두는 것이다(AC-003 과 같은 뜻). 받지 않으면 TC-002 는 blocked 다.
  5. **TC-031 의 `checkoutScreenElement` 는 Source 에 없다**(TASK-0a 대응표 13행). TASK-0d `luckDeepFlowDouble().element()`(= `checkoutFlowScreenElement`)를 쓴다.
  6. **옛 결과 덤프 경로가 어긋난다.** task 는 덤프를 `__golden__/` 에 둔다고 했다. TASK-0a 스텁의 `LEGACY_RESULT_FIXTURES_PATH` 는 `apps/web/test-support/__fixtures__/legacy-results.json`(QA 쓰기 범위 밖)이다. 덤프는 `J __golden__/legacy-results.json` 에 두고 TC-020 첫 단언으로 상수가 그 파일을 가리키는지 본다(스텁에서 red). 상수 변경은 `seedLegacyResults` 를 채우는 TASK-5 몫이다. 받지 않으면 상수 단언을 빼고 `seedLegacyResults` 가 덤프 입력 20개를 내는지로 대신한다.
  7. **`syntheticSample604` 가 기준 커밋에 없다**(대응표 9행). 앞 14명은 뽑기 스크립트가 ADR-0026 2.6 의 1단계 규칙으로 만든다(날짜 `1950-01-01 + floor(i×21915/604)` 일. 성별 짝수 male·홀수 female. 시각 `i mod 4 = 3` 이면 없음 아니면 `(i×7) mod 24` 시 정각. 서울). id 규칙이 ADR 에 없어 덤프 행 id 는 `legacy-01`~`legacy-20` 으로 붙인다.
  8. **「달력 칸」 은 「달마다 흐름」 12개로 읽는다.** 기준 커밋의 개인 달력 계산은 `yearFortune`·`yearDeepSections(person, year)` 뿐이다(대응표 25행. 주간은 궁합 쌍 전용). 칸 날짜는 `2026-01`~`2026-12`, 값은 월 문장이다. 연 문장과 세 섹션도 같이 싣는다. 달력 함수에 로캘 인자가 없어 ko·en 파일의 달력 부분이 같다.
  9. **`buildResultReading` 의 첫 인자는 `BirthFixtureInput`(폼 모양)이다**(`result-reading.ts:194`). TC 원문의 `buildResultReading(input, …)` 은 `toFormBirth(input)` 으로 부른다.
  10. **결과를 만드는 위젯 TC(018·028·029·031)는 파일 저장소 샌드박스로 돈다.** `sqliteD1()` 은 jsdom https 주소에서 던진다. 선례는 `test/acceptance/epic-20261102/ga4-privacy.test.tsx:55-94`(`vi.hoisted` 로 임시 폴더 `chdir`)다.
- 남은 위험: (a) 스텁에서 통과할 위험은 002 뿐이다(4번). (b) assertion 이 아닌 실패(TypeError) 위험은 스텁에 없는 칸을 만지는 016·026(`reading.timing`)·025(`stub.instances[0]`)·026·029(누를 버튼)·003·006·013(`ind.saju.*`)에 있다. 존재 단언을 먼저 둔다(R2). (c) 머리가 먼저 실패하는 파일은 TC 본문이 안 돈다(R1). (d) 기준 커밋이 화면 유형 키를 밖으로 내는 길(미결 표 4행). (e) 004·033·034 의 실행 시간과 쌍 찾기는 구현이 들어와야 드러난다. (f) `verify_gate_mapping.py` 는 Bash 가 막혀 돌리지 못했다. 4절은 손으로 대조했고 워커가 batch 1 전에 돌려 6절에 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-002 가드 단언 추가(4번). 받지 않으면 002 가 스텁에서 green | 테스트 계획 담당(S3) | 가드를 받거나 002 를 `baseline: green` 으로 고친다 |
| 덤프 경로 상수 불일치(6번) | TASK-0a 소유자·TASK-5 | 상수를 `J __golden__/legacy-results.json` 으로 바꾸는 일을 TASK-5 에 맡기거나 덤프 위치를 바꾼다 |
| 달력 칸 정의(8번) | 테스트 계획 담당 | 12칸으로 확정하거나 다른 칸을 지시한다. 바꾸면 B2 골든만 다시 뽑는다 |
| 기준 커밋에서 화면 유형 키를 밖으로 내는 길 | 워커(B2 실측) | `buildProfile` 결과에서 한국어 다섯 방향 키를 못 읽으면 blocked. 이름만 싣는 대안은 TC-020 의 「유형 키가 바뀐 행」 단언을 약하게 한다 |

### 메인 판정 (무인 워커, 2026-11-05)

위 「지금 판정할 것」 가운데 세 가지는 계획과 다르게 간다. 워커는 아래를 따른다.

- 4번(TC-002 가드) 받지 않는다. task 3절이 「스텁에서 통과해 버리는 TC 는 task 글로 풀지 않고 상류 결함으로 PR 본문과 blocked 사유에 적는다」 고 정했다. TC-002 는 원문 단언만 쓴다. 스텁에서 통과하면 그 사실을 6절과 PR 본문에 상류 결함(테스트 계획 수정 필요)으로 적는다. B3 검증의 「가드 없는 임시 회차」 는 원문 그대로가 본 회차다.
- 6번(덤프 경로) 상수 문자열이 `__golden__` 경로와 같은지 단언하지 않는다. TC-020 원문대로 덤프는 `LEGACY_RESULT_FIXTURES_PATH` 로 읽는다. 읽기 전에 `expect(existsSync(LEGACY_RESULT_FIXTURES_PATH)).toBe(true)` 로 존재를 단언해 스텁에서 ENOENT 가 아니라 assertion 으로 실패하게 한다. 그다음 원문의 머리 단언(`source_commit`·20행·성별 있음과 없음)을 한다. 덤프 파일은 task 2절대로 `J __golden__/legacy-results.json` 에 둔다. 상수를 그 파일로 맞추는 일은 `seedLegacyResults` 를 채우는 TASK-5 몫이고 PR 본문 「먼저 볼 곳」 에 적는다.
- A4·「뽑기 절차」 의 `GOLDEN_OUT_DIR=… corepack pnpm …` 는 쓰지 않는다. 환경변수를 앞에 붙인 명령은 무인 워커 allowlist 가 거부한다. 뽑기 스크립트는 스크립트 파일 위치 기준 `../`(그 worktree 의 `__golden__/`)에 JSON 을 쓰고 쓴 파일마다 `GOLDEN_SHA256 <파일 이름> <sha256>` 한 줄을 `console.log` 로 낸다(`node:crypto`). `extracted_by` 는 `corepack pnpm exec vitest run --config test/acceptance/e2-e3-54-23/__golden__/extract/extract-vitest.config.ts test/acceptance/e2-e3-54-23/__golden__/extract/<스크립트>.ts` 다. 재현성 확인은 이렇게 한다. 기준 worktree 에서 두 번 돌려 두 회차의 `GOLDEN_SHA256` 줄이 같은지 본다. 기준 worktree 의 출력과 이 worktree 에 커밋할 파일이 `git diff --no-index` 로 차이가 없는지 본다. 기준 worktree 에 쓴 사본과 출력은 끝나도 그대로 둔다(그 worktree 는 커밋하지 않는 일회용이다).
- 나머지(1·2·3·5·7·8·9·10번)는 계획대로 간다.

## 1. 가정·전제

- A1: 새 화면을 띄우지 않는다(컨테이너 대안 검토 해당 없음). 결함 수정 task 가 아니라 근본 원인 표는 뺀다.
- A2: 구현 코드는 읽지 않는다. 입력은 TC 원문·TASK-0a 스텁 선언부·TASK-0d 지원 모듈이다. 예외인 뽑기 스크립트가 기준 커밋에서 부르는 심볼은 export 시그니처만 봤다: `AXES`(`axes/src/definitions.ts:28`). narrate `TYPE_KEYS`(`typeNames.ts:78`). `computeAll`(`engines/src/index.ts:66`). `computeSaju`(`saju/index.ts:99`. `raw.luck[0].fromAge`·`raw.dayStem`). `luckDirection(yearStem, gender): 1 | -1`(`saju/luck.ts:29`. 엔진 index 가 내보내지 않아 상대 경로 import). `thisYearLine(readings, locale)`(`narrate/src/fortune.ts:196`). `yearFortune`·`yearDeepSections(person, year)`(`fortune-calendar/year-content.ts:44,51`). `FortunePerson = { birth: {year, month, day}, dayMaster }`(`person-source.ts:22`).
- A3: 기준 커밋은 `7734b7f6a19685e34d3bdad4f0d56bcdd0e89255` 다. 기준 worktree `.worktrees/wt-e2-e3-54-23-TASK-0b-golden-base` 의 HEAD 파일에서 같은 값을 읽어 확인했다(수정 금지. 스크립트 실행 전용). 이 커밋에는 `SUB_AXIS_IDS`·`TypeKey`·`syntheticSample604`·`withoutGender` 가 없어 이름 대신 값(`AXES.map(a => a.id)`·narrate `TYPE_KEYS`)으로 뽑는다(대응표 6·30행).
- A4: 골든 JSON 머리 칸은 `source_commit`(위 해시 전체)·`extracted_by`·`reference_time`(해당 시)이다. `extracted_by` 는 저장소 루트 기준 명령 문자열이고 절대 경로가 없다: `GOLDEN_OUT_DIR=<출력 폴더> corepack pnpm exec vitest run --config test/acceptance/e2-e3-54-23/__golden__/extract/extract-vitest.config.ts test/acceptance/e2-e3-54-23/__golden__/extract/<스크립트>.ts`. 스크립트는 `git rev-parse HEAD` 가 위 해시와 다르면 `expect` 로 멈춘다.
- A5: `R0` = `new Date("2026-09-06T00:00:00+09:00")`. 기준 커밋의 고정 상수는 `…T00:00:00.000Z` 라 9시간 다르지만 같은 해이고 TC 가 넘기는 값은 R0 다. 골든도 R0 로 뽑는다.
- A6: 시험 이름은 `it("TC-e2-e3-54-23-NNN <원문 제목줄>", …)`. **TC 하나에 `it` 하나**가 기본이다. V2 는 TC 안의 시험을 전부 세므로 나눈 `it` 하나하나가 스텁에서 assertion 으로 실패해야 한다. 스텁에서 통과하는 상수 확인(`TYPE_SEEN_STORAGE_KEY`·`TIMING_VIEW_THRESHOLD`)은 실패하는 단언 뒤 같은 `it` 에 둔다. 007·027·031·032 는 `it` 여러 개도 되지만 전부 통과해야 한다.
- A7: 환경 지시는 J `// @vitest-environment jsdom`(결과 화면을 서버 렌더하면 `// @vitest-environment-options {"url": "https://crossfate.app/"}` 도), N `// @vitest-environment node`. 느린 TC 파일은 `vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 })`. JSX 를 쓰는 J 파일은 TASK-0d 선례의 classic pragma 두 줄과 `support/shared.ts` 의 `React` 를 쓰고 N 파일은 `React.createElement` 를 쓴다.
- A8: 스텁에 없는 칸(`reading.timing`·`reading.typeKey` 는 선택 칸)이나 없는 요소를 만지는 줄 앞에는 존재 단언을 둔다(R2).

## 2. 영향 파일

신규 파일의 부모 디렉터리는 N·J 모두 TASK-0d 가 만들어 실재한다(Glob 확인). `__golden__/`·`extract/` 는 B1 이 만든다. 「읽기 전용」 은 모두 이 worktree 에서 Read 나 Grep 으로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `J __golden__/extract/extract-vitest.config.ts` | 신규 | 기준 worktree 에서 뽑기 스크립트만 집는 vitest 설정(루트 설정 병합과 `include`) | read |
| `J __golden__/extract/inputs.ts` | 신규 | P1~P6·앞 14명 규칙·기준 커밋 상수·출력 도우미 | read |
| `J __golden__/extract/extract-axes-and-birth.ts` | 신규 | `axes-keys.json`·`birth-time-default.json` 뽑기 | read |
| `J __golden__/extract/extract-year-and-legacy.ts` | 신규 | `year-calendar.ko/en.json`·`legacy-results.json` 뽑기 | read |
| `J __golden__/axes-keys.json` | 신규 | TC-007 | read |
| `J __golden__/birth-time-default.json` | 신규 | TC-006 | read |
| `J __golden__/year-calendar.ko.json`·`year-calendar.en.json` | 신규 | TC-012 | read |
| `J __golden__/legacy-results.json` | 신규 | TC-020 (20행) | read |
| `N support/headers.ts` | 신규 | 공통 머리 단언 도우미(기준 시각·골든 머리·지원 언어 판·시기 문장·진입 문구·Key·메모이즈) | read |
| `N support/probe-components.ts` | 신규 | `ResultViewTracker`·`TrackOnFirstView` 프로브 대체 모듈(TC-020·021·024) | read |
| `N task2-type-stability.test.ts` | 신규 | TC-001·002 | read |
| `N task2-timing-indicators.test.ts` | 신규 | TC-003·005 | read |
| `N task2-band-pair.test.ts` | 신규 | TC-004 (후보 1,440개 순회라 파일을 나눈다) | read |
| `N task2-spec-doc.test.ts` | 신규 | TC-013 | read |
| `N task2-deploy-precondition.test.ts` | 신규 | TC-033·034 | read |
| `N task3-current-phase-words.test.ts` | 신규 | TC-015 | read |
| `N task4-reference-time.test.ts` | 신규 | TC-008·009·011 | read |
| `N tz-probe.ts` | 신규 | TC-011 자식 프로세스용 probe(이름에 `.test.` 없음) | read |
| `N task5-timing-block.test.ts` | 신규 | TC-014·016·024 | read |
| `N task5-result-view.test.ts` | 신규 | TC-020·021 | read |
| `N task6-luck-deep-entry.test.ts` | 신규 | TC-017·019 | read |
| `J task2-golden.test.tsx` | 신규 | TC-006·007 | read |
| `J task4-golden.test.tsx` | 신규 | TC-012 | read |
| `J task7-events.test.tsx` | 신규 | TC-022·023·025·026 | read |
| `J task7-result-flow.test.tsx` | 신규 | TC-018·028·029 | read |
| `J task7-baseline-green.test.tsx` | 신규 | TC-027·031·032 | read |
| `J timing-signature.test-d.ts` | 신규(선택) | TC-002 의 `expectTypeOf` 를 `vitest --typecheck` 로 도는 파일에 둔다(TASK-0d V3 실측: 인수 경로는 `typecheck` 밖이고 `expectTypeOf` 는 런타임 무동작) | read |
| `.planning/epics/e2-e3-54-23/impl/TASK-0b.md` | 신규 | 이 문서 | read |

**읽기 전용(import 만)**: N `support/{fixtures,keys,copy,axes-access,module-holders,result-world,purchase-doubles,dom-order,tz-runner,tz-vitest.config}.ts`·`env.test.ts`. J `support/{shared,ga4-probe,intersection-observer,reaction-double}.ts`·`env.test.tsx`. 앞 에픽 지원 모듈(`result-expectation-gap/support/{html-reading,english-context,browser-context,reaction-bridge}.ts`·`open-to-unlock/support/*`·`epic-20261102/support/{checkout-flow,tc-helpers}.ts`·`test/acceptance/epic-20261102/support/consent-render.ts`). 스텁 선언부(`packages/axes/src/{keys,index,time/kst,timing/*}.ts`·`packages/narrate/src/{timing,year,typeNames}.ts`·`apps/web/test-support/{timing-sample,clock-scan,timing-spec-doc,luck-deep-entry-flow,legacy-results}.ts`·`apps/web/server/{results/timing-reading,result-view/timing-item,result-view/result-reading-source}.ts`·`apps/web/lib/analytics/{events,type-change}.ts`·`apps/web/components/{analytics/*,result-layout/{ux-key,luck-deep-checkout-target,timing-messages,LuckDeepEntry}}`). 설계 스펙 `docs/superpowers/specs/2026-09-06-crossfate-design.md`(TC-013 이 읽는다).

**손대지 말 것**: `apps/web/**`·`packages/**`·`vitest.config.ts`·`package.json`·lockfile·`.github/**`. TASK-0d 지원 모듈과 `env:` 시험. 앞 에픽 인수 시험과 지원 모듈. 기준 worktree(읽기와 스크립트 실행뿐). Product 저장소. CIC-0001 의 `--exclude '**/acceptance/**'`: 새 시험 파일은 모두 `acceptance` 경로 아래이고 뽑기 스크립트 이름에도 `.test.` 를 넣지 않는다.

## 3. Commit 로드맵

batch 하나는 1 책임이고 파일 5개 이하·200줄 이하다. 시험 파일이 200줄을 넘기면 TC 단위로 쪼개고 이 표와 6절에 적는다. **TC 파일은 의도한 red 라 `gate_verify.sh --only <파일>` 이 red 를 낸다.** assertion 여부는 `corepack pnpm test <파일> --reporter=json --outputFile=<저장소 밖 절대경로>` 의 `failureMessages` 로 판정한다. 007·027·031·032 파일만 래퍼도 green 이다. 모든 batch 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 전체 게이트(CIC-0001)가 green 이어야 한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 골든 뽑기 틀과 축 키·출생 시각 골든 | `J __golden__/extract/{extract-vitest.config,inputs,extract-axes-and-birth}.ts`, `J __golden__/{axes-keys,birth-time-default}.json` | 「뽑기 절차」 로 두 번 뽑아 해시 대조 |
| 2 | 올해 운세·달력·옛 결과 골든과 V3 재현성 | `J __golden__/extract/extract-year-and-legacy.ts`, `J __golden__/{year-calendar.ko,year-calendar.en,legacy-results}.json` | 같은 절차. 다섯 파일 해시와 행 수·입력 대조 |
| 3 | TASK-2 유형 안정·지표 모양(001·002) | `N support/headers.ts`, `N task2-type-stability.test.ts`, `J timing-signature.test-d.ts` | JSON 에서 두 시험 assertion 실패. 가드 없는 임시 회차에서 002 통과 기록 |
| 4 | TASK-2 지표 판정(003·004·005·013) | `N task2-timing-indicators.test.ts`, `N task2-band-pair.test.ts`, `N task2-spec-doc.test.ts` | 네 시험 assertion 실패. 머리 우회 회차 |
| 5 | TASK-2 골든(006·007) | `J task2-golden.test.tsx`, `N support/headers.ts`(골든 머리 추가) | 006 assertion 실패. 007 은 `-t TC-e2-e3-54-23-007` 로 통과 확인 |
| 6 | TASK-2 배포 전제(033·034) | `N task2-deploy-precondition.test.ts` | 두 시험 assertion 실패 |
| 7 | TASK-3 현재 국면 낱말(015) | `N task3-current-phase-words.test.ts`, `N support/headers.ts`(지원 언어 판·시기 문장 추가) | 015 assertion 실패 |
| 8 | TASK-4 기준 시각(008·009·011·012) | `N task4-reference-time.test.ts`, `N tz-probe.ts`, `J task4-golden.test.tsx` | 네 시험 assertion 실패. 011 의 자식 두 실행은 던지지 않고 JSON 을 쓴다 |
| 9 | TASK-5 결과 읽기(014·016·020·021·024) | `N task5-timing-block.test.ts`, `N task5-result-view.test.ts`, `N support/probe-components.ts`, `N support/headers.ts`(Key 머리 추가) | 다섯 시험 assertion 실패 |
| 10 | TASK-6 luck-deep 진입(017·019) | `N task6-luck-deep-entry.test.ts`, `N support/headers.ts`(진입 문구 추가) | 두 시험 assertion 실패 |
| 11 | TASK-7 이벤트 컴포넌트(022·023·025·026) | `J task7-events.test.tsx` | 네 시험 assertion 실패 |
| 12 | TASK-7 결과 흐름(018·028·029) | `J task7-result-flow.test.tsx` | 세 시험 assertion 실패 |
| 13 | TASK-7 baseline green(027·031·032)과 전체 확인 | `J task7-baseline-green.test.tsx` | 세 시험 통과. 이어서 V1·V2·V4·V5 전체 확인(4절) |

**뽑기 절차**(B1·B2 공통. 돌리는 것은 구현 batch 몫):
1. 스크립트를 이 worktree 에 쓰고 같은 상대 경로로 기준 worktree 에 사본을 Write 한다(지시문이 정한 방식이다. 기준 worktree 가 더러워지므로 끝나면 사본을 지운다).
2. 기준 worktree 루트에서 `GOLDEN_OUT_DIR=<저장소 밖 폴더 A> corepack pnpm exec vitest run --config test/acceptance/e2-e3-54-23/__golden__/extract/extract-vitest.config.ts test/acceptance/e2-e3-54-23/__golden__/extract/<스크립트>.ts` 를 돌리고 폴더 B 로 한 번 더 돌린다.
3. A·B 의 파일 해시(`shasum -a 256`)와 이 worktree 에 복사한 커밋 파일의 해시가 같은지 본다. 두 해시를 PR 본문에 적는다.
4. 출력은 `JSON.stringify(x, null, 2) + "\n"` 이고 키·배열 순서를 고정한다. 출력 폴더 경로는 JSON 에 넣지 않는다.

**골든 내용**(TC 가 읽는 칸만 고정):
- `axes-keys.json`: `{ source_commit, extracted_by, subAxisIds: string[19], typeKeys: string[32] }` (`AXES.map(a => a.id)`·narrate `TYPE_KEYS`).
- `birth-time-default.json`: `{ source_commit, extracted_by, reference_time, inputs: [{ label, input, luckStartAge: number | null, luckDirection: 1 | -1 | null }] }` 다섯 줄. P3·P4 와 P1·P5·P6 에서 `time` 을 지운 입력(`P1-notime` 등)이다. 성별 있는 줄은 `computeSaju(input, R0).raw.luck?.[0]?.fromAge` 와 `luckDirection(연주 천간, gender)` 의 기준 커밋 표기(`1`/`-1`)를 싣고 P4 는 둘 다 `null`. 연주 천간 필드명은 기준 커밋 `saju/index.ts:47-75` 의 `SajuRaw` 에서 확인한다. `forward`/`backward` 대응은 TC-006 안 상수로 적는다(TC 원문 지시).
- `year-calendar.<locale>.json`: `{ source_commit, extracted_by, reference_time, locale, inputs: [{ label, input, sentence, calendar: { year: 2026, yearLine, sections: [{title, body}], cells: [{date, value}] } }] }`. 라벨은 P1~P6. `sentence = thisYearLine(computeAll(input, R0), locale)`. `yearLine = yearFortune(person, 2026)`. `sections = yearDeepSections(person, 2026)`. `cells` 는 「달마다 흐름」 본문을 줄마다 나눈 12개. `person = { birth: {year, month, day}, dayMaster: ["갑","을","병","정","무","기","경","신","임","계"].indexOf(computeSaju(input, R0).raw.dayStem) }` 로 `person-source.ts` 의 `toPerson` 식을 `server-only` 를 피해 인라인한다.
- `legacy-results.json`: `{ source_commit, extracted_by, rows: [{ id, input, createdAt, before: { typeKey, typeName } }] }` 20행(P1~P6 여섯과 앞 14명. P2·P4 가 성별 없음 행). `StoredReading`(`lib/db/types.ts:14`) 모양에 `before` 만 더한다. `createdAt` 은 `"2026-09-06T00:00:00.000Z"` 고정. `before` 는 기준 커밋 결과 화면의 유형 이름과 한국어 다섯 방향 키(`buildProfile` 결과와 `typeNameFor(key, cross.splits.length, "ko")`).
- 스크립트 import 는 모두 상대 경로(`../../../../../packages/<이름>/src/index` 등. 확장자 없음)이고 A2 목록의 심볼만 쓴다.

**공통 머리 단언(`support/headers.ts`)** — task 2절 (ㄱ)(ㄴ) 그대로. H0 기준 시각 셋(`BOUNDARY_REFERENCE_TIMES` 의 `toISOString()` 이 `2026-09-05T15:00:00.000Z`·`2026-12-31T15:00:00.000Z`·`2030-12-31T15:00:00.000Z`). HG 골든 머리 칸(`source_commit` 일치와 입력·행 수). HL 지원하는 언어 판(`Object.keys(TIMING_SENTENCES)` = `Object.keys(CURRENT_PHASE_WORDS)` = `Object.keys(E2_E3_TRAIT_SENTENCES)` 이고 `ko`·`en` 포함). HS 시기 문장(`TIMING_SENTENCES` 여섯이 `TIMING_SENTENCES_EXPECTED` 와 같음). HE 진입 문구(`luckDeepEntryLabel("ko", products("ko")["luck-deep"].priceLabel)`·`luckDeepEntryLabel("en", null)` 이 `ENTRY_LABEL_EXPECTED` 와 같음). HK `assertTimingUxKeysMatch()`. HEN 영어 켬(`@/i18n/config` 를 `englishConfigModule` 로 대체하고 `enabledLocales()` 가 `en` 포함. `assertEnglishEnabled` 는 node 전용이라 jsdom 용을 `headers.ts` 에 둔다). HA `assertProbeAlive()` 기본(`result_section_view`). HC `assertProbeAlive("checkout_view", { product: "luck-deep" })`. 각 파일은 `const headers = once(async () => { … })` 하나를 `beforeEach(() => headers())` 로 부른다. TC 마다 따로 둘 머리(구간 픽스처 B 찾기 등)는 본문 첫 줄이다.

| TC | 파일 | 머리 | 스텁 위에서 처음 실패하리라 예상하는 단언 |
|---|---|---|---|
| 001 | N task2-type-stability | H0+HEN | `typeSnapshot` 스텁 `typeKey ""` 가 `TYPE_KEYS` 밖 |
| 002 | N task2-type-stability | H0 | 가드: P1 `ind.saju` null (4번). 원문 단언은 스텁에서 통과 |
| 003 | N task2-timing-indicators | H0 | `bandFixturesB()` 의 `missing` 6칸 |
| 005 | N task2-timing-indicators | H0 | `bandFixturesB()` 다음 `lifeCyclesOf("1990-05-17")` `[0,0,0]` 대 `[5,8,1]` |
| 004 | N task2-band-pair | H0 | `saju` null 이라 early·late 쌍 0개 대 「하나 이상」 |
| 013 | N task2-spec-doc | H0 | `readTimingSpecBlock` 스텁 null (문서 존재 단언은 통과) |
| 033 | N task2-deploy-precondition | H0 | `syntheticSample604()` 길이 0 대 604 |
| 034 | N task2-deploy-precondition | H0 | 같은 길이 가드 다음 `distinctTypeKeys` 0 대 32 |
| 006 | J task2-golden | HG | `ind.saju?.luckStartAge` undefined 대 골든 값 |
| 007 | J task2-golden | HG | 통과(baseline green) |
| 015 | N task3-current-phase-words | HL+HS | HS: `TIMING_SENTENCES` `""` 대 상수 |
| 008 | N task4-reference-time | H0 | `findClockReads(T)` `[]` 대 3건 |
| 009 | N task4-reference-time | H0 | 문장이 늘 `""` 라 R0 와 2027-06-15 가 다른 입력 0개 |
| 011 | N task4-reference-time | H0 | axes `kstYear` 스텁 0 대 2026 |
| 012 | J task4-golden | HG+HEN | `yearFortuneText` `""` 대 골든 문장 |
| 014 | N task5-timing-block | HS+HL+HEN+HK | HS 불일치 (본문: 시기 문장 요소 0개 대 1) |
| 016 | N task5-timing-block | HS+HL+HEN+HK | HS 불일치 (본문: `02.timing_item` 0개 대 1) |
| 024 | N task5-timing-block | HS+HL+HEN+HK | HS 불일치 (본문: `first-view` 프로브 0개 대 1) |
| 020 | N task5-result-view | HS+HL+HEN | HS 불일치 (본문: 상수 경로 불일치 다음 `seedLegacyResults` `[]`) |
| 021 | N task5-result-view | HS+HL+HEN | HS 불일치 (본문: `result-view` 프로브 0개 대 1) |
| 017 | N task6-luck-deep-entry | HS+HL+HE+HEN+HK | HS·HE 불일치 (본문: `01.luck_deep_entry` 0개 대 1) |
| 019 | N task6-luck-deep-entry | HS+HL+HE+HEN+HK | 같은 머리 (본문: `luckDeepEntryShownFor("ko", false)` 거짓 대 참) |
| 022 | J task7-events | HA+HS+HL+HE | HA: 허용 값이 비어 0건 (본문: `result_view` 0건 대 1) |
| 023 | J task7-events | HA+HS+HL+HE | HA (본문: 기록이 `{K1,2026}` 으로 안 쓰임) |
| 025 | J task7-events | HA+HS+HL+HE+HK | HA (본문: `stub.instances` 0개 대 1) |
| 026 | J task7-events | HA+HS+HL+HE+HK | HA (본문: `02.timing_yes` 없음) |
| 018 | J task7-result-flow | HA+HS+HL+HE | HA (본문: `opened` 거짓 대 참) |
| 028 | J task7-result-flow | HA+HS+HL+HE | HA (본문: 다섯 이벤트 1건 이상 단언) |
| 029 | J task7-result-flow | HA+HS+HL+HE | HA (본문: 서버 렌더 텍스트에 시기 문장 없음) |
| 027 | J task7-baseline-green | HC | 통과(baseline green) |
| 031 | J task7-baseline-green | HC | 통과(baseline green) |
| 032 | J task7-baseline-green | HC | 통과(baseline green) |

H0·HG·HL·HC·HEN 은 스텁에서 통과하는 머리다. H0/HG 만 있는 파일의 red 는 본문 단언이 낸다. HS·HE·HK·HA 는 스텁에서 실패한다.

**batch 별 특이 지침**:
- B3: TC-001 은 `ko`·`en` × P1~P6 의 `typeSnapshot` 과 P1·P4 의 세 렌더(`useNow(t)`·`useCreator(id)`·`renderResultDocument`)다. TC-002 는 `expectTypeOf` 줄(런타임 무동작)과 `.length` 단언을 한 `it` 에 둔다. `timing-signature.test-d.ts` 는 `corepack pnpm exec vitest --typecheck.only --run J/timing-signature.test-d.ts` 로 도는지 먼저 본다. 안 돌면 파일을 지우고 PR 본문에 「`expectTypeOf` 는 `typecheck` 에도 CIC-0002 에도 안 잡힌다」 를 적는다.
- B4: TC-003·005 는 `it` 첫 줄에서 `bandFixturesB()` 를 `await` 한다. TC-004 후보 집합은 해 1950~2009 × 남·여 × 1~12월 × 날 1·10·19·28, `time: "12:00"`, 묶음 키 (해·달·성별)이다. TC-013 은 문서 존재 단언 뒤 `readTimingSpecBlock(TIMING_SPEC_DOC_PATH)` 를 부르고 표지가 없으면 빈 문자열로 읽어 던지지 않는다.
- B5: 골든은 `import golden from "./__golden__/….json"` 으로 읽는다. 007 은 길이 19·32·중복 0·`E2`·`E3` 포함과 집합 일치를 단언한다.
- B6: `testTimeout: 300_000`. 034 는 유형 키별 인원을 `console.info` 로 남긴다.
- B8: 008 의 임시 디렉터리 T 는 `mkdtemp`. 011 은 `runInTimezone({ probe: "integration_test/acceptance/e2-e3-54-23/tz-probe.ts", tz })` 를 `UTC`·`Asia/Seoul` 로 돌린다(`testTimeout: 180_000`). probe 는 axes `kstYear`·narrate `yearFortuneText` 만 부르고 `{ offset, tz, kstYears, sentences }` 를 `TZ_PROBE_OUT` 에 쓴다. 앱 `kstYear`(`server-only`)는 부모가 부른다. 012 는 문장 대조 다음에 `yearDeepSections(person, 앱 kstYear(R0))` 달력 대조를 한다.
- B9: `probe-components.ts` 는 `vi.mock` 팩토리용 모듈 둘(`resultViewTrackerProbeModule`·`trackOnFirstViewProbeModule`)을 낸다. 020 은 `data-probe="result-view"`·`data-type-key`, 024 는 `data-probe="first-view"`·`data-event`·`data-params`. 016 의 반응 저장 요청은 `handleReactionRequest` 를 직접 부른다.
- B10: 판매 열림·닫힘은 `useSaleOpen(true|false)`, 구매 기록은 `seedPurchases`. 진입 목적지는 `luckDeepCheckoutTarget` 의 `kind` 로 `a` 의 `href` 와 폼의 `action`·숨은 칸을 가려 견준다.
- B11: 023 의 동의 문맥은 `renderWithConsent` 와 `installGtagProbe({ consent })`. 「고르기 전 → 허용」 전환은 `test/acceptance/epic-20261102` 의 동의 시험 방식을 따른다. 026 의 「저장소 오류」 는 `failingWrites`, 「오프라인」 은 다리의 `offline()`.
- B12: 018·028·029 는 파일 머리에 샌드박스와 선례 파일의 모듈 대체 묶음을 복사하고 결과를 `submitBirthForm({ locale: "ko", birth: toFormBirth(P1) })` 로 만든다. 028 은 가로챈 이벤트의 모든 값과 `window.dataLayer` 항목에서 금지 값 열세 개를 훑는다(길이 4 이상은 포함 검사).
- B13: 027·032 는 `luckDeepFlowDouble("r1").element()` 를 `render` 하고 동의 칸을 채운 뒤 결제 버튼을 누른다. 031 은 `renderWithConsent` 로 감싼 렌더(결과 화면은 샌드박스 결과. 결제 화면은 `luckDeepFlowDouble`)와 감싸지 않은 `react-dom/server` 렌더를 견준다.

## 4. 검증 매핑

golden 은 verification-gates 다섯 값에 없다. golden TC(006·007·012)는 jsdom 파일이라 widget 행에 넣었다. 재현성 같은 명령 확인은 static 이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3, 4, 6, 7, 8, 9, 10 | integration | N 시험 파일의 TC 열아홉(001·002·003·004·005·008·009·011·013·014·015·016·017·019·020·021·024·033·034)을 포함한 전체 명령을 `--reporter=json --outputFile=<저장소 밖 절대경로>` 로 돌려 `TC-e2-e3-54-23-` 앞머리 집합을 `authors` 와 대조한다. N 쪽 TC 별 테스트 수·파일·task 표를 만든다 | `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 의 결과에서 `TC-e2-e3-54-23-` 로 시작하는 테스트의 TC-ID 집합이 frontmatter `authors` 32개와 같다(빠진 것 0, 남는 것 0). 지표 이벤트 TC 018·022·023·025·026·027 이 그 안에 있다. TC 별 테스트 수 표와 파일 위치(widget·golden 은 `test/acceptance/e2-e3-54-23/`, integration 은 `integration_test/acceptance/e2-e3-54-23/`), 파일마다 그 TC 를 가진 task 가 PR 본문에 있다. |
| V1 | 5, 8, 11, 12, 13 | widget | J 시험 파일 다섯의 TC 열셋(006·007·012·018·022·023·025·026·027·028·029·031·032)이 같은 실행의 집합에 든다. 지표 이벤트 TC 018·022·023·025·026·027 이 J 에 있음을 표로 보인다 | `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 의 결과에서 `TC-e2-e3-54-23-` 로 시작하는 테스트의 TC-ID 집합이 frontmatter `authors` 32개와 같다(빠진 것 0, 남는 것 0). 지표 이벤트 TC 018·022·023·025·026·027 이 그 안에 있다. TC 별 테스트 수 표와 파일 위치(widget·golden 은 `test/acceptance/e2-e3-54-23/`, integration 은 `integration_test/acceptance/e2-e3-54-23/`), 파일마다 그 TC 를 가진 task 가 PR 본문에 있다. |
| V2 | 3, 4, 6, 7, 8, 9, 10 | integration | 같은 실행 JSON 에서 N 쪽 TC 열아홉이 모두 `failed` 이고 `failureMessages` 첫 줄이 `AssertionError` 또는 `expect` 불일치인지 본다. `skipped`·`todo` 0 이고 `TypeError`·`Cannot find`·`timed out`·`Failed to resolve import` 0 이다. 002 는 가드 때문에 실패하고 가드를 뺀 임시 회차에서 통과함을 PR 본문에 적는다. 머리 우회 회차(R1)도 같은 기준이다 | 같은 실행에서 TC-e2-e3-54-23-007·027·031·032 의 테스트는 모두 통과하고, 나머지 28개 TC 의 테스트는 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. 컴파일·import·`TypeError`·제한 시간 초과로 끝난 테스트가 0개다. TC 별 첫 실패 메시지 표가 PR 본문에 있다. <!-- style-exempt: V 원문 인용 --> |
| V2 | 5, 8, 11, 12, 13 | widget | J 쪽은 006·012·018·022·023·025·026·028·029 가 assertion 실패이고 007·027·031·032 가 통과다. TC 별 첫 실패 메시지 표(32행)를 JSON 에서 뽑아 PR 본문에 싣는다. green 넷은 골든 값 하나나 허용 이벤트 한 건을 임시로 틀리게 해 red 가 서는지 보고 되돌린다 | 같은 실행에서 TC-e2-e3-54-23-007·027·031·032 의 테스트는 모두 통과하고, 나머지 28개 TC 의 테스트는 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. 컴파일·import·`TypeError`·제한 시간 초과로 끝난 테스트가 0개다. TC 별 첫 실패 메시지 표가 PR 본문에 있다. <!-- style-exempt: V 원문 인용 --> |
| V3 | 1, 2 | static | 골든 파일 다섯의 `source_commit` 이 `7734b7f6a19685e34d3bdad4f0d56bcdd0e89255` 이고 `git merge-base origin/main origin/epic/e2-e3-54-23` 출력과 같다. 「뽑기 절차」 두 번의 해시 A=B=커밋 파일을 PR 본문에 적는다. `legacy-results.json` 의 rows 20과 성별 있음·없음 행 수, `year-calendar.<locale>.json` 의 입력 라벨 P1~P6 과 비지 않은 `sentence` 는 스크립트 끝의 `expect` 로 걸고 `node -e` 한 줄로 다시 센다 | 골든 파일이 `test/acceptance/e2-e3-54-23/__golden__/` 에 있고 각 파일의 `source_commit` 이 `git merge-base origin/main origin/epic/e2-e3-54-23` 와 같다. `extracted_by` 명령을 그 커밋을 checkout 한 작업 트리에서 두 번 돌려 두 출력이 서로 같고 커밋한 파일과 같다(재현성, PR 본문에 두 번의 해시를 적는다). 바꾸기 전 결과 덤프는 20행이고 성별 있음·없음을 모두 담는다. `year-calendar.<locale>.json` 의 입력이 P1~P6 이고 문장이 빈 문자열이 아니다. <!-- style-exempt: V 원문 인용 --> |
| V4 | 13 | integration | `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile=<저장소 밖>` 를 `origin/epic/e2-e3-54-23` 체크아웃(base)과 이 PR 에서 돌려 이 에픽 폴더 밖 시험의 통과 건수와 이름별 상태를 대조한다(base 에서 이미 red 인 open-to-unlock brief 대조 2건은 회귀로 세지 않는다). `env:` 62건 통과를 확인한다. 머리 배치는 `rg` 결과(재귀 rg 는 훅에 막히므로 단일 파일 Grep 으로 모은다)를 3절 표와 한 줄씩 대조한다: `result_section_view`(HA)는 018·022·023·025·026·028·029 파일에만 `checkout_view` 머리(HC)는 027·031·032 파일에만 `TIMING_SENTENCES`(HS)는 TASK-3 뒤 파일에만 `getTimingMessages`(HE)는 TASK-6 뒤 파일에만 있다 | 같은 명령을 base(epic root)와 이 PR 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 로 돌려 앞 에픽 인수 테스트의 통과 수가 같고 TASK-0d `env:` 테스트가 통과한다. 파일 머리 공통 단언이 2절 「파일 나누기」 대로 놓였는지 `rg -n "result_section_view|TIMING_SENTENCES|getTimingMessages" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 결과와 파일별 task 표를 PR 본문에 대조해 보인다. |
| V5 | 1~13 | static | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 이 task 파일이 0개이고 종료 코드 0 이다. `corepack pnpm typecheck` 가 종료 코드 0 이다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 두 acceptance 폴더와 이 문서뿐이다. 전체 게이트 래퍼가 `GATE_VERIFY_RESULT=green` 이다. 기준 worktree 의 스크립트 사본이 지워졌는지도 따로 본다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. `corepack pnpm typecheck` 가 종료 코드 0 이다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다. |

새로 쓰는 판정 로직은 TC 본문의 기대값 계산(TC-005 의 식·TC-023 의 경계 7갈래·TC-004 의 쌍 찾기)이다. 결함 종류 다섯 가운데 경계값·판정 순서·null 빈값에 닿고 시험 파일 자체가 검증 대상이라 각 batch 포함 파일에 이미 시험이 들어 있다.

## 5. 리스크·트레이드오프

- R1 머리가 먼저 실패해 TC 본문이 안 돈다(HS·HE·HK·HA 파일). 대응: batch 마다 `beforeEach` 의 머리 호출을 임시로 빼고(커밋 안 함) 한 번 더 돌려 본문도 assertion 으로 서고 TypeError 가 없음을 본다. 6절 `revert-to-red` 칸에 적는다.
- R2 스텁에 없는 칸을 만지는 TypeError. `reading.timing` 은 `expect(reading.timing).toBeDefined()` 다음에 쓴다. 요소 찾기는 `expect(el).not.toBeNull()` 다음에 쓴다(`findByKey` 는 앞 에픽 `html-reading.ts`). `stub.instances[0]` 은 `expect(stub.instances).toHaveLength(1)` 다음에 쓴다. `ind.saju` 는 옵셔널 체이닝이나 가드로 읽는다. `fireEvent.click(null)` 은 금지이고 `press(el)` 도우미가 not-null 을 먼저 단언한다.
- R3 스텁에서 통과하는 TC 는 002 만 확인됐다. 구현 뒤에 green 이 안 서는 쪽은 이 task 가 검증할 수 없다. 대응: 기대값은 TC 원문 식과 골든만 쓰고 구현 상수를 읽어 만들지 않는다. 문구 상수는 brief 글자 그대로인 TASK-0d `copy.ts` 를 쓴다.
- R4 `Failed to resolve import`. 루트에는 `@crossfate/*` 가 없다. 값은 `loadAxes`·`loadNarrate`·`loadEngines` 로만 읽고 정적 import 는 `import type` 만 쓴다. `server-only` 를 끌어오는 앱 모듈을 쓰는 파일은 `vi.mock("server-only", …)` 두 줄(`@/node_modules/server-only/index.js` 포함)을 먼저 건다.
- R5 시간 초과. 004(후보 1,440)·033·034(604명 × 세 시각 × 두 집단)·011(자식 vitest 두 번)은 파일 머리의 `testTimeout`·`hookTimeout` 으로 정한다. 스텁 위에서는 표본이 비어 빨리 실패하고 구현 뒤에야 느려진다. CIC-0002 명령은 바꾸지 않는다.
- R6 vitest 자식 실행(뽑기)이 기준 worktree 에서 `@` 별칭과 워크스페이스 해석을 얻는지는 실측 전이다. 같은 방식인 TASK-0d `runInTimezone` 이 이 저장소에서 green 이었다(TASK-0d 구현 문서 6절 batch 4). 실패하면 설정의 `resolve.alias` 를 루트 설정과 맞추고 그래도 안 되면 blocked 로 올린다.
- R7 골든 `before` 칸과 TC-020. 기준 커밋이 화면 유형 키를 밖으로 내지 않으면 `typeNameFor` 호출 앞 변수(`profile.ts:184-203`)를 읽는 길을 찾아야 한다. 없으면 이름만 싣고 TC-020 의 키 비교를 이름 비교로 바꾸는 안을 올린다.
- R8 TC-004 의 쌍 찾기와 TC-034 는 구현이 정해져야 선다(테스트 계획 N절 5). 쌍이 없으면 TC 가 실패하는 것이 설계다.
- R9 공용 심볼 fan-in: 이 task 는 export 된 `apps/web`·`packages` 심볼을 바꾸지 않는다. graphify skip 사유: 신규 시험 파일뿐이고 호출되는 쪽 수정이 없다. 이 문서를 쓴 세션은 Bash 가 막혀 git·vitest 를 돌리지 못했다. 위 명령은 워커가 돌린다.
- R10 TC-018·028·029·031 의 샌드박스가 `apps/web/.data` 를 건드리지 않는지 B12 에서 `git status` 로 본다. 생년월일이 든 임시 폴더는 시험 뒤 지운다.

## 6. 자가검증 기록

<!-- 워커가 batch 마다 채운다. 비어 있으면 `_N/A_` 로 채우지 않는다. -->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3(일부) 충족 · static: 기준 worktree 에서 `extract-axes-and-birth.ts` 두 회차 실행 + `git diff --no-index` 차이 0 + 스크립트 안 `expect`. `source_commit` 은 `git merge-base origin/main origin/epic/e2-e3-54-23` 출력(`7734b7f6a19685e34d3bdad4f0d56bcdd0e89255`)과 같다. 두 회차 해시 A=B=커밋 파일: `axes-keys.json` `1052ae899b77f261b60875fd0dab625b23132df7a077b019734c23d70b51eacb`, `birth-time-default.json` `1caf0b7e8250860a3db39db366caea1bf644266393d1b7b74bdc38c89cead325`. 전체 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: 신규 시험 보조 파일·JSON 뿐이고 `apps/web`·`packages` 의 export 를 바꾸지 않았다 | 안 돌림: 골든 데이터와 뽑기 스크립트만 만드는 batch 라 되돌려 빨개질 시험이 없다. 재현성(두 회차 해시 일치)과 사본 대 커밋 파일 차이 0 으로 대신했다 | 테스트: 미작성 — 시험 케이스가 아니라 골든 데이터와 뽑기 스크립트다. 시험 본문(TC-006·007)은 batch 5 몫. 스크립트 안 `expect` 로 소축 19개·유형 키 32개·중복 0·`E2`·`E3` 포함, 입력 5줄·성별 있는 줄만 대운수 숫자·성별 없는 줄은 `raw.luck` null 을 걸었다<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응(뽑기 단언 파일마다 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · static: `extract-year-and-legacy.ts` 두 회차 실행 + `git diff --no-index` 차이 0 + 스크립트 안 `expect`(덤프 20행, 성별 있음·없음 모두, 시각 없는 행 있음, 라벨 P1~P6, 올해 운세 문장·연 문장이 빈 문자열 아님, 「달마다 흐름」 12줄). 두 회차 해시 A=B=커밋 파일: `year-calendar.ko.json` `2f9a4ab3e7fd902674cbeed2a2b43ff1ec5e72c1551087e7c7dc7a2b955f9458`, `year-calendar.en.json` `e588defcbf3505b53320884b0c4f2bccb98f7a882f37c43229fffb18f6cd2c82`, `legacy-results.json` `e5c0e2b4e12d50baa9495d8b86b01bfa9282290f50f58afc3ccad845d620e602`. 다섯 파일 `source_commit` 모두 merge-base 와 같다. 전체 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`. 노트: 기준 커밋은 한국어 다섯 방향 키(`before.typeKey`)를 밖으로 내지 않아 `buildProfile` 결과의 그림 파일 이름으로 `TYPE_KEYS` 를 거꾸로 찾았다(그림 파일이 키마다 하나인 것을 `expect` 로 걸었고 `typeNameFor` 이름과도 대조). 영문 코드(`Profile.typeKey`)는 `before.typeCode` 로 함께 실었다. `year-calendar.en.json` 의 달력 부분은 달력 함수에 로캘 인자가 없어 ko 와 같다(미결 표 3행) | skip: 신규 시험 보조 파일·JSON 뿐이고 `apps/web`·`packages` 의 export 를 바꾸지 않았다 | 안 돌림: 골든 데이터와 뽑기 스크립트만 만드는 batch 라 되돌려 빨개질 시험이 없다. 재현성(두 회차 해시 일치)과 사본 대 커밋 파일 차이 0 으로 대신했다 | 테스트: 미작성 — 시험 케이스가 아니라 골든 데이터와 뽑기 스크립트다. 시험 본문(TC-012·020)은 batch 8·9 몫. 스크립트 안 `expect` 로 V3 의 행 수·라벨·빈 문장 없음을 걸었다<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 대응(파일마다 하나 + 기준 시각 확인 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 일부 충족 · integration `integration_test/acceptance/e2-e3-54-23/task2-type-stability.test.ts` 에 TC-001·002 이름 앞머리 둘이 있다<br>V2 001 충족 · integration: `corepack pnpm test <여섯 파일> --reporter=json --outputFile=/tmp/tc0b-b36.json` 에서 failed, 첫 줄 `AssertionError: ko 1990-05-17 의 유형 키: expected [ '발산-순환-속전-확장-만기', …(31) ] to include ''`(스텁 `typeSnapshot` 의 빈 유형 키). 올해 운세 칸이 기준 시각에 따라 달라지는 입력이 있다는 거짓 통과 막기 단언은 스텁 위에서 통과했다<br>V2 002 **미충족(상류 결함: 원문 단언이 스텁에서 통과)** · 같은 실행에서 passed. 메인 판정대로 가드 단언을 더하지 않았다. 스텁이 `saju: null` 과 상수 스냅숏을 내서 원문의 인자 수 1·키 집합(`lifeCycles`·`peakCycle`·`saju`, 사주 지표가 null 이면 그 키 검사 생략)·세 시각 깊은 비교가 모두 참이다. 테스트 계획 수정 필요(002 에 `baseline: green` 을 달거나 `saju` 가 null 이 아님을 원문에 더한다). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=e7ae70a1 tree=2c0390a1`(batch 3~6 파일을 모두 둔 마지막 회차)<br>노트: 계획 9번(`buildResultReading` 첫 인자가 폼 모양)은 틀렸다. 이 함수의 `BirthFixtureInput` 은 `server/results/selection-snapshot.ts` 의 `BirthInput` 별칭이라 `toFormBirth` 없이 `BirthInput` 을 넘긴다. 폼 모양을 넘기면 `julian.ts:26` 에서 TypeError 가 나서 고쳤다. `timing-signature.test-d.ts` 는 두지 않았다: `vitest --typecheck.only` 가 이 파일을 돌긴 해도 루트 tsconfig 가 `files: []` 라 `expectTypeOf` 를 틀리게 써도(`[TimingIndicators, Date]`) 통과해서 단언이 서지 않는다. 파일을 지웠고 `expectTypeOf` 세 줄은 런타임에 무동작인 채로 `task2-type-stability.test.ts` 안에 남겼다. PR 본문에 「`expectTypeOf` 는 `typecheck` 에도 CIC-0002 에도 안 잡힌다」 를 적는다 | skip: 신규 시험 파일뿐이고 `apps/web`·`packages` 의 export 를 바꾸지 않았다 | 안 돌림: 001 은 스텁이 이미 red 라 되돌려 볼 구현이 없다. 머리 우회 회차는 머리(H0 기준 시각·HEN 영어 켬)가 스텁에서 통과하므로 생략했다. 같은 파일의 002 가 머리를 지난 채 통과했고 001 의 실패 줄이 본문 단언(`ko 1990-05-17 의 유형 키`)이라 머리 때문에 본문이 가려진 것이 아니다 | 테스트: integration_test/acceptance/e2-e3-54-23/task2-type-stability.test.ts ← V1·V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (TC 원문 이식이라 다섯 종류 밖. task 가 TC 작성을 직접 요구)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 일부 충족 · integration `task2-timing-indicators.test.ts`(003·005)·`task2-band-pair.test.ts`(004)·`task2-spec-doc.test.ts`(013) 에 TC-ID 앞머리 넷이 있다<br>V2 충족 · integration: 같은 실행 JSON 에서 넷 모두 failed 이고 첫 줄이 AssertionError. 003·005 `구간 픽스처 B 에서 못 찾은 칸: expected [ 'withGender.early', …(5) ] to deeply equal []`, 004 `구간만 다른 쌍이 있는 (해, 달, 성별) 묶음 수: expected 0 to be greater than or equal to 1`, 013 `설계 스펙 문서의 표지 사이 블록: expected null not to be null`. skip·todo·TypeError·시간 초과 0 | skip: 신규 시험 파일뿐이다 | 안 돌림: 스텁에서 이미 red 이고 되돌릴 구현이 없다. 머리 우회 회차는 머리(H0)가 스텁에서 통과하므로 생략했고 실패 줄이 모두 본문 단언이다 | 테스트: integration_test/acceptance/e2-e3-54-23/task2-timing-indicators.test.ts(003·005), task2-band-pair.test.ts(004), task2-spec-doc.test.ts(013) ← V1·V2 — 케이스 4개 / 경계값 1(013 의 시기 점수 경계 양옆)·단위 변환 0·판정 순서 0·null 빈값 1(005 의 성별 없음 근거)·화면 동작 0 (나머지 둘은 TC 원문 이식)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 일부 충족 · widget(golden) `test/acceptance/e2-e3-54-23/task2-golden.test.tsx` 에 TC-006·007 앞머리 둘이 있다<br>V2 충족 · widget(golden): 006 failed, 첫 줄 `AssertionError: P3 의 대운수: expected undefined to be 1 // Object.is equality`(스텁 `saju: null`). 007 passed(`baseline: green`). 골든 값 하나(소축 ID 목록에 `Z9` 더하기)를 임시로 틀리게 하니 007 이 `expected [ 'A1', …(14) ] to deeply equal [ 'A1', …(15) ]` 로 red, 되돌린 뒤 green | skip: 신규 시험 파일뿐이다 | 007 revert-to-red 돌림: `axesKeys.subAxisIds` 를 `[...axesKeys.subAxisIds, "Z9"]` 로 바꿔 `-t TC-e2-e3-54-23-007` 로 돌리니 red, 되돌림. 머리 우회 회차는 머리(골든 `source_commit` 둘)가 스텁에서 통과하고 007 이 같은 머리를 지나 통과하므로 생략 | 테스트: test/acceptance/e2-e3-54-23/task2-golden.test.tsx ← V1·V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(006 의 성별 없는 입력은 null)·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 일부 충족 · integration `task2-deploy-precondition.test.ts` 에 TC-033·034 앞머리 둘이 있다<br>V2 충족 · integration: 두 시험 모두 failed, 첫 줄 `AssertionError: 합성 표본 인원: expected +0 to be 604 // Object.is equality`(스텁 `syntheticSample604()` 가 빈 목록). 시간 제한 `testTimeout: 300_000` 은 파일 머리에서 정했다. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` | skip: 신규 시험 파일뿐이다 | 안 돌림: 스텁에서 이미 red 이고 구현이 없다. 머리(H0)는 스텁에서 통과하고 실패 줄이 본문 단언이다 | 테스트: integration_test/acceptance/e2-e3-54-23/task2-deploy-precondition.test.ts ← V1·V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (배포 전제 TC 원문 이식. 034 는 유형 키별 인원을 `console.info` 로 남긴다)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 일부 충족 · integration `task3-current-phase-words.test.ts` 에 TC-015 앞머리가 있다<br>V2 충족 · integration: `corepack pnpm test <batch 7~10 여섯 파일> --reporter=json --outputFile=/tmp/tc0b-b710.json` 에서 015 failed, 첫 줄 `AssertionError: 시기 특징 문장이 화면 명세와 다른 칸: expected [ …(6) ] to deeply equal []`(머리 HS, 스텁의 빈 문장 여섯). skip·todo·TypeError 0<br>V4 머리 배치 이 batch 몫: HL(`assertSupportedLocales`)과 HS(`assertTimingSentences`)를 TASK-3 뒤 파일에만 둔다. 진입 문구와 GA4 머리는 이 파일에 없다. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=150074c5 tree=b766e4523c9027deab0887ec375be538807e4f00`<br>노트: `headers.ts` 에 `assertSupportedLocales`·`assertTimingSentences`·`assertEntryLabels`·`assertEnglishLocaleOn` 을 더했다. `assertCopyEqualsAdrConstants` 는 쓰지 않는다 | skip: 신규 시험 파일과 지원 모듈에 export 를 더했을 뿐이고 `apps/web`·`packages` 의 export 를 바꾸지 않았다. `headers.ts` 는 export 추가만이라 기존 호출자 시그니처가 그대로다 | 안 돌림: 스텁에서 이미 red 라 되돌릴 구현이 없다. 머리 우회 회차는 돌렸다: `beforeEach` 의 머리 호출을 임시로 빼고 한 번 더 돌리니 본문도 `AssertionError: ko 낱말 목록: expected [] to deeply equal [ '국면', '올해', '요즘', '지금', '현재' ]` 로 실패했고 TypeError 는 없었다. 호출은 원래대로 되돌렸다 | 테스트: integration_test/acceptance/e2-e3-54-23/task3-current-phase-words.test.ts ← V1·V2 — 케이스 1개 / 경계값 1(낱말 경계: `know` 의 now 와 `currently` 는 걸리지 않는다)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, TC 원문 이식이라 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 일부 충족 · integration `task4-reference-time.test.ts`(008·009·011), widget(golden) `test/acceptance/e2-e3-54-23/task4-golden.test.tsx`(012) 에 TC-ID 앞머리 넷이 있다<br>V2 충족 · integration·widget: 같은 실행 JSON 에서 넷 모두 failed 이고 첫 줄이 AssertionError. 008 `임시 디렉터리에서 찾은 시각 읽기: expected [] to deeply equal [ { file: 'a.ts', …(1) }, …(2) ]`, 009 `R0 와 2027-06-15 의 올해 운세 문장이 다른 입력 수: expected 0 to be greater than or equal to 1`, 011 `2026-07-01 과 2027-07-01 문장이 다른 입력 수: expected 0 to be greater than or equal to 1`, 012 `골든과 다른 올해 운세 문장: expected [ 'ko P1', 'ko P2', 'ko P3', …(9) ] to deeply equal []`. 011 의 자식 두 실행(UTC·Asia/Seoul)은 스텁 위에서 던지지 않고 JSON 을 썼다(판정 단언보다 앞서 돌렸다). skip·todo·TypeError·시간 초과 0<br>V4 머리 배치 이 batch 몫: 두 파일 모두 문구 단언과 GA4 머리가 없다(`rg` 대신 단일 파일 Grep 으로 `task4-reference-time.test.ts` 와 `task4-golden.test.tsx` 에 `TIMING_SENTENCES`·`getTimingMessages`·`result_section_view` 0건). H0(008·009·011)·HG+HEN(012)은 스텁에서 통과하는 머리다 | skip: 신규 시험 파일과 지원 모듈뿐이고 `apps/web`·`packages` 의 export 를 바꾸지 않았다 | 안 돌림: 스텁에서 이미 red 라 되돌릴 구현이 없다. 머리 우회 회차는 머리(H0·HG·HEN)가 스텁에서 통과해 생략했고 실패 줄이 모두 본문 단언이다 | 테스트: integration_test/acceptance/e2-e3-54-23/task4-reference-time.test.ts(008·009·011), tz-probe.ts(011 자식용, 시험 아님), test/acceptance/e2-e3-54-23/task4-golden.test.tsx(012) ← V1·V2 — 케이스 4개 / 경계값 1(011 의 해 경계 1초 앞뒤)·단위 변환 1(011 의 시간대 UTC 대 한국)·판정 순서 0·null 빈값 0·화면 동작 0 (008·012 는 TC 원문 이식). 추가 지원 모듈 `support/year-calendar.ts`<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 일부 충족 · integration `task5-timing-block.test.ts`(014·016·024), `task5-result-view.test.ts`(020·021) 에 TC-ID 앞머리 다섯이 있다<br>V2 충족 · integration: 같은 실행 JSON 에서 다섯 모두 failed, 첫 줄은 머리(HS) `AssertionError: 시기 특징 문장이 화면 명세와 다른 칸: expected [ …(6) ] to deeply equal []`. skip·todo·TypeError 0<br>V4 머리 배치 이 batch 몫: HS·HL·HEN 은 두 파일 모두, HK(`assertTimingUxKeysMatch`)는 `ux.e2_e3_54_23.*` 요소를 읽는 `task5-timing-block.test.ts` 에만 둔다. 진입 문구와 GA4 머리는 없다 | skip: 신규 시험 파일과 지원 모듈뿐이고 `apps/web`·`packages` 의 export 를 바꾸지 않았다 | 머리 우회 회차 돌림: 두 파일의 `beforeEach` 머리 호출을 임시로 빼고 돌려 본문 첫 실패를 봤다. 020 `바꾸기 전 결과 덤프 파일: expected false to be true`, 021 `결과 보기 추적과 화면 유형이 어긋난 렌더: expected [ …(8) ] to deeply equal []`, 016 `시기 반응 항목이 어긋난 곳: expected [ …(44) ] to deeply equal []`, 024 `결과를 만든 브라우저 의 first-view 프로브 수: expected [] to have a length of 1 but got +0`, 014 `구간 픽스처 B 에서 못 찾은 칸: expected [ 'withGender.early', …(5) ] to deeply equal []`. 전부 AssertionError 이고 TypeError 는 없다. 014 는 구간 픽스처 B 가 먼저 막아 렌더 경로가 안 돌아서 임시로 P1~P4 로 만든 가짜 픽스처를 끼워 따로 돌렸고 렌더 두 문맥이 던지지 않고 `ko 여섯 픽스처에 나온 구간` 단언까지 갔다. 호출과 픽스처 줄은 원래대로 되돌렸다. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=150074c5 tree=b766e4523c9027deab0887ec375be538807e4f00` | 테스트: integration_test/acceptance/e2-e3-54-23/task5-timing-block.test.ts(014·016·024), task5-result-view.test.ts(020·021) ← V1·V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1(016 의 시기 항목이 성격 특징 항목보다 뒤)·null 빈값 1(016 의 성격 특징 0개 또는 3~4개)·화면 동작 3(014 시기 문장 하나·024 처음 보임 감싸기·021 추적 유형 키). 추가 지원 모듈 `support/probe-components.ts`·`support/render-in-context.ts`<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 일부 충족 · integration `task6-luck-deep-entry.test.ts` 에 TC-017·019 앞머리 둘이 있다<br>V2 충족 · integration: 같은 실행 JSON 에서 둘 다 failed, 첫 줄은 머리(HS) `AssertionError: 시기 특징 문장이 화면 명세와 다른 칸: expected [ …(6) ] to deeply equal []`. skip·todo·TypeError 0<br>V4 머리 배치 이 batch 몫: HS·HL·HE(`assertEntryLabels`)·HEN·HK 를 이 파일에 둔다. GA4 머리는 없다 | skip: 신규 시험 파일과 지원 모듈뿐이고 `apps/web`·`packages` 의 export 를 바꾸지 않았다 | 머리 우회 회차 돌림: `beforeEach` 의 머리 호출을 임시로 빼고 돌리니 017 `luck-deep 진입이 명세와 어긋난 렌더: expected [ …(26) ] to deeply equal []`, 019 `산 결과의 진입이 명세와 어긋난 렌더: expected [ …(16) ] to deeply equal []` 로 실패했다. 둘 다 AssertionError 이고 TypeError 는 없다. 호출은 원래대로 되돌렸다 | 테스트: integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts(017·019) ← V1·V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1(019 의 구매 상태별 진입 유무)·null 빈값 0·화면 동작 2(017 진입 위치·문구·목적지, 019 산 결과의 진입 없음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V1 일부 충족 · widget `test/acceptance/e2-e3-54-23/task7-events.test.tsx` 에 TC-022·023·025·026 앞머리 넷이 있다<br>V2 충족 · widget: `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23 --reporter=json --outputFile=/tmp/tc0b-b1113.json` 에서 넷 모두 failed 이고 첫 줄이 머리(HA) `AssertionError: result_section_view 이벤트 1건이 대역에 잡혀야 한다: expected [] to have a length of 1 but got +0`. skip·todo·TypeError 0<br>V4 머리 배치 이 batch 몫: GA4 머리(`assertProbeAlive()` 위에 `// 머리: result_section_view 1건(TASK-7)`)와 문구 머리 셋(`// 머리: TIMING_SENTENCES·지원 언어 판(TASK-3), getTimingMessages 진입 문구(TASK-6)`)과 Key 상수 머리를 이 파일에 둔다 | skip: 신규 시험 파일과 지원 모듈(`support/task7-support.ts`)뿐이고 `apps/web`·`packages` 의 export 를 바꾸지 않았다 | 머리 우회 회차 돌림: `beforeEach` 의 머리 호출을 임시로 빼고 돌리니 022 `첫 렌더 뒤 result_view 수: expected [] to have a length of 1 but got +0`, 023 `type_changed 판정이 어긋난 곳: expected [ …(10) ] to deeply equal []`, 025 `만들어진 관찰자 수: expected [] to have a length of 1 but got +0`, 026 `1990-05-17 결과 읽기의 timing 칸: expected undefined to be defined` 로 실패했다. 모두 AssertionError 이고 TypeError 는 없다. 호출은 원래대로 되돌렸다 | 테스트: test/acceptance/e2-e3-54-23/task7-events.test.tsx ← V1·V2 — 케이스 4개 / 경계값 2(023 의 KST 해 경계 양옆과 기록 200개 상한, 025 의 보임 비율 0.3 과 0.6)·단위 변환 0·판정 순서 1(026 의 화면 표시가 이벤트보다 앞)·null 빈값 1(023 의 읽기 null·쓰기 던짐)·화면 동작 2(025 처음 보임, 026 저장 성공·실패·지우기 구분). 분석 이벤트를 보낼지 가르는 판정은 `test-conventions.md` 의 대상 밖이나 이 task 가 TC 작성을 직접 요구한다<br>모킹: GA4 대역 ← 이벤트 관측(V2), 관찰자 대역 ← 025, 반응 요청 대역 ← 026 (테스트 계획 1절이 정한 대역 셋)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V1 일부 충족 · widget `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` 에 TC-018·028·029 앞머리 셋이 있다<br>V2 충족 · widget: 같은 실행 JSON 에서 셋 모두 failed, 첫 줄은 머리(HA) `AssertionError: result_section_view 이벤트 1건이 대역에 잡혀야 한다: expected [] to have a length of 1 but got +0`. skip·todo·TypeError 0<br>V4 머리 배치 이 batch 몫: GA4 머리와 문구 머리 셋을 이 파일에 둔다. Key 상수 머리는 plan 3절 표대로 두지 않는다 | skip: 신규 시험 파일과 지원 모듈뿐이고 `apps/web`·`packages` 의 export 를 바꾸지 않았다 | 머리 우회 회차 돌림: 호출을 임시로 빼고 돌리니 018 `luck-deep 진입이 어긋난 곳: expected [ 'timing rA: opened false', …(15) ] to deeply equal []`, 028·029 `1990-05-17 결과 읽기의 timing 칸: expected undefined to be defined` 로 실패했다. 결과 만들기(파일 저장소 샌드박스)·소유 쿠키·결과 서버 렌더가 스텁 위에서 던지지 않고 도는 것을 보려고 timing 칸·typeKey 칸·누를 버튼 확인을 임시로 느슨하게 한 탐침 회차도 돌렸다. 029 는 서버 렌더와 반응 누르기를 지나 `GA4 를 막았을 때 어긋난 곳: expected [ '서버 렌더의 시기 특징 문장 []', …(5) ] to deeply equal []` 로, 028 은 `진입 뒤 결제 화면: expected false to be true` 로 섰다. 전부 AssertionError 이고 탐침 편집은 모두 되돌렸다. `git status` 에 `apps/web/.data` 가 없고 임시 폴더는 `afterAll` 이 지운다 | 테스트: test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx ← V1·V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1(018 의 진입 두 갈래 × 결과 두 개가 서로 다른 결과를 열지 않음)·null 빈값 0·화면 동작 3(018 결제 화면 열기, 028 이벤트 매개변수 점검, 029 GA4 차단 중 동작). 파일 저장소 샌드박스로 결과를 만든다<br>모킹: GA4 대역 ← 이벤트 관측(V2), 관찰자 대역 ← 028·029, 반응 요청 대역 ← 028·029 (테스트 계획 1절이 정한 대역 셋)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 13 | V1 충족 · widget `test/acceptance/e2-e3-54-23/task7-baseline-green.test.tsx` 에 TC-027·031·032 앞머리 셋이 있다. 전체 실행 JSON(`/tmp/tc0b-b1113.json`)의 `TC-e2-e3-54-23-` 앞머리 집합이 task frontmatter `authors` 32개와 같다(빠진 것 0, 남는 것 0. 010·030 은 없다)<br>V2 충족 · 같은 JSON 에서 007·027·031·032 는 통과하고 002 도 통과(상류 결함으로 batch 3 행에 기록). 나머지 27개는 모두 failed 이고 첫 줄이 AssertionError 다. skip·todo 0, `TypeError`·`Cannot find`·시간 초과·import 실패 0. 총 94건 = TC 32 + `env:` 62, 통과 67 = `env:` 62 + 002·007·027·031·032, 실패 27<br>V4 머리 배치 충족: 단일 디렉터리 Grep 으로 `result_section_view|TIMING_SENTENCES|getTimingMessages` 를 모은 결과를 파일별 task 와 대조했다. 머리 주석은 GA4 머리(`result_section_view`)가 task7-events·task7-result-flow 에만, 문구 머리 셋이 task3·task5 두 파일(TIMING_SENTENCES 만)·task6·task7-events·task7-result-flow(셋 모두)에만 있다. task2-*·task4-*·task7-baseline-green 에는 세 낱말이 0번이다. TASK-5 파일의 본문 기대값(`task5-timing-block.test.ts` 의 TC-024 `data-event` 값)에 `result_section_view` 가 한 번 나오는 것은 머리가 아니다. 027·031·032 파일의 머리는 `checkout_view` 1건 하나다<br>V5 충족 · static: 전체 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=5f8a8fd1 tree=362f6e9315e084dadf61cfa028388c673bb1a718`. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 는 두 acceptance 폴더와 이 문서뿐이고 working tree 의 batch 11~13 변경도 같은 두 폴더 안이다<br>노트: V4 의 base 대 PR 앞 에픽 인수 시험 통과 수 대조는 돌리지 않았다. 이 batch 는 앞 에픽 파일과 공유 설정을 건드리지 않았다 | skip: `headers.ts` 의 `assertEntryLabels` 는 시그니처가 그대로(인자 0개, `Promise<void>`)이고 내부에서 `getTimingMessages` 문구 칸을 더 견주며 export 하나(`TIMING_MESSAGES_ENTRY_TEMPLATE_EXPECTED`)를 더했다. 호출자는 같은 폴더의 `task6-luck-deep-entry.test.ts`·`task7-events.test.tsx`·`task7-result-flow.test.tsx` 셋이다(Grep 확인). worktree 에서 graphify MCP 호출이 훅에 막혀 skip | revert-to-red 돌림: 027 은 기대 매개변수를 `{ product: "match-deep" }`, 031 은 기대 스크립트 수를 2, 032 는 `product` 기대 값을 `match-deep` 으로 임시로 틀리게 하니 셋 모두 red(`purchase_button_click 의 매개변수: expected { product: 'luck-deep' } to deeply equal { product: 'match-deep' }`, `GA4 태그 수가 어긋난 렌더: expected [ …(3) ] to deeply equal []`, `checkout_view 의 product 값: expected 'luck-deep' to be 'match-deep'`). 되돌린 뒤 green. 031 은 `-t` 로 홀로 돌려도 통과해 파일 안 실행 차례에 기대지 않는다 | 테스트: test/acceptance/e2-e3-54-23/task7-baseline-green.test.tsx ← V1·V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1(027 의 이벤트가 결제창 열기보다 앞)·null 빈값 0·화면 동작 2(031 태그 수, 032 두 이벤트 정의). 앞 에픽 동작을 그대로 고정하는 `baseline: green` TC 다<br>모킹: GA4 대역 ← 이벤트 관측(V2), 결제창 대역 ← 027·032 (테스트 계획 1절이 정한 대역)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V1·V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 머리 손질 | V4 머리 배치 충족 · `support/headers.ts` 의 `assertEntryLabels` 가 `luckDeepEntryLabel` 만 견주던 것을 `getTimingMessages("ko")`·`getTimingMessages("en")` 의 `entryLabel` 틀 칸까지 견주도록 고쳤다. 기대 틀은 copy.ts 에 없어 context/TASK-6.md 21행(화면 명세 3절 원문 `10년 단위 인생 흐름 상세 보기 ({price})`·`See your life flow in 10-year steps`)에서 글자 그대로 `headers.ts` 안 상수 `TIMING_MESSAGES_ENTRY_TEMPLATE_EXPECTED` 로 옮겼다. 스텁(`entryLabel` 이 빈 문자열)에서 `진입 문구 틀 ko: 기대 … / 실제 ""` 로 assertion 실패한다<br>머리를 부르는 시험 파일 여섯(task3·task5-result-view·task5-timing-block·task6·task7-events·task7-result-flow)과 task7-baseline-green 의 머리 호출 줄 바로 위에 어느 상수를 견주는지 한 줄 주석을 달았다. 이미 커밋된 파일은 주석만 더했고 단언 로직은 바꾸지 않았다 | skip: 위 batch 13 행과 같다 | 안 돌림: 스텁에서 이미 red 인 머리라 되돌릴 구현이 없다. task6 의 머리 우회 회차는 batch 10 행에 있다 | 테스트: integration_test/acceptance/e2-e3-54-23/support/headers.ts(지원 모듈, 시험 케이스 추가 없음) ← V4 — 케이스 0개<br>테스트 이름: 해당 없음, 시험 이름을 바꾸지 않았다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 1bdc77ed

- TC 배치는 INDEX 3절 「TC 와 파일 배치」 표의 task 별 묶음을 따랐다. 같은 task 안에서도 무거운 TC(004)와 결과 만들기가 필요한 TC(018·028·029·031)는 파일을 나눴다.
- 이 task 의 계약은 TC-ID 앞머리와 `authors` 32개를 맞추는 것이다. 010·030(device_manual)은 쓰지 않는다. TC 하나에 `it` 하나라 PR 본문 표의 테스트 수는 32행이 모두 1이다. 나눈 TC 가 생기면 그 수를 적는다.
- TASK-0d 모듈 가운데 `assertCopyEqualsAdrConstants` 는 쓰지 않고(3번) `assertTimingUxKeysMatch`·`bandFixturesB`·`assertProbeAlive` 는 그대로 쓴다.
