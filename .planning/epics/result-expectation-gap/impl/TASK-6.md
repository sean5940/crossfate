<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-6
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-6.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 운영자 스크립트 `reaction-tally`·`conversion-rate` 와 그 순수 계산을 짓고 전환 대조가 이 에픽 전부터 있던 칸만 읽게 한다

## 판정 요약

- 만드는 것: `period`·`test-payment`·`reaction-tally`·`conversion` 순수 계산과 `conversion-source`(D1·파일)의 스텁 몸체를 채웁니다. 운영 스크립트 둘(`reaction-tally.ts`·`conversion-rate.ts`)은 새 공통 뼈대 `ops-period-cli.ts` 위에 짓습니다. 이 뼈대는 `--from`·`--to`·`--local|--remote`·`--env` 를 읽습니다. wrangler 로 부르는 D1 은 읽기 전용 `D1Database` 꼴로 감싸 `createD1ReactionStore`·`createD1ConversionSource` 를 그대로 재사용합니다.
- 지금 판정할 것:
  - 인수 TC-020·021·022 는 지금 저장소에서 green 이 될 수 없습니다. 이유는 가격입니다. 세 시험의 구매 픽스처가 `LUCK_DEEP_AMOUNT` 를 씁니다. 이 값은 `packages/narrate/src/products.ts` 의 `PRICES["luck-deep"]` 이고 1000 입니다. ADR-0018 기준(1000 이하는 테스트 결제)으로는 이 구매가 모두 테스트 결제가 되어 `convertedResults` 가 2 가 아니라 0 입니다. TC-020·022 는 `LUCK_DEEP_AMOUNT > 1000` 선행 단언도 따로 있습니다. TASK-0b 도 시험 머리 주석에 같은 사실을 적어 두었습니다. task V1(TC-019~022 통과)과 갈라지는 지점이라 미결 사안에 올렸습니다. 이 문서는 ADR 기준대로 짓습니다. 019 는 green 이고 020·021·022 는 가격 결정 전까지 red 입니다.
  - 기준값을 낮추는 길(ADR-0018 2절의 "기준값을 먼저 고친다")은 택하지 않았습니다. TC-020 이 `isTestPayment({amount:1000, currency:"KRW"})` 를 참으로 못 박아 둔 단언과 부딪힙니다.
  - `purchases` 에는 `currency` 칸이 없습니다(이관 0001~0005 에 없음). D1 SQL 은 이 칸을 고르지 않고 행마다 `'KRW'` 를 채웁니다(A3). `amount` 가 null 인 무료 기간 기록은 0 으로 읽어 테스트 결제로 빠집니다(A4 가정).
- 남은 위험: 운영 `luck-deep` 실판매가 확인은 TASK-9 와 운영자 몫입니다. wrangler 출력 모양은 실물로 확인하지 못했습니다(`refund-adapters.mjs` 와 같은 가정). `--remote` 는 에이전트가 승인 없이 돌리지 않습니다. Node 직접 실행 가능성(확장자·`import type`)은 `node-entry.test.ts` 에 새 스크립트 둘을 더해 지킵니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| luck-deep 실판매가 1000 이 인수 TC-020·021·022 의 구매 픽스처와 선행 단언(`> 1000`)에 맞지 않음 | PO·운영자(가격 결정) 또는 QA(TASK-0b 시험 수정) | 가격을 1000 초과로 정하거나 ADR-0018 기준·시험 중 하나를 고쳐야 V1 이 닫힘. 정해지기 전 TASK-6 PR 은 draft 로 보냄 |

## 1. 가정·전제

