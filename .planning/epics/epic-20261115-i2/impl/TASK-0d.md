# impl/TASK-0d — 2증분 인수 시험 아홉, env 시험, `axes-keys.json`, 1증분 인수 시험 정리

## 판정 요약

- 지금 판정할 것: 대상 판정이 0개라(TASK-0a 결정, ADR-0040 N절 「대상 판정 0개일 때」) 테스트 계획의 `baseline: green` 인 TC-007 도 머리 단언에서 assertion 으로 실패한다. 하네스 수리 결정(2026-11-18)대로 쓴다. 실패 TC 는 001·002·003·004·007 이고 TC-005·006·008·009 와 env 는 green 이다.
- 하네스 수리 결정의 출처: 이 task 의 앞 막힘(`spec_gap`, task 파일 Notes 「blocked 사유 (2026-11-18)」)을 풀며 하네스가 워커 기동 프롬프트 「하네스가 막힘을 풀며 남긴 결정」 절로 넘긴 결정이다. task 파일·context 사본에는 실리지 않아 원문을 아래 「6. 자가검증 기록」 의 「검토 지적 재작업」 행에 옮겨 둔다.
- 결정 (1): TC-002·003 은 파일 머리에 「그 영역에서 출처와 대조할 수 있는(match·mismatch) 행이 하나 이상이다」 단언을 더했다. 메시지에 「대상 판정 0개(ADR-0040 N절) — 이 AC 는 이 증분에서 서지 않는다」 를 싣는다. task V2 의 spec_gap 멈춤은 이 결정으로 갈음한다.
- 결정 (2): TC-004 의 첫 실패는 머리 (가) 「L 이 비어 있지 않다」 다. 머리 (다) Key 단언은 그 앞에 두어 통과한다. V3 의 「머리 통과·본문 실패」 는 TC-001 에만 요구한다.
- 결정 (3): TC-007 은 머리 첫 단언(`TARGET_TRAIT_AXES` 가 비어 있지 않다)에서 「대상 판정 축의 반응 항목이 든 픽스처가 없다(ADR-0040 2.8·N절, hypothesis 3절)」 메시지로 실패한다.
- 결정 (4): TC-008·009 와 node env 시험은 L 이 비면 `REGRESSION_FIXTURE_INPUTS` 첫 입력으로 만든 결과를 r 로 쓴다(1증분 `seedResultR` 꼴).
- 1증분 시험 정리: TC-epic-20261115-002~009 를 담은 다섯 파일과 그것만 쓰던 도움·골든·env 시험 둘을 지웠다. `pillars.test.ts`(TC-epic-20261115-001)가 쓰는 `integration_test/acceptance/epic-20261115/support/heads.ts` 는 남기고 `REPO_ROOT`·`loadEngines` 만 두도록 줄였다(옛 L 경로·bf5ee444 단언이 든 나머지는 지운 시험만 썼다).
- UI: 화면 파일을 바꾸지 않는다. 디자인 명세 표가 없어 UI task 가 아니다.

## 1. 확인한 사실

- epic root `c8316dc6`(TASK-0a 머지). `JUDGMENT_BASE_COMMIT` 은 `80fa60607fa6aa78bce6471148ce53bc44e4c267` 이다(`apps/web/test-support/judgment-base.ts`).
- 판정 코드 경로(`golden-write.ts` 목록)는 `80fa6060` 뒤로 바뀌지 않았다: `git diff --name-only 80fa6060… -- <경로>` 출력이 비었다.
- L(`apps/web/test-support/__fixtures__/legacy-judgment-results.json`)은 `rows: []`, 판정 골든은 `[]` 이다. 머리 칸 이름은 `baseCommit`·`referenceTime` 이다(1증분 L 의 `source_commit` 이 아니다).
- `apps/web/test-support/legacy-results.ts` 는 모듈을 읽을 때 `fileURLToPath(new URL(…, import.meta.url))` 를 불러 jsdom 에서 던진다. 엔지니어 소유라 고치지 않고 1증분처럼 jsdom 전용 대체(`test/acceptance/epic-20261115-i2/support/jsdom-legacy-results.ts`)를 새 경로 상수로 둔다. 경로 상수가 원본과 같은지는 node env 시험이 본다.
- `source-note-screen.ts` 도 같은 꼴이라 jsdom 에서 import 하지 않는다. `observeSourceNotes` import 확인은 node env 시험에 둔다.

