<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: global-launch
task-id: TASK-15
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-15.md
  - .planning/epics/global-launch/context/TASK-15.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-15 배포 체크리스트와 준비 판정을 엑심베이 결제 열기 기준으로 바꾸고 90일 셈을 그 시각의 KST 날짜부터의 구간으로 센다

## 판정 요약

- 만드는 것: 세 가지다. 첫째 세기 함수 `countConfirmedByChannel` 과 운영 스크립트 `count-purchases-by-channel.mjs` 가 `paid_at` 을 읽고 KST 구간 `[firstDay 00:00 +09:00, +days 일)` 안의 행만 센다. 둘째 `launch-checklist.ts` 를 ADR-0015 6절 열 항목·일곱 문턱·`eximbayOpenedAtOf`·`ninetyDayWindowOf` 로 채운다. 셋째 `deploy-checklist.md` 를 ADR-0015 2절 순서 0~6·90일·롤백으로 다시 쓰고 단위 시험을 새 항목에 맞춘다.
- 지금 판정할 것: 아래 셋은 모두 메인이 정한 결정이다. 승인자는 근거를 보고 뒤집을 수 있다.
  - D1. `checkOverseasSalesReadiness` 를 지운다. ADR-0015 6절 시그니처에 없고 쓰는 곳이 `launch-checklist.test.ts` 하나뿐이다. task 2절은 이 삭제를 말하지 않는다.
  - D2. 앞 판(2026-11-01 이니시스 해외카드 판)의 운영 기록은 표 행으로 두지 않고 표 밖 새 절 「지난 판 기록(2026-11-01 이니시스 해외카드 판)」에 글머리로 옮긴다. 표에서는 `영어판 켜기 배포` 행만 base 기록을 글자 그대로 둔다. 나머지 아홉 행은 `미확인`·시각 빈 칸·「적을 것: …」 안내로 쓴다. 상태 채우기는 운영자 몫이라 `확인됨` 으로 옮겨 적지 않는다. 0007 이관의 2026-10-31 운영 적용 기록(북마크 포함)도 이 절로 가서 지워지지 않는다.
  - D3. 세기 SQL 의 정렬은 `order by julianday(paid_at), id` 를 유지한다. ADR-0013 원문(`context/TASK-15.md` 3절)은 `order by paid_at` 이지만 단위 시험이 오프셋 섞인 정렬을 보고 있어 원문과 다르게 간다. 구간 걸러내기는 원문대로 SQL 이 아니라 읽은 뒤 `parseIsoWithOffset` 로 한다.
- 남은 위험: device_manual TC 여섯(008·012·039·043·044·051)은 이 task 가 서명 자리만 마련하고 서명은 사람이 한다. 008·044 는 `phase: post_deploy` 다. task V 가 아니라서 `device` 로 배정하지 않았고 여기에 올린다. `.mjs` 의 시각 읽기 사본이 TS 본과 어긋나면 두 구현의 구간 결과가 갈린다(5절). `verify_gate_mapping.py` 는 task 「검증 기준」의 V 를 못 읽어 `GATE_MAPPING=skipped`(형식 밖)로 끝났다. 통과로 세지 않고 V1~V4 가 4절에 모두 있고 게이트 값이 unit·static·integration 뿐인 것을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: batch 1(세기)이 batch 2(체크리스트)보다 먼저다. 인수 시험 TC-054 는 `ninetyDayWindowOf`(batch 2)와 창 있는 `countConfirmedByChannel`(batch 1)을 함께 쓴다. 그래서 TC-054 는 batch 2 끝에서 처음 green 이 된다. batch 1 끝에서는 TC-018(창 없는 셈)과 단위 시험이 green 이어야 한다.
- A2: 인수 시험(`integration_test/acceptance/global-launch/{launch-checklist,ninety-day-window,count-by-channel}.test.ts`)은 QA 소유라 고치지 않는다. 구현이 이 시험에 맞춘다.
- A3: `paid_at` 은 `text not null`(`apps/web/migrations/0001_init.sql`, `0006_fortune_calendar.sql`)이라 타입은 `string` 이다. 구간이 있을 때 `parseIsoWithOffset` 가 던지는 행(오프셋 없는 값)은 조용히 빼지 않고 던져서 호출자가 보게 한다.
- A4: 구간 경계는 `+09:00` 고정 문자열로 셈한다. 시작은 `parseIsoWithOffset(firstDay + "T00:00:00+09:00")` 이고 끝은 시작에 `days * 24 * 60 * 60 * 1000` ms 를 더한 값이다(KST 는 서머타임이 없다). 실행기 `TZ` 를 읽는 `getHours`·`new Date("YYYY-MM-DD")` 류를 쓰지 않는다. 없는 날짜(`2026-02-30`)는 `parseIsoWithOffset` 가 `IsoOffsetError` 로 던지는 대로 둔다.
- A5: `ninetyDayWindowOf(at)` 은 `new Date(at.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)` 을 `firstDay` 로 내고 `days` 는 90 이다(`toISOString` 은 UTC 라 `TZ` 와 무관하다).
- A6: `parseLaunchChecklist` 는 표 행의 첫 칸을 읽을 때 지난 판 이름 `스위치 끈 코드 배포` 를 `판매 스위치 끈 코드 배포` 로 바꾼 뒤 항목 이름 검사와 중복 검사(첫 행 우선)를 한다. 중복은 바꾼 이름 기준으로 본다.
- A7: 체크리스트 고침과 코드 고침을 한 task 에 둔 까닭은 `launch-checklist.test.ts` 가 실제 `deploy-checklist.md` 를 읽기 때문이다(task N절). batch 2 에 ts·시험·md 를 함께 둔다. 이 task 는 UI 를 바꾸지 않는다(비-UI).
- A8: 문서에는 task ID 대신 풀어 쓴다. 7절 `global-en-clauses.json` 줄에는 「결제 통화 그대로 환불 문장을 바꾸는 작업이 머지된 뒤의 커밋에서 검수한다」를 덧붙인다. 결제 통화 문장이 바뀌기 때문이다.

