# scripts-smoke-mjs-db-i2 배포 체크리스트

운영자가 위에서 아래로 따라가며 칸을 채운다. ADR-0038 2.7절의 배포 전 확인·순서·판정 기간 중·롤백·실패 관측을 옮겼다. 꼴은 앞 에픽 체크리스트(`.planning/epics/result-expectation-gap/deploy-checklist.md`)를 따른다. 1증분 체크리스트는 없다(1증분 release-report 의 `target` 이 `none` 이었다). 이 문서의 칸은 모두 `미확인` 으로 시작하고 운영 값(시각·sha·건수·실행 아이디)은 빈칸이다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`)는 사용자 승인을 받은 뒤에 한다. 이 증분은 이관이 없다. 운영 쓰기는 2.6 의 `--apply`·`--remove` 뿐이다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. `node apps/web/scripts/ops/*.ts`, `node scripts/smoke.mjs` 와 `git` 명령은 저장소 뿌리에서 실행한다.
- 시각은 초까지 적고 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-16T10:00:00+09:00`).
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다.
- 근거 칸에는 시각, sha, 수, 파일 이름, 실행 아이디, 출력 줄만 적는다. 접근 토큰과 비밀 값, 계정을 가리키는 값은 적지 않는다. 표지 토큰 칸에는 「설정함」 과 설정한 시각만 적는다.
- 항목의 확인 시각 칸이 비어 있으면 다음 항목으로 가지 않는다. 2.1 부터 2.6 까지는 이 순서로만 한다.
- 시각과 D 이름이다. D 는 2.4 의 배포가 운영에 선 시각이고 배포가 성공으로 끝난 시각이다.
- `backfill-smoke-markers` 의 운영 쓰기는 한 `db.batch` 가 아니라 아이디 90개 이하마다 SQL 한 문장이다. 목록이 90개 이하면 한 문장이라 원자적이고 넘으면 문장 사이는 원자적이지 않지만 다시 돌려도 안전하다. 이 SQL 은 실물 D1 로 확인하지 못했다. 운영에 쓰기 전에 개발 서버(`--remote --env dev`)에서 한 번 돌려 보기를 권한다(필수는 아니다).
- 이 스크립트는 `--local` 또는 `--remote` 를 꼭 받는다. ADR-0038 6절 인자 목록에는 없지만 안 주면 운영 D1 에 닿을 길이 없어 더했다. 아래 명령에는 모두 `--remote` 를 붙였다.

## 2. 열 항목

항목마다 칸은 상태, 확인 시각, 근거다.

### 2.1 배포 전 확인 1: 1증분 운영 반영

1증분 release-report 는 `target: none` 이라 운영 반영을 적지 않았다. 운영에 표지 표가 있는지 먼저 본다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select count(*) from smoke_markers"
```

- 표가 있으면 명령이 행 수를 낸다. 표가 없으면 `no such table` 오류가 나고, 그때는 ADR-0031 2.7 의 순서 ①(이관 `0009`)과 ②(표지 토큰 시크릿 설정)를 먼저 하고 이 증분 코드와 함께 배포한다. 그 경우 판정 기간 시작은 이 증분 배포 시각이다.
- 1증분 코드가 운영에 나간 배포 시각을 `npx wrangler deployments list` 에서 읽어 적는다.
- 표지 토큰 시크릿은 값을 적지 않는다. 설정했으면 「설정함」 과 설정한 시각만 적는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 `smoke_markers` 표 유무와 행 수 | |
| 근거 1증분 코드가 운영에 나간 배포 시각 | |
| 근거 표지 토큰 시크릿(「설정함」 과 시각만) | |
| 근거 표가 없어 이관·시크릿을 먼저 했는가(했으면 시각) | |

### 2.2 배포 전 확인 2: 지난 4주 배포 수

```text
npx wrangler deployments list
```

- 배포 전 28일 동안의 운영 배포 수를 센다. 6번 미만이면 42일 안에 연기 테스트 실행 10번이 어려우니 PO 에게 알린다. 배포를 막지는 않는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 지난 28일 운영 배포 수 | |
| 근거 6번 미만일 때 PO 에게 알린 시각 | |

### 2.3 배포 전 확인 3: 배포 커밋의 시험 근거

배포할 커밋에서 아래가 모두 green 이어야 한다. CIC-0002 리포트나 같은 커밋 로컬 실행으로 본다.

- 필수 CI 체크 `CIC-0001 local gates`.
- 이 증분 자동 TC `AC-scripts-smoke-mjs-db-i2-001`~`008`.
- 1증분 TC `TC-scripts-smoke-mjs-db-001`~`008`.
- result-expectation-gap 전환 대조 TC `AC-result-expectation-gap-017`~`019`.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 배포 커밋 sha | |
| 근거 `CIC-0001` 결과 | |
| 근거 이 증분 AC-001~008 결과(리포트 이름 또는 로컬 명령) | |
| 근거 1증분 TC-001~008 결과 | |
| 근거 AC-result-expectation-gap-017~019 결과 | |

### 2.4 순서 ①: 코드 배포와 시각 D

시작 조건은 2.1 부터 2.3 까지의 확인 시각이 모두 적혀 있는 것이다. 운영 배포는 사용자 승인을 받은 뒤에 한다. 이관과 새 시크릿이 없다.

배포할 커밋을 체크아웃하고 `git status --porcelain` 이 아무것도 내지 않는 작업트리에서 한다.

```text
git status --porcelain
git rev-parse HEAD
corepack pnpm cf:deploy
npx wrangler deployments list
```

- `git rev-parse HEAD` 의 값이 2.3 의 배포 커밋 sha 와 같아야 한다.
- `cf:deploy` 가 성공으로 끝나면 곧바로 `npx wrangler deployments list` 를 돌려 생성 시각이 가장 늦은 항목을 읽는다. 그 시각을 `+09:00` 꼴로 옮긴 값이 D 다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 배포 커밋 sha | |
| 근거 운영 배포 기록에서 읽은 배포가 끝난 시각(= D) | |

### 2.5 순서 ②: 연기 테스트 「실행 1」

같은 배포의 연기 테스트를 표지 토큰을 둔 터미널에서 출력을 저장하며 돌린다.

```text
node scripts/smoke.mjs <운영 주소> | tee <파일>
node apps/web/scripts/ops/smoke-marker-check.ts --summary <파일> --remote
```

- 요약 줄이 없으면 시작 줄의 `startedAt` 과 터미널 끝 시각으로 `--window` 를 돌려 적는다. 같은 배포에서 돈 영어판 모드도 `--window` 로 센다.
- `smoke-marker-check` 의 정확한 인자 꼴은 TASK-2 가 정한 사용법 줄을 따른다. 이 문서의 위 줄은 자리표시다.
- 출력의 `smoke_run_checked` 줄을 근거에 옮긴다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 실행 아이디 | |
| 근거 연기 테스트 종료 코드 | |
| 근거 `smoke-marker-check` 종료 코드 | |
| 근거 `smoke_run_checked` 줄 | |
| 근거 `--window` 로 센 경우 창의 시작과 끝, 이용자 결과로 판단한 아이디 | |
| 근거 영어판 모드 `--window` 결과 | |

### 2.6 순서 ③: 과거분 후보·적용과 빼기

`--from` 은 `2026-10-17T00:00:00+09:00`, `--to` 는 2.4 의 D 다. 배포 시각 파일에는 이 기간의 운영 배포 시각을 한 줄에 하나씩 적는다(`npx wrangler deployments list` 에서 옮긴다).

```text
node apps/web/scripts/ops/backfill-smoke-markers.ts --from 2026-10-17T00:00:00+09:00 --to <D> --deploys <배포 시각 파일> --out <후보 목록 파일> --remote
node apps/web/scripts/ops/backfill-smoke-markers.ts --apply <후보 목록 파일> --remote
npx wrangler d1 execute crossfate-db --remote --command "select count(*) from smoke_markers where substr(run_id, 1, 9) = 'backfill-'"
node apps/web/scripts/ops/backfill-smoke-markers.ts --from 2026-10-17T00:00:00+09:00 --to <D> --deploys <배포 시각 파일> --remote
```

- 첫 명령은 후보를 내고 저장소에 쓰지 않는다. 후보 목록 파일의 아이디를 훑어 이용자 결과(결제 확인 구매가 딸린 결과 등)가 섞였는지 본다. 섞였으면 그 줄을 지우고 `--apply` 한다.
- `--apply` 전후로 셋째 명령의 `count(*)` 를 한 번씩 읽는다. 늘어난 수가 `--apply` 출력의 `added` 와 같아야 한다. 어긋나면 이 항목을 `확인됨` 으로 적지 않고 어댑터 SQL 을 먼저 본다.
- 넷째 명령은 같은 기간과 배포 시각 파일로 후보를 다시 내는 것이다. 이 출력의 `unmarked_result` 줄로 MET-scripts-smoke-mjs-db-i2-01 (가) 값을 센다.
- 잘못 단 아이디를 찾으면 그 아이디를 담은 목록으로 `node apps/web/scripts/ops/backfill-smoke-markers.ts --remove <목록 파일> --remote` 를 돌린다. `--remove` 는 `--apply`·`--from`·`--to`·`--deploys`·`--out` 과 섞으면 종료 코드 1 이다. 지운 목록을 아래 근거에 적는다.
- 종료 코드가 1 이면 출력의 `실패:` 줄을 근거에 옮기고 다음으로 가지 않는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 후보 출력의 후보 수와 `unmarked_result_summary` 줄 | |
| 근거 후보에서 뺀 아이디(이용자 결과로 판단한 것) | |
| 근거 `--apply` 실행 아이디와 `added` | |
| 근거 `--apply` 전·후 `backfill-` 표지 행 수와 증가분(= `added`) | |
| 근거 `--apply` 종료 코드 | |
| 근거 다시 낸 후보의 MET (가) 값(`unmarked_result` 줄 수와 창 안 수) | |
| 근거 `--remove` 한 아이디 목록과 `removed` 수(없으면 「없음」) | |

### 2.7 판정 기간 중: 「실행 N」 기록

운영 배포마다 2.5 를 한 번 하고 아래 표에 한 행씩 더한다. 시각 창으로 센 실행은 운영자가 이용자 결과로 판단한 아이디를 그 행에 함께 적는다.

- 판정 기간 동안 과거분 적용(2.6 의 `--apply`)은 하지 않는다.
- (나) 값은 판정 기간 끝에 `backfill-smoke-markers` 를 `--apply` 없이 판정 기간에 대고 돌려 읽는다.
- 한 실행이 표지 없는 결과를 3건 이상 남기면 원인을 고친 뒤 그 실행부터 다시 센다(hypothesis 3절 조기 중단).
- 과거분 표지에 이용자 결과를 찾으면 2.6 의 `--remove` 로 빼고 후보 기준을 다시 본다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 판정 기간 안 실행 횟수와 표지 없는 결과 3건 이상 실행의 유무 | |

| 실행 N | 실행 아이디 | 종료 코드 | `smoke_run_checked` 줄 | 시각 창으로 셌다면 이용자 결과로 판단한 아이디 | 근거 |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |

(나) 값을 읽은 기록이다.

| 칸 | 값 |
|---|---|
| 판정 기간 | |
| 근거 (나) 값을 읽은 명령 출력의 `unmarked_result_summary` 줄 | |
| 근거 읽은 시각 | |

### 2.8 롤백

- 코드를 되돌리면 결과 수 스크립트가 지금처럼 모두 세고 표지 점검·과거분 명령이 사라진다. 표와 표지 행은 그대로다(이 증분은 표를 바꾸지 않는다).
- 과거분 표지를 되돌리려면 2.6 에서 쓴 같은 목록으로 `--remove` 한다. 되돌린 뒤 같은 목록으로 `--apply` 하면 다시 생긴다.
- 이관은 없고 표를 지우지 않는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 롤백 여부(안 했으면 「안 함」) | |
| 근거 되돌린 코드 커밋과 시각 | |
| 근거 `--remove` 한 목록 파일과 `removed` 수 | |

### 2.9 실패 관측

배포 뒤 아래를 센다. 서버 로그 조회 방법은 운영자가 정해 근거에 적는다(`wrangler tail` 이 후보다).

- 연기 테스트 종료 코드 1(표지 누락·확인 실패·중단)과 2(토큰 없음), 표준 오류의 `smoke_run_aborted` 줄.
- `smoke-marker-check` 종료 코드 2.
- `backfill-smoke-markers` 종료 코드 1.
- 서버 로그의 `smoke_marker_rejected` 줄 수(`reason=token`·`reason=run_id` 따로).

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 연기 테스트 종료 코드 1·2 횟수와 `smoke_run_aborted` 줄 | |
| 근거 `smoke-marker-check` 종료 코드 2 횟수 | |
| 근거 `backfill-smoke-markers` 종료 코드 1 횟수와 `실패:` 줄 | |
| 근거 `smoke_marker_rejected` 줄 수(`reason=token` / `reason=run_id`) | |
| 근거 로그 조회 방법 | |

## 3. 대조 기록

두 스크립트를 돌릴 때마다 넣은 기간과 출력 첫 줄의 기간을 견줘 한 줄씩 적는다.

| 실행 날짜 | 도구 | 넣은 기간 | 출력 첫 줄 기간 | 같은가 |
|---|---|---|---|---|
| | | | | |