- A1 (CLI 모양). 새 스크립트는 `--from <ISO+오프셋> --to <ISO+오프셋> (--local | --remote) [--env <이름>]` 을 받습니다. 기존 운영 스크립트의 `--local|--remote` 필수·기본값 없음 규칙을 task 2절의 "기존 방식" 으로 읽었습니다. `ops-cli.ts` 는 `--deployed-at` 을 필수로 박아 두었고 기존 시험 6개가 이 파일을 씁니다. 그래서 건드리지 않습니다. 새 `ops-period-cli.ts` 가 `runAsEntry`·`OpsResult` 만 가져다 씁니다. `--env` 이름 규칙(`^[a-z][a-z0-9_-]{0,31}$`)은 같은 값을 복사합니다.
- A2 (D1 재사용). CLI 는 `createWranglerD1(...).query(sql)` 를 읽기 전용 `D1Database` 꼴로 감쌉니다. `prepare().run()`·`first()` 만 되고 `bind` 에 값이 오거나 `batch` 를 부르면 던집니다. 그러면 표 이름과 SQL 이 `d1-reaction-store.ts` 와 `conversion-source.ts` 두 곳에만 남습니다. TASK-2 V4(`result_reactions` 는 `d1-reaction-store.ts`·`d1.ts` 두 자리만)도 깨지지 않습니다. 두 SQL 모두 바인딩 없는 `select` 입니다.
- A3 (`currency`). `CONVERSION_READ_COLUMNS.purchases` 는 ADR 6절대로 `currency` 를 포함한 채 둡니다. SQL 은 실제 칸 `id, product_id, target_id, settled, refunded_at, amount` 만 고릅니다. 행 변환에서 `currency` 는 `'KRW'` 입니다. 인수 TC-022 가 `currency` 를 "칸이 없으면 빼고 본다" 로 정해 두어 일치합니다.
- A4 (`amount` null). 무료 기간 기록은 `amount` 가 null 입니다(`lib/db/types.ts` 의 `Purchase.amount` 주석). `LuckDeepPurchaseRow.amount` 는 `number` 이므로 `amount ?? 0` 으로 읽습니다. `0 <= 1000` 이라 테스트 결제로 빠집니다. ADR 에 이 경우를 말한 줄이 없는 가정이며 단위 시험으로 고정합니다.
- A5 (`ratePercent`). `unopened-rate.ts` 는 같은 식을 함수 없이 인라인으로 씁니다(`Math.round(a / b * 10000) / 100`). 다시 내보낼 공용 함수가 없습니다. `period.ts` 에 새로 두고 `unopened-rate.ts` 는 고치지 않습니다(task 2절 "건드리면 회귀").
- A6 (시각 읽기). D1 의 `created_at`·`refunded_at` 은 `new Date(문자열)` 로 읽습니다(`readStoredTime` 과 같은 방식이며 `Z` 와 `+09:00` 이 같은 순간으로 읽힘). 기간 비교는 `Date` 로만 하고 `TZ` 에 기대지 않습니다.
- A7 (파일 구현). `createFileConversionSource(dir)` 는 `lib/db/file.ts` 의 `loadFileDb(dir)` 로 `readings`·`purchases` 를 읽습니다(TASK-2 가 export). Node 가 직접 읽는 CLI 의 import 그래프에 `@/lib/...` 값 import 가 들어오면 안 됩니다. 그래서 `getConversionSource`·`createFileConversionSource` 안에서만 `await import("../../lib/db/file.ts")`·`await import("../../lib/db/index.ts")` 로 늦게 불러옵니다. `getConversionSource()` 는 `d1Binding()` 이 있으면 D1 을 고르고 없으면 `DATA_DIR` 파일을 고르는 지연 위임 객체이며 결과를 캐시합니다.
- A8 (전환 셈). `convertedResults` 는 기간 안 결과 가운데 `settled && refundedAt===null && !isTestPayment` 구매가 하나라도 딸린 결과 수입니다. `orphanPaid` 는 같은 조건의 구매 가운데 `targetId` 가 (기간과 무관한) 전체 결과 id 목록에 없는 구매 수입니다. 구매 시각은 보지 않습니다. 환불 처리 중(`refund_claimed_at`)은 읽지 않으므로 센 것으로 둡니다(ADR-0018 2절).
- A9 (JSON 줄). 끝 줄 JSON 은 `reaction-tally` 가 `{from, to, rows}` 이고 `conversion-rate` 가 `{from, to, results, convertedResults, ratePercent, orphanPaid}` 입니다(`from`·`to` 는 `formatKst` 문자열). TC-019 는 "값 하나가 rows 와 같다" 로 읽고 TC-020 은 `toMatchObject` 로 읽으므로 맞습니다.
- A10 (인수 시험은 못 고칩니다). 구현이 맞출 기대는 아래 표입니다.

