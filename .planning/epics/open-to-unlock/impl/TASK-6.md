<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-14
last-reviewed: 2026-10-14
status: active
epic-key: open-to-unlock
task-id: TASK-6
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-6.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 채우기 스크립트 출력 첫 줄에 실행 시각을 적어 체크리스트의 채우기 실행 시각으로 쓰게 한다

## 판정 요약

- 만드는 것: 채우기 스크립트(`backfill-opened-at.ts`)의 `main` 출력을 네 줄로 바꾼다. 순서는 `실행 시각: <KST>` → `배포 시각 <KST>` → `바꾼 행 수: <n>` → 끝의 JSON 한 줄(`ranAt`·`deployedAt`·`updated`)이다. 실행 시각은 `runOps` 가 본문에 넘기는 시계 값이다. "배포 시각이 지금보다 뒤면 거절"에 쓰는 값과 같다. 머리말의 출력 설명을 새 모양에 맞추고 체크리스트는 절 번호 대신 항목 이름으로 가리킨다. 단위 테스트는 출력 기대값을 V3 값으로 바꾸고 시간대 시험과 쓰기 0회 단언을 더한다. 영향 파일은 2개(수정 2)이고 batch 는 1개다.
- 지금 판정할 것:
  1. V1·V2 의 실행 명령을 좁혔다(원문: task 4절 V1 "`corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)"). 이 명령은 인수 디렉토리 전체를 돈다. 에픽 root(`a05dd6f`)에서 이미 44파일 가운데 22파일이 실패한다. 201건 가운데 32건이다(2026-10-14 측정). 실패한 TC 는 001·002·005·006·008·011~013·016·017·021~023·027·035·044~055·059~063 이고 모두 이 task 밖이다. 예를 들어 055(환불 스크립트 첫 줄 실행 시각)는 TASK-5 몫이다. 이 task 의 대상 TC 024·025·026·031·033 은 그 목록에 없다. 명령을 그대로 돌리면 종료 코드가 1 이라 V1·V2 판정에 못 쓴다. 대상 TC 는 `integration_test/acceptance/open-to-unlock/` 의 세 파일에 있다. `backfill.test.ts` 가 024 를 맡고 `unopened-rate.test.ts` 가 025·026·031 을 맡고 `refund-after-open.test.ts` 가 033 을 맡는다. 이 세 파일을 이름으로 골라 돌린다. V 의 뜻(관측이 바뀌지 않았다)은 그대로다.
  2. V5 의 `git diff --name-only main` 에서 main 은 이 브랜치를 자른 `a05dd6f`(에픽 root)로 읽는다. 에픽 root 위의 PR 이라 로컬 main 과 견주면 에픽 전체가 잡힌다(TASK-0b 재계획 판 선례).
  3. 이 구현 문서(`.planning/epics/open-to-unlock/impl/TASK-6.md`)는 하네스 산출물이라 V5 의 "두 파일만" 대조에서 뺀다. 코드 변경 파일이 둘뿐인지로 본다. 대조 명령은 4절 V5 행에 있다.
- 남은 위험:
  - V4 의 `device` 몫이 남는다. 로컬 저장소에 세 스크립트를 돌린 출력은 무인 워커가 못 만든다. 워커 허용 목록(`ultra.config.json`)에 `node apps/web/scripts/ops/…` 와 `corepack pnpm d1:local` 이 없다. 이 worktree 에는 로컬 D1(`apps/web/.wrangler/`)도 아직 없다. 메인 세션이나 사람이 4절 V4 행의 절차로 돌려 PR 본문에 붙인다. 안 붙이면 PR 본문 확인 표에 `미확인` 으로 남는다. 운영 서명(TC-open-to-unlock-032·034)은 열어보기 단계 운영 배포 D 뒤 한 달이 지나 사람이 한다.
  - 채우기 CLI 진입점은 인수 TC 가 시험하지 않는다(테스트 계획 N절 9). 자동 방어는 V3 의 비인수 단위 시험 하나뿐이다. TASK-8 이 체크리스트 칸 이름을 정할 때 이 스크립트 머리말의 말과 어긋나도 자동으로 못 잡는다. TC-open-to-unlock-056 의 사람 확인이 맡는다. 이 worktree(`a05dd6f`)의 `deploy-checklist.md` 에는 채우기 실행 시각 칸이 아직 없다.
  - 실행 시각은 쓰기 전에 읽은 시계다. 채우기가 끝나기 전에 시작한 환불 스크립트도 실행 시각이 "뒤"로 읽힐 수 있다. 운영자 한 사람이 채우기 출력을 본 뒤에 환불 스크립트를 돌리는 절차라 겹칠 가능성은 낮다. task 2절이 시계를 `runOps` 가 넘기는 값으로 못 박았으므로 이 task 는 바꾸지 않는다.
  - `verify_gate_mapping.py open-to-unlock TASK-6` 이 `GATE_MAPPING=skipped`(형식 밖 1건)로 끝났다. task 의 V 줄이 `V1 [integration]:` 꼴이라 스크립트 정규식(`V{n}` 바로 뒤에 `:`·`.`·`)`)이 못 읽는다. 판정을 안 한 것이라 통과로 세지 않고 손으로 대조했다. V1~V5 가 모두 한 행 이상에 있다. 게이트 값은 다섯 값 안이다. `device` 행에 `measurements/` 경로가 있다. 표 칸 안에 파이프가 없다(행 7개가 모두 5칸).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

