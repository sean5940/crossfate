<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-13
last-reviewed: 2026-10-13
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

# Impl: TASK-6 배포 시각 D 로 기존 결제 확인 기록을 채우는 스크립트와 D 뒤 결제만 세는 미열람 비율·열람 뒤 환불 대조 스크립트를 둔다

## 판정 요약

- 만드는 것: 운영자가 터미널에서 Node 로 바로 돌리는 `.ts` 스크립트 셋(`backfill-opened-at`·`unopened-rate`·`refunded-after-open`)과 그 안에서 부르는 서비스·순수 함수를 채운다. 스텁인 `backfillOpenedAt` 서비스와 `server/metrics/unopened-rate.ts` 는 시그니처를 그대로 두고 몸체만 채운다. 새로 두는 것은 세 스크립트가 같이 쓰는 인자 해석·종료 코드 뼈대(`ops-cli.ts`)와 wrangler 로 부르는 D1 위의 저장소(`ops-store.ts`)다. 운영 문서 셋(`architecture.md` 4.5, `conventions.md` 4절, 배포 체크리스트의 명령 줄)도 맞춘다. 영향 파일 19개(신규 10·수정 9), batch 10개.
- 지금 판정할 것:
  1. `.ts` 실행 방법(task 2절이 이 task 에 맡김). 결론은 Node 22 의 타입 제거 실행이다. 명령은 `node apps/web/scripts/ops/<이름>.ts <인자>` 다. 이 환경의 Node 는 v22.19.0(`node --version`)이다. 어느 `package.json` 에도 `tsx` 같은 실행 도구가 없으므로 새 의존성은 더하지 않는다. 22.18 부터는 플래그 없이 돌고 더 낮은 22.x 는 `--experimental-strip-types` 를 앞에 붙인다(머리말에 적는다).
     저장소 규칙(`AGENTS.md`·`conventions.md` 4절: 상대 import 에 확장자를 붙이지 않고 `apps/web` 안은 `@/` 를 쓴다)과 Node 의 제약(확장자 없는 상대 경로와 `@/` 를 못 읽는다)이 부딪힌다. 푸는 방법은 이렇다. 운영자가 Node 로 직접 읽는 파일에서만 상대 import 에 `.ts` 를 붙이고 `@/` 를 쓰지 않는다. 그 파일은 진입 스크립트 셋과 `ops-cli.ts`·`ops-store.ts` 그리고 런타임에 같이 읽히는 `server/time.ts`·`server/purchases/purchase-rules.ts`·`server/metrics/unopened-rate.ts` 다. 타입만 가져올 때는 `import type` 을 써서 Node 가 지우게 한다. `apps/web/tsconfig.json` 에 `allowImportingTsExtensions` 를 켜고(루트 `tsconfig.base.json` 은 이미 켜져 있다) `conventions.md` 4절에 예외를 한 줄 적는다. `.js` 확장자를 막은 이유(Next 번들러가 못 풂)는 이 파일들이 Next 의 import 그래프에 들지 않아 걸리지 않는다.
     task V5 의 "로컬 저장소에 대해 명령을 실제로 돌린 출력"은 이 방식으로 낼 수 있다(`corepack pnpm d1:local` 뒤 `--local`). 다만 무인 워커의 허용 목록(`ultra.config.json`)에 `node <스크립트>` 와 `wrangler` 가 없어서 워커는 그 출력을 못 만든다. 메인이 PR 전에 만들거나 사람 확인 칸에 `미확인` 으로 남는다.
  2. 대상 인자 `--local` 또는 `--remote`(정확히 하나)를 필수로, `--env <이름>` 을 선택으로 더한다. 세 스크립트 모두 그렇다. 원문과 다른 결정이다. task V5 의 명령(`unopened-rate.ts --deployed-at <D> --measured-at <…>`)과 테스트 계획 TC-open-to-unlock-032·034 의 동작 줄(`context/TASK-0b.md` 2절)과 `deploy-checklist.md` (4)·4절 5번의 명령 줄과 ADR-0003 6절 CLI 인자에는 대상 인자가 없다. 기본 대상을 두면 둘 중 하나가 사고다. 기본이 로컬이면 운영자가 로컬을 운영으로 착각한 채 채우고 끝난 줄 안다. 기본이 운영이면 개발 중 실수 한 번이 운영 기록을 바꾼다. 기존 `scripts/ops/refund.mjs`·`reconcile-payments.mjs` 도 같은 이유로 `--local`·`--remote` 중 하나를 꼭 받는다. 그 규칙을 따른다. 명령 예는 `node apps/web/scripts/ops/unopened-rate.ts --deployed-at <D> --measured-at <M> --remote` 꼴이 된다. 체크리스트 명령 줄은 batch 10 에서 맞춘다. Product 의 테스트 계획 원문은 이 task 가 못 고치므로 아래 미결 사안으로 올린다.
  3. 채우기 스크립트는 D 가 스크립트 시계보다 뒤면 아무것도 쓰기 전에 종료 코드 1 로 거절한다. V·ADR 에 없는 안전장치다. 채운 열람 시각은 어느 경우에도 지우지 않는다(체크리스트 4절 4번). D 를 하루 뒤로 잘못 적으면 아직 오지 않은 시각이 열람 시각으로 박힌다. ADR-0002 의 `inquiry_in_future` 와 같은 모양이다. 서비스 `backfillOpenedAt(D, { store })`(인수 TC-open-to-unlock-024)는 시계를 보지 않는다. 그 TC 의 D 가 실행 시각보다 뒤다.
  4. 채우기 출력 끝에도 JSON 한 줄을 둔다(`{"deployedAt":"<+09:00 꼴>","updated":n}`). ADR-0003 6절은 "넣은 D 와 바꾼 행 수"만 적었다. V4(b)의 "마지막 줄이 `JSON.parse` 로 읽힌다"를 세 스크립트 모두의 조건으로 읽었다.
  5. wrangler 쪽 저장소가 SQL 두 문장(채우기와 시각 목록)을 `d1-purchase-store.ts` 와 따로 가진다. `d1-purchase-store.ts` 는 `@/` 와 확장자 없는 import 를 써서 Node 가 못 읽는다. 또 wrangler `query` 는 바꾼 행 수(`meta.changes`)를 돌려주지 않아서 채우기 SQL 에 `returning id` 를 붙여 행 수를 센다. 환불 어댑터(`refund-adapters.mjs`)가 이미 쓰는 방식이다. 두 SQL 이 어긋나지 않게 batch 4 가 같은 행에 같은 답을 내는지 시험한다.
  6. task 2절 밖의 문서 셋을 바꾼다(batch 10). 체크리스트는 명령 방식을 이 task 가 정한 대로 하라고 스스로 위임했다(`deploy-checklist.md` (4)의 "`.ts` 를 터미널에서 돌리는 방법은 구현 task(TASK-6)가 정한 대로 한다"). `architecture.md` 4.5 에는 에이전트가 `--remote` 를 승인 없이 돌리지 않는다는 규칙을 적는다. 원치 않으면 batch 10 을 통째로 빼도 다른 batch 에 영향이 없다.
  7. V5 를 둘로 나눠 배정한다. 머리말 실행 예와 Node 직접 실행(인자 없이 돌려 사용법과 종료 코드 1)은 batch 9 시험이 기계로 받는다. 로컬 실행 출력과 운영 서명은 `device` 로 남긴다.
