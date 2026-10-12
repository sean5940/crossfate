# open-to-unlock 열어보기 배포 체크리스트

운영자가 위에서 아래로 따라가며 칸을 채운다. ADR-0003 2절의 배포 순서와 6절 끝의 체크리스트 꼴을 옮겼다. payment-launch 의 운영 첫 실결제 체크리스트(`.planning/epics/payment-launch/tasks/TASK-6.md`)는 이미 끝났고 이 문서가 고치지 않는다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`)는 사용자 승인을 받은 뒤에 한다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. 스크립트 경로는 저장소 뿌리 기준이다.
- 시각은 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-02T10:00:00+09:00`).
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다.
- 접근 토큰과 비밀 값은 적지 않는다.
- 단계의 끝난 시각 칸이 비어 있으면 다음 단계로 가지 않는다.
- `cf:deploy` 는 그 명령을 부른 작업트리를 빌드해 올린다. (2)·(5) 는 배포할 커밋을 체크아웃하고 `git status --porcelain` 이 아무것도 내지 않는 작업트리에서 한다. 배포 sha 칸에는 그 작업트리의 `git rev-parse HEAD` 값을 적는다.
- 운영에 선 시각은 `cf:deploy` 가 성공으로 끝난 시각이다.

## 2. 배포 순서

(1) 에서 (5) 까지 이 순서로만 한다.

### (1) 운영 D1 에 마이그레이션 0005 적용

`apps/web/migrations/0005_open_step_columns.sql` 이 `purchases` 에 `opened_at`, `refund_claimed_at`, `refund_inquiry_at` 세 열을 더한다. 옛 코드는 새 열을 읽지 않아 그대로 돈다.

```text
npx wrangler d1 migrations list crossfate-db --remote
npx wrangler d1 time-travel info crossfate-db
corepack pnpm d1:remote
npx wrangler d1 execute crossfate-db --remote --command "pragma table_info(purchases)"
```

첫 명령의 대기 목록에 0005 가 있는지 본다. 0005 밖의 이관이 함께 있으면 `d1:remote` 를 돌리지 말고 그 이관이 무엇인지 먼저 확인한다.

| 칸 | 값 |
|---|---|
| time-travel 북마크 | |
| 새 열 세 개가 보였는가 | |
| 끝난 시각 | |

### (2) 약관 절만 담은 배포

배포할 커밋은 TASK-7 머지 커밋과 같거나 그 뒤이고 TASK-2·TASK-4 머지 커밋보다 앞인 main 커밋이다. 결과·궁합 페이지와 열어보기 route handler 는 아직 바뀌지 않은 채 약관 절만 운영에 선다. (4)·(5) 와 같은 배포에 넣지 않는다. 같은 배포면 약관이 운영에 서는 시각이 D 보다 늦어 AC-open-to-unlock-021 의 "배포 시각보다 늦지 않다" 를 어긴다.

```text
git status --porcelain
git rev-parse HEAD
git merge-base --is-ancestor <TASK-7 머지 sha> HEAD
git merge-base --is-ancestor <TASK-2 머지 sha> HEAD
git merge-base --is-ancestor <TASK-4 머지 sha> HEAD
corepack pnpm cf:deploy
```

`git status --porcelain` 은 아무것도 내지 않아야 하고 `git rev-parse HEAD` 의 값을 배포 sha 칸에 적는다. TASK-7 줄은 종료 코드 0 이고 TASK-2·TASK-4 줄은 1 이어야 한다. TASK-2 나 TASK-4 가 아직 머지되지 않았으면 그 줄은 돌리지 않고 종료 코드 칸에 `머지 전` 이라 적는다. 없는 sha 를 넣으면 1 이 아니라 128 로 끝난다.

(2) 와 (4) 는 같은 날 연달아 낸다. 그 사이 운영 약관은 아직 운영에 없는 열어보기 단계를 설명하기 때문이다(ADR-0003 2절). 배포 뒤 운영 도메인의 환불 정책 페이지(`/legal/refund`, ko)에서 `유료 리포트 열어보기와 환불` 절과 그 아래 세 문장을 확인한다(AC-open-to-unlock-020). 이 확인은 (4) 보다 먼저 끝낸다. 운영에 선 시각과 확인 결과는 3.3 에 적는다.

| 칸 | 값 |
|---|---|
| 배포 sha | |
| TASK-7·TASK-2·TASK-4 머지 sha | |
| TASK-7·TASK-2·TASK-4 줄의 종료 코드 | |
| 끝난 시각 | |