## 2. 파일

| 파일 | 구분 | 하는 일 |
|---|---|---|
| `integration_test/acceptance/epic-20261115-i2/support/heads.ts` | 신규 | 상수(R0·Key·자체 해석 표지·실패 메시지), 대조표·L 읽기, 결과 넣기. 단언 없음 |
| `test/acceptance/epic-20261115-i2/support/jsdom-legacy-results.ts` | 신규 | jsdom 용 옛 결과 넣기 대체 |
| `test/acceptance/epic-20261115-i2/__golden__/golden-write.ts`·`vitest.extract.config.ts`·`axes-keys.qextract.ts`·`axes-keys.json` | 신규 | `JUDGMENT_BASE_COMMIT` 판 소축·유형 골든 |
| `integration_test/acceptance/epic-20261115-i2/source-notes.test.ts` | 신규 | TC-001 |
| `test/acceptance/epic-20261115-i2/personality-judgments.test.ts` | 신규 | TC-002 |
| `test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts` | 신규 | TC-003 |
| `test/acceptance/epic-20261115-i2/support/judgment-area.ts` | 신규 | TC-002·003 의 동작·관측(단언 없이 어긋난 곳 목록을 돌려준다) |
| `integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts` | 신규 | TC-004 |
| `integration_test/acceptance/epic-20261115-i2/structure.test.ts` | 신규 | TC-005 |
| `test/acceptance/epic-20261115-i2/regression.test.ts` | 신규 | TC-006 |
| `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx`·`checkout-view.test.tsx`·`purchase-click.test.tsx` | 신규 | TC-007·008·009 |
| `test/acceptance/epic-20261115-i2/support/widget-context.ts` | 신규 | TC-007~009 의 GA4 대역·결제창 대역·결과 r 문맥 |
| `integration_test/acceptance/epic-20261115-i2/env.test.ts`·`test/acceptance/epic-20261115-i2/env.test.tsx` | 신규 | env 시험 |
| 1증분 `judgments.test.ts`·`regression.test.ts`·`events.test.tsx`·`env.test.tsx`·`support/jsdom-legacy-results.ts`·`__golden__/*`, `integration_test/…/epic-20261115/result-screen.test.ts`·`structure.test.ts`·`env.test.ts` | 삭제 | ADR-0040 2.8 |
| `integration_test/acceptance/epic-20261115/support/heads.ts` | 줄임 | `pillars.test.ts` 가 쓰는 것만 남김 |

## 3. Batch

- batch 1(하나): 위 표 전부. 앱·패키지 소스는 바꾸지 않는다.

## 4. 검증 매핑

- V1: `corepack pnpm test test/acceptance/epic-20261115-i2 integration_test/acceptance/epic-20261115-i2` JSON 리포트로 실패 TC 와 실패 사유를 센다.
- V2: 하네스 결정 (1)로 갈음. TC-002·003 은 머리의 대조 가능 행 단언에서 실패한다.
- V3: TC-001 은 머리 (가)~(라)와 Key 단언을 지나 본문 출처 줄 관측에서 실패한다. TC 별 첫 실패 단언은 PR 본문에 적는다.
- V4: `axes-keys.json` 내용과 `source_commit`, 인수 시험 전체 실행에서 TC-epic-20261115-002~009 이름 0개, base 와 견준 실패 파일 목록.
- V5: `git diff --stat` 범위와 게이트 래퍼.

## 5. 남은 위험

