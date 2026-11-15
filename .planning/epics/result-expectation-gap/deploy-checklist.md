# result-expectation-gap 배포 체크리스트

운영자가 위에서 아래로 따라가며 칸을 채운다. ADR-0020 2절의 배포 순서·측정과 6절의 체크리스트 항목·칸·근거를 옮겼다. 꼴은 open-to-unlock 의 배포 체크리스트(`.planning/epics/open-to-unlock/deploy-checklist.md`)를 따른다. 그 문서와 payment-launch 체크리스트는 이 문서가 고치지 않는다. 이 문서의 칸은 모두 `미확인` 으로 시작하고 운영 값(시각·sha·금액·건수)은 빈칸이다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`)는 사용자 승인을 받은 뒤에 한다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. `node apps/web/scripts/ops/*.ts` 스크립트와 `git` 명령은 저장소 뿌리에서 실행한다.
- 시각은 초까지 적고 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-02T10:00:00+09:00`). 시각끼리 견줄 때는 오프셋을 `+09:00` 으로 맞춰 적은 뒤 글자 순서로 본다.
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다.
- 근거 칸에는 시각, sha, 수, 파일 이름, 헤더 값만 적는다. 접근 토큰과 비밀 값, 계정을 가리키는 값은 적지 않는다.
- 항목의 확인 시각 칸이 비어 있으면 다음 항목으로 가지 않는다. 2.1 부터 2.6 까지는 이 순서로만 한다.
- `cf:deploy` 는 그 명령을 부른 작업트리를 빌드해 올린다. 2.5 와 2.6 은 배포할 커밋을 체크아웃하고 `git status --porcelain` 이 아무것도 내지 않는 작업트리에서 한다.
- 커밋과 시각 이름이다. B 는 운영에 낼 빌드 커밋이다. D 는 2.6 의 배포가 운영에 선 시각이고 배포가 성공으로 끝난 시각이다. P 는 2.8 에서 정하는 실결제를 연 시각이다.
- epic root `epic/result-expectation-gap` 을 main 에 머지하는 PR 은 2.2 「영어 개인정보처리방침 열림」 의 상태가 `확인됨` 일 때만 연다. PR 설명에 2.2 의 확인 시각을 적는다. S5 뒤 머지 단계가 이 칸을 본다. main 에서 이 에픽 코드를 담은 빌드가 다른 배포로 먼저 나가면 반응 저장이 영어 처리방침 항목 없이 켜지기 때문이다(ADR-0020 2절 「대기 중의 상태」).
- 이관 번호와 스크립트 명령 꼴과 처리방침 개정일 자리는 다른 task 가 머지될 때 값이 바뀔 수 있다. 바뀌면 그 PR 이 이 문서의 해당 줄을 같은 꼴로 고친다.

## 2. 열 항목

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

### 2.2 영어 개인정보처리방침 열림

반응 저장과 처리방침 반응 기록 항목은 한 배포로 나간다. 영어 개인정보처리방침이 운영에 열리기 전에 그 배포를 내면 반응 저장이 `en` 항목 없이 켜진다. 그래서 이 항목이 `확인됨` 이 되기 전에는 epic root 를 main 에 머지하지 않고 2.6 의 운영 배포(D)도 내지 않는다(ADR-0020 2절 「영어 판을 기다리는 일」, Q-result-expectation-gap-28 답 「영어 판 열릴 때까지 대기」).

- 이 항목은 `해당 없음` 으로 두지 않는다. `확인됨` 아니면 `미확인` 이다.
- 영어 개인정보처리방침이 열리지 않았으면 운영 배포를 내지 않고 기다린다. 한국어 판만 먼저 내지 않는다.
- `PRIVACY_SLUG` 값은 `privacy` 다. 코드에 같은 이름의 상수는 없고 `apps/web/lib/legal.ts` 의 `LEGAL_SLUGS` 두 번째 값이다(TASK-0a 대응표).

```text
curl -sI https://crossfate.app/en/legal/privacy
```

- 출력 첫 줄(상태 줄)이 200 이어야 한다. 그 줄을 근거에 그대로 옮긴다.
- 같은 주소를 브라우저로 열어 공통 영어 판 `GLOBAL.en` 본문이 보이는지 보고 본 시각을 적는다.
- global-launch 체크리스트(`.planning/epics/global-launch/deploy-checklist.md`)의 「영어판 켜기 배포」 행 근거에 적힌 「영어판을 연 시각」(`english_launched_at`)을 옮겨 적는다. 그 시각이 2.6 의 D 보다 앞서야 한다. 그 행이 아직 `확인됨` 이 아니면 이 항목도 `미확인` 으로 둔다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 global-launch 체크리스트의 「영어판을 연 시각」 | |
| 근거 운영 `/en/legal/privacy` 응답 상태(200) | |
| 근거 `GLOBAL.en` 본문을 본 시각 | |

### 2.3 처리방침 반응 기록 항목 운영자 확인

운영자가 2.5 에서 정하는 빌드 B 를 로컬에서 띄우거나 개발 서버(`apps/web/wrangler.jsonc` 의 `env.dev`)에 올려 ko·en 처리방침 페이지를 연다. 처리방침 문구가 B 에 들어 있어야 그 문구를 볼 수 있으므로 B 가 정해진 뒤에 한다.

- 항목 제목과 수집 항목과 목적과 보유 문구가 UX-result-expectation-gap-04 3절 표의 ko·en 문구와 글자가 같은가.
- 놓은 자리가 맞는가. 한국 처리방침 ko 판은 4번 「결과 주소와 공개 범위」 뒤에 「5. 결과 반응 기록」으로 놓이고 「보유 기간과 파기」부터 뒤 조항 번호가 하나씩 밀린다(6~15번). 공통 영어 판(`GLOBAL.en`)도 4번 「Result addresses and who can see what」 뒤에 「5. Result reaction records」로 놓인다. 나머지 열한 판은 모두 draft 라 화면에 나가지 않는다. 판마다 보관·파기 조항 바로 앞에 놓으며 자리 표는 `apps/web/components/reactions/privacy-placement.ts` 의 `REACTION_PLACEMENT` 다. 판 JSON 의 조항 수가 표와 다르면 본문 끝에 놓인다.
- 「이전 판」 접힘과 「바뀌는 방침 미리 보기」 접힘 안에는 이 항목이 없는가.
- 개정일(`updatedAt`)과 지난 판 더하기가 맞는가. 약관 판 JSON 은 고치지 않는다. `apps/web/components/reactions/privacy-placement.ts` 의 `PRIVACY_REACTION_REVISED_AT` 에 날짜(`YYYY-MM-DD`)를 넣으면 화면이 처리방침 맨 위 판의 개정일을 그 날짜로 바꾸고 바꾸기 전 맨 위 판 글을 「YYYY년 M월 D일부터 적용한 방침」 제목으로 이전 판 맨 앞에 더한다. 값이 `null` 이면 개정일과 이전 판은 그대로다. 이전 판 접힘이 있는 한국어 판 처리방침에만 적용된다. 공통 영어 판 처리방침은 이전 판 접힘이 없어 개정일이 그대로 남는다. 영어 판 개정일을 어떻게 할지는 법무 검토 때 정한다.
- 넣는 날짜는 처리방침 맨 위 판의 적용일(지금 2026-11-06)보다 뒤여야 한다. 앞이면 아직 적용 전인 판이 이전 판으로 내려가 날짜 순서가 거꾸로 된다.

개정일은 순서가 맞물린다. D 는 배포가 끝나야 알 수 있는데 개정일은 배포할 코드 안에 들어 있어야 한다. 그래서 배포 전에 배포 예정일(KST)을 `PRIVACY_REACTION_REVISED_AT` 에 넣는 커밋을 B 에 담는다. 배포가 끝난 시각의 KST 날짜가 개정일과 다르면(자정을 넘긴 경우) 개정일만 고쳐 다시 내고 그 배포가 끝난 시각을 D 로 삼는다. 다시 내는 절차는 3절 운영 규칙을 따른다. 이 풀이는 task 명세의 "다시 내면 그 배포가 끝난 시각을 D 로" 에서 끌어낸 것이다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 확인한 ko·en 문구와 판마다 놓는 자리 | |
| 근거 개정일 처리(배포 예정일과 자정 넘김 여부) | |
| 근거 법무 검토 날짜와 결과(받았으면) | |
| TASK-7 자리 대조 | |

「TASK-7 자리 대조」 칸은 B 의 처리방침 화면이 위 자리·개정일 설명과 같은지 보고 채운다. 위 자리와 개정일 줄은 TASK-7 이 맞춰 고쳤다.

### 2.4 테스트 결제 금액 분포

운영 D1 읽기 전용 쿼리 한 문장이다. 테스트 결제 금액의 상한(`TEST_PAYMENT_MAX_AMOUNT.KRW`)이 실판매가와 겹치지 않는지 본다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select count(case when amount <= 999 then 1 end) as test_rows, min(case when amount > 999 then amount end) as min_real from purchases where product_id = 'luck-deep' and settled = 1"
```

- 운영 D1 `purchases` 에 `currency` 칸이 있으면 `where` 절 끝에 `and currency = 'KRW'` 을 더한다. 칸이 없으면 위 문장 그대로 쓴다. 운영에 칸이 있는지는 `pragma table_info(purchases)` 로 먼저 본다.
- 기준값은 `TEST_PAYMENT_MAX_AMOUNT.KRW`(999, Q-result-expectation-gap-29)다. 실판매가 1000원 구매는 테스트 결제가 아니다.
- 출력의 `test_rows` 가 amount 999 이하 건수이고 `min_real` 이 실판매가 최저값이다.
- 실판매가가 999 이하이거나 실판매가 미만이면서 999 를 넘는 테스트 결제가 있으면 `TEST_PAYMENT_MAX_AMOUNT.KRW` 를 먼저 고친다(ADR-0018 2절). 고치기 전에는 이 항목을 `확인됨` 으로 적지 않는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 `luck-deep` 결제 확인 구매 가운데 amount 999 이하 건수 | |
| 근거 실판매가 최저값 | |
| 근거 읽은 시각 | |

### 2.5 배포 빌드 확인

빌드 커밋 B 를 체크아웃한 깨끗한 작업트리에서 한다.

```text
git status --porcelain
git rev-parse HEAD
git fetch origin
git merge-base origin/main origin/epic/result-expectation-gap
node -p "require('./apps/web/server/results/__fixtures__/selection-base.json').baseCommit"
git log --format='%H %ad %s' -1 <baseCommit>
git log --format='%H %ad %s' -5 -- apps/web/server/results/__fixtures__/selection-base.json
git branch -r --contains <baseCommit>
```

- `git status --porcelain` 은 아무것도 내지 않아야 한다. `git rev-parse HEAD` 의 값이 B 다.
- 필수 CI 체크 `CIC-0001 local gates`(`cic-0001-local-gates`)가 B 에서 green 인지 PR 이나 커밋의 체크 목록에서 본다. `CIC-0002`(`cic-0002-acceptance`)는 필수가 아니다.
- `<baseCommit>` 자리에는 `node -p` 가 낸 값을 그대로 넣는다. `git log -1 <baseCommit>` 이 커밋 한 줄을 내야 한다. 오류가 나면 없는 커밋이라 이 항목을 `확인됨` 으로 적지 않는다.
- `git merge-base` 와 `node -p` 두 명령의 출력이 같아야 한다는 기준은 두 갈래 가운데 하나를 채우면 통과로 읽는다. (가) 두 출력이 같다. `baseCommit` 이 epic root 와 main 이 갈라진 커밋이라 골든 비교가 옛 선택 기준을 본다. (나) 두 출력이 다르면 `selection-base.json` 을 마지막으로 바꾼 커밋(`git log -5 -- …selection-base.json` 의 첫 줄)이 고르는 규칙을 바꾼 에픽이 골든을 다시 뽑은 커밋이어야 한다(ADR-0026 2.8 e2-e3-54-23, ADR-0029 2.9 epic-20261104). 그리고 `baseCommit` 이 그 에픽 머지 기록에 있어야 한다. `git branch -r --contains <baseCommit>` 에 그 에픽 가지(`origin/epic/<에픽>`)가 나오는지 보고 그 에픽을 main 에 들인 머지 커밋을 `git merge-base --is-ancestor <baseCommit> <그 머지 커밋>` 으로 확인한다(종료 코드 0). 둘 다 아니면 이 항목을 `확인됨` 으로 적지 않는다.
- (나) 는 이 에픽이 영어 처리방침 열림(2.2)을 기다리는 동안 다른 에픽이 골든을 다시 뽑고 main 에 먼저 들어간 경우다. 그 골든이 main 을 거쳐 B 에 들어오면 `baseCommit` 은 갈라진 main 커밋이 아니라 다시 뽑은 에픽의 커밋이다(ADR-0020 2절 배포 순서 2).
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
| 근거 `baseCommit` 출처((가) 갈라진 main 커밋 / (나) 다시 뽑은 에픽 이름과 그 머지 커밋) | |

### 2.6 화면 변경 운영 배포(D)

시작 조건은 2.1 부터 2.5 까지의 확인 시각이 모두 적혀 있는 것이다. 특히 2.2 「영어 개인정보처리방침 열림」 의 확인 시각이 적혀 있고 상태가 `확인됨` 이어야 한다. 2.2 에 옮긴 global-launch 체크리스트의 「영어판을 연 시각」 은 D 보다 앞서야 한다. 2.3 의 처리방침 문구 확인은 처리방침이 든 B 를 본 뒤여야 한다. 운영 배포는 사용자 승인을 받은 뒤에 한다.

B 를 체크아웃한 깨끗한 작업트리에서 아래를 위에서 아래로 돌린다. 앞의 확인이 통과하지 못하면 `cf:deploy` 를 하지 않는다.

```text
git status --porcelain
git rev-parse HEAD
corepack pnpm cf:deploy
npx wrangler deployments list
```

- `git rev-parse HEAD` 의 값이 2.5 의 B 와 같아야 한다.
- `cf:deploy` 가 성공으로 끝나면 곧바로 `npx wrangler deployments list` 를 돌려 생성 시각이 가장 늦은 항목을 읽는다. 항목 순서로 고르지 않는다. 그 항목의 생성 시각을 오프셋 `+09:00` 꼴로 옮긴 값이 D 다.
- D 가 정해지면 2.3 의 개정일 날짜(KST)와 같은지 본다. 다르면 2.3 의 자정 넘김 줄대로 한다.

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

### 2.7 배포 뒤 확인

D 뒤 1시간 안에 아래 셋을 모두 본다. 1시간 안에 못 하면 확인 시각에 늦어진 시각을 적고 상태를 `확인됨` 으로 적지 않는다.

```text
curl -sI https://crossfate.app/ko/result/<확인용 결과 id>
npx wrangler d1 execute crossfate-db --remote --command "select count(*) from result_reactions where result_id not in (select id from readings)"
```

- 결과 페이지 응답 헤더 `Cache-Control` 이 `private` 이고 `no-store` 를 포함해야 한다. 확인용 결과 id 는 운영자가 직접 만든 결과의 것을 쓴다. 헤더 줄 전체를 근거에 옮긴다.
- ko·en 처리방침(`/ko/legal/privacy`, `/en/legal/privacy`)을 브라우저로 열어 반응 기록 항목 제목이 있는지와 「이전 판」 접힘 밖에 있는지를 본다. ko·en 둘 다 항목이 있어야 `확인됨` 이다. 2.2 가 `확인됨` 이어야 D 를 내므로 이 확인에서 en 이 빠질 일은 없다.
- 결과 없는 반응 행 수는 0 이어야 한다. 0 이 아니면 결과 지우기가 반응을 함께 지우지 못한 것이므로 이 항목을 `확인됨` 으로 적지 않고 원인을 먼저 찾는다.
- D 뒤 운영에서 영어가 꺼지면(global-launch 롤백이나 `en` 을 빼는 배포) `en` 처리방침 항목도 함께 사라지는데 반응 저장은 켜진 채로 남는다. 운영자는 꺼진 시각과 PO 에게 알린 시각을 아래 표에 적는다. 이 에픽은 그때 반응 저장을 따로 끄지 않는다(ADR-0020 2절 「영어가 다시 꺼지는 경우」).

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 결과 페이지 `Cache-Control` 값 | |
| 근거 ko·en 처리방침 항목 있음 | |
| 근거 결과 없는 반응 행 수(0) | |
| 근거 D 뒤 운영에서 영어가 꺼진 시각 | |
| 근거 PO 에게 알린 시각 | |

### 2.8 실결제를 연 시각(P)

P 는 전환 대조에서 앞 기간의 시작이다. 근거는 둘 중 하나로 적는다.

- payment-launch 의 TASK-6 체크리스트에서 실결제를 연 줄과 그 줄의 시각. 그 task 의 2026-10-11 완료 기록(실카드 결제와 콘솔 취소)이 비테스트 결제인지 확인용 결제인지는 이 문서가 가르지 않는다. 운영자가 정한다.
- 첫 비테스트 결제 확인 행의 id 와 `paid_at`. 아래 쿼리로 읽는다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select id, paid_at from purchases where product_id = 'luck-deep' and settled = 1 and amount > 999 order by paid_at limit 1"
```

P 가 D 보다 늦거나 같으면 2.9 의 전환 대조를 하지 않는다. 그때는 2.9 를 `해당 없음` 으로 두고 이유를 이 항목 근거에 적는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 TASK-6 체크리스트 줄과 그 시각 | |
| 근거 첫 비테스트 결제 확인 행 id | |
| 근거 첫 비테스트 결제 `paid_at` | |
| P | |

### 2.9 전환 대조 측정

측정은 D + (D − P) 가 지난 뒤 같은 날 한다. 두 명령을 연달아 돌린다. 앞은 [P, D) 이고 뒤는 [D, D + (D − P)) 다. 시각은 `+09:00` 꼴로 넣는다.

```text
node apps/web/scripts/ops/conversion-rate.ts --from <P> --to <D> --remote
node apps/web/scripts/ops/conversion-rate.ts --from <D> --to <D + (D − P)> --remote
npx wrangler deployments list
```

- 출력 첫 줄의 기간이 넣은 값과 같은지 4절 대조 기록 표에 적는다.
- 각 출력에서 결과 수, 결제 확인 결과 수, 비율, `orphanPaid` 를 옮긴다.
- 두 실행의 종료 코드를 적는다. 0 이 아니면 이 항목을 `확인됨` 으로 적지 않는다.
- 뒤 비율에서 앞 비율을 뺀 값을 %p 로 소수 둘째 자리까지 적는다.
- 실판매가로 내고 환불하지 않은 운영 테스트 결제 수를 적는다. 운영자가 아는 테스트 결제 id 목록으로 센다(`amount > 999` 로 거르지 않는다). 0 이 아니면 서명 근거에 그 사실을 적는다(ADR-0018 3절 리스크).
- 뒤 기간 안에 다른 배포가 있었는지 `npx wrangler deployments list` 로 보고 있으면 그 커밋과 시각을 적는다.
- 비율이 null(결과 수 0)이면 상태를 `확인됨` 으로 적지 않는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 실행 시각 | |
| 근거 앞 출력 [P, D) 결과 수 / 결제 확인 결과 수 / 비율 / `orphanPaid` | |
| 근거 뒤 출력 [D, D + (D − P)) 결과 수 / 결제 확인 결과 수 / 비율 / `orphanPaid` | |
| 근거 앞 실행 종료 코드 | |
| 근거 뒤 실행 종료 코드 | |
| 근거 뒤 비율 − 앞 비율(%p) | |
| 근거 미환불 운영 테스트 결제 수(실판매가로 내고 환불하지 않은 건) | |
| 근거 뒤 기간 안 다른 배포의 커밋과 시각 | |

### 2.10 다시 묻기 기록

같은 지인들에게 D 뒤에 다시 묻고 숫자만 받는다. 이 문서는 판정을 적지 않는다. 뒤 수가 바꾸기 전 수보다 적은지(첫 질문)와 많은지(둘째 질문)는 서명하는 사람이 읽는다. 명령은 없다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 물은 날짜(D 뒤) | |
| 근거 물은 지인 수 | |
| 근거 "운세를 기대했는데 다른 것이 나왔다" 바꾸기 전 수 | |
| 근거 "운세를 기대했는데 다른 것이 나왔다" 바꾸기 뒤 수 | |
| 근거 "끝까지 읽기 쉽다" 바꾸기 전 수 | |
| 근거 "끝까지 읽기 쉽다" 바꾸기 뒤 수 | |
| 근거 바꾸기 전 수의 출처(two-pager 또는 elicitation-log) | |

## 3. 운영 규칙

### 3.1 롤백

- 이관은 되돌리지 않는다. 표를 지우지 않는다. 더한 표와 색인은 옛 코드와 함께 돈다.
- 2.6 의 배포 뒤에는 이전 판으로 롤백하지 않고 앞으로 고쳐 다시 낸다.
- 다시 내면 그 배포가 끝난 시각을 새 D 로 삼는다. 2.6 의 D 변경 이력 표에 한 줄을 더한다. 그리고 2.7 부터 2.9 까지를 새 D 로 다시 한다.

### 3.2 실패 관측

배포 뒤에는 서버 로그에서 아래를 센다. 이 저장소에는 로그 조회 명령을 적은 문서가 없어 `wrangler tail` 만 후보로 둔다. 실제 조회 방법은 운영자가 정해 이 줄에 적는다.

- `/api/result-reactions` 의 500(`store_failed`)과 403 과 400(`unknown_item`) 응답 수.
- 결과 페이지의 운세 요약 `short` 로그 수와 반응 항목이 3개 미만이라는 로그 수.

### 3.3 반응 집계(선택)

반응이 쌓인 뒤 항목별 수를 보고 싶을 때만 돌린다. 배포 판정에는 쓰지 않는다.

```text
node apps/web/scripts/ops/reaction-tally.ts --from <S> --to <E> --remote
```

## 4. 대조 기록

두 스크립트를 돌릴 때마다 넣은 기간과 출력 첫 줄의 기간을 견줘 한 줄씩 적는다.

| 실행 날짜 | 도구 | 넣은 기간 | 출력 첫 줄 기간 | 같은가 |
|---|---|---|---|---|
| | | | | |