| 인수 시험 | 기대하는 API 와 꼴 |
|---|---|
| TC-019 `ops-reaction-tally.test.ts` | `parsePeriod(S,E)` 가 반열린 기간을 내고 `(E,S)`·`(S,S)` 는 throw. `tallyReactions(rows, period).rows` 가 `[{itemKey:K1,yes:3,no:1,yesRatePercent:75},{itemKey:K2,yes:0,no:2,yesRatePercent:0}]`. `formatReactionTally` 첫 줄이 `formatKst(from)`·`formatKst(to)` 를 담고 끝 줄이 JSON |
| TC-020 `ops-conversion.test.ts` | `createD1ConversionSource(db)` 의 `listPersonalResults()`·`listLuckDeepPurchases()`. `computeConversion` 이 `{results:10,convertedResults:2,ratePercent:20,orphanPaid:0}`. 구매 목록에 c03·c04·c05 포함. `isTestPayment` 가 (1000,KRW) 참·(1001,KRW) 거짓·(100,USD) 거짓. `formatConversion` 끝 줄 JSON. 선행 `LUCK_DEEP_AMOUNT>1000` |
| TC-021 같은 파일 | 결제 확인 구매 둘이 한 결과에 딸려도 `convertedResults` 1·비율 100. 결과 없이 구매만 있으면 `results` 0·`ratePercent` null·`orphanPaid` 2. 구매 금액이 `LUCK_DEEP_AMOUNT` 라 가격 1000 에서는 테스트 결제로 빠져 red |
| TC-022 `ops-conversion-before.test.ts` | `sqliteD1UpTo(0008-1)` 에서 `result_reactions` 가 없음. `CONVERSION_READ_COLUMNS` 칸이 `readings`·`purchases` 에 있음(`currency` 제외). 결과 10·결제 확인 2·20%. 반응 5건을 더한 저장소도 같은 수. 선행 `LUCK_DEEP_AMOUNT>1000` |

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/metrics/period.ts` | 수정 | `parsePeriod`(`parseIsoWithOffset` 두 번 뒤 `from>=to` 면 throw)·`inPeriod`(`from<=at<to`)·`ratePercent` 몸체 | read |
| `apps/web/server/metrics/test-payment.ts` | 수정 | `isTestPayment` 몸체. 상수 `TEST_PAYMENT_MAX_AMOUNT` 는 그대로 | read |
| `apps/web/server/metrics/reaction-tally.ts` | 수정 | `tallyReactions`·`formatReactionTally` 몸체 | read |
| `apps/web/server/metrics/conversion.ts` | 수정 | `computeConversion`·`formatConversion` 몸체 | read |
| `apps/web/server/metrics/conversion-source.ts` | 수정 | D1·파일·기본 소스 몸체. SQL 상수 `CONVERSION_SQL` 을 내보냄. 반응 표 이름을 파일 어디에도 적지 않음 | read |
| `apps/web/server/metrics/__tests__/period.test.ts` | 신규 | 기간 경계·역순·`ratePercent` | read |
| `apps/web/server/metrics/__tests__/test-payment.test.ts` | 신규 | 1000·1001·다른 통화 | read |
| `apps/web/server/metrics/__tests__/reaction-tally.test.ts` | 신규 | 집계 경계·정렬·반올림·출력 줄 | read |
| `apps/web/server/metrics/__tests__/conversion.test.ts` | 신규 | 결과당 한 번·`orphanPaid`·분모 0·출력 줄 | read |
| `apps/web/server/metrics/__tests__/conversion-source.test.ts` | 신규 | SQL select 칸 = `CONVERSION_READ_COLUMNS`(V3 대조)·`amount` null·파일 구현 | read |
| `apps/web/scripts/ops/ops-period-cli.ts` | 신규 | 기간 인자 해석 `parsePeriodArgs` 와 실행 뼈대 `runPeriodOps` | read |
| `apps/web/scripts/ops/ops-readonly-d1.ts` | 신규 | wrangler `query` 를 읽기 전용 `D1Database` 로 감쌈 | read |
| `apps/web/scripts/ops/__tests__/ops-period-cli.test.ts` | 신규 | 인자 오류 종료 코드 1·읽기 전용 감싸기 | read |
| `apps/web/scripts/ops/reaction-tally.ts` | 수정 | 스텁 `main` 을 `main(argv, deps)` 로 교체 | read |
| `apps/web/scripts/ops/conversion-rate.ts` | 수정 | 같음 | read |
| `apps/web/scripts/ops/__tests__/reaction-tally.test.ts` | 신규 | `sqliteD1()` 을 넘긴 정상 출력과 인자 오류 | read |
| `apps/web/scripts/ops/__tests__/conversion-rate.test.ts` | 신규 | 같음 | read |
| `apps/web/scripts/ops/__tests__/node-entry.test.ts` | 수정 | `SCRIPT_NAMES` 에 새 스크립트 둘을 더해 Node 직접 실행 확인 | read |

읽고 비교만 하는 파일(고치지 않음): `apps/web/scripts/ops/ops-cli.ts`(`runAsEntry`·`OpsResult` 재사용)·`apps/web/scripts/ops/ops-store.ts`·`apps/web/server/time.ts`(`parseIsoWithOffset`·`formatKst`)·`apps/web/server/reactions/d1-reaction-store.ts`·`apps/web/server/reactions/reaction-store.ts`(TASK-2 산출)·`apps/web/lib/db/d1.ts`·`apps/web/lib/db/file.ts`·`apps/web/lib/db/types.ts`·`apps/web/lib/db/index.ts`·`apps/web/lib/__tests__/sqliteD1.ts`·`scripts/ops/refund-adapters.mjs`(`createWranglerD1`)·`apps/web/migrations/0001~0005,0008`·`integration_test/acceptance/result-expectation-gap/ops-reaction-tally.test.ts`·`ops-conversion.test.ts`·`ops-conversion-before.test.ts`·`ops-conversion-rows.ts`.

**손대지 말 것**: `ops-cli.ts` 와 기존 운영 스크립트·그 시험 전부(`unopened-rate.ts` 의 인라인 `ratePercent` 포함). `purchases`·`readings` 표와 이관 파일. `d1-reaction-store.ts` 의 SQL. `test/acceptance`·`integration_test/acceptance` 전부.

## 3. Commit 로드맵

검증은 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/result-expectation-gap-TASK-2` 한 줄입니다(게이트·시험은 이 래퍼로만 돕니다). "검증" 칸은 그 래퍼에서 초록이어야 하는 파일입니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 기간 해석과 테스트 결제 판정 | `period.ts` `test-payment.ts` `__tests__/period.test.ts` `__tests__/test-payment.test.ts` | 경계값(시작 포함·끝 제외, 1000·1001·USD)과 단위 변환(반올림)을 새로 씀. 새 시험 둘 초록 |
| 2 | 반응 집계 순수 계산 | `reaction-tally.ts` `__tests__/reaction-tally.test.ts` | 경계값과 null 빈값(행 없는 키는 줄 없음)을 새로 씀. 새 시험 초록. 인수 TC-019 초록 |
| 3 | 전환 대조 순수 계산 | `conversion.ts` `__tests__/conversion.test.ts` | 판정 순서(조건 조합)와 null 빈값(결과 0)을 새로 씀. 새 시험 초록 |
| 4 | 전환 대조 소스(D1·파일) | `conversion-source.ts` `__tests__/conversion-source.test.ts` | null 빈값(amount null·currency 칸 없음)을 새로 씀. 새 시험 초록. 인수 TC-020·021·022 는 가격 때문에 red 여도 `results` 10 같은 가격과 무관한 값이 맞는지 로그로 확인 |
| 5 | 기간 인자 해석과 읽기 전용 D1 뼈대 | `ops-period-cli.ts` `ops-readonly-d1.ts` `__tests__/ops-period-cli.test.ts` | 인자 오류 판정을 새로 씀. 새 시험 초록 |
| 6 | 운영 스크립트 둘과 Node 직접 실행 시험 | `scripts/ops/reaction-tally.ts` `scripts/ops/conversion-rate.ts` `__tests__/reaction-tally.test.ts` `__tests__/conversion-rate.test.ts` `__tests__/node-entry.test.ts` | 새 시험 둘과 node-entry 초록. 마지막에 래퍼 전체 |

