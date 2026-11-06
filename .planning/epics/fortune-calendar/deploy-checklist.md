# fortune-calendar 배포 체크리스트

운영자가 위에서 아래로 따라가며 칸을 채운다. ADR-0008 2절의 배포 순서와 배포 체크리스트와 롤백을 옮겼다. 양식은 `.planning/epics/open-to-unlock/deploy-checklist.md` 를 따랐고 그 파일은 고치지 않는다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`, `secret put`)는 사용자 승인을 받은 뒤에 한다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. 스크립트 경로는 저장소 뿌리 기준이다.
- 시각은 초까지 오프셋이 붙은 ISO 8601 로 적는다(`2026-12-28T10:00:00+09:00`). 시각끼리 견줄 때는 오프셋을 `+09:00` 으로 맞춘 뒤 글자 순서로 본다.
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다.
- 접근 토큰과 비밀 값은 적지 않는다. 단계 이름(`week`, `year`, `group`)은 비밀이 아니라 적는다.
- `cf:deploy` 는 그 명령을 부른 작업트리를 빌드해 올리고 sha 를 남기지 않는다. 배포 커밋 sha 는 배포한 작업트리의 `git rev-parse HEAD` 를 사람이 적는다. 작업트리는 `git status --porcelain` 이 빈 출력이어야 한다.
- 커밋 이름이다. R 은 배포 직전에 운영에 서 있는 main 커밋이다. P0 는 R 위에 `d1.ts` 하나만 가져온 (0) 의 배포 커밋이다. H 는 단계 배포에 쓰는 그때의 main 머리 커밋이다.

## 2. 배포 순서

(0) 에서 (4) 까지 이 순서로만 한다. 각 단계의 끝난 시각 칸이 비어 있으면 다음 단계로 가지 않는다.

### (0) 기존 충돌 대상 SQL 을 고친 배포 (단계 표지 없음)

필요하다. TASK-0a 대응표 21행: `on conflict (product_id, target_id)` 는 `apps/web/lib/db/d1.ts` 의 `recordPurchase` 한 곳이다. 고친 커밋은 `57a6f2f0c4351544b50dfc5bc1300656f5b9f816` 이고 바꾼 파일은 `apps/web/lib/db/d1.ts` 하나다.

(0) 이 (1) 보다 먼저인 까닭: (1) 이 다시 만드는 `purchases` 에는 `(product_id, target_id)` 와 맞는 유일 제약이 없다. 고치지 않은 옛 코드는 이관 직후 luck-deep·match-deep 결제 확인에서 SQL 오류를 낸다.

epic root 가 main 에 머지되기 전이면 R 에서 가지를 따고 그 파일만 가져와 커밋 하나(P0)로 만든다.

#### 운영 배포 기록과 뿌리 R

뿌리 R 은 배포 직전 운영 main 커밋이다. 운영에 서 있는 커밋의 sha 를 자동으로 남기는 기록은 없다.

- `cf:deploy`(`apps/web/package.json`)는 sha·메시지·태그 인자를 붙이지 않는다.
- `apps/web/wrangler.jsonc` 에 버전 메타데이터 바인딩이 없다. 커밋 sha 를 Worker 에 넣는 코드도 없다.
- 배포는 CI 가 아니라 운영자가 로컬에서 부른다(`docs/architecture.md` 4.5).

그래서 R 은 사람이 배포 직전에 적는다.

1. 가장 나중에 `cf:deploy` 를 부른 때의 그 작업트리 HEAD sha 를 아래 표의 `R sha 와 출처` 에 적는다. 작업트리가 그 뒤 움직였으면 `git reflog --date=iso` 에서 그 배포 날짜의 HEAD 를 찾는다. 작업트리가 없으면 배포한 사람에게 sha 를 받는다.
2. 어느 작업트리나 누구에게서 어느 날짜·시각 배포의 sha 를 읽었는지를 같은 칸에 적는다.
3. R 을 정하지 못하면 내지 않고 멈춘다. 배포 시각이 가까운 main 커밋을 짐작해 R 로 적지 않는다.

운영에 다른 배포가 끼지 않았는지는 배포 목록으로 본다.

```text
npx wrangler deployments list
```

읽기 전용이다. 출력에서 생성 시각이 가장 늦은 항목을 고른다(출력의 항목 순서로 고르지 않는다). 그 항목이 R 을 낸 배포와 몇 분 안으로 맞아야 한다. 맞지 않으면 R 을 정하지 못한 것으로 보고 멈춘다.

R 이 main 에서 온 커밋인지 본다.

```text
git fetch origin
git merge-base --is-ancestor R origin/main
```

종료 코드 0 이어야 한다. 0 이 아니면 내지 않고 멈춘다.

#### 가지와 커밋

```text
git switch -c <가지 이름> R
git checkout 57a6f2f0c4351544b50dfc5bc1300656f5b9f816 -- apps/web/lib/db/d1.ts
git status --short
git commit -m "<메시지에 57a6f2f 전체 sha>"
```

다른 세션이 쓰는 체크아웃이면 `git worktree add -b <가지 이름> <작업트리 경로> R` 로 따로 만든 작업트리에서 한다(그때는 첫 줄을 건너뛴다). `git status --short` 가 `apps/web/lib/db/d1.ts` 밖의 경로를 내면 커밋하지 않고 멈춘다. `git cherry-pick` 은 쓰지 않는다. 커밋을 만든 뒤 머리가 P0 다.

#### 만든 뒤 빌드와 배포

P0 를 체크아웃한 깨끗한 작업트리에서 CIC-0001 의 다섯 명령을 같은 순서로 돌린다. 종료 코드가 모두 0 이어야 한다.

```text
corepack pnpm install --frozen-lockfile --prefer-offline
corepack pnpm test --exclude '**/acceptance/**'
corepack pnpm typecheck
corepack pnpm --filter @crossfate/web lint
corepack pnpm build
```

배포 전 확인 셋이다. 하나라도 통과하지 못하면 내지 않는다.

1. `npx wrangler deployments list` 가장 늦은 항목이 R 을 읽을 때와 같다.
2. `git merge-base --is-ancestor R P0` 종료 코드가 0 이다.
3. `git diff --name-only R P0` 가 `apps/web/lib/db/d1.ts` 하나뿐이다.

```text
git status --porcelain
git rev-parse HEAD
corepack pnpm cf:deploy
```

`FORTUNE_CALENDAR_PHASES` 는 이 배포에서 건드리지 않는다. 배포 직후 `npx wrangler deployments list` 의 가장 늦은 항목과 배포 끝 시각을 적는다. 운영의 luck-deep·match-deep 결제 확인이 이전처럼 도는지 서버 로그에서 본다.

| 칸 | 값 |
|---|---|
| R sha 와 출처 | `df24cbdf70fd53c4a95d51515eda58d0313391d1` — 2026-10-29 08:27 KST seo 배포 A 를 낸 작업트리 `~/Source/.sdlc/crossfate/.worktrees/wt-deploy-seo-a` 의 HEAD(origin/main 조상 확인). `deployments list` 가장 늦은 항목 2026-10-28T23:27:11Z 버전 `d8243f8f` 와 맞음 |
| P0 sha | `37161dbac3359c1e46fa511fab04df24fc3b463f`(가지 `deploy/fortune-calendar-p0`, R 과의 차이는 `apps/web/lib/db/d1.ts` 하나) |
| CIC-0001 다섯 명령 종료 코드 | install 0 · test 0(124파일 1471건) · typecheck 0 · lint 0 · build 0 |
| 끝난 시각 | 2026-10-29T13:52:21+09:00(버전 `62b7df02-8041-4065-8c50-a9eef8fbfe39`, 생성 2026-10-29T04:52:16Z). 운영 연기 테스트 84/85 로 배포 전과 같음(실패 1건은 배포 A 때부터 있던 결제창 단계 뒤 궁합 근거 줄) |

### (1) 이관 0006 운영 적용

`apps/web/migrations/0006_fortune_calendar.sql` 이 `purchases` 를 다시 만들고 칸과 표를 더한다. (0) 의 끝난 시각이 적혀 있어야 시작한다. 옛 코드는 새 칸과 표를 읽지 않고 luck-deep·match-deep 행의 유일성이 그대로라 그대로 돈다. AGENTS.md 배포 규칙의 순서에 적용 전후 행 수 조회를 끼웠다.

```text
npx wrangler d1 migrations list crossfate-db --remote
npx wrangler d1 time-travel info crossfate-db
npx wrangler d1 execute crossfate-db --remote --command "select count(*) from purchases"
npx wrangler d1 execute crossfate-db --remote --command "select product_id, count(*) from purchases group by product_id order by product_id"
corepack pnpm d1:remote
npx wrangler d1 execute crossfate-db --remote --command "pragma table_info(purchases)"
npx wrangler d1 execute crossfate-db --remote --command "select count(*) from purchases"
npx wrangler d1 execute crossfate-db --remote --command "select product_id, count(*) from purchases group by product_id order by product_id"
```

첫 명령의 대기 목록에 0006 이 있는지 본다. 0006 밖의 이관이 함께 있으면 `d1:remote` 를 돌리지 말고 그 이관이 무엇인지 먼저 확인한다. `pragma table_info` 에 `period_key` 와 `viewer_result_id` 가 보여야 한다. 적용 전후 전체 행 수와 상품별 행 수가 같아야 한다.

| 칸 | 값 |
|---|---|
| time-travel 북마크 | `000000d3-00000010-00005113-76c1f76872f9840f66a507b4695ee436`(2026-10-29T13:54:33+09:00) |
| 끝난 시각 | 2026-10-29T13:55:02+09:00(사용자 승인 뒤 적용. 대기 목록은 0006 하나) |

### (2) 이번 주 단계 (값 `week`)

시작 조건은 셋이다.

- 3.2 로또 대조가 `확인됨` 이다.
- `LOTTO_BANNED_PHRASES_KO`(`apps/web/server/fortune-calendar/lotto-copy.ts`)가 대조 기록의 금지 표현 목록과 같다.
- 그 배포 빌드에서 TC-fortune-calendar-083(`integration_test/acceptance/fortune-calendar/lotto-copy-ban.test.ts`)이 green 이다.

하나라도 아니면 내지 않는다(REQ-fortune-calendar-015). (1) 의 끝난 시각이 적혀 있어야 한다.

단계 하나를 여는 차례다. 올해와 그룹 단계도 같다.

1. 그때의 main 머리 H 를 체크아웃한 깨끗한 작업트리에서 `corepack pnpm cf:deploy`. 표지는 직전 값 그대로라 새 단계는 아직 닫혀 있다.
2. `npx wrangler secret put FORTUNE_CALENDAR_PHASES` 로 새 값을 프롬프트에 입력한다. 이 명령이 새 버전을 배포한다. 성공으로 끝난 시각이 그 단계의 배포가 끝난 시각이다.
3. `npx wrangler deployments list` 에서 생성 시각이 가장 늦은 항목을 적고 그 시각이 2 의 시각과 몇 분 안으로 맞는지 본다. 새 항목이 없으면 같은 H 로 `cf:deploy` 를 다시 돌리고 그 끝 시각을 쓴다.
4. 운영 `ko` 화면을 브라우저로 열어 새 단계 자리를 본다. 이번 주는 궁합 페이지 맨 앞 이번 주 영역이다. 보이지 않으면 값이 코드에 닿지 않은 것이라 `확인됨` 으로 적지 않고 엔지니어에게 넘긴다.

| 칸 | 값 |
|---|---|
| 끝난 시각 | 2026-10-29T14:25:22+09:00(H `e48bd4a` 를 14:25:12 `cf:deploy` 한 뒤 `secret put FORTUNE_CALENDAR_PHASES` = `week`, 버전 `e8c7ea4f-50e0-4053-a363-ddb8b0991fb2`) |

### (3) 올해 단계 (값 `week,year`)

배포 끝 시각이 2027-01-01T00:00:00+09:00 앞이어야 한다(NFR-fortune-calendar-03, AC-fortune-calendar-044). 목표일은 2026-12-28 이다. 그날까지 올해 단계 task 가 epic root 에 머지되지 않을 것 같거나 그날 배포하지 못하면 사람에게 출시 순서를 다시 묻는다(PRD N절 A-fortune-calendar-06). 위 차례로 값 `week,year` 를 넣는다. 화면 확인은 결과 페이지 `03.year_area` 올해 영역과 올해 상세 자리다.

| 칸 | 값 |
|---|---|
| 끝난 시각 | |

### (4) 그룹 단계 (값 `week,year,group`)

시작 조건은 3.5 개인정보처리방침 대조가 `확인됨` 인 것이다. 미충족 판정이 있으면 고친 방침의 운영 배포 시각이 이 배포 시각보다 늦지 않아야 한다. 같은 배포에 담거나 먼저 낸다(REQ-fortune-calendar-034, AC-fortune-calendar-034). 위 차례로 값 `week,year,group` 을 넣는다. 화면 확인은 결과 페이지 그룹 자리다.

| 칸 | 값 |
|---|---|
| 끝난 시각 | |

(2)·(3)·(4) 는 그때의 main 에서 배포한다. 단계 표지가 다음 단계 코드를 닫아 두므로 main 에 다음 단계 코드가 머지돼 있어도 된다.

## 3. 여덟 항목

항목마다 칸은 상태, 확인 시각, 근거다. 상태는 처음에 모두 `미확인` 이다. 근거가 여러 갈래인 항목은 근거 칸을 나눠 적는다.

### 3.1 이관 0006 운영 적용

| 칸 | 값 |
|---|---|
| 상태 | 확인됨 |
| 확인 시각 | 2026-10-29T13:56:00+09:00 |
| 근거 1 적용 시각 | 2026-10-29T13:55:02+09:00 |
| 근거 2 적용 전 `purchases` 행 수 (전체) | 46 |
| 근거 3 적용 전 `purchases` 행 수 (상품별) | luck-deep 25, match-deep 21 |
| 근거 4 적용 후 `purchases` 행 수 (전체) | 46 |
| 근거 5 적용 후 `purchases` 행 수 (상품별) | luck-deep 25, match-deep 21 |
| 근거 6 전후 행 수가 같은가 | 같음. `pragma table_info` 에 `period_key`·`viewer_result_id` 있음. 적용 뒤 운영 연기 테스트 84/85(배포 전과 같음) |
| 근거 7 배포 순서 0 이 필요했는가 | 필요함(TASK-0a 대응표 21행) |
| 근거 8 배포 순서 0 의 배포 커밋 sha (P0 sha 와 가져온 커밋 `57a6f2f0c4351544b50dfc5bc1300656f5b9f816`) | P0 `37161dbac3359c1e46fa511fab04df24fc3b463f` |
| 근거 9 time-travel 북마크 | `000000d3-00000010-00005113-76c1f76872f9840f66a507b4695ee436` |

### 3.2 로또 표시·광고 대조

REQ-fortune-calendar-015. 대조 날짜는 이번 주 단계 배포가 끝난 시각(3.3)보다 앞서야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 확인됨(의결 번호는 미확인인 채로 사용자가 2026-10-29 14:2x 이번 주 단계 열기를 승인) |
| 확인 시각 | 2026-10-29T14:22:00+09:00 |
| 근거 1 대조한 공정위 로또 번호 추천 업체 제재 사례의 사건·의결 번호 | 의결 번호 미확인(공정위 의결서 원문에 접근하지 못함). 사례 A: 2017-10-19 공정위 발표, 로또 당첨 예상 번호 제공 사업자 7곳 시정명령·공표명령·과징금 총 1억 1천만 원·고발(https://www.korea.kr/news/policyNewsView.do?newsId=148843771). 사례 B: 2021-07 보도, 당첨 예상 번호 사이트 6곳 심사관 전결 경고(조작한 제892회 1등 용지 사진, https://www.segye.com/newsView/20210712513879). 2026-11-02 보충: 사례 A 가운데 ㈜코스모스팩토리 건의 의결서를 찾았다 — 사건번호 2017안정0865, 공정거래위원회 의결 제2017-360호(2017-11-29), 표시광고법 제3조 제1항 제1호, 위조한 2등 당첨 용지·복사한 1·2등 당첨금 영수증 게시(https://casenote.kr/공정거래위원회/의결2017-360). 금지 표현 목록은 이 사건 표현과도 맞아 바꾸지 않았다 |
| 근거 2 표시광고법 조항 | 제3조 제1항(호는 의결서 미확인. 행위 성격상 제1호 거짓·과장으로 봄) |
| 근거 3 사례별 문제 표현 | A: 당첨 예상 번호의 적중률·당첨 실적 광고, 제공 번호로 1·2등에 당첨된 것처럼 광고. B: 조작한 1등 당첨 용지 인증. 참고: 동행복권 "매 회차 독립된 확률의 추첨이라 당첨번호를 분석·예측할 수 없다" |
| 근거 4 금지 표현 목록 | 행운 번호, 당첨, 확률, 적중, 분석으로 고른, 운이 좋은 번호, 예측, 예상 번호, 추천 번호, 1등, 2등, 실적, 배출, 과학적, 인증, 대박, 보장 |
| 근거 5 대조 날짜 (이번 주 단계 배포가 끝난 시각보다 앞섬) | 2026-10-29T14:20:00+09:00(3.3 의 14:25:22 보다 앞섬) |
| 근거 6 `LOTTO_BANNED_PHRASES_KO` 를 바꾼 커밋 | PR #200 머지 `e48bd4aa6a6930b9c889f466cb14e23d12385db0` |
| 근거 7 목록과 상수가 같은가 | 같음(17개) |
| 근거 8 TC-fortune-calendar-083 결과 (그 배포 빌드에서 돈 CIC-0002 링크) | 배포 작업트리 `e48bd4a` 에서 로컬 실행 통과(1/1). GitHub Actions 는 무료 한도 정책으로 로컬 판정 |

### 3.3 이번 주 단계 운영 배포

3.2 가 `확인됨` 이 아니면 이 항목을 `확인됨` 으로 적지 않는다.

| 칸 | 값 |
|---|---|
| 상태 | 확인됨 |
| 확인 시각 | 2026-10-29T14:30:00+09:00 |
| 근거 1 배포 커밋 sha | `e48bd4aa6a6930b9c889f466cb14e23d12385db0` |
| 근거 2 배포가 끝난 시각 | 2026-10-29T14:25:22+09:00 |
| 근거 3 단계 표지 값 | `week` |
| 근거 4 `deployments list` 항목 | 2026-10-29T05:25:22.077Z 버전 `e8c7ea4f-50e0-4053-a363-ddb8b0991fb2` |
| 근거 5 화면 확인 (궁합 페이지 맨 앞 이번 주 영역) | 운영에 새로 만든 궁합 `/match/RndyBmwr` 에 "이번 주 운세", "이번 주 운세는 11월 2일 월요일에 바뀌어요.", "이번 주 상세 구매하기 · 1,000원" 이 보임. 결과 페이지 올해 영역은 없음(올해 단계 닫힘). 운영 연기 테스트 84/85(배포 전과 같음) |

### 3.4 올해 단계 운영 배포

| 칸 | 값 |
|---|---|
| 상태 | 확인됨 |
| 확인 시각 | 2026-11-01T22:05:00+09:00 |
| 근거 1 배포 커밋 sha | `d44b356`. 그 뒤 같은 표지로 `121d06f`(21:23:52)·`f8a2b4f`(21:52:49)를 다시 냈다 |
| 근거 2 배포가 끝난 시각 | 2026-11-01T21:15:56+09:00 (코드 21:15:35 배포 뒤 비밀 `FORTUNE_CALENDAR_PHASES` 를 넣은 시각) |
| 근거 3 단계 표지 값 | `week,year` (실제로는 그룹까지 한 번에 `week,year,group` 을 넣었다. 3.6) |
| 근거 4 `deployments list` 항목 | 코드 버전 173402de, 비밀 반영 뒤 운영 버전. 지금 운영은 fc5ddc44 |
| 근거 5 화면 확인 (결과 페이지 `03.year_area` 올해 영역과 올해 상세 자리) | 운영에 새로 만든 한국어 결과 `Kep2VmTF` 에서 `ux.fortune_calendar.03.year_area`("2026년 올해 운세", 안쪽 year_title·year_fortune·next_change_notice·home_screen_notice)와 `03.deep_area`("2026년 올해 상세", 구매 버튼 1,000원)가 375·1280 폭 모두 보였다. 결제는 하지 않았고 확인 뒤 그 결과는 화면에서 지웠다 |
| 근거 6 배포가 끝난 시각이 2027-01-01T00:00:00+09:00 보다 앞서는가 (목표일 2026-12-28) | 앞선다. 목표일보다 이르게 연 것은 2026-11-01 사용자 결정이다 |

### 3.5 개인정보처리방침 대조

REQ-fortune-calendar-034. 대조 날짜는 그룹 단계 배포(3.6)보다 앞서야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 대조한 방침 조항 (운영 `ko` `/legal/privacy`) | 운영 처리방침 1·2·4·5·8·9·14절. 지금 적용 판(2026-10-23)과 적용 전 판(2026-11-06, 미리 보기)을 따로 봤다. 원천은 `apps/web/i18n/legal/KR.ko.json` privacy 와 `lib/legal.ts` `legalDocAt` |
| 근거 2 흐름별 판정: 본인 입력 (REQ-fortune-calendar-023) | 10-23 판 미충족(그룹 입력·그룹 기록 항목 없음). 11-06 판 충족(1절 초대 링크 입력 문단과 그룹 항목 문단) |
| 근거 3 흐름별 판정: 보관 | 10-23 판 미충족. 11-06 판 충족(5절 둘째 문단, 8절 이전 항목). 그룹·멤버·남은 판 행은 결과 3년 만료 때 함께 지워진다 |
| 근거 4 흐름별 판정: 나가기 삭제와 남은 판 (028·050·063) | 10-23 판 미충족. 11-06 판 충족(5절 나가기 문단과 남은 상세 문단) |
| 근거 5 흐름별 판정: 결과 지우기 (030·053) | 10-23 판 미충족("결과로 만든 궁합도 함께 지워진다"뿐). 11-06 판 충족. 다만 만든 사람의 결과 아이디가 그룹이 남는 동안 남는 것을 적지 않아 11-06 판에 한 문장을 더했다(근거 10) |
| 근거 6 흐름별 판정: 그룹 지우기와 남은 판 (029·052·054·062) | 10-23 판 미충족. 11-06 판 충족(5절 그룹 지우기 문단과 남은 상세 문단) |
| 근거 7 흐름별 판정: 멤버 0명 그룹 지우기 (065) | 10-23 판 미충족. 11-06 판 충족(5절 "마지막 멤버가 나가거나 결과가 지워져 멤버가 없어지면") |
| 근거 8 흐름별 판정: 멤버 아닌 브라우저 노출 범위 (049) | 10-23 판 미충족(4절에 그룹 없음). 11-06 판 충족(4절 셋째·넷째 문단, 9절 그룹 쿠키 문단). 비멤버는 들어오기 폼만 보고 그룹 경로는 robots 를 막았다 |
| 근거 9 대조 날짜 (그룹 단계 배포보다 앞섬) | 2026-11-01T22:11:06+09:00. 그룹 단계 배포(21:15:56)보다 늦다. 2026-11-01 사용자 결정으로 그룹을 먼저 열었기 때문이다 |
| 근거 10 미충족이면 고친 방침 문장과 그 운영 배포 시각 (그룹 단계 배포 시각보다 늦지 않음) | 그룹 문장은 이미 11-06 판에 있고 2026-11-06 적용이라 그룹 배포보다 늦다. 11-01 21:15 부터 11-05 까지는 지금 적용 판에 그룹 처리가 적히지 않은 채 그룹이 열려 있다(사용자가 위험을 알고 정함). 11-06 판에 "그룹을 만든 사람이 그룹에서 나가거나 결과를 지워도 그룹이 남아 있는 동안에는 그룹 기록에 그 결과의 아이디가 남습니다…" 문장을 더했다(이 기록과 같은 PR). 코드 후속: 결과 지우기 뒤 그룹 정리 실패 때 남는 고아 행 정리, 들어오기 서버가 날짜 밖 칸을 버리게 하기 |

### 3.6 그룹 단계 운영 배포

3.5 가 `확인됨` 이 아니면 이 항목을 `확인됨` 으로 적지 않는다.

2026-11-01 사용자가 3.5 대조와 처리방침 11-06 판 시행을 기다리지 않고 오늘 그룹 단계를 열기로 정했다(방침 시행 전 수집이라는 법적 위험을 알린 뒤의 결정). 그래서 운영에는 열렸지만 이 항목은 `미확인` 으로 둔다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 배포 커밋 sha | `d44b356` (3.4 와 같은 배포) |
| 근거 2 배포가 끝난 시각 | 2026-11-01T21:15:56+09:00 |
| 근거 3 단계 표지 값 | `week,year,group` |
| 근거 4 `deployments list` 항목 | 코드 버전 173402de 뒤 비밀 반영 버전. 지금 운영은 fc5ddc44 |
| 근거 5 화면 확인 (결과 페이지 그룹 자리) | 운영 결과 `Kep2VmTF` 에서 `ux.fortune_calendar.05.group_area`("직장 동료와 궁합 보기", 그룹 만들기 버튼)가 375·1280 폭 모두 보였다. 그룹은 만들지 않았다. 운영에는 열려 있고 3.5 가 미충족이라 상태는 미확인이다 |

### 3.7 운영 항목 (주마다 한 줄)

이번 주 단계 운영 배포가 끝난 시각이 NFR-fortune-calendar-04 의 REQ-fortune-calendar-036 을 담은 운영 배포다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 그 시각 (3.3 의 배포가 끝난 시각) | 2026-10-29T14:25:22+09:00 |
| 근거 2 S (그 시각 뒤 첫 월요일 KST 의 다음 월요일) | 2026-11-09 |

운영자가 월요일(KST)마다 지난주 월요일을 대상 주로 아래 둘을 돈다. 그날 시작한 주는 아직 진행 중이라 대상 주로 쓰지 않는다.

```text
node apps/web/scripts/ops/weekly-revisit.ts --week <지난주 월요일> --record
node apps/web/scripts/ops/revisit-mondays.ts --since <S>
```

종료 코드는 0 성공(`revisit-mondays` 는 빠진 날 0), 2 빠진 날 있음, 1 실패다. 운영 D1 을 고르는 인자는 스크립트를 만드는 task(열람 기록·재열람 집계 task) 머리말을 따른다. 이 줄은 그 task 머지 때 맞춤 칸이다.

| 월요일 날짜 | 대상 주 | weekly-revisit 출력 첫 줄 실행 시각 | 종료 코드 | revisit-mondays 빠진 월요일 수와 끝 JSON 줄 |
|---|---|---|---|---|
| | | | | |

### 3.8 배포 뒤 서명

서명은 배포 뒤 사람이 `sdlc sign` 으로 남긴다. 그때까지 S5 는 사람이 만든 면제로 넘긴다(Q-fortune-calendar-48).

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 이번 주 단계 배포 뒤 둘째 월요일 0시 KST 에 운영 궁합 페이지 이번 주 영역이 새 주로 바뀌는지 본 기기 확인과 그 서명 id (Q-fortune-calendar-48) | |
| 근거 2 TC-fortune-calendar-019 서명 id | |
| 근거 3 TC-fortune-calendar-042 서명 id | |
| 근거 4 TC-fortune-calendar-052 서명 id | |
| 근거 5 TC-fortune-calendar-053 서명 id | |

## 4. 롤백

- 이관 0006 은 되돌리지 않는다.
- 다시 만든 `purchases` 를 옛 표 제약으로 되돌리지 않는다. 세 상품 행이 생긴 뒤에는 `unique (product_id, target_id)` 를 다시 걸 수 없다.
- 단계를 연 뒤 그 단계 상품(`week-deep`, `year-deep`, `group-deep`)의 결제 확인이 한 건이라도 있으면 표지를 빼지 않고 앞으로 고친다. 빼면 산 기간 상세 자리가 그려지지 않는다(REQ-fortune-calendar-008·019·047). 확인 조회는 읽기 전용이다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select count(*) from purchases where product_id = '<상품 id>' and settled = 1"
```

- 결제 확인이 아직 없으면 `npx wrangler secret put FORTUNE_CALENDAR_PHASES` 로 그 단계를 뺀 값을 넣어 되돌린다.
- 단계를 전부 빼려면 아래 명령을 쓴다. 값이 없으면 어느 단계도 열리지 않는다.

```text
npx wrangler secret delete FORTUNE_CALENDAR_PHASES
```