### (3) 지침 대조 완료와 보강안 준비 확인

명령은 없다. `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 가 채워졌는지 보고 3.1 과 3.2 를 적는다. 3.1 이 `확인됨` 이 아니거나 3.2 가 `확인됨` 도 `해당 없음` 도 아니면 (4) 로 가지 않는다. 열어보기 단계 운영 배포는 보강안이 갖춰질 때까지 미룬다.

| 칸 | 값 |
|---|---|
| 지침 대조 기록의 판정 (고지 요건 / 시험 사용 요건) | |
| 끝난 시각 | |

### (4) 배포 시각 D 를 정하고 열람 시각 채우기

시작 조건은 (1)·(2)·(3) 의 끝난 시각이 적혀 있고 3.1 이 `확인됨` 이고 3.2 가 `확인됨` 또는 `해당 없음` 이며 3.3 이 `확인됨` 인 것이다. 운영자가 지금 시각을 D 로 정해 3.4 의 `근거 1 배포 시각 D` 칸에 먼저 적은 뒤 명령에 넣는다. D 는 이 명령을 실행하기 직전의 시각이다. D 는 `+09:00` 이 붙은 초 단위 꼴(`2026-11-02T10:00:00+09:00`)로 적는다. 채우기 스크립트와 대조 도구가 배포 시각을 이 꼴로 다시 보여서 글자 그대로 견줄 수 있다.

```text
apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <D>
```

`.ts` 를 터미널에서 돌리는 방법은 구현 task(TASK-6)가 정한 대로 한다. 결제가 확인됐고(`settled = 1`) `paid_at` 이 D 보다 앞서며 `opened_at` 이 비어 있고 `product_id` 가 `luck-deep`·`match-deep` 인 행의 `opened_at` 에 D 가 들어간다. 테스트 결제와 실구매를 구분하지 않는다. 같은 D 로 다시 돌려도 더 바뀌는 행이 없다. 출력의 바꾼 행 수는 3.4 의 `근거 2` 칸에 적는다.

| 칸 | 값 |
|---|---|
| 출력의 배포 시각이 3.4 의 D 와 같은가 | |
| 종료 코드 | |
| 끝난 시각 | |

### (5) 열어보기 코드 배포

(4) 를 마친 같은 터미널에서 곧바로 한다. (4) 와 (5) 사이에는 옛 코드가 돌고 그 사이 옛 코드가 확인한 결제는 `paid_at` 이 D 뒤라 채워지지 않는다. 배포할 커밋은 TASK-2~6 이 모두 머지된 main 커밋이다.

시작 조건은 (4) 의 끝난 시각과 3.4 의 `근거 1`·`근거 2` 가 적혀 있는 것이다. (4) 를 빠뜨리고 (5) 를 내면 이미 본 결제가 열지 않은 것으로 남는다(ADR-0003 3절 리스크).

```text
git status --porcelain
git rev-parse HEAD
git merge-base --is-ancestor <TASK-N 머지 sha> HEAD
corepack pnpm cf:deploy
```

`git status --porcelain` 은 아무것도 내지 않아야 하고 `git rev-parse HEAD` 의 값을 배포 sha 칸에 적는다. 셋째 명령은 N 이 2·3·4·5·6 일 때 각각 종료 코드 0 이어야 한다. 운영에 선 시각은 3.4 의 `근거 3` 칸에 적는다.

| 칸 | 값 |
|---|---|
| 배포 sha | |
| TASK-2~6 머지 sha | |
| TASK-2~6 줄 다섯의 종료 코드 | |
| 끝난 시각 | |

## 3. 네 항목

항목마다 칸은 상태, 확인 시각, 근거 셋이다. 열어보기 단계 운영 배포의 근거는 네 칸으로 나눈다.

### 3.1 지침 대조 완료

근거는 지침 대조 기록의 위치와 대조 날짜다. 확인 시각은 D 보다 앞서야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 | `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 대조 날짜: |

### 3.2 대조 미충족 요건의 보강안 준비

고지 요건과 시험 사용 요건이 모두 충족이면 `해당 없음` 이다. 미충족이 있으면 근거에 그 요건을 메우는 CR 이나 새 에픽을 적고 그 보강안이 열어보기 단계와 함께 운영에 나갈 수 있음을 확인한 시각을 확인 시각에 적는다. 확인 시각은 D 보다 앞서야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 | |

### 3.3 개정 약관 운영 배포