커밋 메시지(한국어)는 아래와 같습니다.

1. `feat: 운영 집계의 기간 해석과 테스트 결제 판정을 구현함`
2. `feat: 반응을 항목 키별로 세는 집계를 구현함`
3. `feat: 결과당 한 번으로 세는 전환 대조 계산을 구현함`
4. `feat: 전환 대조가 이 에픽 전부터 있던 칸만 읽는 소스를 구현함`
5. `feat: 기간 인자를 읽는 운영 스크립트 뼈대와 읽기 전용 D1 감싸기를 더함`
6. `feat: reaction-tally 와 conversion-rate 운영 스크립트를 구현함`

batch 별 구현 메모(워커용):

1. `parsePeriod` 는 `parseIsoWithOffset` 으로 읽습니다. `from.getTime() >= to.getTime()` 이면 `throw new Error("기간의 끝은 시작보다 늦어야 한다")` 합니다. `inPeriod` 는 `at>=from && at<to` 입니다. `ratePercent(n,d)` 는 `d===0 ? null : Math.round(n/d*10000)/100` 입니다. 이 파일의 값 import 는 `../time.ts` 하나뿐입니다(확장자 `.ts` 를 붙이고 `@/` 는 쓰지 않으며 타입은 `import type`). `isTestPayment` 는 `const max = TEST_PAYMENT_MAX_AMOUNT[currency]; return max !== undefined && amount <= max` 입니다. 시험에는 `currency` 가 `"toString"` 처럼 객체 상속 키여도 거짓인 경우를 한 건 둡니다. 상속 키가 참으로 새면 이 줄이 잡습니다.
2. 행을 `inPeriod(reactedAt)` 로 거른 뒤 `Map<itemKey,{yes,no}>` 로 셉니다. 키 정렬은 `a<b?-1:a>b?1:0` 비교로 합니다(`localeCompare` 금지). `yesRatePercent = ratePercent(yes, yes+no) ?? 0` 입니다. 출력은 `[기간 줄, 키마다 한 줄, JSON]` 이고 기간 줄은 `기간 ${formatKst(from)} ~ ${formatKst(to)} (끝 제외)` 입니다.
3. `computeConversion` 은 전체 결과 id 집합과 기간 안 결과 집합을 만듭니다. 구매는 `settled && refundedAt===null && !isTestPayment({amount,currency})` 로 거릅니다. `convertedResults` 는 기간 안 결과 가운데 거른 구매의 `targetId` 집합에 든 수입니다. `orphanPaid` 는 거른 구매 가운데 `targetId` 가 전체 결과 id 에 없는 **구매 수**입니다(TC-021 에서 2). `formatConversion` 은 `[기간 줄, 결과 수, 결제 확인 결과 수, 비율(null 이면 "계산 불가"), orphanPaid, JSON]` 입니다.
4. `CONVERSION_SQL = { results: "select id, created_at from readings", purchases: "select id, product_id, target_id, settled, refunded_at, amount from purchases where product_id = 'luck-deep'" }` 를 내보냅니다. D1 구현은 `db.prepare(sql).run<Row>()` 로 읽어서 `created_at`·`refunded_at` 을 `new Date` 로 바꿉니다. `settled!==0`, `amount ?? 0`, `currency:"KRW"` 도 이때 채웁니다. 파일 구현은 `loadFileDb(dir)` 의 `readings` 값과 `productId==="luck-deep"` 구매를 같은 행 꼴로 바꿉니다. 이 파일 주석에는 반응 표 이름을 쓰지 않습니다(V3).
5. `parsePeriodArgs(argv)` 는 `parseArgs({strict:true})` 로 `from`·`to`·`local`·`remote`·`env` 를 읽습니다. 오류는 모두 `{ok:false,message}` 입니다. `local`·`remote` 는 정확히 하나여야 합니다. `--from`·`--to` 가 둘 다 있어야 합니다. `parsePeriod` 의 throw 는 메시지 한 줄로 바꿉니다. `runPeriodOps(usage, parsed, deps, body)` 는 `runOps` 와 같은 모양입니다. `!ok` 면 `[message, usage]` 와 종료 1 이고 `body` 가 던지면 `실패: …` 와 종료 1 입니다. `deps.openDb?: (target, wranglerEnv) => D1Database` 의 기본값은 `createReadonlyD1(createWranglerD1({target, wranglerEnv: wranglerEnv as null}).query)` 입니다. `ops-readonly-d1.ts` 는 `createReadonlyD1(query)` 를 내보내고 `import type { D1Database } from "../../lib/db/d1.ts"` 만 씁니다.
6. 두 스크립트의 사용법 줄은 `사용: node apps/web/scripts/ops/<이름>.ts --from <ISO 8601+오프셋> --to <ISO 8601+오프셋> (--local | --remote) [--env <이름>]` 로 시작해야 합니다. `node-entry.test.ts` 의 정규식 `^사용: node apps/web/scripts/ops/${name}\.ts ` 가 이 모양을 기대합니다. 머리 주석에는 `unopened-rate.ts` 꼴로 실행 예와 종료 코드를 적습니다. "운영 자격은 wrangler 로그인 상태에서 읽힌다. 값을 적지 않는다. 에이전트는 승인 없이 `--remote` 로 돌리지 않는다" 도 같이 적습니다. 시험은 `openDb: () => sqliteD1()` 로 반응·결과·구매를 심어 출력이 `format*` 결과와 같은지 봅니다.