## 2. 영향 파일

모두 Read 로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/purchases/count-by-channel.ts` | 수정 | `window` 인자를 쓰고 `paid_at` 을 읽어 `paidAt` 에 저장값 그대로 싣는다. 구간 안 행만 남겨 `count`·`refunded` 를 센다. `void window` 와 `paidAt: ""` 스텁을 지운다 | read |
| `apps/web/server/purchases/__tests__/count-by-channel.test.ts` | 수정 | 구간 경계(첫날 00:00 KST 포함, 끝 자정 제외, Z 표기 행, 오프셋 표기 행)와 `paidAt` 저장값 그대로와 구간 밖 행 제외 뒤 `count`·`refunded` 시험을 더한다. 기존 4건은 유지 | read |
| `scripts/ops/count-purchases-by-channel.mjs` | 수정 | TS 사본이다. SQL 에 `paid_at` 추가. `--first-day`·`--days` 인자와 같은 걸러내기. 행 줄 `<id> <currency> <amountMajor> <paidAt>`. JSON 에 `paidAt` 저장값. `parseArgs` 를 export 한다 | read |
| `scripts/ops/count-purchases-by-channel.test.mjs` | 수정 | `paidAt: ""` 기대와 행 줄 기대를 저장값으로 고친다. 인자 해석(V3)·구간·사용법 오류 시험을 더한다. TS 함수와 JSON 일치 시험은 유지 | read |
| `apps/web/scripts/lib/launch-checklist.ts` | 수정 | 열 항목·상수·`EXIMBAY_OPEN_PREREQUISITES`·`checkLaunchReadiness`·`eximbayOpenedAtOf`·`ninetyDayWindowOf`·지난 판 이름 매핑. `checkOverseasSalesReadiness`·`REQUIRED_BEFORE_*` 삭제 | read |
| `apps/web/scripts/lib/launch-checklist.test.ts` | 수정 | 새 항목 기준으로 다시 쓴다(3절 batch 2). `checkOverseasSalesReadiness` 시험 삭제 | read |
| `.planning/epics/global-launch/deploy-checklist.md` | 수정(전면) | ADR-0015 6절 열 항목 표. 2절 순서 0~6·90일·롤백. 배포 전 확인. 90일 셈. 모델 검수 대상. 지난 판 기록 절 | read |

**손대지 말 것**:

- `integration_test/acceptance/global-launch/launch-checklist.test.ts`·`ninety-day-window.test.ts`·`count-by-channel.test.ts` 는 QA 소유라 읽기만 한다.
- `apps/web/server/time.ts` 의 `parseIsoWithOffset` 는 다른 시각 비교가 쓴다. import 만 하고 고치지 않는다.
- `scripts/smoke.mjs`(6절 인자 꼴은 바뀌지 않았다)와 환불 스크립트(`refund*.mjs`).
- TC-global-launch-018 이 보는 창 없는 셈 결과. 창이 없으면 지금과 같은 행·같은 순서·같은 `count`/`refunded` 여야 한다.
- 체크리스트의 `확인됨`·시각 값은 운영자가 채운다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 채널별 결제 건수를 KST 구간으로 세고 운영 스크립트가 `--first-day`·`--days` 를 받는다 | `apps/web/server/purchases/count-by-channel.ts`, `apps/web/server/purchases/__tests__/count-by-channel.test.ts`, `scripts/ops/count-purchases-by-channel.mjs`, `scripts/ops/count-purchases-by-channel.test.mjs` | 시험 파일 둘이 경계값·null 빈값 판정을 받는다. `apps/web/server/purchases/__tests__/count-by-channel.test.ts` 와 `scripts/ops/count-purchases-by-channel.test.mjs` 를 각각 `gate_verify.sh --base origin/epic/global-launch --only <파일>` 로 돌린다. 인수 `corepack pnpm test integration_test/acceptance/global-launch/count-by-channel.test.ts`(TC-018)도 green |
| 2 | 배포 체크리스트와 준비 판정을 엑심베이 결제 열기 기준으로 바꾸고 `ninetyDayWindowOf` 를 채운다 | `apps/web/scripts/lib/launch-checklist.ts`, `apps/web/scripts/lib/launch-checklist.test.ts`, `.planning/epics/global-launch/deploy-checklist.md` | 시험 파일 `apps/web/scripts/lib/launch-checklist.test.ts` 가 열 순서·판정 순서·시각 경계를 받는다. `--only apps/web/scripts/lib/launch-checklist.test.ts` 다음에 `corepack pnpm test integration_test/acceptance/global-launch`(TC-007·054·018 green)를 돌린다. 마지막으로 `gate_verify.sh --base origin/epic/global-launch` 전체 |

### Batch 1 작업 내용

`count-by-channel.ts`:

1. `ChannelRow` 에 `paid_at: string` 을 더한다. SQL 은 `select id, currency, amount, paid_at, refunded_at from purchases where settled = 1 and pay_channel = ?1 order by julianday(paid_at), id` 한 문장이다(D3).
2. `window` 가 있으면 `[startMs, endMs)` 를 셈하고(A4) 행마다 `parseIsoWithOffset(row.paid_at).getTime()` 이 `startMs <= t < endMs` 인 행만 남긴다. 없으면 모든 행을 쓴다.
3. `count`·`refunded`·`purchases` 모두 남긴 행으로 센다. `purchases[].paidAt` 은 `row.paid_at` 그대로다(변환하지 않는다).
4. `parseIsoWithOffset` 는 `@/server/time` 에서 import 한다. `window` 인자 설명 주석은 한국어로 고친다.

`count-purchases-by-channel.mjs`:

1. 머리말의 사용법과 출력 줄(`<결제 아이디> <통화> <주 단위 금액> <결제 시각>`, JSON 의 `paidAt`)을 고치고 `--first-day <YYYY-MM-DD> --days <N>` 설명을 더한다. 둘은 함께 줘야 한다.
2. `countSql` 에 `paid_at` 을 더한다. 정렬은 TS 와 같게 둔다.
3. `parseArgs` 를 export 한다. 반환 `args` 에 `window: { firstDay, days } | null` 칸을 더한다. `--first-day` 는 `^\d{4}-\d{2}-\d{2}$` 꼴이고 실제 있는 날짜여야 한다(UTC 로 `Date.UTC` 왕복해 같은 년월일인지 본다). `--days` 는 `^[1-9]\d*$` 인 양의 정수이고 숫자로 바꿔 담는다. 둘 중 하나만 주거나 형식이 틀리면 `{ ok: false, message }` 를 내고 `main` 은 `EXIT.USAGE` 로 끝나며 D1 을 읽지 않는다. 값이 없거나 `--` 로 시작하는 경우는 기존 `--channel` 과 같은 메시지 꼴을 쓴다.
4. 걸러내기는 TS 본의 사본이다. `.mjs` 가 TS 를 import 하지 못하므로 `parseIsoWithOffset` 의 최소 사본을 쓴다. 정규식으로 `Z` 또는 `±hh:mm` 오프셋이 반드시 있는 꼴만 받고 `Date.parse` 로 읽는다. 오프셋이 없으면 던지고 `main` 이 `D1 조회에 실패했다` 와 같은 줄 꼴로 끝내 종료 코드가 0 이 아니게 한다. 구간 경계는 `+09:00` 고정 문자열이다(A4). 머리말의 "옮긴 사본이다" 문장에 시각 읽기를 덧붙인다.
5. 행 줄은 `${id} ${currency} ${amountMajor} ${paidAt}` 이고 JSON 은 저장된 `paidAt` 을 싣는다.

`count-purchases-by-channel.test.mjs`: 기존 `paidAt: ""` 기대를 `PAID_AT`·`2026-11-02T02:00:00.000Z` 로 바꾸고 행 줄 기대를 네 칸으로 고친다. 더하는 시험은 다섯이다.

- 인자 해석. `["--channel","eximbay","--remote","--first-day","2026-11-20","--days","90"]` 에서 `args.window` 가 `{ firstDay: "2026-11-20", days: 90 }` 이고 창 인자가 없으면 `window` 가 null 이다.
- 사용법 오류 표. `--first-day` 만 준 경우, `--days` 만 준 경우, `--days 0`·`--days 9.5`·`--days abc`, `--first-day 2026-13-01`·`2026-11-2` 가 D1 을 읽지 않고 `exitCode` 가 0 이 아니다.
- 구간 안 행만 센 출력. 첫날 00:00 KST 행은 포함하고 끝 자정 행은 뺀다.
- 오프셋 없는 `paid_at` 행이 있으면 종료 코드가 0 이 아니다.
- TS 함수 `countConfirmedByChannel(db, "eximbay", { firstDay, days })` 와 끝 JSON 의 일치(창 있는 경우 한 건 더).

### Batch 2 작업 내용

`launch-checklist.ts`:

1. `GlobalLaunchChecklistItem` 과 `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 를 ADR-0015 6절 열 항목(`context/TASK-15.md` 2절)의 순서로 둔다. 영어판 켜기 배포, 이관 적용, 판매 스위치 끈 코드 배포, 검증 배포 확인, 엑심베이 가맹 승인과 운영 채널 키, 모델 검수, 운영자 훑어봄, 공통 영어 약관 운영자 확인, 엑심베이 결제 열기, 90일 해외 결제 건수다.
2. `EXIMBAY_OPEN_PREREQUISITES` 는 위 열 가운데 `이관 적용` 부터 `공통 영어 약관 운영자 확인` 까지 일곱이고 이 순서다. `영어판 켜기 배포` 는 들지 않는다.
3. `LEGACY_ITEM_NAMES`(`스위치 끈 코드 배포` → `판매 스위치 끈 코드 배포`)로 `parseLaunchChecklist` 의 첫 칸을 바꾼다(A6). 근거 칸 `|` 규약 주석은 그대로 둔다.
4. `checkLaunchReadiness(items, eximbayOpenedAt)` 는 `EXIMBAY_OPEN_PREREQUISITES` 일곱을 본다. 판정 규칙은 지금 `readinessOf` 와 같다. 확인됨이고 시각이 `<` 인 항목만 통과하며 `blocking` 은 상수 순서다. `해당 없음` 은 통과로 세지 않는다. `readinessOf` 를 합쳐도 된다.
5. `eximbayOpenedAtOf(items)` 는 `엑심베이 결제 열기` 항목이 `확인됨` 이고 `confirmedAt` 이 있을 때 그 `Date` 를 내고 아니면 null 이다.
6. `ninetyDayWindowOf` 는 A5 식이다. 머리 주석의 2026-11-01 이니시스 설명과 "스텁" 주석을 지우고 ADR-0015 6절 기준 한 단락으로 바꾼다. `checkOverseasSalesReadiness`·`REQUIRED_BEFORE_LAUNCH`·`REQUIRED_BEFORE_OVERSEAS_SALES` 를 지운다(D1). 지우기 전에 `git grep checkOverseasSalesReadiness` 로 다른 호출처가 없음을 한 번 더 확인한다.