- 실제 결과 저장 경로 대신 1증분처럼 `seedLegacyResults` 로 픽스처 입력의 결과 행을 넣어 「새 결과」 로 쓴다. 저장 행이 입력만 담고 열 때마다 다시 계산하므로 같은 화면이 나온다.
- TC-004·006 은 렌더·스냅숏이 많아 파일 안에서 시간 제한을 올렸다.
- TC-002·003 의 `areaProblems`, TC-004 의 동작·관측, TC-007 의 클릭 뒤 구간은 머리에서 먼저 멈춰 이번에 한 번도 돌지 않았다. 인수 경로는 typecheck·lint 범위 밖이다. TASK-2 가 처음 돌릴 때 이 구간 실패는 시험 결함 후보로 먼저 본다.
- jsdom 대체 모듈의 INSERT 문이 원본과 같은지는 시험이 보지 않는다(경로 상수만 본다).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1: 이 에픽 두 루트와 1증분 두 루트를 JSON 리포트로 돌렸다. 19건 중 실패 5건(TC-001·002·003·004·007)이 모두 `AssertionError` 이고 import·타입·`TypeError`·`ENOENT` 실패 0, skip·todo 0. TC-005·006·008·009, env 9건, TC-epic-20261115-001 통과. V2: 하네스 결정 (1)대로 TC-002·003 은 머리의 대조 가능 행 단언에서 실패. V3: TC-001 은 머리 (가)~(라)·Key 단언을 지나 본문에서 30건(15행 × ko·en 「그 판정의 출처 줄이 없다」)으로 실패, TC-004 는 머리 (가), TC-007 은 머리 첫 단언. V4: `axes-keys.json` 소축 19·유형 32, `source_commit` 80fa6060…(추출 명령 `corepack pnpm exec vitest run --config test/acceptance/epic-20261115-i2/__golden__/vitest.extract.config.ts`). 인수 시험 전체(1459건, 실패 34)에서 `TC-epic-20261115-0NN` 이름은 001 하나뿐이고 통과. 이 에픽 밖 실패 testcase 이름은 base(c8316dc6, 1455건 실패 38) 실패 목록에 모두 있다. V5: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: 이 작업트리에 graphify 그래프가 없다. 바꾼 파일은 모두 인수 시험 경로이고 1증분 지운 파일을 import 하는 곳은 Grep 으로 저장소 전체를 훑어 `pillars.test.ts` → `support/heads.ts`(`loadEngines`) 하나뿐임을 확인했다 | 첫 실행에서 TC-008·009 가 jsdom 에서 `TypeError: The URL must be of scheme file`(`judgment-regression` 모듈 머리)로 실패했다. 회귀 픽스처 첫 입력 사본(`support/regression-first.ts`)을 넘기게 고친 뒤 통과했고 사본이 원본과 같은지 node env 시험이 본다. 실패 TC 다섯은 대상 판정 0개라 지금 판에서 바로 red 다 | 테스트: `integration_test/acceptance/epic-20261115-i2/source-notes.test.ts`(TC-001)·`legacy-result-screen.test.ts`(TC-004)·`structure.test.ts`(TC-005)·`env.test.ts`(env 6건), `test/acceptance/epic-20261115-i2/personality-judgments.test.ts`(TC-002)·`wealth-business-judgments.test.ts`(TC-003)·`regression.test.ts`(TC-006)·`trait-feedback.test.tsx`(TC-007)·`checkout-view.test.tsx`(TC-008)·`purchase-click.test.tsx`(TC-009)·`env.test.tsx`(env 3건) ← V1~V4 — 케이스 18개 / 경계값 0·단위 변환 0·판정 순서 1(TC-008 이벤트 순서)·null 빈값 3(TC-002·003·004 대상 0개)·화면 동작 3(TC-007~009) (인수 TC 는 테스트 계획 원문 단언을 옮긴 것이라 다섯 종류로 나누지 않은 것이 많다)<br>테스트 이름: TC-ID 앞머리 9개·`env:` 앞머리 9개 대조, 걸린 것 없음<br>케이스 판단: TC 하나에 시험 하나, env 는 task 2절 목록대로<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | 독립 리뷰 지적 넷을 원문으로 확인하고 고쳤다. (1) TC-007 출생지 누출 검사가 없는 칸 `place` 를 봐 늘 비었다. `BirthInput` 의 출생지는 `lat`·`lon`(`packages/engines/src/types.ts` 42~45행)이라 그 값을 글로 바꿔 넣었다. (2) TC-002·003 머리 (다)가 대상 행 골든만 견줬다. 계획대로 `readJudgmentGolden()` 전체로 견준다. (3) TC-008 에 계획의 결제창 기록 대역(`installOpenerDouble`)을 넣었다. (4) TC-006 머리 (다)의 기둥 행 거르기를 `area === 'pillars'` 로 바꿨다. 다시 돌린 결과는 같다(19건 중 실패 5건 모두 `AssertionError`) | skip: 시험 파일 안 수정이다 | (1) 은 지금 머리에서 멈춰 돌지 않는 구간이라 red 를 직접 보지 못했다 | 테스트: 위 batch 1 과 같은 파일 ← V1·V3 — 케이스 수 변화 없음<br>테스트 이름: 바뀐 것 없음<br>케이스 판단: 바뀐 것 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 검토 지적 재작업 1 | 독립 검토 차단 지적 셋(F1 TC-007 이 머리에서 실패·needs_human 멈춤 생략, F2 TC-002·003 머리 단언 추가·spec_gap 멈춤 생략, F3 TC-004 가 머리 (가)에서 멈춤)은 모두 「하네스 수리 결정이 입력에 없다」 를 근거로 한다. 결정은 있다. 하네스가 2026-11-18 이 task 의 앞 `spec_gap` 막힘을 풀며 워커 기동 프롬프트로 넘겼고 task 파일·context 에는 실리지 않았다. 원문(결정 번호 그대로): (1) TC-002·003 은 baseline green 을 달지 않고 각 파일 머리에 「그 영역에서 출처와 대조할 수 있는(match·mismatch) 행이 하나 이상이다」 단언을 더해 대상 0개인 지금 assertion 으로 red 가 되게 하며 메시지에 「대상 판정 0개(ADR-0040 N절) — 이 AC 는 이 증분에서 서지 않는다」 를 싣는다. V2 의 spec_gap 멈춤은 이 결정으로 갈음한다. (2) TC-004 는 머리 단언 (가) 「L 이 비어 있지 않다」 에서 assertion red 인 것을 받아들인다. V3 의 「머리 통과·본문 실패」 는 TC-001 에만 요구하고 PR 본문 TC 별 첫 실패 단언 줄에 TC-004 는 머리 (가)라고 적는다. (3) TC-007 은 테스트 계획대로 머리에서 「대상 판정 축의 반응 항목이 든 픽스처가 없다(ADR-0040 2.8·N절, hypothesis 3절)」 메시지를 싣고 assertion 으로 실패하게 둔다. Notes 의 needs_human 멈춤은 이 결정으로 갈음한다. (4) TC-008·009 와 env 시험은 L 이 비면 REGRESSION_FIXTURE_INPUTS 첫 입력으로 만든 결과를 r 로 써서 green 을 지킨다. (5) V1 은 실패 TC 001·002·003·004·007 모두 assertion 실패, import·타입·TypeError·ENOENT 실패 0, TC-005·006·008·009 와 env 는 green 으로 읽는다. skip·todo 로 맞추지 않는다. 대조: F2 → `personality-judgments.test.ts` 7·34~38행, `wealth-business-judgments.test.ts` 6~7·33~37행이 결정 (1)대로다. F3 → `legacy-result-screen.test.ts` 7·80~85행 머리 (가)가 결정 (2)대로다. F1 → `trait-feedback.test.tsx` 9~10·74행이 결정 (3)대로다. 세 지적 모두 코드는 결정과 맞아 바꾸지 않았다. 고친 것은 이 문서의 결정 출처 기록뿐이다 | skip: 문서만 고쳤다 | 해당 없음(코드 변경 없음) | 테스트: 바뀐 것 없음. 게이트 래퍼를 다시 돌린 결과는 커밋 메시지에 적는다<br>테스트 이름: 바뀐 것 없음<br>케이스 판단: 바뀐 것 없음<br>주석 문체: 직역·의인화·자리 0건 |