## 4. 검증 매핑

검증 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/result-expectation-gap-TASK-2` 한 줄입니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `ops-reaction-tally.test.ts`(TC-019): 기간 안 `K1` 3/1·`K2` 0/2 두 줄. 경계 밖과 지운 결과의 반응 제외. 첫 줄 기간과 끝 줄 JSON. `parsePeriod` 역순·같음 throw | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-019·020·021·022 가 통과한다. |
| V1 | 3, 4 | integration | `ops-conversion.test.ts`(TC-020·021): 결과 10·결제 확인 결과 2·20%·`orphanPaid` 0. 결과당 한 번. 결과 없는 구매 `orphanPaid` 2. 가격 1000 이라 값이 어긋남(미결 사안) | 위와 같음(V1 원문) |
| V1 | 4 | integration | `ops-conversion-before.test.ts`(TC-022): 이 에픽 전 저장소(반응 표 없음)와 반응 5건을 더한 저장소에서 같은 수. 같은 선행 단언 | 위와 같음(V1 원문) |
| V2 | 1, 2, 3, 4 | unit | `period.test.ts`(시작 포함·끝 제외·역순/같음 throw). `test-payment.test.ts`(1000 참·1001 거짓·USD 100 거짓·상속 키). `reaction-tally.test.ts`. `conversion.test.ts`(결과당 한 번·`orphanPaid`). `conversion-source.test.ts` | 2절의 비인수 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돌아 통과하고, 두 스크립트를 `--from` 만 주거나 `--from` 이 `--to` 이상인 인자로 돌리면 종료 코드 1 이다. <!-- style-exempt: task V2 원문 인용 --> |
| V2 | 5, 6 | integration | `ops-period-cli.test.ts`와 스크립트별 시험: `--from` 만, `--to` 만, `from==to`, `from>to`, 오프셋 없는 시각, `--local`·`--remote` 둘 다 또는 없음 → 종료 코드 1 과 끝 줄 사용법. `node-entry.test.ts`: 인자 없이 실제 Node 로 돌리면 사용법 줄과 종료 1 | 위와 같음(V2 원문) |
| V3 | 4 | static | `rg -n "result_reactions" apps/web/server/metrics/conversion*.ts` 가 0줄. `conversion-source.test.ts` 가 `CONVERSION_SQL` 의 select 칸을 쪼개 `CONVERSION_READ_COLUMNS`(`currency` 제외)와 같다고 단언 | `rg -n "result_reactions" apps/web/server/metrics/conversion*.ts` 결과가 0줄이고, D1 전환 대조 SQL 의 `select` 칸이 `CONVERSION_READ_COLUMNS` 와 같다는 대조를 PR 본문에 적는다. <!-- style-exempt: task V3 원문 인용 --> |
| V4 | 6 | static | `corepack pnpm install --frozen-lockfile --prefer-offline` → `corepack pnpm test --exclude '**/acceptance/**'` → `corepack pnpm typecheck` → `corepack pnpm --filter @crossfate/web lint` → `corepack pnpm build` 가 이 순서로 종료 코드 0 (래퍼가 같은 순서로 돌림) | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

V3 대조 근거를 PR 본문에 적는 방법은 이렇습니다. 근거는 둘이고 모두 batch 4 에서 얻습니다.

1. 위 `rg` 출력(0줄).
2. `conversion-source.test.ts` 가 읽어 낸 두 목록입니다. SQL 의 select 칸(`results: id, created_at` / `purchases: id, product_id, target_id, settled, refunded_at, amount`)과 `CONVERSION_READ_COLUMNS` 를 나란히 둔 표를 PR 본문에 붙입니다. `purchases` 의 `currency` 는 "칸이 없어 SQL 에서 빠지고 `'KRW'` 로 채운다(이관 0001~0005 에 없음)" 한 줄로 적습니다. 표의 값은 시험이 같다고 단언한 값이어야 하며 손으로 옮겨 적지 않습니다.

## 5. 리스크·트레이드오프

- 리스크 1 (가격 1000). 위 미결 사안입니다. 대응: ADR 기준대로 구현하고 draft PR 로 보내 PO·QA 결정을 받습니다. 기준값을 몰래 낮추지 않습니다.
- 리스크 2 (Node 직접 실행). CLI 가 읽는 모듈에 `@/` 값 import 나 확장자 없는 상대 import 가 있으면 운영자 터미널에서만 죽습니다(vitest 는 통과). 대응: 새 스크립트 둘을 `node-entry.test.ts` 에 넣습니다. `conversion-source.ts` 의 파일 쪽은 늦은 `import()` 로 둡니다(A7). 이 방식이 `next build` 나 lint 와 부딪히면 파일 구현만 `conversion-source-file.ts` 로 나눠 PR 에 적습니다.
- 리스크 3 (wrangler 출력). `parseWranglerResults` 의 가정은 기존 환불 스크립트와 같고 실물로 확인하지 않았습니다. 대응: 어댑터를 `ops-readonly-d1.ts` 한 곳에 모아 두었으니 모양이 다르면 거기만 고칩니다.
- 리스크 4 (`orphanPaid` 정의). "결과 행이 없는" 을 전체 결과 목록 기준으로 셉니다. 결과가 매우 많으면 한 번에 읽는 양이 큽니다. 대응: 운영 규모(수천 건 이하)로 가정합니다. 행 전체를 들고 있지 않고 id `Set` 만 씁니다.
- 리스크 5 (공용 심볼 fan-in). 몸체를 채우는 export 는 모두 스텁이었고 호출처는 인수 시험 3개뿐입니다(Read 로 확인했습니다. qmd 질의는 0건이라 대조군 없이 근거로 쓰지 않았습니다). `ops-cli.ts`·`unopened-rate.ts` 같은 caller 있는 기존 export 는 고치지 않습니다. graphify skip 사유: worktree 에서 graphify MCP 가 막혀 있고 변경이 스텁 몸체와 신규 파일뿐입니다.
- 트레이드오프: 읽기 전용 D1 감싸기는 `D1Database` 의 일부만 구현합니다. 대신 두 SQL 파일에 표 이름이 한 곳씩만 남고 CLI 와 앱이 같은 SQL 을 씁니다.

## 6. 자가검증 기록

<!-- batch 를 끝낸 워커가 채웁니다. 비어 있다는 것 자체가 미실행 신호입니다. -->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2(1~3 범위) 충족 · unit period.test.ts·test-payment.test.ts (vitest 단일 실행 통과; 전체는 마지막에 gate_verify) | skip: 스텁 몸체 채움이라 기존 caller 없음, 인수 시험 3개만 import | `inPeriod` 끝 비교를 `<=` 로 바꾸니 "끝과 같은 순간이면 기간 밖이다" 실패 → 되돌림 | 테스트: apps/web/server/metrics/__tests__/period.test.ts, test-payment.test.ts ← V2 — 케이스 14개 / 경계값 8·단위 변환 1·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 3개는 역순·오프셋 없음 입력 거부와 상속 키)<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(TC-019) 충족 · integration ops-reaction-tally.test.ts 통과, V2 unit reaction-tally.test.ts | skip: 스텁 몸체 채움, caller 는 인수 시험뿐 | `tallyReactions` 의 기간 거름 줄을 지우니 시작·끝 경계 시험과 "반응 없는 항목은 줄 없음" 시험 2건 실패 → 되돌림 | 테스트: apps/web/server/metrics/__tests__/reaction-tally.test.ts ← V1·V2 — 케이스 4개 / 경계값 1·단위 변환 1·판정 순서 1·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · unit conversion.test.ts. V1 의 TC-020·021 은 가격 1000 때문에 red 로 남음(미결 사안, 최종 게이트 결과 참조) | skip: 스텁 몸체 채움, caller 는 인수 시험뿐 | `computeConversion` 에서 환불 거름을 지우니 "결제 확인 전이거나 환불됐거나 테스트 결제인 구매" 시험 실패 → 되돌림 | 테스트: apps/web/server/metrics/__tests__/conversion.test.ts ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · unit conversion-source.test.ts. V3 충족 · static 반응 표 이름이 conversion*.ts 에 0개이고 시험이 SQL 칸을 읽기 칸과 대조(SQL 칸: results `id, created_at` / purchases `id, product_id, target_id, settled, refunded_at, amount`, 읽기 칸: results `id, created_at` / purchases `id, product_id, target_id, settled, refunded_at, amount, currency`). V1 의 TC-020·021·022 는 가격 1000 때문에 red(TC-020·022 는 선행 `> 1000` 에서, TC-021 은 convertedResults 0 으로 실패. results 1·10 같은 가격과 무관한 값은 맞음) | skip: 스텁 몸체 채움, caller 는 인수 시험뿐 | `amount ?? 0` 을 `?? 1` 로 바꾸니 금액 비어 있음 시험(D1·파일) 2건 실패 → 되돌림 | 테스트: apps/web/server/metrics/__tests__/conversion-source.test.ts ← V2·V3 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0 (나머지 4개는 SQL 칸 대조 2, settled 와 상품 거름 1, 시각 읽기 1)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응 (결함 종류 다섯에 안 들어가는 칸 대조·거름 케이스는 V3 의 요구)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족 · unit ops-period-cli.test.ts (인자 오류 아홉 갈래 종료 코드 1 경로, 읽기 전용 감싸기) | skip: 신규 파일뿐 | `--local`·`--remote` 검사를 `!local && !remote` 로 바꾸니 "둘 다 준다" 케이스 실패 → 되돌림 | 테스트: apps/web/scripts/ops/__tests__/ops-period-cli.test.ts ← V2 — 케이스 17개(표 케이스 포함) / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (나머지는 인자 조합 판정 9, 읽기 전용 거부 5)<br>테스트 이름: 제목 대조, 걸린 것 없음<br>케이스 판단: 시나리오 대비 표 케이스를 한 시나리오로 셈, 삭제 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 충족 · integration reaction-tally.test.ts·conversion-rate.test.ts·node-entry.test.ts (--from 만, from==to, from>to 모두 사용법 줄과 종료 코드 1). V4 부분: typecheck 0, lint 오류 0(경고는 기존 파일), 시험 apps/web/scripts/ops·server/metrics 122건 통과. 전체 테스트·build·래퍼: 메인이 돌림 | skip: 스텁 몸체 채움이라 caller 는 인수 시험뿐 | `conversion-rate.ts` import 의 `.ts` 확장자를 빼니 node-entry 의 conversion-rate 케이스 실패, `reaction-tally.ts` 의 기간을 1초 늘리니 집계 시험 실패 → 둘 다 되돌림 | 테스트: apps/web/scripts/ops/__tests__/reaction-tally.test.ts, conversion-rate.test.ts, node-entry.test.ts ← V2 — 케이스 8개 + node-entry 2개 추가 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (나머지는 인자 오류 종료 코드 6, 정상 출력 2, Node 직접 실행 2)<br>테스트 이름: 제목 대조, 걸린 것 없음<br>케이스 판단: 시나리오 = 케이스, 삭제 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V2·V3 유지. 리뷰 지적 둘을 고침: 읽기 전용 D1 이 `select ...; delete ...` 처럼 세미콜론으로 이은 문장을 받던 것, 읽지 못하는 시각을 Invalid Date 로 두어 기간 밖으로 조용히 빠지던 것. 메인이 래퍼를 돌림 | skip: 파일 안 변경, 새 export 없음 | 세미콜론 가드를 `false &&` 로 끄니 "세미콜론으로 다른 문장을 이으면 던진다" 실패(expected [Function] to throw) → 되돌림 | 테스트: apps/web/scripts/ops/__tests__/ops-period-cli.test.ts 의 "select 뒤에 세미콜론으로 다른 문장을 이으면 던지고 끝 세미콜론 하나는 받는다", apps/web/server/metrics/__tests__/conversion-source.test.ts 의 "생성 시각을 읽지 못하는 결과가 있으면 기간 밖으로 빼지 않고 던진다" ← V2 |
| 기준값 999 | V2 충족 · unit test-payment.test.ts·conversion.test.ts, 래퍼 green. V1 의 TC-020·022 는 여전히 red: 인수 시험이 선행 단언 `LUCK_DEEP_AMOUNT > 1000` 과 `isTestPayment(1000) === true`·`isTestPayment(1001) === false` 를 글자 그대로 두어 상수만 바꿔서는 초록이 될 수 없음(TC-019·021 은 통과) | skip: 상수 값만 바꿈, 새 export 없음 | 상수를 1000 으로 되돌리니 "실판매가 1000원이면 실구매라 테스트 결제가 아니다" 실패 → 되돌림 | 테스트: apps/web/server/metrics/__tests__/test-payment.test.ts 의 "999원이면 상한과 같으므로 테스트 결제다", "실판매가 1000원이면 실구매라 테스트 결제가 아니다", "운영 확인에 쓰던 100원 결제는 테스트 결제다", apps/web/server/metrics/__tests__/conversion.test.ts 의 "결제 확인 전이거나 환불됐거나 테스트 결제인 구매는 결제 확인된 결과로 세지 않는다"(테스트 결제 금액을 100 으로 바꿈) ← V2 |
| epic root 병합 뒤 V1 | V1 충족 · integration `corepack pnpm test integration_test/acceptance/result-expectation-gap/ops-` 에서 TC-019(반응 집계)·TC-020·TC-021(전환 대조)·TC-022(이전 기간) 4건 통과(3파일 4 tests passed, head 9ec7951). TASK-12 가 고친 인수 시험(기준값 999, 실판매가는 기준값 초과)을 epic root 병합 `9ec7951` 로 받았다. 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=9ec7951`. 병합과 실행은 2026-11-02 대화 세션이 했다(워커 권한에 git merge 가 없다) | skip: 코드 변경 없음(병합만) | 안 돌림 | 테스트: 추가 없음 |

## N. Notes

- 시각은 오프셋 ISO 로 받고 `formatKst` 로 냅니다. 시험은 `TZ` 를 정하지 않습니다. UTC 실행기·KST 터미널 한쪽만 red 면 코드를 고칩니다(ADR-0020 7절, task N절).
- `verify_gate_mapping.py` 는 `GATE_MAPPING=skipped`(형식 밖: task 「검증 기준」에서 V 항목을 못 읽음)로 끝났습니다. 판정을 안 한 것이라 통과로 세지 않고 4절 게이트 칸이 다섯 값뿐이고 V1~V4 가 전부 있음을 손으로 확인했습니다.
- TASK-2 PR 은 아직 머지 전이라 이 task 는 그 브랜치 위에서 잘렸습니다(`ReactionStore.listReactionRows` 와 `loadFileDb` 를 씁니다). TASK-2 가 base 에서 바뀌면 `d1-reaction-store.ts` 의 `listReactionRows` 시그니처만 다시 봅니다.