`launch-checklist.test.ts`(다시 쓴다):

- 실제 `deploy-checklist.md`. 이름 열이 `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 와 같고 열 개다. `영어판 켜기 배포` 밖의 행은 `미확인` 이면 시각이 null 이고 `확인됨` 이면 시각이 있다고만 단언한다. 운영자가 표를 채워 간 뒤에도 깨지지 않게 하려는 것이다. 초기 상태에서 아홉이 모두 `미확인` 인지는 문서 작성 때 직접 확인한다.
- 같은 실제 파일에서 device_manual TC ID 를 행별로 본다. `검증 배포 확인` 근거에 012·039·043·051, `엑심베이 결제 열기` 근거에 008, `90일 해외 결제 건수` 근거에 044 가 든다. `검증 배포 확인` 근거에는 `포트원 콘솔`·`US$1.99`·`eu_uk_payment_window_opened=0` 도 든다.
- 상수. `EXIMBAY_OPEN_PREREQUISITES` 가 일곱이고 `영어판 켜기 배포` 를 담지 않으며 열 항목 순서의 부분열이다.
- `parseLaunchChecklist`. 기존 세 시험을 새 인덱스로 고친다. 지난 판 이름 행이 `판매 스위치 끈 코드 배포` 로 읽히는 시험을 더한다.
- `checkLaunchReadiness`. 일곱이 모두 앞서 확인됨이면 `영어판 켜기 배포` 가 미확인이어도 ready 다. 같은 시각은 막는다(`08:59:59.999` 는 ready 이고 `09:00:00` 은 blocked). 미확인과 해당 없음은 상수 순서로 blocking 에 든다. 일곱 밖 항목이 목록에 없어도 ready 다.
- `eximbayOpenedAtOf`. 확인됨이면 그 시각이고 미확인이면 null 이다.
- `ninetyDayWindowOf`. `2026-11-20T09:00:00+09:00`·`2026-11-19T15:30:00Z`·`2026-11-20T14:59:59Z`·`2026-11-19T15:00:00Z` 는 `2026-11-20` 이고 `2026-11-19T14:59:59Z`(KST 11-19 23:59:59)는 `2026-11-19` 다. 모두 `days: 90` 이다.

`deploy-checklist.md` 구성. 절 순서와 표 칸은 아래 그대로 쓴다.

- 제목과 머리말. 제목은 「global-launch 엑심베이 결제 열기 배포 체크리스트」다. 운영자가 위에서 아래로 따라가며 2절 표를 채운다. `parseLaunchChecklist` 가 2절 표를 읽고 `checkLaunchReadiness` 가 엑심베이 결제를 열어도 되는지 판정한다. 해외 결제를 KG이니시스 해외카드로 받던 2026-11-01 판의 기록은 8절에 있다(D2).
- 1 쓰는 법. 지금 1절의 규칙(승인 뒤 운영 배포, 명령 실행 위치, 시각 형식, 상태 셋, `|` 금지, 비밀 금지, 시험 나라 헤더는 운영에서 안 읽힘)을 옮기고 판 설명만 바꾼다. 엑심베이 결제를 열어도 되는 때는 `이관 적용` 부터 `공통 영어 약관 운영자 확인` 까지 일곱이 모두 `확인됨` 이고 각 확인 시각이 6 의 배포 시각보다 앞설 때뿐이다. `영어판 켜기 배포` 는 지난 기록이라 문턱이 아니다. `엑심베이 결제 열기`·`90일 해외 결제 건수` 는 연 뒤에 채운다.
- 2 항목 표. 머리는 `| 항목 | 상태 | 확인 시각 | 근거 |` 이고 열 행이다. `영어판 켜기 배포` 행은 base 의 현재 행(`확인됨`, `2026-11-01T22:40:00+09:00`, 근거 전문)을 글자 그대로 옮긴다. 나머지 아홉은 `미확인`·빈 시각·근거 칸의 「적을 것: …」 안내로 쓴다. 근거 칸에 `|` 를 쓰지 않는다. 6절의 `|` 나열은 쉼표로 바꾼다. 안내 내용은 다음과 같다.
  - 이관 적용: 이관 파일 이름, 적용 시각, 적용 전 북마크, 원격 `pragma table_info` 로 확인한 열. 이미 적용했으면 다시 하지 않고 적용 시각과 근거만 적는다(8절의 0007 기록을 옮겨 쓸 수 있다)
  - 판매 스위치 끈 코드 배포: 배포 커밋 sha, 운영 환경 값(`GLOBAL_LAUNCH=on`, `ENABLED_LOCALES=ko,en`, `GLOBAL_SALES` 없음, `PORTONE_EXIMBAY_CHANNEL_KEY` 없음), 배포 뒤 a) 국내 결제 연기 테스트 b) 운영 en 결과 페이지의 결제 요소 수 0 c) 로케일 없는 첫 화면이 `en-US` 는 `/en` 이동이고 `ko-KR`·헤더 없음은 이동 없는 200 d) 운영 엑심베이 결제 확인 건수(`count-purchases-by-channel --channel eximbay --remote`). d 는 0 이어야 하며 0 이 아니면 6 으로 가지 않고 사람에게 알린다
  - 검증 배포 확인: 미리보기 주소, 커밋 sha, 환경 값(`GLOBAL_SALES=on`, `ALLOW_TEST_COUNTRY=1`, 테스트 채널 키, 운영 D1 이 아닌 DB). 서명 자리는 넷이다. TC-global-launch-012 는 해외 카드 선택지, 테스트 카드 결제, 결제창 금액 US$1.99, 포트원 콘솔에 잡힌 그 테스트 결제의 통화와 금액이다. TC-global-launch-039 는 접속 나라 US 의 en·ko 손님 취소와 결제 실패 뒤 실패 안내와 다시 결제다. TC-global-launch-043 은 `node scripts/smoke.mjs --base-url <미리보기 주소> --eu-uk` 끝 두 줄 `eu_uk_payment_window_opened=0`·`control_payment_elements_ok=true` 와 종료 코드 0 이다. TC-global-launch-051 은 시험 나라 헤더 `XX`·`T1` 의 en 결제 화면 US$1.99 와 손님 취소·결제 실패와 다시 결제다
  - 엑심베이 가맹 승인과 운영 채널 키: 승인 결과와 조건, 운영 Worker 시크릿 `PORTONE_EXIMBAY_CHANNEL_KEY` 등록 시각(키 값은 적지 않는다). 이 시각은 결제를 연 시각이 아니다. 거절이면 6 을 내지 않는다
  - 모델 검수: 검수한 대상 목록, 고친 내용 또는 고친 커밋, 검수 날짜, 검수한 커밋 sha
  - 운영자 훑어봄: 훑어본 화면 목록, 확인한 사람
  - 공통 영어 약관 운영자 확인: 준거법 문장, 다른 조항 번역, 개인정보처리방침 확인 결과
  - 엑심베이 결제 열기: 확인 시각 칸이 엑심베이 채널 결제를 연 시각(`eximbay_opened_at`)이다. 6 의 배포가 운영에 선 시각(배포 명령이 새 버전을 운영에 올렸다고 알린 시각)을 적는다. 근거는 배포 커밋 sha, 배포 전 확인(일곱 항목 확인됨, `ALLOW_TEST_COUNTRY` 없음, 운영 채널 키 등록, `GLOBAL_LAUNCH=on`·en 켜짐, 빌드와 Worker 의 `GLOBAL_SALES=on` 일치), `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n` 종료 코드, 배포 뒤 연기 테스트 결과, 운영 첫 엑심베이 결제의 포트원 콘솔 금액·통화(들어온 뒤)다. TC-global-launch-008 서명은 체크리스트 커밋 sha 와 엑심베이 결제를 연 시각이다
  - 90일 해외 결제 건수: 셈한 날(KST), 구간(`--first-day`·`--days 90`), `count-purchases-by-channel` 출력 건수, 포트원 콘솔 같은 기간 건수, 뺀 테스트 결제 id, 최종 건수. TC-global-launch-044 서명은 이 칸에 둔다
- 3 배포 순서. ADR-0015 2절 0~6 이다. 0 이미 한 일(영어판 켜기 배포, 문턱 아님). 1 이관 적용. 2 판매 스위치 끈 코드 배포(a~d). 3 검증 배포(`ALLOW_TEST_COUNTRY=1` 미리보기에서 a) `--eu-uk` b) 사람 확인을 하고 결과를 표에 적는다. 한 줄을 더한다. 「결제창 통화가 USD 가 아니면 ADR-0013 N절 상류 확인 요청으로 돌린다」). 4 가맹 승인과 운영 채널 키. 5 모델 검수·운영자 훑어봄·약관 운영자 확인. 6 엑심베이 결제 열기(배포 직전 확인 뒤 `GLOBAL_SALES=on` 빌드를 운영에 배포하고 배포가 선 시각을 `엑심베이 결제 열기` 칸에 적는다. 배포 뒤 운영 비파괴 연기 테스트로 운영자 접속(KR)의 ko 결과 원화 가격이 2 와 같은지, en 결과에 결제 버튼이 있는지 본다. 첫 엑심베이 결제가 들어오면 콘솔 금액·통화(USD 1.99)를 같은 칸 근거에 적되 6 을 막지 않는다).
- 4 배포 전 확인. 2 의 코드 배포 전 확인(운영 빌드와 Worker 의 `ENABLED_LOCALES=ko,en`, `GLOBAL_SALES` 없음, `PORTONE_EXIMBAY_CHANNEL_KEY` 없음)과 6 의 배포 전 확인을 둔다. 6 의 확인은 일곱 항목 확인됨과 확인 시각이 지금보다 앞섬, 운영 환경에 `ALLOW_TEST_COUNTRY` 없음, 운영 채널 키 등록, `GLOBAL_LAUNCH=on` 과 `ENABLED_LOCALES` 의 en, `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n` 종료 코드 0, 빌드 환경과 Worker 환경의 `GLOBAL_SALES=on` 이 같은지다. 하나라도 아니면 내지 않는다.
- 5 롤백. `GLOBAL_SALES` 를 뺀 빌드를 다시 낸다. 판매가 2 의 상태로 돌아가고 영어 화면·첫 진입·공통 영어 약관은 그대로다. 운영 채널 키 시크릿은 지우지 않는다. 다시 열 때는 6 을 다시 밟고 `엑심베이 결제 열기` 근거 끝에 다시 연 시각을 따로 적는다. 90일 셈의 첫날은 처음 연 날 그대로다. 이관 칸은 지우지 않는다.
- 6 90일 셈. `엑심베이 결제 열기` 시각의 KST 날짜를 1일로 쳐서 90일째 날이 끝난 뒤 `node scripts/ops/count-purchases-by-channel.mjs --channel eximbay --remote --first-day <날짜> --days 90` 을 돌린다(필요하면 `--env <이름>`). 출력 건수를 포트원 콘솔의 같은 기간 엑심베이 채널 결제 내역과 견주고 운영자가 낸 테스트 결제를 뺀 최종 건수를 `90일 해외 결제 건수` 칸에 적는다. 영어판을 켠 2026-11-01 은 이 셈의 첫날이 아니다.
- 7 모델 검수 대상. 지금 7절 목록을 유지한다. `global-en-clauses.json` 줄에 「결제 통화 문장이 바뀌어 검수는 결제 통화 그대로 환불 문장을 바꾸는 작업이 머지된 뒤의 커밋에서 한다」를 덧붙인다.
- 8 지난 판 기록(2026-11-01 이니시스 해외카드 판). 표 밖 글머리만 쓴다(`|` 로 시작하는 줄 금지). base 의 이관 적용(0007, 2026-10-31T19:11:40+09:00, 북마크 `000000d9-00000000-00005115-fa3b86de8e1e10396ebb352fdc0ba1fd`, 네 열), 스위치 끈 코드 배포(2026-10-31T19:14:07+09:00, 버전·롤백 지점·smoke 결과), 검증 배포 확인(2026-11-01T21:25:51+09:00 과 11-02 보충), 모델 검수(PR #264, 검수 커밋 `e3a52ef`), 운영자 훑어봄, 공통 영어 약관 운영자 확인의 기록을 글자 그대로 옮긴다. 그때의 이니시스 특약 승인·해외 결제 켜기 배포·`amount = 2900` 셈법이 이 판에 해당하지 않음을 한 줄로 밝힌다. 글머리에서도 `|` 는 쓰지 않는다. 옮기기 전에 `deploy-checklist.md` 의 현재 행을 다시 읽어 누락을 막는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | integration | `corepack pnpm test integration_test/acceptance/global-launch`. TC-018 은 batch 1 끝에서 TC-007·054 는 batch 2 끝에서 green | `corepack pnpm test integration_test/acceptance/global-launch` 에서 TC-global-launch-007·054 의 테스트가 모두 통과하고 TC-global-launch-018 도 통과한다. |
| V2 | 2 | unit | `apps/web/scripts/lib/launch-checklist.test.ts` 가 실제 `deploy-checklist.md` 의 열 항목 이름 순서와 영어판 켜기 배포 밖 미확인·시각 null 과 행별 TC ID 를 본다 | `corepack pnpm test apps/web/scripts/lib/launch-checklist.test.ts` 가 통과하고, 실제 `deploy-checklist.md` 에 `parseLaunchChecklist` 를 돌린 열 항목 이름이 ADR-0015 6절 순서와 같다(그 시험이 본다). <!-- style-exempt: task V 원문 인용 --> |
| V2 | 2 | static | `rg -n "포트원 콘솔" .planning/epics/global-launch/deploy-checklist.md` 가 `검증 배포 확인` 행을 내는지 본다. 같은 행의 TC-012·039·043·051 서명 자리는 단위 시험의 행별 단언이 같은 것을 보장한다 | `rg -n "포트원 콘솔" .planning/epics/global-launch/deploy-checklist.md` 가 `검증 배포 확인` 행을 내고 그 행의 TC-012·039·043·051 서명 자리가 2절과 맞는다(PR 본문에 행 앞뒤를 적는다). |
| V3 | 1 | unit | `scripts/ops/count-purchases-by-channel.test.mjs` 에서 `parseArgs` 가 `--first-day 2026-11-20 --days 90` 의 `window` 를 `{ firstDay: '2026-11-20', days: 90 }` 로 읽는다. `--first-day` 만 준 경우와 형식 오류는 `main` 이 `EXIT.USAGE` 로 끝나고 D1 을 읽지 않는다 | 세기 스크립트의 인자 해석 단위 시험이 `--first-day 2026-11-20 --days 90` 을 `{ firstDay: '2026-11-20', days: 90 }` 로 읽고 `--first-day` 만 준 경우 사용법 오류로 끝나는지 보고 통과한다(`corepack pnpm test --exclude '**/acceptance/**'` 에서 돈다). |
| V4 | 1, 2 | static | batch 끝마다 `gate_verify.sh --base origin/epic/global-launch`(CIC-0001 다섯 명령 순서)를 돌린다. 마지막에 `corepack pnpm test test/acceptance integration_test/acceptance` 를 base 와 견줘 새 실패가 0 인지 본다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 base 에 통과하던 테스트가 하나도 실패하지 않는다. <!-- style-exempt: task V 원문 인용 --> |

V4 의 CIC-0002 단서: 프로젝트 메모리에 적힌 대로 open-to-unlock brief 대조 시험 2건은 base 부터 red 라 회귀로 세지 않는다.

## 5. 리스크·트레이드오프

- 리스크: `.mjs` 의 시각 읽기 사본이 `parseIsoWithOffset` 와 어긋나 TS 와 CLI 의 구간 결과가 갈린다. 대응은 TS 함수와 끝 JSON 의 일치 시험을 창 있는 경우까지 더하는 것이다. 사본은 `Z`·`±hh:mm` 오프셋 필수만 받게 최소로 둔다.
- 리스크: 구간 판정이 SQL 이 아니라 읽은 뒤 JS 라 행이 많으면 느리다. 대응은 대상이 엑심베이 결제 확인 행(90일간 소량)이라는 점과 ADR-0013 이 이 방식을 정했다는 점이다. 저장 오프셋이 행마다 같다는 보장이 없어 문자열 비교를 쓰지 않는다.
- 리스크: `deploy-checklist.md` 를 다시 쓰다 앞 판 운영 기록이 사라진다. 대응은 8절에 옮기고 옮기기 전 현재 행을 다시 읽어 대조하는 것이다(D2). 표 밖 글머리라 파서가 읽지 않는다.
- 리스크: 근거 칸에 `|` 가 들어가면 파서가 칸을 잘못 읽는다. 대응은 단위 시험의 행별 TC ID 단언이 칸 밀림을 함께 잡는 것이다. 문서를 쓴 뒤 표 행마다 `|` 가 다섯 개인지 확인한다.
- 리스크: 지우는 `checkOverseasSalesReadiness` 와 바뀌는 항목 이름 타입이 다른 곳에서 쓰이면 typecheck 가 깨진다. 대응은 사용처를 `git grep` 으로 세어 보니 이 task 의 시험 하나와 인수 시험 셋뿐이라는 점과 batch 2 의 `corepack pnpm typecheck` 다.
- fan-in: graphify skip 사유는 worktree 라 graphify MCP 가 막혀 있어서다. 대신 `git grep` 으로 export 사용처를 셌다. `countConfirmedByChannel` 은 단위 시험·`.test.mjs`·인수 시험 둘(018·054)이 쓴다. 시그니처의 `window?` 는 이미 있어(스텁) 호환된다. 창이 없으면 결과가 지금과 같다(`paidAt` 만 `""` 에서 저장값으로 바뀐다). 사용처가 다섯 이하라 batch 분할 이상의 전략은 두지 않는다. caller 0 은 근거로 쓰지 않았다.
- 트레이드오프: `영어판 켜기 배포` 행을 base 글자 그대로 두면 그 근거에 `TC-global-launch-008 근거는 이 칸이다` 가 남는다. 새 TC-008 서명은 `엑심베이 결제 열기` 행이라 이 문장은 지난 기록으로 둔다. ADR-0015 2절 0 이 기록 그대로 두라고 했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 의 TC-018 쪽 충족 · integration `corepack pnpm test integration_test/acceptance/global-launch/count-by-channel.test.ts` 통과(TC-054 는 batch 2 끝에서 확인). V3 충족 · unit `scripts/ops/count-purchases-by-channel.test.mjs`. V4 batch 1 몫 · `gate_verify.sh --only` 부분 게이트 green(전체 게이트는 batch 2 끝에서) | skip: worktree 라 graphify MCP 가 막혀 있다. `countConfirmedByChannel` 시그니처는 그대로(`window?` 는 이미 있었다)이고 export 추가 없음. `.mjs` 는 `parseArgs` 만 새로 export. `git grep` 으로 센 사용처는 단위 시험·`.test.mjs`·인수 시험 둘로 다섯 이하 | 구간 끝 비교 `paidMs < endMs` 와 시작 비교 `startMs <= paidMs` 를 `startMs < paidMs && paidMs <= endMs` 로 뒤집어 TS·`.mjs` 둘에 임시로 넣었다. `gate_verify.sh --only` 가 red(5건 실패, TS 경계·`+09:00` 시험 포함). 원래대로 되돌린 뒤 green | 테스트: `apps/web/server/purchases/__tests__/count-by-channel.test.ts` ← V1 — 새 케이스 6개 / 경계값 4·단위 변환 0·판정 순서 0·null 빈값 2<br>테스트: `scripts/ops/count-purchases-by-channel.test.mjs` ← V3, V1 — 새 케이스 12개(사용법 오류 표 8줄 포함) / 경계값 8·단위 변환 0·판정 순서 0·null 빈값 4<br>테스트 이름: 제목 18개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration `corepack pnpm test integration_test/acceptance/global-launch` 에서 TC-007·054·018 통과(결과는 보고에 적는다). V2 충족 · unit `apps/web/scripts/lib/launch-checklist.test.ts` 가 실제 `deploy-checklist.md` 의 열 항목 이름 순서·영어판 켜기 배포 밖 미확인 시각 null·행별 TC ID 를 본다. V2 static 충족 · `grep -n "포트원 콘솔" .planning/epics/global-launch/deploy-checklist.md` 가 `검증 배포 확인` 행(2절 표)을 낸다. V4 batch 2 몫 · `gate_verify.sh --base origin/epic/global-launch` 전체 게이트 | skip: worktree 라 graphify MCP 가 막혀 있다. `checkOverseasSalesReadiness`·`REQUIRED_BEFORE_*` 삭제와 `GlobalLaunchChecklistItem` 이름 변경이 닿는 호출처는 `launch-checklist.test.ts` 하나뿐이다. `checkOverseasSalesReadiness` 는 apps·scripts·integration_test 디렉터리 검색에서 이 task 의 시험 외에 0건이다. `EXIMBAY_OPEN_PREREQUISITES`·`eximbayOpenedAtOf`·`ninetyDayWindowOf` 는 시그니처가 스텁과 같고 인수 시험 둘이 쓴다 | `checkLaunchReadiness` 의 `<` 를 `<=` 로, `ninetyDayWindowOf` 의 KST 9시간 더하기를 뺀 상태로 임시로 넣었다. `gate_verify.sh --only` 가 red(2건 실패, 같은 시각 경계 시험과 첫날 KST 변환 시험). 원래대로 되돌린 뒤 green | 테스트: `apps/web/scripts/lib/launch-checklist.test.ts` ← V2, V1 — 케이스 19개 / 경계값 1·단위 변환 2·판정 순서 5·null 빈값 11·화면 동작 0<br>테스트 이름: 제목 19개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 19개 = 케이스 19개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | 리뷰 권고 셋을 고쳤다. (1) `.mjs` 시각 읽기 사본이 `Date.parse` 에 맡기던 것을 TS `parseIsoWithOffset` 와 같은 범위·달력 검사로 바꿨다. (2) `parseLaunchChecklist` 가 앞 판 이름 행과 지금 이름 행이 함께 있으면 위치와 상관없이 지금 이름 행을 쓴다. (3) 사용법 오류 시험이 종료 코드 `EXIT.USAGE` 와 안내 줄까지 본다. 참고 둘: 오프셋 없는 값 주석을 "구간을 주면 그 채널의 어느 행이든" 으로 바로잡았고 7절 `global-en-clauses.json` 줄에 TASK-12 를 밝혔다. V 범위는 그대로 | skip: 위와 같다. 공개 시그니처 변화 없음 | 앞 판 이름 우선 시험은 고치기 전 코드(먼저 나온 행이 이김)에서 앞 판 행의 확인됨을 읽어 실패하는 모양이다(리뷰가 짚은 그 동작). 시각 범위 시험은 새 사본 위에서만 돌렸다 | 테스트: `apps/web/scripts/lib/launch-checklist.test.ts` ← V2 — 새 케이스 1개(앞 판 이름 행이 위에 있어도 지금 이름 행을 읽는다)<br>테스트: `scripts/ops/count-purchases-by-channel.test.mjs` ← V3, V1 — 새 케이스 4개(없는 날짜·24시·60분 오프셋에서 TS 함수와 함께 읽기 실패, `--first-day` 만 준 안내 줄), 사용법 오류 표 8줄은 `EXIT.USAGE` 와 사용법 줄 단언으로 강화 |

## N. Notes

- 인수 시험 TC-007 (e)는 지난 판 이름 매핑을 보고 (f)는 `엑심베이 결제 열기` 가 미확인일 때 `eximbayOpenedAtOf` 가 null 인지 본다. 둘 다 batch 2 구현을 직접 시험한다. TC-054 의 `ninetyDayWindowOf` 세 호출은 A5 식으로 모두 `2026-11-20`·`days 90` 이다.
- 이 task 는 UI 를 바꾸지 않아 시안 대조와 화면 확인이 없다.
- 법·결제 task 가 아니다(운영 절차 문서와 읽기 전용 셈).
