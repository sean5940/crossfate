# result-expectation-gap 배포 체크리스트

운영자가 위에서 아래로 따라가며 칸을 채운다. ADR-0020 2절의 배포 순서·측정과 6절의 체크리스트 항목·칸·근거를 옮겼다. 꼴은 open-to-unlock 의 배포 체크리스트(`.planning/epics/open-to-unlock/deploy-checklist.md`)를 따른다. 그 문서와 payment-launch 체크리스트는 이 문서가 고치지 않는다. 이 문서의 칸은 모두 `미확인` 으로 시작하고 운영 값(시각·sha·금액·건수)은 빈칸이다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`)는 사용자 승인을 받은 뒤에 한다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. `node apps/web/scripts/ops/*.ts` 스크립트와 `git` 명령은 저장소 뿌리에서 실행한다.
- 시각은 초까지 적고 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-02T10:00:00+09:00`). 시각끼리 견줄 때는 오프셋을 `+09:00` 으로 맞춰 적은 뒤 글자 순서로 본다.
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다.
- 근거 칸에는 시각, sha, 수, 파일 이름, 헤더 값만 적는다. 접근 토큰과 비밀 값, 계정을 가리키는 값은 적지 않는다.
- 항목의 확인 시각 칸이 비어 있으면 다음 항목으로 가지 않는다. 2.1 부터 2.5 까지는 이 순서로만 한다.
- `cf:deploy` 는 그 명령을 부른 작업트리를 빌드해 올린다. 2.4 와 2.5 는 배포할 커밋을 체크아웃하고 `git status --porcelain` 이 아무것도 내지 않는 작업트리에서 한다.
- 커밋과 시각 이름이다. B 는 운영에 낼 빌드 커밋이다. D 는 2.5 의 배포가 운영에 선 시각이고 배포가 성공으로 끝난 시각이다. P 는 2.7 에서 정하는 실결제를 연 시각이다.
- 이관 번호와 스크립트 명령 꼴과 처리방침 개정일 자리는 다른 task 가 머지될 때 값이 바뀔 수 있다. 바뀌면 그 PR 이 이 문서의 해당 줄을 같은 꼴로 고친다.

## 2. 아홉 항목

항목마다 칸은 상태, 확인 시각, 근거다. 근거 칸의 머리말은 ADR-0020 6절의 근거 목록 낱말을 그대로 쓴다.

### 2.1 이관 운영 적용

`apps/web/migrations/0008_result_reactions.sql` 이 `result_reactions` 표와 색인을 더한다. 기존 표는 바꾸지 않아 옛 코드와 함께 돌기 때문에 배포보다 먼저 적용한다. 이관 번호는 이 작업트리에서 `ls apps/web/migrations` 로 확인한 값이다. 머지 때 번호가 바뀌면 이 줄과 아래 명령 설명을 고친다.

```text
npx wrangler d1 migrations list crossfate-db --remote
npx wrangler d1 time-travel info crossfate-db
corepack pnpm d1:remote
npx wrangler d1 execute crossfate-db --remote --command "pragma table_info(result_reactions)"
npx wrangler d1 execute crossfate-db --remote --command "select count(*) from result_reactions"
```

- 첫 명령의 대기 목록이 이 이관 하나뿐인지 본다. 다른 이관이 함께 있으면 `d1:remote` 를 돌리지 말고 그 이관이 무엇인지 먼저 확인한다.
- 둘째 명령의 북마크는 따로 적어 둔다(되돌릴 때 쓴다).
- `pragma table_info` 가 칸 넷을 내고 `count(*)` 가 0 이어야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 이관 파일 이름 | |
| 근거 적용 시각 | |
| 근거 적용 뒤 `result_reactions` 행 수 | |

### 2.2 처리방침 반응 기록 항목 운영자 확인

운영자가 2.4 에서 정하는 빌드 B 를 로컬에서 띄우거나 개발 서버(`apps/web/wrangler.jsonc` 의 `env.dev`)에 올려 ko·en 처리방침 페이지를 연다. 처리방침 문구가 B 에 들어 있어야 그 문구를 볼 수 있으므로 B 가 정해진 뒤에 한다.

- 항목 제목과 수집 항목과 목적과 보유 문구가 UX-result-expectation-gap-04 3절 표의 ko·en 문구와 글자가 같은가.
- 놓은 자리가 맞는가. 한국 처리방침 ko 판은 4번 「결과 주소와 공개 범위」 뒤이고 5번 「보유 기간과 파기」 앞이다. 나머지 열한 판은 판마다 TASK-7 이 정한 위치를 적는다.
- 「이전 판」 접힘 안에는 이 항목이 없는가.
- 개정일(`updatedAt`)과 지난 판 더하기가 맞는가. ADR-0020 2절과 TASK-0a 조사 결과대로 `updatedAt` 을 D 의 KST 날짜로 바꾸고 지금 판 글을 `previous` 맨 앞에 더한다.

개정일은 순서가 맞물린다. D 는 배포가 끝나야 알 수 있는데 개정일은 배포할 코드 안에 들어 있어야 한다. 그래서 배포 전에 배포 예정일(KST)을 개정일로 넣는다. 배포가 끝난 시각의 KST 날짜가 개정일과 다르면(자정을 넘긴 경우) 개정일만 고쳐 다시 내고 그 배포가 끝난 시각을 D 로 삼는다. 다시 내는 절차는 3절 운영 규칙을 따른다. 이 풀이는 task 명세의 "다시 내면 그 배포가 끝난 시각을 D 로" 에서 끌어낸 것이다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 확인한 ko·en 문구와 판마다 놓는 자리 | |
| 근거 개정일 처리(배포 예정일과 자정 넘김 여부) | |
| 근거 법무 검토 날짜와 결과(받았으면) | |
| TASK-7 자리 대조 | |

「TASK-7 자리 대조」 칸은 TASK-7 이 머지된 뒤 채운다. 이 작업트리의 `apps/web/app/[locale]/legal/[slug]/page.tsx` 에는 반응 항목이 아직 없어 TASK-7 이 개정일을 넣는 자리가 위 설명과 같은지 확인하지 못했다. 다르면 위 개정일 줄을 TASK-7 의 자리에 맞게 고친다.

### 2.3 테스트 결제 금액 분포

운영 D1 읽기 전용 쿼리 한 문장이다. 테스트 결제 금액의 상한(`TEST_PAYMENT_MAX_AMOUNT.KRW`)이 실판매가와 겹치지 않는지 본다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select count(case when amount <= 1000 then 1 end) as test_rows, min(case when amount > 1000 then amount end) as min_real from purchases where product_id = 'luck-deep' and settled = 1"
```

- 운영 D1 `purchases` 에 `currency` 칸이 있으면 `where` 절 끝에 `and currency = 'KRW'` 을 더한다. 칸이 없으면 위 문장 그대로 쓴다. 운영에 칸이 있는지는 `pragma table_info(purchases)` 로 먼저 본다.
- 출력의 `test_rows` 가 amount 1000 이하 건수이고 `min_real` 이 실판매가 최저값이다.
- 1000 을 넘는 소액 테스트 결제가 있거나 실판매가가 1000 이하이면 `TEST_PAYMENT_MAX_AMOUNT.KRW` 를 먼저 고쳐야 한다(ADR-0018 2절). 고치기 전에는 이 항목을 `확인됨` 으로 적지 않는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 `luck-deep` 결제 확인 구매 가운데 amount 1000 이하 건수 | |
| 근거 실판매가 최저값 | |
| 근거 읽은 시각 | |

### 2.4 배포 빌드 확인

빌드 커밋 B 를 체크아웃한 깨끗한 작업트리에서 한다.

```text
git status --porcelain
git rev-parse HEAD
git fetch origin
git merge-base origin/main origin/epic/result-expectation-gap
node -p "require('./apps/web/server/results/__fixtures__/selection-base.json').baseCommit"
```

- `git status --porcelain` 은 아무것도 내지 않아야 한다. `git rev-parse HEAD` 의 값이 B 다.
- 필수 CI 체크 `CIC-0001 local gates`(`cic-0001-local-gates`)가 B 에서 green 인지 PR 이나 커밋의 체크 목록에서 본다. `CIC-0002`(`cic-0002-acceptance`)는 필수가 아니다.
- 마지막 두 명령의 출력이 같아야 한다. `selection-base.json` 의 `baseCommit` 이 epic root 와 main 이 갈라진 커밋이어야 골든 비교가 옛 선택 기준을 본다.
- epic root 가 main 에 머지된 뒤에는 `origin/epic/result-expectation-gap` 이름이 없을 수 있다. 그때는 머지 커밋의 첫 부모 쪽 갈래 지점을 쓴다. 그 명령 꼴은 머지 시점에 이 줄에 적는다.
- `selection-base.json` 은 TASK-1 이 만드는 파일이다. 그 파일이 B 에 없으면 이 항목을 `확인됨` 으로 적지 않는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 빌드 커밋 sha | |
| 근거 필수 CI 체크 결과 | |
| 근거 `baseCommit` 값 | |
| 근거 epic root 와 갈라진 main 커밋 | |

### 2.5 화면 변경 운영 배포(D)

시작 조건은 2.1 부터 2.4 까지의 확인 시각이 모두 적혀 있는 것이다. 2.2 의 처리방침 문구 확인은 처리방침이 든 B 를 본 뒤여야 한다. 운영 배포는 사용자 승인을 받은 뒤에 한다.

B 를 체크아웃한 깨끗한 작업트리에서 아래를 위에서 아래로 돌린다. 앞의 확인이 통과하지 못하면 `cf:deploy` 를 하지 않는다.

```text
git status --porcelain
git rev-parse HEAD
corepack pnpm cf:deploy
npx wrangler deployments list
```

- `git rev-parse HEAD` 의 값이 2.4 의 B 와 같아야 한다.
- `cf:deploy` 가 성공으로 끝나면 곧바로 `npx wrangler deployments list` 를 돌려 생성 시각이 가장 늦은 항목을 읽는다. 항목 순서로 고르지 않는다. 그 항목의 생성 시각을 오프셋 `+09:00` 꼴로 옮긴 값이 D 다.
- D 가 정해지면 2.2 의 개정일 날짜(KST)와 같은지 본다. 다르면 2.2 의 자정 넘김 줄대로 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 배포 커밋 sha | |
| 근거 운영 배포 기록에서 읽은 배포가 끝난 시각(= D) | |

D 를 다시 정할 때마다 한 줄을 더한다.

| 이전 D | 사유 | 새 D |
|---|---|---|
| | | |