구현 시작 전 명시화한 가정이다.

- A1: 출력은 네 줄이다. `실행 시각: ` 뒤에 `formatKst(now)` 를 붙인 줄 → `배포 시각 ` 뒤에 `formatKst(D)` → `바꾼 행 수: ` 뒤에 n → 끝에 `JSON.stringify({ ranAt, deployedAt, updated })` 순서다. JSON 의 `ranAt`·`deployedAt` 은 `formatKst` 문자열이다. 근거는 task 2절과 ADR-0003 6절 CLI 출력(`context/TASK-0a.md` 의 `backfill-opened-at.ts` 항목)이다.
- A2: 환불 스크립트도 같은 모양을 따른다. 인수 TC-open-to-unlock-055(`integration_test/acceptance/open-to-unlock/refund-ran-at.test.ts`)가 첫 줄 `실행 시각: 2026-11-03T06:00:00+09:00` 과 JSON `ranAt` 을 요구한다. 그 구현(`formatRefundOutcome` 의 첫 줄)은 TASK-5 몫이라 이 base 에 아직 없다. `apps/web/server/refund/run-refund.ts` 43행 주석이 "아직 출력하지 않는다"고 적고 있다. 커밋 `0bb77a3` 은 그 인수 시험만 더한 커밋이다. 두 스크립트는 코드를 공유하지 않는다. 각자 `formatKst` 를 부르므로 이 task 는 TASK-5 를 기다리지 않는다.
- A3: 실행 시각은 `runOps` 가 본문에 넘기는 `now` 를 그대로 쓴다. 본문 안에서 시계를 다시 읽지 않는다. `runOps` 의 기본 시계 `() => new Date()` 는 `systemClock.now()`(`apps/web/server/time.ts`)와 같은 값이다. 그래서 `ops-cli.ts` 는 고치지 않는다. 시험은 `OpsDeps.now` 로 시계를 넣는다.
- A4: 실패 출력(`실패: …` 한 줄)과 사용법 출력은 바꾸지 않는다. task 2절 회귀 목록("인자 오류·오프셋 없음·배포 시각이 지금보다 뒤면 아무것도 쓰지 않고 종료 코드 1")과 기존 시험(`lines` 길이 1 과 첫 줄 `^실패: `)이 그 모양을 고정한다. 거절 줄에는 이미 `지금(<KST>)` 이 들어 있다.
- A5: 시간대 무관성은 `formatKst` 가 지킨다. `apps/web/server/time.ts` 64~66행은 `date.getTime()` 에 9시간을 더한 값을 `toISOString()`(UTC)으로 쓴다. 로컬 시간대 함수를 부르지 않는다. 구현은 `formatKst` 를 그대로 부르기만 하고 새 날짜 표기 코드를 쓰지 않는다.
- A6: V3 의 "쓰기 0회"는 `vi.spyOn(store, "backfillOpenedAt")` 호출 횟수로 센다. 감싸는 대상은 실제 메모리 저장소(`createMemoryPurchaseStore`)라 대체한 협력자는 0개다. 오프셋 없음 갈래는 저장소를 열기 전에 끝난다. 그래서 `openStore` 가 불리지 않았다는 것도 함께 본다.
- A7: 시간대 시험은 `process.env.TZ` 를 `America/Los_Angeles` 로 바꿔 같은 호출을 한 번 더 한다. 루트 `vitest.config.ts` 에 `pool` 설정이 없다. vitest 3.2.7 의 기본 풀이 `forks` 라 프로세스 TZ 전환이 먹는다. 전환이 실제로 먹었는지 사전 점검으로 `new Date("2026-11-20T06:10:00Z").getTimezoneOffset()` 이 480(로스앤젤레스 11월 PST)인지 단언한다. 시험이 끝나면 원래 TZ 로 되돌린다.
- A8: 머리말은 두 곳을 고친다. 출력 설명(16행)과 체크리스트를 가리키는 말(10행의 "배포 순서 (4)"와 "배포 체크리스트 3.4")이다. 번호는 모두 빼고 항목 이름(열어보기 단계 운영 배포 항목)으로 가리킨다. 새 출력 설명에는 세 가지를 적는다. 첫 줄의 실행 시각을 그 항목의 채우기 실행 시각 칸에 그대로 옮긴다. 둘째 줄의 배포 시각을 같은 항목의 D 와 글자로 견준다. 같은 배포 시각으로 다시 돌려도 더 바뀌지 않는다는 기존 문장은 남긴다. 실행 예·인자·종료 코드 설명은 그대로 둔다. 정확한 문장은 구현 워커가 쓴다.
- A9: 이 계획 단계에서 `a05dd6f` 에 대해 직접 돌려 본 결과다. 대상 인수 세 파일과 채우기 단위 시험을 함께 돌리면 4파일 10건이 통과한다. 인수 디렉토리 전체는 위 "지금 판정할 것" 1 의 32건이 실패한다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/scripts/ops/backfill-opened-at.ts` | 수정 | `main` 본문이 돌려주는 줄 맨 앞에 `실행 시각: …` 줄을 더하고 JSON 에 `ranAt` 을 더한다. 머리말의 출력 설명과 체크리스트를 가리키는 말을 고친다. 49줄짜리 파일이고 새 import 는 필요 없다(`formatKst` 는 이미 불러온다). | read |
| `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` | 수정 | 출력 기대값을 V3 값으로 바꾼다. 시계는 `2026-11-20T06:10:00Z` 이고 배포 시각은 `2026-11-20T15:00:00+09:00` 이다. 시간대 시험과 쓰기 0회 단언을 더한다. 77줄짜리 파일이다. | read |

**손대지 말 것**: task 2절의 제외 항목과 회귀 목록을 이어받는다.

- `apps/web/scripts/ops/ops-cli.ts`(`runOps`·`OpsDeps`·시계 주입)·`ops-store.ts`(채우기 SQL)·`unopened-rate.ts`·`refunded-after-open.ts` 와 각 테스트. 두 대조 스크립트의 머리말 실행 예는 V4 가 "그대로 남아 있다"를 요구한다. 그 머리말에도 "배포 체크리스트 3.4" 번호가 남아 있다. V5 가 두 파일만 허용하므로 이 task 에서 고치지 않는다.
- `apps/web/server/time.ts`(`formatKst` 정의)·`apps/web/server/open-step/backfill-opened-at.ts`(채우기 서비스)·`apps/web/server/refund/**`(환불 실행 시각은 TASK-5).
- `integration_test/acceptance/**` 와 `test/acceptance/**`. 읽기 전용이다. 이 task 의 인수 TC 는 관측이 바뀌지 않아 그대로 통과해야 한다.
- `.planning/epics/open-to-unlock/deploy-checklist.md`(TASK-8)·`scripts/ops/reconcile-*.mjs`·`apps/web/scripts/ops/__tests__/node-entry.test.ts`(스크립트를 인자 없이 띄우는 시험이라 출력 모양을 보지 않는다).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 채우기 스크립트 출력 첫 줄에 실행 시각을 적는다 | `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` `apps/web/scripts/ops/backfill-opened-at.ts` | 단위 시험 `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts`(결함 종류는 단위 변환 — 시계 값을 KST 문자열로 쓰는 것과 실행 환경 시간대와의 무관성). 테스트 먼저(red) 뒤 구현(green). revert-to-red. 인수 세 파일 회귀. 게이트 래퍼 한 번. |

책임 하나(채우기 출력에 실행 시각을 더한다)와 파일 둘이라 batch 를 나누지 않는다. 바뀌는 줄은 80줄 안쪽으로 본다. 제안하는 커밋 제목은 "feat: 채우기 스크립트 출력 첫 줄에 실행 시각을 적음"이다.

batch 1 안의 순서는 이렇다.

1. 테스트 먼저(red). `backfill-opened-at.test.ts` 를 먼저 고친다.
   - 상수: 배포 시각을 `D_TEXT = "2026-11-20T15:00:00+09:00"` 과 `D = new Date("2026-11-20T06:00:00.000Z")` 로 바꾼다. 시계 `RAN_AT = new Date("2026-11-20T06:10:00.000Z")` 와 `RAN_AT_TEXT = "2026-11-20T15:10:00+09:00"` 를 더한다. 시계를 D 의 10분 뒤로 두는 까닭은 실행 시각 줄에 D 를 잘못 적는 변이를 물기 위해서다.
   - 시드: `seedStore` 의 `purchase-after` 결제 확인 시각과 주석을 새 D 에 맞춘다. D 뒤에 결제가 확인돼 채우지 않는 구매다(예: `2026-11-20T06:05:00.000Z`). 새 D 로도 `purchase-a` 와 `purchase-b` 는 `CONFIRMED_AT`(2026-11-02)이 앞서므로 바꾼 행 수는 2 다.
   - 정상 출력 시험(기존 "메모리 저장소를 넣으면…")을 바꾼다. `now: () => RAN_AT` 로 `main(["--deployed-at", D_TEXT, "--local"], …)` 를 부른다. 단언은 아래와 같다.
     - 종료 코드 0 이고 `lines` 길이는 4 다.
     - `lines[0]` 은 `실행 시각: 2026-11-20T15:10:00+09:00` 이다.
     - `lines[1]` 은 `배포 시각 2026-11-20T15:00:00+09:00` 이다.
     - `lines[2]` 는 `바꾼 행 수: 2` 다.
     - 마지막 줄을 `JSON.parse` 한 값이 `{ ranAt: RAN_AT_TEXT, deployedAt: D_TEXT, updated: 2 }` 와 같다.
   - 시간대 시험을 더한다. 사전 점검(`getTimezoneOffset()` 이 480)을 한 뒤 같은 호출의 `lines[0]` 이 위와 같음을 단언한다. `afterEach` 에서 TZ 를 원래 값으로 되돌린다. 원래 없었으면 지운다.
   - "배포 시각이 지금과 같은 순간" 시험은 바꾼 행 수 줄이 셋째 줄(`lines[2]`)로 밀리는 것만 고친다.
   - 쓰기 0회: "1밀리초 뒤 거절" 시험은 저장소의 `backfillOpenedAt` 에 `vi.spyOn` 을 걸어 호출 0회를 단언한다. 기존 `openedAt` null 단언과 `lines` 길이 1 은 남긴다. "오프셋 없음" 시험도 `openStore` 가 불리지 않았고 `backfillOpenedAt` 호출이 0회임을 단언한다.
   - `vi` 를 `vitest` import 에 더한다.
   - 실행은 `corepack pnpm exec vitest run apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` 다. 정상 출력·시간대·같은 순간 시험이 red 여야 한다. 실패 이유가 `lines[0]` 불일치(기대는 `실행 시각: …` 이고 실제는 `배포 시각 …`)인지 본다. import 오류나 문법 오류로 빨개진 것은 red 로 치지 않는다.
2. 구현(green). `main` 본문에서 `const ranAtText = formatKst(now)` 를 만들고 반환 배열을 `[실행 시각 줄, 배포 시각 줄, 바꾼 행 수 줄, JSON]` 으로 바꾼다. JSON 에는 `ranAt` 을 더한다. `now` 는 본문의 세 번째 인자로 이미 받고 있다. 같은 명령으로 모두 green 인지 본다.
3. 머리말을 A8 대로 고친다. Node 가 `.ts` 를 직접 읽는 파일이라 새 import 나 `@/` 별칭을 쓰지 않는다.
4. revert-to-red. 구현을 되돌려도 V3 시험이 실제로 빨개지는지 본다. 변이를 `Edit` 로 하나씩 넣고 시험을 돌린 뒤 바로 원래대로 돌린다.
   - (a) 필수: 첫 줄 `실행 시각: …` 을 지워 옛 3줄 모양으로 되돌린다. 정상 출력과 시간대 시험이 모두 빨개져야 한다.
   - (b) 필수: 첫 줄의 값을 `formatKst(now)` 대신 `formatKst(deployedAt)` 로 바꾼다. 정상 출력 시험이 빨개져야 한다.
   - (c) 권장: JSON 에서 `ranAt` 을 뺀다. 정상 출력 시험이 빨개져야 한다.
   - 세 변이를 모두 되돌린 뒤 green 을 다시 확인한다.
5. 좁은 확인(V1·V2). 4절 V1·V2 행의 명령으로 인수 세 파일을 돌린다.
6. 게이트와 diff 대조(V5). `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f` 를 한 번 돌려 `GATE_VERIFY_RESULT=green` 을 확인한다. 이어서 4절 V5 행의 `git diff` 대조를 한다.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch 에서 만족되는지 적는다. 마지막 열은 task V 문구를 그대로 옮겼다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/backfill.test.ts integration_test/acceptance/open-to-unlock/unopened-rate.test.ts`. TC-024(채우기 `{ updated: 2 }` 와 `{ updated: 0 }` 그리고 채운 기록의 환불 거절)는 `backfill.test.ts` 에 있다. TC-025(분모 20·미열람 3·15·`judged`)와 TC-026(168시간 경계 정각 안)은 `unopened-rate.test.ts` 에 있다. 이 batch 는 인수 파일을 건드리지 않으므로 관측이 바뀌지 않은 회귀 확인이다. 명령을 좁힌 까닭은 판정 요약 "지금 판정할 것" 1 에 있다. | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-024·025·026 이 통과한다(관측이 바뀌지 않은 회귀 확인. 채우기 `{ updated: 2 }`·`{ updated: 0 }`, 분모 20·미열람 3·15·`judged`, 경계 정각 안). <!-- style-exempt: task V 원문 인용 --> |
| V2 | 1 | integration | `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/unopened-rate.test.ts integration_test/acceptance/open-to-unlock/refund-after-open.test.ts`. TC-031(D 전 행 제외와 월 측정 시각 KST 1일 00:00)은 `unopened-rate.test.ts` 에 있다. TC-033(열람 뒤 환불 대조 `refundedAfterOpen` 1 과 0)은 `refund-after-open.test.ts` 에 있다. V1 과 같은 근거로 회귀 확인이다. 구현 워커는 V1·V2 를 세 파일을 한 번에 넣은 한 명령으로 돌려도 된다. | 같은 명령에서 TC-open-to-unlock-031·033 이 통과한다(D 전 행 제외, 열람 뒤 환불 대조 `refundedAfterOpen` 1·0). <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1 | integration | `corepack pnpm exec vitest run apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts`. (1) 시계 `2026-11-20T06:10:00Z` 와 `--deployed-at 2026-11-20T15:00:00+09:00 --local` 로 부르면 `lines[0]` 은 `실행 시각: 2026-11-20T15:10:00+09:00` 이고 `lines[1]` 은 `배포 시각 2026-11-20T15:00:00+09:00` 이고 `lines[2]` 는 `바꾼 행 수: 2` 다. 마지막 줄 `JSON.parse` 값은 `{ ranAt, deployedAt, updated }` 이고 종료 코드는 0 이다. (2) `process.env.TZ = "America/Los_Angeles"` 로 바꿔 같은 호출을 하면 `lines[0]` 이 같다(사전 점검은 `getTimezoneOffset()` 이 480). (3) 배포 시각이 시계보다 1밀리초 뒤면 종료 코드 1 이고 `lines` 길이 1 이고 `backfillOpenedAt` 호출 0회다. (4) 오프셋 없는 배포 시각이면 종료 코드 1 이고 사용법 줄이 나오고 `openStore` 호출 0회다. task 는 이 V 를 `[integration]` 으로 적었다. 시험은 메모리 저장소를 넣은 vitest 시험이다. task 표기를 따랐다. 게이트 래퍼의 `pnpm test --exclude '**/acceptance/**'` 가 이 시험을 포함한다. | 채우기 스크립트 비인수 단위 테스트가 시계를 `2026-11-20T06:10:00Z` 로 넣은 `main(['--deployed-at', '2026-11-20T15:00:00+09:00', '--local'], deps)` 의 출력 첫 줄이 `실행 시각: 2026-11-20T15:10:00+09:00`, 둘째 줄이 `배포 시각 2026-11-20T15:00:00+09:00`, 셋째 줄이 바꾼 행 수이고 마지막 줄을 `JSON.parse` 한 값에 `ranAt`·`deployedAt`·`updated` 가 있으며 종료 코드 0 임을, 배포 시각이 시계보다 뒤·오프셋 없음이면 쓰기 0회와 종료 코드 1 임을 확인하고 통과한다. `process.env.TZ` 를 `America/Los_Angeles` 로 바꿔도 첫 줄이 같다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 1 | static | `git diff --name-only a05dd6f -- . ':!.planning/epics/open-to-unlock/impl/TASK-6.md'` 의 결과에 `apps/web/scripts/ops/unopened-rate.ts` 와 `apps/web/scripts/ops/refunded-after-open.ts` 가 없다. 두 파일이 바뀌지 않았으니 머리말 실행 예(`node apps/web/scripts/ops/unopened-rate.ts --deployed-at … --measured-at … --remote` 와 `node apps/web/scripts/ops/refunded-after-open.ts --deployed-at … --remote`)가 그대로다. 같은 명령 결과가 V5 의 diff 대조와 겹친다. | device_manual TC-open-to-unlock-032·034 가 운영자 터미널에서 부를 명령이 `unopened-rate.ts`·`refunded-after-open.ts` 머리말 실행 예에 그대로 남아 있고, 로컬 저장소(`--local`)에 대해 세 스크립트를 실제로 돌린 출력(채우기의 `실행 시각` 첫 줄 포함)이 PR 본문에 있다. 운영 값 서명은 열어보기 단계 운영 배포 D 뒤 한 달이 지나 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V4 | 1 | device | 측정은 메인 세션이나 사람이 한다. 무인 워커는 허용 목록에 이 명령들이 없어 못 돌린다. (1) `cd apps/web && corepack pnpm d1:local`(= `wrangler d1 migrations apply crossfate-db --local`)로 이관 0001~0005 를 빈 로컬 D1 에 적용한다. 상태는 `apps/web/.wrangler/` 에 생기고 그 폴더는 `apps/web/.gitignore` 가 막아 diff 에 안 잡힌다. (2) 저장소 뿌리(worktree)에서 `node apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <D> --local` 과 `node apps/web/scripts/ops/unopened-rate.ts --deployed-at <D> --measured-at <M> --local` 과 `node apps/web/scripts/ops/refunded-after-open.ts --deployed-at <D> --local` 을 차례로 돌린다. `<D>` 는 실행 시점보다 앞선 `+09:00` 시각이다(예는 실행 당일 `T00:00:00+09:00`). 채우기가 지금보다 뒤인 D 를 거절한다. `<M>` 은 `2026-11-01T00:00:00+09:00` 처럼 오프셋이 붙은 시각이다. Node 가 22.18 미만이면 `node --experimental-strip-types …` 로 부른다. 빈 로컬 D1 이면 바꾼 행 수 0 이 나오는 것이 정상이다(선택: `npx --no-install wrangler d1 execute DB --local --command …` 로 시험 행을 넣으면 0 이 아닌 수도 본다). `--remote` 는 절대 쓰지 않는다. 운영 D1 은 이 task 에서 한 번도 건드리지 않는다. (3) 기록은 세 출력을 PR 본문에 붙이는 것이다(task V4 가 정한 곳). 채우기 출력은 첫 줄 `실행 시각: …` 으로 시작하고 끝 줄이 JSON 이며 종료 코드는 0 이어야 한다. 운영 서명(TC-032·034)은 D 뒤 한 달이 지나 사람이 `--remote` 로 돌려 `.planning/epics/open-to-unlock/measurements/YYYY-MM-DD-unopened-rate.md` 와 `.planning/epics/open-to-unlock/measurements/YYYY-MM-DD-refunded-after-open.md` 에 남긴다. 이 task 의 PR 은 그 파일을 만들지 않는다. | device_manual TC-open-to-unlock-032·034 가 운영자 터미널에서 부를 명령이 `unopened-rate.ts`·`refunded-after-open.ts` 머리말 실행 예에 그대로 남아 있고, 로컬 저장소(`--local`)에 대해 세 스크립트를 실제로 돌린 출력(채우기의 `실행 시각` 첫 줄 포함)이 PR 본문에 있다. 운영 값 서명은 열어보기 단계 운영 배포 D 뒤 한 달이 지나 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 1 | static | `git diff --name-only a05dd6f -- . ':!.planning/epics/open-to-unlock/impl/TASK-6.md'` 의 결과가 `apps/web/scripts/ops/backfill-opened-at.ts` 와 `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` 둘뿐이다. 커밋하지 않은 변경도 잡히는 명령이다. main 을 `a05dd6f` 로 읽은 것과 구현 문서를 뺀 것은 판정 요약 "지금 판정할 것" 2·3 에 있다. | `git diff --name-only main` 이 `apps/web/scripts/ops/backfill-opened-at.ts` 와 `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` 둘만 담는다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 1 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f`. 래퍼가 `ultra.config.json` 의 게이트 다섯(install·test(acceptance 제외)·typecheck·lint·build)을 이 순서로 돌려 마지막 줄이 `GATE_VERIFY_RESULT=green` 이어야 한다. 테스트 러너와 lint 를 따로 부르지 않는다. | `git diff --name-only main` 이 `apps/web/scripts/ops/backfill-opened-at.ts` 와 `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` 둘만 담는다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 인용 --> |

배정 점검 기록은 이렇다.

- V1~V5 가 모두 한 행 이상에 있다. `out-of-scope` 는 쓰지 않았다.
- V4 는 둘로 나눴다. 머리말 실행 예가 그대로라는 부분은 `static` 이 받고 로컬 실행 출력은 `device` 만 받는다. `device` 행에 `measurements/` 경로를 적었다. 그 경로는 운영 서명 몫이고 이 PR 은 파일을 만들지 않는다. `device` 만 받는 부분은 판정 요약 "남은 위험" 첫 줄에 올렸다.
- V1~V3 는 task 가 정한 `integration` 을 그대로 썼다. 게이트 래퍼가 인수 시험(`**/acceptance/**`)을 빼므로 V1·V2 는 래퍼와 따로 위의 좁은 명령으로 돈다. V3 시험은 래퍼의 `pnpm test` 안에 든다.

## 5. 리스크·트레이드오프

- 리스크: 시간대 시험이 전환 없이 통과하는 헛시험이 될 수 있다. 테스트 풀이 스레드로 바뀌면 `process.env.TZ` 대입이 프로세스에 닿지 않는다. 대응: 시험 안에서 `getTimezoneOffset()` 이 480 인지 먼저 단언한다. 전환이 안 먹었으면 그 단언에서 빨개진다.
- 리스크: 시간대 변이(로컬 시간대 함수로 날짜를 쓰기)는 UTC 기계에서 정상 출력 시험도 같이 빨개진다. 시간대 시험 단독으로는 구분되지 않는다. 대응: 시간대 시험은 KST 가 아닌 기계와 KST 기계가 같은 값을 내는지 보는 안전장치로 둔다. revert-to-red 는 첫 줄 삭제(a)와 D 로 바꿔 쓰기(b)로 확인한다.
- 리스크: 실행 시각과 배포 시각이 같은 값인 시험은 둘을 바꿔 적는 변이를 못 문다. 대응: 시계를 D 의 10분 뒤로 두어 두 값을 다르게 한다. 변이 (b)가 그 경우를 직접 시험한다.
- 리스크: 채우기 출력 첫 줄의 이름(`실행 시각:`)이 TASK-8 이 쓸 체크리스트 칸 이름과 어긋날 수 있다. 대응: 첫 줄 모양은 환불 스크립트의 TC-055 와 같게 맞췄다. 칸 이름과의 대조는 TASK-8 과 TC-open-to-unlock-056 의 사람 확인이 맡는다. 이 task 는 체크리스트 파일을 열지 않는다.
- 리스크: 실행 시각이 쓰기 전 시계라는 점은 판정 요약 "남은 위험" 세 번째 줄에 적었다. 대응: 코드로 바꾸지 않고 절차(운영자가 채우기 출력을 확인한 뒤 환불 스크립트를 돌린다)에 맡긴다.
- 공용 심볼 fan-in: graphify skip 사유는 graphify MCP 연결이 끊겨 호출할 수 없기 때문이다(오케스트레이터 지시). 수정하는 export 는 `main` 하나이고 시그니처(`main(argv, deps)`)는 그대로다. 바뀌는 것은 반환 줄뿐이다. qmd 와 단일 디렉토리 Grep 으로 `main` 을 쓰는 곳을 찾았다. 이 파일의 `runAsEntry(import.meta.url, main)` 과 이 파일의 단위 시험과 `node-entry.test.ts`(경로로 프로세스를 띄워 인자 오류 출력만 본다) 셋이다. 인수 시험(`integration_test/acceptance/**` 와 `test/acceptance/**`)은 이 스크립트가 아니라 서비스 `@/server/open-step/backfill-opened-at` 을 import 한다. 쓰는 곳은 5 이하라 batch 를 쪼개지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `integration_test/acceptance/open-to-unlock/backfill.test.ts`·`unopened-rate.test.ts` (TC-024·025·026 통과. 세 파일을 한 명령으로 돌려 3파일 5건 통과). 원문 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 도 맨 명령 그대로 한 번 돌렸다. 종료 코드 1 은 이 task 밖 TC 때문이라 정상이다. 세 파일은 실패 목록에 없고 통과로 잡혔다. 실패는 22파일(test/acceptance 11·integration_test/acceptance 11)·201건 중 32건이라 a05dd6f 기준(22파일·32건)과 같다. 이 batch 가 다른 인수 시험을 깨지 않았다.<br>V2 충족 · integration `unopened-rate.test.ts`·`refund-after-open.test.ts` (TC-031·033 통과, 같은 명령과 같은 원문 명령 결과).<br>V3 충족 · integration(vitest 단위) `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` 6건 통과. 게이트 래퍼의 test 에도 든다.<br>V4 static 충족 / device 대기 · static `git diff --name-only a05dd6f -- . ':!.planning/epics/open-to-unlock/impl/TASK-6.md'` 결과에 `unopened-rate.ts`·`refunded-after-open.ts` 가 없어 두 머리말 실행 예가 그대로다. 로컬 저장소에 세 스크립트를 돌린 출력은 대기 — device `.planning/epics/open-to-unlock/measurements/` (메인이 `d1:local` 뒤 실행해 PR 본문에 붙인다. satisfied: not-yet)<br>V5 충족 · static 위 `git diff --name-only` 결과가 `apps/web/scripts/ops/backfill-opened-at.ts` 와 `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` 둘뿐이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f` 가 `GATE_VERIFY_RESULT=green checks=5` | skip: graphify MCP 연결이 끊겼고 이 worktree 에 `graphify-out/graph.json` 이 없어 `graphify explain` 도 못 돌렸다. 바뀐 export 는 `main` 하나이고 시그니처 `main(argv, deps)` 는 그대로다. 바뀐 것은 반환 줄뿐이다. 대신 `apps/web/scripts/ops` 한 디렉토리 Grep 으로 사용처를 셌다. 같은 파일의 `runAsEntry(import.meta.url, main)` 1곳, 단위 시험의 import 1곳이다. `node-entry.test.ts` 는 경로로 프로세스만 띄우고 `main` 을 import 하지 않는다. 합계 5 이하라 호환성 주석은 쓰지 않았다. | 구현 전 red: 정상 출력·시간대·같은 순간 3건이 빨갰다. 이유는 `lines[0]` 이 `배포 시각 …` 이고 `lines` 길이가 3 이어서다(시간대 사전 점검 `getTimezoneOffset()` 480 은 통과해 전환이 먹었다).<br>(a) 판별자 `` `실행 시각: ${ranAtText}`, `` 줄 삭제 → 정상 출력(`lines` 길이 4 기대에 3)·시간대(`배포 시각 …15:00:00+09:00` 이 `실행 시각: …15:10:00+09:00` 과 다름)·같은 순간(`lines[2]` 가 JSON 줄) 3건 red.<br>(b) 판별자 `const ranAtText = formatKst(deployedAt)` → 정상 출력·시간대 2건 red (`실행 시각: …15:00:00+09:00` 이 `…15:10:00+09:00` 과 다름).<br>(c) 판별자 JSON 에서 `ranAt: ranAtText` 제거 → 정상 출력 1건 red (`ranAt` 키가 없는 `{ deployedAt, updated }` 가 기대와 다름).<br>(d) 추가 판별자 `const ranAtText = formatKst(new Date(now.getTime() + (540 + now.getTimezoneOffset()) * 60_000))` (KST 기계에서만 맞는 시간대 의존 코드) → 시간대 시험 1건만 red (`…2026-11-21T08:10:00+09:00` 이 `…2026-11-20T15:10:00+09:00` 과 다름). 이 기계가 KST 라 정상 출력 시험은 통과했다.<br>네 변이를 모두 Edit 로 되돌린 뒤 6건 green 을 다시 확인했다. 쓰기 0회·저장소 안 염 단언은 변이로 재지 않았다(기존 `openedAt` null 단언과 `lines` 길이 1 이 같은 거절을 이미 고정한다). | 테스트: `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` ← V3 — 케이스 6개 / 경계값 2·단위 변환 2·판정 순서 1·null 빈값 1·화면 동작 0 (이번에 고친 것은 5개, 인자 없음 1개는 그대로)<br>고치거나 더한 테스트 이름: `배포 시각에 오프셋이 없으면 종료 코드 1 과 사용법 줄을 내고 저장소를 열지 않는다`, `메모리 저장소를 넣으면 실행 시각·배포 시각·바꾼 행 수 순으로 내고 끝 줄이 JSON 이며 종료 코드 0 이다`, `실행 환경 시간대가 로스앤젤레스여도 첫 줄에 한국 시각 기준 실행 시각을 낸다`, `배포 시각이 지금과 같은 순간이면 거절하지 않고 채운다`, `배포 시각이 지금보다 1밀리초 뒤면 종료 코드 1 로 거절하고 아무것도 채우지 않는다` (뒤 둘은 제목 그대로이고 단언만 바뀌었다). 그대로 둔 테스트: `인자가 없으면 종료 코드 1 과 사용법 줄을 낸다`<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응. 시간대 시험은 변이 (a)(b)(c) 로는 정상 출력 시험과 구분되지 않지만 (d) 에서 혼자 빨개지므로 중복이 아니다.<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 2026-10-14 재계획 판이다. 첫 판(PR #67)은 채우기 함수와 미열람 비율·열람 뒤 환불 대조의 순수 함수와 세 운영 스크립트와 문서 셋을 만들었고 이미 main 에 있다. 이 판은 그 위에서 채우기 출력에 실행 시각만 더한다. 첫 판의 batch 기록과 자가검증 기록은 git 이력에 있다.
- brief 와 context 는 메인 체크아웃의 판을 읽고 이 문서를 썼다. 메인 체크아웃 판이 S4a 승인 커밋(`1edf5e4`)으로 이 worktree 판보다 조금 새롭다. 이 task 가 쓰는 부분(ADR-0003 6절의 채우기 출력과 TC-open-to-unlock-024·025·026·031~034·055·056)은 두 판에서 같은 내용으로 읽었다.
- 이 문서를 쓰며 코드를 바꾸지 않았고 읽기 전용 확인만 했다. 돌려 본 것은 대상 인수 세 파일과 채우기 단위 시험(4파일 10건 통과)과 인수 디렉토리 전체(32건 실패, 위 "지금 판정할 것" 1)다.
- 이 worktree 의 `apps/web/.wrangler/` 는 아직 없다. V4 의 로컬 실행은 `corepack pnpm d1:local` 을 먼저 돌려야 한다. 이관 없이 스크립트를 돌리면 `purchases` 표가 없다는 오류로 `실패: …` 한 줄과 종료 코드 1 이 나온다.
- 다른 두 대조 스크립트의 머리말에 남은 "배포 체크리스트 3.4" 번호 참조는 TASK-8 이 체크리스트 절 번호를 바꾸면 낡는다. 이 task 의 범위 밖이라 후속 변경 후보로만 적는다.
- 착수 지점: a05dd6f