근거는 (2) 의 배포 sha 와 AC-open-to-unlock-020 확인(운영 환불 정책 페이지의 절과 세 문장을 본 결과와 시각)이다. 확인 시각은 (2) 의 배포가 운영에 선 시각이고 D 보다 늦지 않아야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 | |

### 3.4 열어보기 단계 운영 배포

- 근거 네 칸을 모두 채우고 아래 조회를 마친 뒤에 `확인됨` 으로 적는다.
- 3.2 가 `확인됨` 도 `해당 없음` 도 아니면 이 항목을 `확인됨` 으로 적지 않는다.
- 확인 시각은 근거 네 칸을 모두 채운 시각이다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 배포 시각 D | |
| 근거 2 (4) 가 바꾼 행 수 | |
| 근거 3 (5) 가 운영에 선 시각 | |
| 근거 4 `paid_at` 이 D 와 근거 3 의 시각 사이이고 `opened_at` 이 빈 행 수 | |

근거 4 를 세는 읽기 전용 조회다. select 한 문장만 쓴다. `<D>` 와 `<근거 3>` 에는 위 칸의 값을 그대로 넣는다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select count(*) as gap_rows from purchases where settled = 1 and product_id in ('luck-deep', 'match-deep') and opened_at is null and julianday(paid_at) >= julianday('<D>') and julianday(paid_at) <= julianday('<근거 3>')"
```

구간은 양 끝을 포함한다. `paid_at` 이 D 와 같은 행은 (4) 의 채우기에 들지 않아 새 코드가 서기 전에 열람 시각 없이 남는다. 0 이 아니어도 수를 그대로 적는다. 이 문서는 그 행의 처리를 정하지 않는다.

이 조회는 (5) 가 운영에 선 직후에 돌리고 조회한 시각을 `근거 4` 칸에 함께 적는다. 새 코드가 선 뒤 구매자가 열어보기를 누르면 그 행의 열람 시각이 채워져 수가 줄어든다.

D 변경 이력이다. (4) 를 새 D' 로 다시 실행할 때마다 한 줄을 더한다.

| 이전 D | 이전 D 로 바꾼 행 수 | 새 D' | 사유 |
|---|---|---|---|
| | | | |

## 4. 운영 규칙

1. (5) 가 실패하거나 미뤄지면 (4) 를 새 D' 로 다시 실행하고 3.4 의 `근거 1 배포 시각 D` 를 D' 로, `근거 2` 를 D' 실행이 바꾼 행 수로 고친다. 옛 D 와 그때 바꾼 행 수는 D 변경 이력에 남긴다. D 와 D' 사이에 확인된 기록만 D' 로 채워지고 이미 D 로 채운 행은 바뀌지 않는다. (5) 가 한 번이라도 운영에 선 뒤에는 (4) 를 다시 실행하지 않는다. 새 코드가 선 뒤 확인된 결제가 열지 않았는데도 열람 시각을 받기 때문이다.
2. 롤백은 (2) 만 되돌린다. 마이그레이션 0005 가 더한 열은 지우지 않는다.
3. (5) 뒤에는 롤백하지 않고 앞으로 고친다. 운영 결제가 열려 있어 옛 코드로 돌아가면 D 뒤에 확인된 실구매에 열람 시각 없이 본문이 나간다(REQ-open-to-unlock-009).
4. (4) 가 채운 열람 시각은 어느 경우에도 지우지 않는다.
5. 매달 대조 도구 `apps/web/scripts/ops/unopened-rate.ts` 와 `apps/web/scripts/ops/refunded-after-open.ts` 의 `--deployed-at` 에는 3.4 에 마지막으로 적은 D 를 넣는다. `unopened-rate.ts` 의 `--measured-at` 에는 그 달 1일 00:00+09:00 을 넣는다(TC-open-to-unlock-032). 출력 첫 줄의 D 가 같은지 5절 표에 적는다. 다르면 그 출력을 쓰지 않는다.
6. 환불 스크립트 새 판(`scripts/ops/refund.mjs`, TASK-5)은 (1) 뒤에만 `--remote` 로 쓴다. 새 판이 읽고 쓰는 열이 (1) 전에는 운영 D1 에 없다. 새 판의 열람 판정은 ADR-0003 2절 5번대로 (5) 의 배포에 든다. (4) 전에는 D 전 결제의 열람 시각이 비어 있어 이미 본 결제도 열지 않은 결제로 읽힌다.

## 5. 매달 대조 기록

| 실행 날짜 | 도구 | 넣은 D | 넣은 측정 시각 | 출력 첫 줄의 D | 같은가 |
|---|---|---|---|---|---|
| | | | | | |