- 남은 위험:
  - V5 의 로컬 실행 출력은 워커가 못 내고(위 1) 운영 서명(TC-open-to-unlock-032·034)은 열어보기 단계 운영 배포 D 뒤 한 달이 지나 사람이 한다. `device` 몫이 남는다.
  - Node 타입 제거 실행을 이 계획 단계에서 실제로 돌려 보지 못했다(Bash 로 `node <스크립트>` 가 막혀 있다). 22.19 의 동작을 코드와 문서 지식으로 판단했다. 첫 실제 증거는 batch 9 의 Node 직접 실행 시험이다. 거기서 모듈 형식이나 확장자 문제가 나오면 `import type` 누락과 확장자 누락부터 본다.
  - wrangler `--json` 출력에서 `update … returning id` 의 `results` 가 바뀐 행들이라는 가정은 실물로 확인하지 못했다. `refund-adapters.mjs` 머리말이 이미 같은 한계를 적고 있다. 첫 실물 확인은 개발 서버(`--remote --env dev`) 리허설이 맡는다(사람).
  - 이 task 는 운영 D1 에 한 번도 닿지 않는다. SQL 은 시험용 SQLite 로만 본다.
  - 테스트 계획 TC-open-to-unlock-032·034 의 명령 줄이 아직 대상 인자를 말하지 않는다(위 2).
  - `verify_gate_mapping.py` 는 task V 줄의 `V1 [integration]:` 표기를 읽지 못해 `GATE_MAPPING=skipped` 로 끝날 수 있다(N절 Notes 에 결과와 손 확인을 적었다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-open-to-unlock-032·034 와 task V5 의 명령에 대상 인자(`--local` 또는 `--remote`)가 없다 | Product 테스트 계획(상류)과 사람 | 명령 줄에 `--remote` 를 더한 판을 상류에 알린다. 대상 인자 없이 가려면 사람이 기본 대상을 정해야 하고 그러면 batch 5~8 의 인자 해석이 바뀐다 |

## 1. 가정·전제

- A1: UI task 가 아니다. 컨테이너(라우트·모달·시트) 대안 비교는 해당 없다. 심볼 이름·인자·반환 꼴은 스텁과 ADR-0003 6절을 그대로 따른다: `backfillOpenedAt(deployedAt, deps)`, `computeUnopenedRate(rows, measuredAt, deployedAt)`, `countRefundedAfterOpen(rows, deployedAt)`, `formatUnopenedRate`, `formatRefundAfterOpen`, 상수 `UNOPENED_WINDOW_MS`·`MIN_DENOMINATOR`. 인수 시험은 고치지 않는다.
- A2: 스크립트 위치 후보는 둘이었다. 저장소 뿌리 `scripts/ops/*.mjs`(환불과 결제 대조가 쓰는 곳)와 `apps/web/scripts/ops/*.ts`. 후자로 좁혔다. 근거는 셋이다. 테스트 계획 TC-open-to-unlock-032·034 가 후자 경로를 적었다. TASK-0a 가 이미 후자에 스텁 셋을 두었다. `context/TASK-0a.md` 4절 표가 "그 경로를 지킨다"고 적었다. `scripts/ops/reconcile-*.mjs` 와 환불 스크립트는 회귀 금지 대상이라 건드리지 않는다.
- A3: Node 로 직접 읽히는 파일의 제약(위 판정 1의 풀이를 구현 규칙으로 옮긴 것).
  - 쓸 수 있는 문법은 타입을 지우면 남는 것뿐이다. `enum`·`namespace`·매개변수 속성(`constructor(private x)`)·`import x = require()` 를 쓰지 않는다. 클래스 필드 선언(`raw: string;`)은 지워져도 된다(`server/time.ts` 의 `IsoOffsetError` 가 이 모양이다).
  - 타입만 쓰는 import 는 반드시 `import type` 으로 적는다. `import { PurchaseTimes } from …` 로 적으면 Node 가 런타임에 그 이름을 찾다가 죽는다.
  - 런타임 import 는 `.ts` 확장자가 붙은 상대 경로이거나 `.mjs`(환불 어댑터)다. 이 그래프 안에서는 type import 도 같은 모양으로 통일한다(`import type { PurchaseTimes } from "../purchases/purchase-store.ts"`).
  - `purchase-store.ts` 에서는 타입만 가져온다. 런타임으로 가져오면 `@/lib/db` 를 거쳐 Cloudflare 컨텍스트까지 끌려온다.
  - 최상위 `await` 를 쓰지 않는다(`.then` 으로 잇는다).
  - Node 는 `apps/web/package.json` 에 `type` 이 없는 `.ts` 를 ESM 문법을 보고 ESM 으로 읽는다. 이때 stderr 에 `MODULE_TYPELESS_PACKAGE_JSON` 경고가 나올 수 있다. 동작에는 영향이 없고 시험은 stdout 과 종료 코드만 본다.
- A4: 운영 D1 에 닿는 길은 `scripts/ops/refund-adapters.mjs` 의 `createWranglerD1({ target, wranglerEnv })` 하나다. 우리는 그 객체의 `query(sql)` 만 부른다(`npx --no-install wrangler d1 execute DB --local 또는 --remote [--env …] --command <sql> --json`, 작업 디렉터리 `apps/web`). 운영 자격은 운영자 터미널의 wrangler 로그인이나 환경 변수가 맡는다. 이 task 의 코드와 문서에는 값을 적지 않고 머리말에는 "wrangler 로그인 상태여야 한다"만 쓴다.
- A5: 저장소 모양은 `OpsStore = Pick<PurchaseStore, "backfillOpenedAt" | "listPurchaseTimes">` 다. 메모리 저장소(`createMemoryPurchaseStore`)가 그대로 맞는다. `ops-store.ts` 는 `createWranglerPurchaseStore(d1: { query(sql: string): Promise<Record<string, unknown>[]> }): OpsStore` 를 낸다.
  - 채우기 SQL: `update purchases set opened_at = '<D iso>' where settled = 1 and opened_at is null and product_id in ('luck-deep', 'match-deep') and julianday(paid_at) < julianday('<D iso>') returning id;` 이고 `updated` 는 돌아온 행 수다. D 는 `Date.prototype.toISOString()` 꼴로만 SQL 에 넣는다(wrangler 는 `?NNN` 묶음을 못 받는다).
  - 목록 SQL: `select product_id, settled, paid_at, opened_at, refunded_at, refund_claimed_at from purchases where product_id in ('luck-deep', 'match-deep')` 이다. `settled === 1` 일 때만 `paid_at` 을 결제 확인 시각으로 읽고 나머지 시각 칸은 `readStoredTime` 으로 읽는다. 두 문장 모두 `d1-purchase-store.ts` 의 같은 이름 메서드와 조건이 같아야 한다. 머리 주석에 "한쪽을 고치면 다른 쪽도 본다"를 적는다(`refund-adapters.mjs` 와 같은 방식).
  - 이 파일을 `apps/web/server/` 가 아니라 `apps/web/scripts/ops/` 에 두는 까닭은 도구 전용 코드를 Worker 번들 후보인 `server/` 에 섞지 않으려는 것이다.
- A6: 인자와 출력 꼴. 인자 해석은 `node:util` 의 `parseArgs`(strict)로 한다(`refund-rules.mjs` 와 같다). 선택은 `as const` 로 타입을 살린다.
  - 인자: `--deployed-at <ISO 8601+오프셋>`(필수), `--measured-at <…>`(`unopened-rate` 만 필수), `--local` 또는 `--remote`(정확히 하나), `--env <이름>`(형식 `^[a-z][a-z0-9_-]{0,31}$`, `refund-rules.mjs` 와 같은 식). 시각은 `parseIsoWithOffset` 으로 읽는다. `IsoOffsetError` 는 입력 원문을 담은 한 줄로 바꾼다. 모르는 인자나 값 빠짐은 `parseArgs` 의 오류를 한 줄로 감싼다.
  - 종료 코드: 성공 0, 그 밖(인자 오류·D 가 시계보다 뒤·저장소 오류)은 1. 인자 오류일 때는 오류 한 줄 뒤에 사용법 줄(`사용: node apps/web/scripts/ops/<이름>.ts …`)을 붙인다. 정상 줄과 실패 줄은 모두 표준 출력에 낸다(`refund.mjs` 와 같다).
  - `backfill-opened-at` 출력: 첫 줄 `배포 시각 <formatKst(D)>`, 둘째 줄 `바꾼 행 수: <n>`, 끝에 JSON 한 줄 `{"deployedAt":"<formatKst(D)>","updated":n}`.
  - `unopened-rate` 출력(`formatUnopenedRate`): 첫 줄 `배포 시각 <formatKst(D)> / 측정 시각 <formatKst(M)>`, 이어서 `분모`·`미열람`·`미열람 비율`·`판정` 줄. 비율은 `15%`·`15.79%` 꼴이고 분모 0 이면 `계산 불가`. 판정은 `판정함` 이거나 `판정 안 함 (분모 20건 미만)`. 끝에 JSON 한 줄(`deployedAt`·`measuredAt` 은 formatKst 문자열, `denominator`·`unopened`·`ratePercent`·`verdict`).
  - `refunded-after-open` 출력(`formatRefundAfterOpen`): 첫 줄 `배포 시각 <formatKst(D)>`, 이어서 `열람 뒤 환불: n건`, `처리 중 표시만 있고 환불 시각이 빈 행: n건`, 끝에 JSON 한 줄(`deployedAt`·`refundedAfterOpen`·`claimedWithoutRefund`).
  - 줄 문구는 위 꼴을 권고한다. 인수 시험이 고정하는 것은 첫 줄의 D·M 문자열, `판정함`·`판정 안 함`, 비율 숫자, 분모 숫자, 끝 JSON 한 줄이다.
- A7: 스크립트의 진입 함수는 `main(argv, deps?)` 이고 `{ exitCode: 0 | 1; lines: string[] }` 를 돌려준다. `deps` 는 `openStore?: (target, wranglerEnv) => OpsStore`(기본값은 wrangler 판)와 `now?: () => Date`(채우기의 D 검사용)다. 시험은 항상 `openStore` 로 메모리 저장소를 넘기고 `--local` 을 준다. `--remote` 는 `openStore` 가 가로채 전달 값만 확인하고 wrangler 는 부르지 않는다. 진입 실행은 `ops-cli.ts` 의 `runAsEntry(import.meta.url, main)` 한 줄이다. `process.argv[1]` 이 그 파일일 때만 줄을 출력하고 `process.exitCode` 를 정한다(`refund.mjs` 의 가드와 같은 모양). 그래서 시험이 모듈을 import 해도 부수효과가 없다.
- A8: 계산과 출력은 `server/metrics/unopened-rate.ts` 의 순수 함수가 맡고 스크립트는 읽기·출력·종료 코드만 둔다(task 2절).
  - 분모: `paymentConfirmedAt` 이 있고 `> deployedAt` 이고 `paymentConfirmedAt + 168시간 <= measuredAt`. 미열람: 그 가운데 `openedAt` 이 null 이거나 `openedAt > paymentConfirmedAt + 168시간`. 환불 여부는 미열람 판정에서 보지 않는다(열지 않고 환불된 결제도 미열람이다).
  - `ratePercent = Math.round(unopened / denominator * 10000) / 100`(식의 순서를 바꾸지 않는다. 3/19 가 15.79). 분모 0 이면 null. `verdict` 는 분모가 `MIN_DENOMINATOR` 이상일 때만 `judged`.
  - 열람 뒤 환불: `paymentConfirmedAt > deployedAt` 이고 `openedAt` 과 `refundedAt` 이 모두 있고 `refundedAt > openedAt`(같은 순간은 세지 않는다). 처리 중만 있는 행: `refundClaimedAt` 이 있고 `refundedAt` 이 없는 모든 행(배포 시각·결제 확인 시각과 상관없이).
- A9: 새 시험은 `__tests__/` 아래에 둔다(`conventions.md` 2·5절). 게이트(`--exclude '**/acceptance/**'`)는 인수 시험을 빼므로 계산·출력·스크립트 시험을 비인수로 따로 둬서 게이트가 이 task 의 판정을 지키게 한다. 케이스는 V 줄을 지목할 수 있는 것만 남긴다. 인수 TC 의 사례를 통째로 옮기지 않고 경계 양옆 한 쌍씩만 둔다.
- A10: 게이트 배정은 task V 의 표기를 따른다. V1~V3 은 인수 명령이라 `integration` 이다. V4 는 task 표기가 `integration` 이다(스크립트 몸체 함수를 부르고 반환값을 보는 시험, 테스트 계획 1절 oracle 표). 계산·출력 함수의 경계는 모킹 0개라 `unit` 행을 따로 둔다. V5 는 위 판정 7대로 `integration` 과 `device`. V6 은 `static`(CIC-0001 명령).
- A11: 이 task 는 운영 D1 에 스크립트를 돌리지 않는다(non-goal). 로컬 D1 확인(V5)은 `corepack pnpm d1:local` 로 이관 0005 까지 적용한 뒤에 한다.
- A12: 인수 시험 파일(`backfill.test.ts`·`unopened-rate.test.ts`·`refund-after-open.test.ts`)과 그 `support/` 는 이미 있고 스텁 때문에 지금 실패한다. 인수 명령 한 줄에는 TASK-2~4 몫 TC 도 들어 있어서 이 task 가 끝나도 빨간 TC 가 남는다. 이 task 는 TC-024·025·026·031·033 다섯만 본다.

## 2. 영향 파일

3단계에서 Read 로 확인한 경로다. 신규 파일의 상위 폴더는 모두 있다(`apps/web/server/metrics/__tests__/` 와 `apps/web/scripts/ops/__tests__/` 는 처음 만든다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/open-step/backfill-opened-at.ts` | 수정 | 스텁의 `{ updated: 0 }` 를 `deps.store.backfillOpenedAt(deployedAt)` 호출로 바꾸고 스텁 안내 주석과 `eslint-disable` 줄을 지운다. 시그니처 그대로 | read |
| `apps/web/server/metrics/unopened-rate.ts` | 수정 | 스텁 네 함수 몸체(계산 둘과 출력 둘). 상수와 타입은 그대로. Node 가 읽는 그래프라 `formatKst` 는 `../time.ts` 로 타입은 `../purchases/purchase-store.ts` 로 가져온다 | read |
| `apps/web/server/metrics/__tests__/unopened-rate.test.ts` | 신규 | 계산 두 함수의 경계값·null·반올림 시험(게이트용) | read |
| `apps/web/server/metrics/__tests__/unopened-rate-format.test.ts` | 신규 | 출력 두 함수의 첫 줄·JSON·null 비율 시험(게이트용) | read |
| `apps/web/tsconfig.json` | 수정 | `allowImportingTsExtensions: true` 한 줄. 이미 `noEmit: true` 라 쓸 수 있다 | read |
| `apps/web/scripts/ops/ops-store.ts` | 신규 | wrangler 로 부르는 D1 위의 `OpsStore`(채우기와 시각 목록 SQL 두 문장) | read |
| `apps/web/scripts/ops/__tests__/ops-store.test.ts` | 신규 | 시험용 SQLite 위에서 `d1-purchase-store` 시험과 같은 행에 같은 답을 내는지 본다 | read |
| `apps/web/scripts/ops/ops-cli.ts` | 신규 | 인자 해석·사용법·`runOps`(저장소 열기와 실패 처리)·`runAsEntry`. 세 스크립트가 같이 쓴다 | read |
| `apps/web/scripts/ops/__tests__/ops-cli.test.ts` | 신규 | 인자 해석 오류와 대상 인자 규칙 시험 | read |
| `apps/web/scripts/ops/backfill-opened-at.ts` | 수정 | 스텁(종료 코드 1 만 내는 파일)을 진입 스크립트로 바꾼다. 머리말에 실행 예·인자·종료 코드·승인 규칙 | read |
| `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` | 신규 | V4 의 채우기 몫(인자 오류·정상 출력·D 가 시계보다 뒤·저장소 오류) | read |
| `apps/web/scripts/ops/unopened-rate.ts` | 수정 | 같은 방식. `--deployed-at` 과 `--measured-at` 둘 다 필수 | read |
| `apps/web/scripts/ops/__tests__/unopened-rate.test.ts` | 신규 | V4 의 미열람 비율 몫 | read |
| `apps/web/scripts/ops/refunded-after-open.ts` | 수정 | 같은 방식. `--deployed-at` 필수 | read |
| `apps/web/scripts/ops/__tests__/refunded-after-open.test.ts` | 신규 | V4 의 열람 뒤 환불 몫 | read |
| `apps/web/scripts/ops/__tests__/node-entry.test.ts` | 신규 | 세 `.ts` 를 진짜 Node 프로세스로 돌려 사용법과 종료 코드 1 을 보고 머리말 실행 예를 확인한다(V5 의 기계 몫) | read |
| `docs/architecture.md` | 수정 | 4.5 「환불 운영」에 세 스크립트의 실행 방법과 `--remote` 승인 규칙 | qmd, read |
| `docs/conventions.md` | 수정 | 4절에 "Node 가 직접 읽는 ops 스크립트 그래프만 `.ts` 확장자" 예외 한 줄 | read |
| `.planning/epics/open-to-unlock/deploy-checklist.md` | 수정 | (4)와 4절 5번의 명령 줄을 `node …` 와 `--remote` 가 붙은 꼴로 바꾸고 `.ts` 실행 방법 문장을 정해진 방법으로 바꾼다 | read |

**손대지 말 것**:

- `scripts/ops/reconcile-*.mjs` 와 그 시험, `scripts/ops/refund*.mjs` 와 그 시험. `refund-adapters.mjs` 는 import 만 한다. 고치지 않는다(`createWranglerD1` 의 인자 이름과 `query` 반환을 그대로 쓴다).
- `integration_test/acceptance/open-to-unlock/**`, `test/acceptance/**`. 스텁을 채워서 통과시키는 것이 목표이고 시험은 고치지 않는다.
- `apps/web/server/purchases/*` (저장소 구현과 규칙). SQL 은 읽기만 한다. `purchase-rules.ts` 의 `isPremiumProduct`·`readStoredTime` 은 `ops-store.ts` 가 불러 쓰되 파일은 바꾸지 않는다.
- `apps/web/server/time.ts`. 이미 Node 가 읽을 수 있는 모양이다(import 없음).
- `apps/web/lib/__tests__/sqliteD1.ts`·`numberedD1.ts` (시험 대역). `ops-store.test.ts` 는 wrangler 출력처럼 행 목록이 필요해서 `node:sqlite` 를 직접 여는 몇 줄을 시험 파일 안에 둔다.
- `AGENTS.md`, `apps/web/package.json`, 루트 `package.json`, `pnpm-lock.yaml` (새 의존성 없음).

## 3. Commit 로드맵

게이트는 모든 batch 마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 172d541` (마지막 줄 `GATE_VERIFY_RESULT=green`)를 돌린다. 테스트 러너·lint·typecheck 를 직접 부르지 않는다. 인수 TC 확인은 `corepack pnpm test test/acceptance integration_test/acceptance` 를 감싸지 않고 그대로 부른다. 이 task 몫 TC 다섯만 본다(나머지 빨간 TC 는 다른 task 몫이다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 채우기 서비스를 저장소 채우기 메서드에 연결한다 | `apps/web/server/open-step/backfill-opened-at.ts` | 인수 명령에서 TC-open-to-unlock-024 통과. 게이트 green. 새 결함 종류가 없다(저장소 메서드를 한 줄 호출)고 판단해 새 시험 파일은 없다. 저장소 쪽 조건은 TASK-1 시험이 이미 본다 |
| 2 | 미열람 비율·열람 뒤 환불 계산 함수를 채운다 | `apps/web/server/metrics/unopened-rate.ts`(계산 둘), `apps/web/server/metrics/__tests__/unopened-rate.test.ts` | 새 시험 `unopened-rate.test.ts`(경계값·null 빈값·판정 순서). 게이트 green. 인수 TC-026 통과(순수 계산뿐이다). TC-033 은 출력 줄 단언에서만 실패한다. revert-to-red: 분모 조건의 `<=` 를 `<` 로 열람 비교의 `>` 를 `>=` 로 바꾸면 새 시험이 실제로 실패하는 출력을 남긴다 |
| 3 | 두 출력 함수를 채우고 확장자 붙은 import 를 허용한다 | `apps/web/server/metrics/unopened-rate.ts`(출력 둘·`formatKst` import), `apps/web/server/metrics/__tests__/unopened-rate-format.test.ts`, `apps/web/tsconfig.json` | 새 시험 `unopened-rate-format.test.ts`(단위 변환·null 빈값). 게이트 green(typecheck·lint·build 가 `allowImportingTsExtensions` 와 `../time.ts` import 를 받는지 포함). 인수 TC-025·026·031·033 모두 통과 |
| 4 | wrangler 로 부르는 D1 위 저장소를 만든다 | `apps/web/scripts/ops/ops-store.ts`, `apps/web/scripts/ops/__tests__/ops-store.test.ts` | 새 시험 `ops-store.test.ts`(경계값·단위 변환·null 빈값). 게이트 green. `createWranglerD1({ target: "local", exec })` 의 `exec` 를 시험용 SQLite 로 바꿔 끼워 JSON 파싱까지 거친다 |
| 5 | 세 스크립트가 같이 쓰는 인자 해석·실행 뼈대를 만든다 | `apps/web/scripts/ops/ops-cli.ts`, `apps/web/scripts/ops/__tests__/ops-cli.test.ts` | 새 시험 `ops-cli.test.ts`(null 빈값·경계값·판정 순서). 게이트 green |
| 6 | 채우기 스크립트를 만든다 | `apps/web/scripts/ops/backfill-opened-at.ts`, `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` | 새 시험 `backfill-opened-at.test.ts`(V4 몫). 게이트 green. 인수 TC-024 다시 통과 |
| 7 | 미열람 비율 스크립트를 만든다 | `apps/web/scripts/ops/unopened-rate.ts`, `apps/web/scripts/ops/__tests__/unopened-rate.test.ts` | 새 시험 `unopened-rate.test.ts`(V4 몫). 게이트 green |
| 8 | 열람 뒤 환불 스크립트를 만든다 | `apps/web/scripts/ops/refunded-after-open.ts`, `apps/web/scripts/ops/__tests__/refunded-after-open.test.ts` | 새 시험 `refunded-after-open.test.ts`(V4 몫). 게이트 green |
| 9 | 세 `.ts` 를 진짜 Node 프로세스로 돌려 사용법을 확인한다 | `apps/web/scripts/ops/__tests__/node-entry.test.ts` | 새 시험 `node-entry.test.ts`. 게이트 green. 이 시험이 Node 직접 실행 길의 첫 기계 증거다. 실패하면 batch 2~8 의 import(확장자와 `import type`)를 고친다 |
| 10 | 운영 문서 셋을 맞춘다 | `docs/architecture.md`, `docs/conventions.md`, `.planning/epics/open-to-unlock/deploy-checklist.md` | 게이트 green(다섯 명령이 순서대로 종료 코드 0). 문서가 세 스크립트의 인자·실행 예·승인 규칙과 같은 말을 하는지 대조한다 |

batch 2 와 3 은 같은 파일(`unopened-rate.ts`)을 두 번 고친다. 계산과 출력은 책임이 달라서 나눴고 출력이 `../time.ts` import 와 tsconfig 변경을 데려온다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 의 TC-open-to-unlock-024 (`integration_test/acceptance/open-to-unlock/backfill.test.ts`). 메모리 저장소에 여섯 구매를 넣고 `backfillOpenedAt(D, { store })` 를 두 번 부른 뒤 (b) 에 `runRefund` | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-024 가 통과한다. 여섯 구매 가운데 D 앞 결제 확인·열람 없음인 (a) 테스트 결제 꼴과 (b) 실구매 꼴만 `{ updated: 2 }` 로 D 가 되고 결제 확인이 정확히 D 인 (h) 와 (c)·(d)·(e) 는 그대로이며, 두 번째 호출이 `{ updated: 0 }`, (b) 에 배포 뒤 문의로 부른 환불이 `rejected`·`opened`·`decision.openedAt` D·`cancel` 0회다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 3 | integration | 같은 명령의 TC-open-to-unlock-025·026 (`unopened-rate.test.ts`). 계산은 batch 2 에서 출력은 batch 3 에서 끝나 batch 3 에서 둘 다 통과 | 같은 명령에서 TC-open-to-unlock-025·026 이 통과한다. AC 픽스처 23행이 분모 20·미열람 3·15·`judged`·`판정함`(D 전 2행 제외)이고 결과의 `deployedAt`·`measuredAt` 이 넣은 값이며 출력 첫 줄에 D·M 이 `+09:00` 꼴로 있다. 하나 뺀 집합이 19·3·15.79·`not_judged`·`판정 안 함` 이다. 168시간 정각은 분모와 열람 양쪽에서 안으로 세고, 결제 확인이 정확히 D 인 행과 null 인 행은 분모에 들지 않으며 D + 1밀리초 행은 들고, 분모 0 이 `ratePercent` null 이다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 2 | unit | `server/metrics/__tests__/unopened-rate.test.ts`: 결제 확인이 D 정각·D+1ms·null, 측정 시각 168시간 앞 정각과 1ms 뒤, 열람이 결제 확인 +168시간 정각과 +1ms, 환불만 된 행, 분모 20 과 19, 3/19 반올림, 분모 0 | 같은 명령에서 TC-open-to-unlock-025·026 이 통과한다. AC 픽스처 23행이 분모 20·미열람 3·15·`judged`·`판정함`(D 전 2행 제외)이고 결과의 `deployedAt`·`measuredAt` 이 넣은 값이며 출력 첫 줄에 D·M 이 `+09:00` 꼴로 있다. 하나 뺀 집합이 19·3·15.79·`not_judged`·`판정 안 함` 이다. 168시간 정각은 분모와 열람 양쪽에서 안으로 세고, 결제 확인이 정확히 D 인 행과 null 인 행은 분모에 들지 않으며 D + 1밀리초 행은 들고, 분모 0 이 `ratePercent` null 이다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 3 | unit | `server/metrics/__tests__/unopened-rate-format.test.ts`: 첫 줄에 D·M 이 `+09:00` 꼴, `판정함`과 `판정 안 함`, 분모 0 일 때 비율 줄, 끝 JSON 한 줄 | 같은 명령에서 TC-open-to-unlock-025·026 이 통과한다. AC 픽스처 23행이 분모 20·미열람 3·15·`judged`·`판정함`(D 전 2행 제외)이고 결과의 `deployedAt`·`measuredAt` 이 넣은 값이며 출력 첫 줄에 D·M 이 `+09:00` 꼴로 있다. 하나 뺀 집합이 19·3·15.79·`not_judged`·`판정 안 함` 이다. 168시간 정각은 분모와 열람 양쪽에서 안으로 세고, 결제 확인이 정확히 D 인 행과 null 인 행은 분모에 들지 않으며 D + 1밀리초 행은 들고, 분모 0 이 `ratePercent` null 이다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 3 | integration | 같은 명령의 TC-open-to-unlock-031·033 (`unopened-rate.test.ts`, `refund-after-open.test.ts`). `parseIsoWithOffset` 로 읽은 D·M 으로 계산과 출력 | 같은 명령에서 TC-open-to-unlock-031·033 이 통과한다. `parseIsoWithOffset` 이 `2026-12-01T00:00:00+09:00` 을 `2026-11-30T15:00:00Z`, `2026-11-01T10:00:00+09:00` 을 `2026-11-01T01:00:00Z` 로 읽고 오프셋 없는 값이 `IsoOffsetError` 이며, D 전 행 셋을 더한 두 집합이 분모 25·20%·24% `judged` 다. 열람 뒤 환불 대조가 `{ deployedAt: D, refundedAfterOpen: 1, claimedWithoutRefund: 2 }` 와 `{ deployedAt: D, refundedAfterOpen: 0, claimedWithoutRefund: 2 }` 이고 `formatRefundAfterOpen` 첫 줄에 D 가 있다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 2 | unit | `unopened-rate.test.ts`(계산 파일): 열람과 같은 순간의 환불은 세지 않음, 배포 시각 정각과 그 앞의 결제는 세지 않음, 처리 중만 있는 행은 배포 시각과 상관없이 셈 | 같은 명령에서 TC-open-to-unlock-031·033 이 통과한다. `parseIsoWithOffset` 이 `2026-12-01T00:00:00+09:00` 을 `2026-11-30T15:00:00Z`, `2026-11-01T10:00:00+09:00` 을 `2026-11-01T01:00:00Z` 로 읽고 오프셋 없는 값이 `IsoOffsetError` 이며, D 전 행 셋을 더한 두 집합이 분모 25·20%·24% `judged` 다. 열람 뒤 환불 대조가 `{ deployedAt: D, refundedAfterOpen: 1, claimedWithoutRefund: 2 }` 와 `{ deployedAt: D, refundedAfterOpen: 0, claimedWithoutRefund: 2 }` 이고 `formatRefundAfterOpen` 첫 줄에 D 가 있다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 3 | unit | `unopened-rate-format.test.ts`: `formatRefundAfterOpen` 의 첫 줄 D, 두 수 줄, 끝 JSON | 같은 명령에서 TC-open-to-unlock-031·033 이 통과한다. `parseIsoWithOffset` 이 `2026-12-01T00:00:00+09:00` 을 `2026-11-30T15:00:00Z`, `2026-11-01T10:00:00+09:00` 을 `2026-11-01T01:00:00Z` 로 읽고 오프셋 없는 값이 `IsoOffsetError` 이며, D 전 행 셋을 더한 두 집합이 분모 25·20%·24% `judged` 다. 열람 뒤 환불 대조가 `{ deployedAt: D, refundedAfterOpen: 1, claimedWithoutRefund: 2 }` 와 `{ deployedAt: D, refundedAfterOpen: 0, claimedWithoutRefund: 2 }` 이고 `formatRefundAfterOpen` 첫 줄에 D 가 있다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 5 | integration | `scripts/ops/__tests__/ops-cli.test.ts`: 세 스크립트가 같이 쓰는 인자 해석(필수 인자 없음·오프셋 없음·`--local` 과 `--remote` 동시·모르는 인자)과 `runOps` 의 대상 인자 규칙 | 세 운영 스크립트의 비인수 단위 테스트가 (a) 필수 시각 인자 없음·오프셋 없음이면 종료 코드 1 과 사용법 줄(`unopened-rate` 는 `--deployed-at`·`--measured-at` 가운데 하나만 줘도 1), (b) 메모리 저장소를 넣으면 `backfill-opened-at` 이 넣은 D(`+09:00`)와 바꾼 행 수를, `unopened-rate` 가 `formatUnopenedRate` 줄을, `refunded-after-open` 이 `formatRefundAfterOpen` 줄을 내고 마지막 줄이 `JSON.parse` 로 읽히며 종료 코드 0 임을 확인하고 통과한다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 6 | integration | `scripts/ops/__tests__/backfill-opened-at.test.ts`: `main([])`·오프셋 없는 D 는 종료 코드 1 과 사용법 줄. `--local` 과 `openStore` 로 메모리 저장소를 넣으면 첫 줄에 D(`+09:00`), 바꾼 행 수, 끝 JSON, 종료 코드 0 | 세 운영 스크립트의 비인수 단위 테스트가 (a) 필수 시각 인자 없음·오프셋 없음이면 종료 코드 1 과 사용법 줄(`unopened-rate` 는 `--deployed-at`·`--measured-at` 가운데 하나만 줘도 1), (b) 메모리 저장소를 넣으면 `backfill-opened-at` 이 넣은 D(`+09:00`)와 바꾼 행 수를, `unopened-rate` 가 `formatUnopenedRate` 줄을, `refunded-after-open` 이 `formatRefundAfterOpen` 줄을 내고 마지막 줄이 `JSON.parse` 로 읽히며 종료 코드 0 임을 확인하고 통과한다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 7 | integration | `scripts/ops/__tests__/unopened-rate.test.ts`: `--deployed-at` 만, `--measured-at` 만, 오프셋 없음은 종료 코드 1 과 사용법 줄. 메모리 저장소로 `formatUnopenedRate(computeUnopenedRate(…))` 와 같은 줄, 끝 JSON, 종료 코드 0 | 세 운영 스크립트의 비인수 단위 테스트가 (a) 필수 시각 인자 없음·오프셋 없음이면 종료 코드 1 과 사용법 줄(`unopened-rate` 는 `--deployed-at`·`--measured-at` 가운데 하나만 줘도 1), (b) 메모리 저장소를 넣으면 `backfill-opened-at` 이 넣은 D(`+09:00`)와 바꾼 행 수를, `unopened-rate` 가 `formatUnopenedRate` 줄을, `refunded-after-open` 이 `formatRefundAfterOpen` 줄을 내고 마지막 줄이 `JSON.parse` 로 읽히며 종료 코드 0 임을 확인하고 통과한다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 8 | integration | `scripts/ops/__tests__/refunded-after-open.test.ts`: 인자 없음·오프셋 없음은 종료 코드 1 과 사용법 줄. 메모리 저장소로 `formatRefundAfterOpen(countRefundedAfterOpen(…))` 와 같은 줄, 끝 JSON, 종료 코드 0 | 세 운영 스크립트의 비인수 단위 테스트가 (a) 필수 시각 인자 없음·오프셋 없음이면 종료 코드 1 과 사용법 줄(`unopened-rate` 는 `--deployed-at`·`--measured-at` 가운데 하나만 줘도 1), (b) 메모리 저장소를 넣으면 `backfill-opened-at` 이 넣은 D(`+09:00`)와 바꾼 행 수를, `unopened-rate` 가 `formatUnopenedRate` 줄을, `refunded-after-open` 이 `formatRefundAfterOpen` 줄을 내고 마지막 줄이 `JSON.parse` 로 읽히며 종료 코드 0 임을 확인하고 통과한다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 4 | integration | `scripts/ops/__tests__/ops-store.test.ts`: 로컬 실행 출력을 만드는 wrangler 판 저장소가 `d1-purchase-store` 와 같은 행에 같은 답을 낸다(채우기 2 와 0, 오프셋 `paid_at` 의 시각 비교, 시각 목록) | device_manual TC-open-to-unlock-032·034 가 운영자 터미널에서 부를 명령(`apps/web/scripts/ops/unopened-rate.ts --deployed-at <D> --measured-at <그 달 1일 00:00+09:00>`, `apps/web/scripts/ops/refunded-after-open.ts --deployed-at <D>`)을 각 파일 머리말에 실행 예로 적고, 로컬 저장소에 대해 그 명령을 실제로 돌린 출력(첫 줄의 D 포함)이 PR 본문에 있다. 운영 값 서명은 열어보기 단계 운영 배포 D 뒤 한 달이 지나 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 9 | integration | `scripts/ops/__tests__/node-entry.test.ts`: 세 `.ts` 를 `process.execPath` 로 인자 없이 돌려(저장소와 wrangler 에 닿기 전 인자 오류로 끝난다) 표준 출력에 `사용:` 줄과 종료 코드 1. 각 파일 머리말에 `node apps/web/scripts/ops/<이름>.ts` 실행 예와 필수 인자(`--deployed-at`, `unopened-rate` 는 `--measured-at` 도, 대상 인자)가 있는지 읽어 본다 | device_manual TC-open-to-unlock-032·034 가 운영자 터미널에서 부를 명령(`apps/web/scripts/ops/unopened-rate.ts --deployed-at <D> --measured-at <그 달 1일 00:00+09:00>`, `apps/web/scripts/ops/refunded-after-open.ts --deployed-at <D>`)을 각 파일 머리말에 실행 예로 적고, 로컬 저장소에 대해 그 명령을 실제로 돌린 출력(첫 줄의 D 포함)이 PR 본문에 있다. 운영 값 서명은 열어보기 단계 운영 배포 D 뒤 한 달이 지나 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 9 | device | 측정 절차: `cd apps/web && corepack pnpm d1:local` 로 로컬 D1 에 이관을 적용한다(선택: `npx wrangler d1 execute DB --local --command` 로 시험 행 몇 개 삽입). 저장소 뿌리에서 `node apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <D> --local`, `node apps/web/scripts/ops/unopened-rate.ts --deployed-at <D> --measured-at <M> --local`, `node apps/web/scripts/ops/refunded-after-open.ts --deployed-at <D> --local` 을 돌려 세 출력(첫 줄의 D 포함)을 PR 본문에 붙인다. D 는 지금 이전 시각으로 준다. 무인 워커는 이 명령을 못 돌려서 메인이나 사람이 한다. 운영 서명(TC-open-to-unlock-032·034)은 D 뒤 한 달이 지난 뒤 사람이 `--remote` 로 돌려 `.planning/epics/open-to-unlock/measurements/YYYY-MM-DD-unopened-rate.md` 와 `.planning/epics/open-to-unlock/measurements/YYYY-MM-DD-refunded-after-open.md` 에 남긴다 | device_manual TC-open-to-unlock-032·034 가 운영자 터미널에서 부를 명령(`apps/web/scripts/ops/unopened-rate.ts --deployed-at <D> --measured-at <그 달 1일 00:00+09:00>`, `apps/web/scripts/ops/refunded-after-open.ts --deployed-at <D>`)을 각 파일 머리말에 실행 예로 적고, 로컬 저장소에 대해 그 명령을 실제로 돌린 출력(첫 줄의 D 포함)이 PR 본문에 있다. 운영 값 서명은 열어보기 단계 운영 배포 D 뒤 한 달이 지나 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V6 | 10 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 172d541` 가 `ultra.config.json` 의 gates 다섯(install·test 비인수·typecheck·lint·build)을 이 순서로 돌려 `GATE_VERIFY_RESULT=green`. CIC-0001 명령과 같은 줄이다. 모든 batch 가 같은 게이트를 돌리고 batch 10 이 마지막 확인이다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

배정 점검 기록:

- V 여섯이 모두 한 행 이상에 있다. task 에 없는 V 번호는 없다. 게이트 값은 `unit`·`integration`·`static`·`device` 뿐이고 `out-of-scope` 는 쓰지 않았다.
- V5 의 `device` 행에는 `measurements/` 기록 경로를 적었다. 재배정 표 범주(화면 전이·스낵바 같은 것)를 `device` 로 적지 않았다. `device` 만 받는 부분(로컬 실행 출력과 운영 서명)은 판정 요약 "남은 위험" 첫 줄에 올렸다.
- V1~V3 의 인수 명령 행은 task V 가 정한 게이트(`integration`)를 그대로 쓴다. 게이트(`--exclude '**/acceptance/**'`)가 그 시험을 빼므로 같은 판정을 `unit` 행의 비인수 시험이 따로 지킨다.
- `verify_gate_mapping.py` 결과는 N절 Notes 에 적었다.

## 5. 리스크·트레이드오프

- 리스크 1. Node 직접 실행 제약을 어기면 운영자가 스크립트를 못 돌린다. 확장자 누락과 `import type` 누락과 `@/` 사용이 원인이다. 타입 검사(`tsc`)와 vitest 는 이 셋을 모두 통과시킨다. 대응: batch 9 시험이 진짜 Node 프로세스로 세 진입점을 돌려 import 그래프 전체를 읽게 한다. 인자 없이 돌리므로 저장소와 wrangler 에 닿지 않는다. 시험은 `--experimental-strip-types` 를 항상 줘서 22.6~22.17 에서도 같은 길을 본다.
- 리스크 2. `ops-store.ts` 의 SQL 이 `d1-purchase-store.ts` 와 어긋난다. 대응: 머리 주석에 "한쪽을 고치면 다른 쪽도 본다"를 적고 batch 4 시험이 같은 행(결제 확인 전·이미 연·D 정각·D 뒤·상품 밖·`+09:00` 오프셋 `paid_at`)에 같은 답을 내는지 본다. 원본의 조건은 TASK-1 시험과 인수 TC-open-to-unlock-042 가 본다.
- 리스크 3. 채우기 스크립트가 운영에 잘못 쓰인다. 되돌릴 수 없다(체크리스트 4절 4번). 대응: 대상 인자 필수(기본값 없음). D 가 시계보다 뒤면 쓰기 전에 거절. 출력 첫 줄에 D 를 그대로 다시 보여 체크리스트의 D 와 글자로 견주게 함. 같은 D 로 다시 돌려도 더 바뀌지 않음(멱등). 에이전트와 시험은 `--remote` 로 돌리지 않는다.
- 리스크 4. 시험이 실수로 wrangler 를 부른다. 대응: 모든 `main` 시험이 `openStore` 를 넘긴다. 이 규칙을 batch 5~8 시험 머리 주석에 적는다. `--remote` 값을 담은 시험 호출은 `openStore` 가 가로챈 것뿐이어야 한다. `node-entry.test.ts` 는 인자 오류로 끝나는 호출만 한다(대상 인자와 D 를 줘서 저장소 열기까지 가는 호출을 넣지 않는다).
- 리스크 5. `allowImportingTsExtensions` 가 Next 빌드·lint·typecheck 에 영향을 준다. 이 옵션은 코드 생성에 관여하지 않는 검사 허용이고 루트 base 설정이 이미 켠 값이다. 대응: batch 3 의 게이트(build 포함)로 확인한다. 영향이 나오면 batch 3 의 tsconfig 변경을 되돌리고 `// @ts-expect-error` 한 줄씩으로 갈음하는 안을 사람에게 올린다.
- 리스크 6. wrangler 출력 모양(`update … returning id` 의 `results`)이 실물과 다르다. 대응: 가정을 머리말과 이 절에 남기고 첫 실물 확인을 개발 서버 리허설(`--remote --env dev`, 사람)에 맡긴다. 틀리면 `ops-store.ts` 의 행 수 세는 줄만 고친다.
- 리스크 7. 인수 명령에 이 task 몫이 아닌 TC(열어보기·페이지 렌더 등)가 섞여 빨갛다. 대응: TC-024·025·026·031·033 다섯 이름으로 결과를 골라 보고한다. 나머지는 다른 task 가 끝낸다.
- 리스크 8. 계산 규칙을 잘못 읽어 분모에 채운 행이 든다. 대응: 인수 TC-025·031 이 D 전 행을 넣어 막고 batch 2 의 비인수 시험이 D 정각과 D+1ms 양옆을 본다. revert-to-red 를 batch 2 보고에 남긴다.
- 공용 심볼 fan-in: graphify skip 사유: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없고(`.planning/` 아래에 `epics`·`its.json`·`ontology-tbox.md` 뿐이다) graphify MCP 도 연결 실패 상태다. 대신 `Grep` 으로 호출처를 셌다. 변경 심볼 다섯(`computeUnopenedRate`·`countRefundedAfterOpen`·`formatUnopenedRate`·`formatRefundAfterOpen`, 서비스 `backfillOpenedAt`)은 인수 시험 셋(`unopened-rate.test.ts`·`refund-after-open.test.ts`·`backfill.test.ts`)과 이 task 가 채울 스크립트 둘과 자기 모듈에서만 불린다. 모두 5 이하이고 시그니처가 그대로라 분할이나 호환 전략이 필요 없다. 같은 Grep 이 이 심볼들에서 0이 아닌 호출처를 찾았으므로 호출처 0 을 근거로 삼은 것이 아니다. `tsconfig.json` 은 export 심볼이 아니다.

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
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |
| 10 | | | | |

## N. Notes

- 착수 지점: 172d541
- 계획 단계의 한계: Bash 에서 `node <스크립트>`와 `wrangler` 를 부를 수 없는 환경이라 Node 타입 제거 실행을 이 세션에서 돌려 보지 못했다. 확인한 것은 `node --version`(v22.19.0)과 코드 읽기뿐이다. 22.18 부터 타입 제거가 기본으로 켜진다는 점과 `type` 없는 `.ts` 를 ESM 문법으로 감지해 읽는다는 점은 Node 릴리스 문서에 기댄 판단이다.
- `PurchaseTimes`·`PurchaseRecord` 같은 타입은 `purchase-store.ts` 에서 가져온다. 그 파일의 런타임 import(`@/lib/db`, `@/lib/db/file`)가 Node 직접 실행 그래프에 들어오면 안 된다. 타입만 가져오는 줄을 지키는 것이 batch 2~8 의 공통 주의점이다.
- 머리말에 적을 것(batch 6~8): 무엇을 하는 스크립트인가, 실행 예(`node apps/web/scripts/ops/<이름>.ts … --remote`), Node 22.18 이상이면 플래그 없이 돌고 그보다 낮은 22.x 는 `--experimental-strip-types`, 인자 설명, 분모와 분자 정의(미열람 비율 스크립트), 운영 자격은 wrangler 로그인 상태에서 읽히며 값을 적지 않는다는 문장, 종료 코드, "에이전트는 사용자 승인 없이 `--remote` 로 돌리지 않는다"(`reconcile-payments.mjs` 머리말과 같은 규칙).
- `verify_gate_mapping.py` 는 이 세션에서 돌리지 못했다(Bash 로 `python3` 가 막혀 있다). 스크립트의 V 항목 정규식은 `V{n}` 바로 뒤에 `:`·`.`·`)` 가 오기를 요구한다. task 의 `V1 [integration]:` 표기는 맞지 않아서 `GATE_MAPPING=skipped`(형식 밖 1건)로 끝날 것으로 읽었다. 손으로 본 결과는 이렇다. V1~V6 이 모두 한 행 이상에 있다. 게이트 값은 허용 집합 안이다. 표 칸 안에 파이프가 없다. `device` 행에 `measurements/` 경로가 있다. 오케스트레이터가 같은 명령을 돌려 마지막 줄을 확인한다.
