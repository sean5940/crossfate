# open-to-unlock 열어보기 배포 체크리스트

운영자가 위에서 아래로 따라가며 칸을 채운다. ADR-0003 2절의 배포 순서와 6절 끝의 체크리스트 꼴을 옮겼다. payment-launch 의 운영 첫 실결제 체크리스트(`.planning/epics/payment-launch/tasks/TASK-6.md`)는 이미 끝났고 이 문서가 고치지 않는다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`)는 사용자 승인을 받은 뒤에 한다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. 스크립트 경로는 저장소 뿌리 기준이다.
- 시각은 초까지 적고 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-02T10:00:00+09:00`). 시각끼리 견줄 때는 오프셋을 `+09:00` 으로 맞춰 적은 뒤 글자 순서로 본다.
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다.
- 접근 토큰과 비밀 값은 적지 않는다.
- 단계의 끝난 시각 칸이 비어 있으면 다음 단계로 가지 않는다.
- `cf:deploy` 는 그 명령을 부른 작업트리를 빌드해 올린다. (2)·(5) 는 배포할 커밋을 체크아웃하고 `git status --porcelain` 이 아무것도 내지 않는 작업트리에서 한다. 그 작업트리의 `git rev-parse HEAD` 값을 (2) 는 3.3 의 `근거 7 P2 sha` 에 (5) 는 3.4 의 `근거 6 H sha` 에 적는다.
- 운영에 선 시각은 `cf:deploy` 가 성공으로 끝난 시각이다.
- 커밋 이름이다. R 은 배포 직전에 운영에 서 있는 main 커밋이다. E 는 `git fetch origin` 뒤 원격 epic root(`origin/epic/open-to-unlock`)의 끝 커밋이다. P2 는 R 위에 E 의 약관 파일만 경로로 가져와 커밋 하나로 만든, (2) 에서 배포하는 커밋이다. H 는 epic root 가 main 에 머지된 뒤의 main 에서 따 (5) 에서 배포하는 커밋이다. T 는 (2) 의 배포가 운영에 선 시각이다.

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

이 배포는 약관 절(새 절 `OpenStepTermsSection`)과 고친 기존 조항만 운영에 낸다. 결과·궁합 페이지와 열어보기 route handler 는 바꾸지 않는다. (4)·(5) 와 같은 배포에 넣지 않는다. 같은 배포면 약관이 운영에 서는 시각이 D 보다 늦어 AC-open-to-unlock-021 의 "배포 시각보다 늦지 않다" 를 어긴다.

main 머리에는 결과·궁합 페이지와 열어보기 route handler 를 바꾼 첫 판 코드가 이미 들어 있고 epic root 끝에는 이번 판 열어보기 코드까지 들어 있다. 그래서 어느 쪽 머리도 그대로 배포하지 못한다. 대신 지금 운영에 서 있는 main 커밋 R 에서 가지를 따고 그 위에 epic root 끝 E 의 약관 파일만 경로로 가져온 커밋 하나를 얹은 P2 를 배포한다(ADR-0003 2절 「약관 배포 가지」). 뿌리로 쓰는 것은 R 뿐이다. 이 에픽 첫 판 때의 약관 커밋 같은 옛 커밋에서 가지를 따지 않는다. 그 커밋 뒤에 운영에 나간 변경(예: 2026-10-12 통신판매업 신고번호)이 약관 배포로 운영에서 되돌려지기 때문이다(ADR-0003 4절 G).

아래 명령의 R·E·P2·H 는 3.3 과 3.4 에 적은 sha 로 바꿔 넣는다.

#### 운영 배포 기록과 뿌리 R

뿌리 R 은 배포 직전 운영 main 커밋이다. 운영에 서 있는 커밋의 sha 를 자동으로 남기는 기록은 없다. 확인한 곳은 이렇다.

- `cf:deploy`(`apps/web/package.json`)는 `opennextjs-cloudflare build && opennextjs-cloudflare deploy` 라서 sha·메시지·태그 인자를 붙이지 않는다.
- `apps/web/wrangler.jsonc` 에 버전 메타데이터 바인딩이 없다. 빌드 식별자나 커밋 sha 를 Worker 에 넣는 코드도 `apps/web` 에 없다.
- 배포는 CI 가 아니라 운영자가 로컬에서 부른다(`docs/architecture.md` 4.5).

그래서 이 체크리스트 밖의 배포(예: 2026-10-12 통신판매업 신고번호)의 sha 는 어디에도 남지 않는다. 이 체크리스트 안의 배포는 3.3 의 `근거 7 P2 sha` 와 3.4 의 `근거 6 H sha` 가 남긴다. 그래서 R 은 사람이 배포 직전에 적는다.

1. 가장 나중에 `cf:deploy` 를 부른 때의 그 작업트리 HEAD sha 를 3.3 의 `근거 1 R sha` 에 적는다. 작업트리가 그 뒤 움직였으면 `git reflog --date=iso` 에서 그 배포 날짜의 HEAD 를 찾는다. 작업트리가 없으면 배포한 사람에게 sha 를 받는다.
2. 어느 작업트리나 누구에게서 어느 날짜·시각 배포의 sha 를 읽었는지를 3.3 의 `근거 2 R 의 출처` 에 적는다.
3. R 을 정하지 못하면 내지 않고 멈춘다. 배포 시각이 가까운 main 커밋을 짐작해 R 로 적지 않는다.

운영에 다른 배포가 끼지 않았는지는 배포 목록으로 본다.

```text
npx wrangler deployments list
```

읽기 전용이다. 출력에서 생성 시각이 가장 늦은 항목(가장 나중 배포)을 고른다. 출력의 항목 순서로 고르지 않는다. 그 항목의 식별 값을 출력에 나오는 그대로 3.3 의 `근거 3` 에 적는다. 배포 id·버전 id·생성 시각 가운데 출력에 있는 것을 모두 적는다. 출력에 커밋 sha 나 메시지가 있으면 그 줄도 `근거 2` 에 적는다.

그 항목이 R 을 낸 배포인지 본다. 생성 시각이 `근거 2` 에 적은 배포 시각과 몇 분 안으로 맞아야 한다. 맞지 않으면 R 을 읽은 배포 뒤에 다른 배포가 있었거나 R 을 잘못 읽은 것이다. R 을 정하지 못한 것으로 보고 멈춘다. 확인 2·3 은 R 이 맞다는 것을 전제로 돌아서 R 이 틀리면 잡지 못한다. 배포 전 확인 1 과 (5) 직전 확인이 같은 명령을 다시 돌려 이 값이 그대로인지 본다.

R 이 main 에서 온 커밋인지 본다.

```text
git fetch origin
git merge-base --is-ancestor R main
```

종료 코드 0 이어야 한다. 0 이 아니면 R 이 main 에 없는 커밋이므로 내지 않고 멈춘다. 종료 코드는 3.3 의 `근거 4` 에 적는다. 위 명령의 `main` 은 `git fetch origin` 뒤의 최신 main 이다. 로컬 main 이 뒤처졌으면 `origin/main` 으로 바꿔 쓴다.

#### 가져올 곳 E

E 는 원격 epic root 의 끝 커밋이다. 이 에픽의 task PR 은 main 이 아니라 epic root 에 머지되므로 약관 task(TASK-7)의 결과는 epic root 에 있다.

```text
git fetch origin
git rev-parse origin/epic/open-to-unlock
```

출력이 E 다. 아래 둘을 모두 만족해야 E 로 쓴다. 하나라도 아니면 내지 않고 멈춘다.

1. 약관 task(TASK-7)의 PR 이 epic root 에 머지돼 있다. GitHub PR 페이지에서 머지 표시를 보고 그 머지 커밋이 E 의 조상인지 `git merge-base --is-ancestor <약관 task PR 의 머지 커밋> E` 종료 코드 0 으로 본다.
2. E 에서 돈 CIC-0002 에서 TC-open-to-unlock-027·060~063 이 green 이다. 결과 링크를 3.3 의 `근거 6` 에 E sha 와 함께 적는다.

#### 약관 파일 목록

`git checkout E --` 뒤와 `git diff --name-only R P2 --` 뒤가 `<약관 파일 경로>` 다. 약관 파일은 아래와 같다. 테스트 파일은 넣지 않는다. 약관 TC 는 E 에서 이미 돌았고 P2 는 main 에 머지하지 않는 배포 커밋이다.

이 목록은 잠정이다. TASK-7 머지 때 맞춤 칸이다. TASK-7 PR 본문이 확정한 목록이 아래와 다르면 그 PR 이 이 줄들을 고친다.

- `apps/web/app/[locale]/legal/[slug]/page.tsx`
- `apps/web/components/PreviousVersions.tsx`
- `apps/web/components/open-step/refund-policy-page.tsx`
- `apps/web/components/open-step/legal-clause-messages.ts`
- `apps/web/components/open-step/OpenStepClauseSentence.tsx`
- `apps/web/components/open-step/terms-messages.ts`
- `apps/web/components/open-step/OpenStepTermsSection.tsx`
- `apps/web/i18n/legal/*.json`
- `apps/web/lib/legal.ts`: TASK-7 이 바꿨을 때만 든다. 바꾸지 않았으면 뺀다.

경로 인자는 이렇게 쓴다. 대괄호가 든 첫 경로는 `:(literal)` 을 붙이고 마지막 경로는 따옴표로 감싸 git 이 푼다.

```text
':(literal)apps/web/app/[locale]/legal/[slug]/page.tsx' apps/web/components/PreviousVersions.tsx apps/web/components/open-step/refund-policy-page.tsx apps/web/components/open-step/legal-clause-messages.ts apps/web/components/open-step/OpenStepClauseSentence.tsx apps/web/components/open-step/terms-messages.ts apps/web/components/open-step/OpenStepTermsSection.tsx 'apps/web/i18n/legal/*.json'
```

`apps/web/lib/legal.ts` 가 목록에 들면 위 줄 끝에 그 경로를 더한다. 가져온 경로 인자 전체를 3.3 의 `근거 5` 에 적는다.

#### 가지와 커밋

R 에서 가지를 따고 E 의 약관 파일만 경로로 가져와 커밋 하나로 만든다. 다른 세션이 쓰는 체크아웃이면 그 체크아웃의 가지를 바꾸지 말고 `git worktree add -b <가지 이름> <작업트리 경로> R` 로 따로 만든 작업트리에서 한다. 그때는 가지가 이미 있으니 아래 `git switch -c` 줄을 건너뛰고 그 작업트리에서 나머지 줄을 돌린다.

```text
git switch -c <가지 이름> R
git checkout E -- <약관 파일 경로>
git status --short
git commit -m "<메시지에 E sha>"
```

`git status --short` 가 약관 파일 경로 밖의 경로를 내면 커밋하지 않고 멈춘다. 커밋 메시지에 E 의 전체 sha 를 적는다(예: `약관 파일 가져옴: epic root <E sha>`). 커밋을 만든 뒤 머리가 P2 다.

`git cherry-pick` 을 쓰지 않는다. 이미 머지된 약관 관련 커밋 셋이 약관 밖 파일도 함께 바꿔 그대로 얹으면 약관 밖 변경이 D 전에 운영에 선다(ADR-0003 4절 H). P2 는 main 에도 epic root 에도 머지하지 않는다. 가져온 내용은 이미 epic root 에 있고 S5 뒤 epic root 와 함께 main 에 들어간다.

#### 메시지 사전

Source 에 `apps/web/messages/<locale>.json` 이 없다. 약관 글은 `apps/web/i18n/legal/` 에 있다. 그래서 사전 키 갈기(jq)와 사전 키 비교는 해당 없음이다. 아래 둘이 모두 빈 출력일 때 해당 없음이다.

```text
git ls-tree -r --name-only R -- apps/web/messages
git ls-tree -r --name-only E -- apps/web/messages
```

결과를 3.3 의 `근거 16` 에 적는다. 빈 출력이 아니면 해당 없음이 아니다. 운영자 터미널에서 `jq --version` 을 먼저 확인하고 ADR-0003 2절의 jq 꼴을 그대로 쓴다. 사전은 파일째 가져오지 않고 약관 키만 E 의 값으로 간다.

```text
git show E:apps/web/messages/<locale>.json > /tmp/e.json
jq --slurpfile e /tmp/e.json '.openStepTerms = $e[0].openStepTerms | .openStepLegal = $e[0].openStepLegal' apps/web/messages/<locale>.json
```

위 출력으로 그 파일을 간다. 기존 약관 본문 키가 사전에 있으면 같은 꼴로 그 키도 간다. 배포 전 확인 3 은 사전마다 아래 `diff` 가 빈 출력인 것도 본다. 기존 약관 본문 키가 있으면 `del` 에 그 키도 넣는다.

```text
diff <(git show R:<사전> | jq -S 'del(.openStepTerms, .openStepLegal)') <(git show P2:<사전> | jq -S 'del(.openStepTerms, .openStepLegal)')
```

#### 만든 뒤 빌드

P2 를 체크아웃한 깨끗한 작업트리(`git status --porcelain` 이 빈 출력)에서 CIC-0001 의 다섯 명령을 같은 순서로 돌린다(ADR-0003 2절·7절). 명령마다 종료 코드를 3.3 의 `근거 15` 에 적는다. P2 는 main 으로 가는 pull request 가 아니라 CI 가 돌지 않는다. R 에 있는 변경(예: 2026-10-12 통신판매업 신고번호·공정위 링크)의 테스트도 이 게이트에서 함께 돌아 기존 기대값 그대로 통과해야 한다.

```text
corepack pnpm install --frozen-lockfile --prefer-offline
corepack pnpm test --exclude '**/acceptance/**'
corepack pnpm typecheck
corepack pnpm --filter @crossfate/web lint
corepack pnpm build
```

- 약관 파일이 R 에 없는 약관 밖 모듈을 불러 깨지면 약관 밖 파일을 P2 에 더하지 않고 멈춰 S4a 로 돌린다. 깨진 명령과 출력 요약을 3.3 의 `근거 15` 에 적고 엔지니어에게 넘긴다.
- R 의 기존 약관 테스트가 옛 기대값으로 깨지면(예: R 에 `apps/web/lib/__tests__/legalPageRefundSection.test.ts` 가 있고 지금 판 옛 문장이나 이용약관에 `ux.open_to_unlock.03` 이 없기를 기대할 때) 멈추고 상류 확인 요청 10(`tasks/INDEX.md` N절)의 답대로 한다. 어느 테스트가 깨지는지는 TASK-7 PR 의 V6 P2' 기록에 있다. 답 전에는 테스트 파일을 약관 파일 목록에 넣거나 게이트에서 빼지 않는다.

#### 배포 전 확인 셋과 배포

셋 다 통과해야 `cf:deploy` 를 한다. 하나라도 통과하지 못하면 내지 않는다. 결과는 3.3 의 `근거 8`~`근거 10` 에 종료 코드나 출력 요약과 함께 `통과` 또는 `실패` 로 적는다.

```text
npx wrangler deployments list
git merge-base --is-ancestor R P2
git diff --name-only R P2
git diff --name-only R P2 -- <약관 파일 경로>
```

1. 확인 1: 운영 배포 기록을 다시 읽어 운영 커밋이 여전히 R 이다. `npx wrangler deployments list` 에서 생성 시각이 가장 늦은 항목이 3.3 의 `근거 3` 과 같아야 한다. 다르면 다른 배포가 끼어든 것이다. 새 운영 커밋을 R 로 삼아 처음부터 다시 한다.
2. 확인 2: `git merge-base --is-ancestor R P2` 가 종료 코드 0 이다. P2 가 운영 커밋의 자손이라 그 전에 운영에 나간 변경(예: 2026-10-12 통신판매업 신고번호)을 되돌리지 않는다.
3. 확인 3: `git diff --name-only R P2` 가 약관 파일 목록 안의 경로만 낸다. 테스트 파일이나 목록 밖 경로가 하나라도 있으면 실패다. 아래 `-- <약관 파일 경로>` 를 붙인 출력과 줄이 같으면 통과다. 메시지 사전 키 비교는 위 메시지 사전 소절대로 해당 없음이거나 `diff` 가 빈 출력이다.

세 확인을 마치면 P2 를 체크아웃한 깨끗한 작업트리에서 배포한다.

```text
git status --porcelain
git rev-parse HEAD
corepack pnpm cf:deploy
```

`git status --porcelain` 은 아무것도 내지 않아야 하고 `git rev-parse HEAD` 의 값은 P2 와 같다. 값을 3.3 의 `근거 7` 에 적는다. 배포가 성공으로 끝난 시각을 3.3 의 확인 시각(T)에 적고 곧바로 `npx wrangler deployments list` 를 다시 돌려 생성 시각이 가장 늦은 항목을 `근거 11` 에 적는다.

#### 두 페이지 확인

배포 뒤 운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms` 두 페이지를 브라우저로 연다(AC-open-to-unlock-020·041, TC-open-to-unlock-028·064). 이 확인은 (4) 보다 먼저 끝낸다. 확인 범위는 「이전 판」 접힘을 뺀 지금 판 본문이다(ADR-0003 2절). 「이전 판」 접힘은 페이지 아래의 지난 판 글이다.

- `/legal/refund`: `유료 리포트 열어보기와 환불` 절과 그 아래 세 문장이 있다. 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 조항이 제목 그대로 있고 그 안 문장이 UXDR-0004 2절 표의 고친 문장이다.
- `/legal/terms`: 「유료 콘텐츠」 조항이 제목 그대로 있고 그 안 문장이 UXDR-0004 2절 표의 고친 문장이다.
- 「이전 판」 접힘이 있으면 페이지 아래에 있고 그 안에 고친 조항·새 절이 들지 않는다.
- 두 페이지에서 브라우저 찾기로 AC-open-to-unlock-041 의 다섯 문장과 `결제가 끝나`·`결제와 동시에`·`168` 을 찾는다. 다섯 문장은 `apps/web/components/open-step/legal-clause-messages.ts` 의 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 에 있다. 찾은 자리마다 「이전 판」 접힘 안인지 그 밖(지금 판 본문)인지 가르고 검색어별 건수를 두 칸(지금 판 본문, 「이전 판」 접힘 안)으로 나눠 적는다. 브라우저가 찾은 자리를 보이려고 접힘을 스스로 펼치면 그 자리는 접힘 안이다.
- 지금 판 본문 칸에는 다섯 문장과 환불 기간으로 적은 `168시간` 이 없어야 한다. `결제가 끝나`·`결제와 동시에` 가 지금 판 본문에서 나오면 그 문장이 제공 시작·열림·청약철회 제한의 때를 적는지 본다. 때를 적으면 실패다.
- 「이전 판」 접힘 안에서 찾은 것은 실패로 세지 않는다. 지난 판 글이라 건수만 따로 센다.

기존 약관의 고친 문장은 UXDR-0004 2절 표에 있고 이번 판 약관 task(TASK-7)가 코드에 넣는다. 이 문서는 문장을 다시 적지 않는다. 확인 결과는 3.3 의 `근거 12`·`근거 13` 에 적는다.

약관 개정일(`apps/web/i18n/legal/KR.ko.json` 의 `updatedAt`)과 바뀌기 전 판(`previous`)을 이 배포 날짜에 맞추는 방법은 아직 정해지지 않았다. P2 는 E 의 약관 파일을 그대로 가져오므로 개정일은 E 에 적힌 값이다. 정해지기 전에는 이 체크리스트가 개정일을 확인하지 않는다.

(2) 와 (4) 는 같은 날 연달아 낸다. 그 사이 운영 약관은 아직 운영에 없는 열어보기 단계를 설명하기 때문이다(ADR-0003 2절).

| 칸 | 값 |
|---|---|
| 깨끗한 작업트리 (`git status --porcelain` 이 빈 출력인가) | |
| 끝난 시각 | |

R·E·P2·가져온 파일 목록·로컬 게이트·확인 셋·두 페이지 결과는 3.3 의 칸에 적는다. 이 표의 끝난 시각은 두 페이지 확인까지 마친 시각이다.

### (3) 지침 대조 완료와 보강안 준비 확인

명령은 없다. `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 가 채워졌는지 보고 3.1 과 3.2 를 적는다. 3.1 이 `확인됨` 이 아니거나 3.2 가 `확인됨` 도 `해당 없음` 도 아니면 (4) 로 가지 않는다. 열어보기 단계 운영 배포는 보강안이 갖춰질 때까지 미룬다. 보강안이 이 에픽 안의 것이면 3.2 의 근거 칸에 (5) 에 낼 빌드의 커밋과 TC 결과를 적는다. 근거 칸에 적는 것은 3.2 에 있다.

| 칸 | 값 |
|---|---|
| 지침 대조 기록의 판정 (고지 요건 / 시험 사용 요건) | |
| 끝난 시각 | |

### (4) 배포 시각 D 를 정하고 열람 시각 채우기

시작 조건은 (1)·(2)·(3) 의 끝난 시각이 적혀 있고 3.1 이 `확인됨` 이고 3.2 가 `확인됨` 또는 `해당 없음` 이며 3.3 이 `확인됨` 인 것이다. 운영자가 지금 시각을 D 로 정해 3.4 의 `근거 1 배포 시각 D` 칸에 먼저 적은 뒤 명령에 넣는다. D 는 이 명령을 실행하기 직전의 시각이다. D 는 `+09:00` 이 붙은 초 단위 꼴(`2026-11-02T10:00:00+09:00`)로 적는다. 채우기 스크립트와 대조 도구가 배포 시각을 이 꼴로 다시 보여서 글자 그대로 견줄 수 있다.

```text
node apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <D> --remote
```

저장소 뿌리에서 위 명령 그대로 돌린다. Node 22 가 `.ts` 의 타입을 지우고 바로 읽는다. Node 가 22.6 이상 22.18 미만이면 `node --experimental-strip-types …` 로 부른다. 표준 오류에 `MODULE_TYPELESS_PACKAGE_JSON` 경고가 한 줄 나와도 동작에는 영향이 없다. `--remote` 는 운영 D1 이고 `--local` 과 `--remote` 중 하나를 꼭 줘야 한다. 개발 서버 리허설은 `--remote --env dev` 다. `<D>` 가 지금보다 뒤면 아무것도 쓰지 않고 종료 코드 1 로 거절한다. 결제가 확인됐고(`settled = 1`) `paid_at` 이 D 보다 앞서며 `opened_at` 이 비어 있고 `product_id` 가 `luck-deep`·`match-deep` 인 행의 `opened_at` 에 D 가 들어간다. 테스트 결제와 실구매를 구분하지 않는다. 같은 D 로 다시 돌려도 더 바뀌는 행이 없다. H 는 (4) 전에 정한다. 이 명령은 (5) 에서 배포할 H 를 체크아웃한 작업트리에서 돌린다. 그래야 스크립트가 출력 첫 줄에 `실행 시각:` 을 낸다(TASK-6). 출력은 첫 줄 `실행 시각: …`, 둘째 줄 `배포 시각 …`, 셋째 줄 `바꾼 행 수: …`, 끝에 JSON 한 줄이다. 첫 줄의 실행 시각은 3.4 의 `근거 5` 칸에 글자 그대로 옮기고 바꾼 행 수는 `근거 2` 칸에 적는다.

| 칸 | 값 |
|---|---|
| 출력의 배포 시각이 3.4 의 D 와 같은가 | |
| 종료 코드 | |
| 끝난 시각 | |

### (5) 열어보기 코드 배포

(4) 를 마친 같은 터미널에서 곧바로 한다. (4) 와 (5) 사이에는 옛 코드가 돌고 그 사이 옛 코드가 확인한 결제는 `paid_at` 이 D 뒤라 채워지지 않는다. 배포할 커밋 H 는 epic root 가 main 에 머지된 뒤의 main 커밋이다(ADR-0003 2절, 이 에픽의 task PR 은 epic root 에 머지되고 epic root 는 S5 승인 뒤에 main 에 머지된다). 결제·계약 내용 화면 문구가 이 배포에 든다(ADR-0004 2절).

시작 조건은 (4) 의 끝난 시각과 3.4 의 `근거 1`·`근거 2`·`근거 5` 가 적혀 있는 것이다. (4) 를 빠뜨리고 (5) 를 내면 이미 본 결제가 열지 않은 것으로 남는다(ADR-0003 3절 리스크).

H 를 체크아웃한 깨끗한 작업트리에서 아래를 위에서 아래로 돌린다. 앞의 확인이 통과하지 못하면 `cf:deploy` 를 하지 않는다.

```text
git status --porcelain
git rev-parse HEAD
git merge-base --is-ancestor <epic root 머지 커밋> H
git merge-base --is-ancestor R H
git diff --quiet P2 H -- <약관 파일 경로>
git ls-tree -r --name-only H -- apps/web/messages
npx wrangler deployments list
corepack pnpm cf:deploy
```

- `git status --porcelain` 은 아무것도 내지 않아야 한다. `git rev-parse HEAD` 의 값이 H 다. 3.4 의 `근거 6` 에 적는다. 3.2 의 근거에 이 에픽 보강의 빌드 커밋을 적었으면 그 커밋이 H 와 같아야 한다. 다르면 3.2 의 TC 결과가 H 의 결과가 아니므로 H 에서 돈 CIC-0002 결과로 3.2 를 다시 확인한다.
- 셋째 줄부터 여섯째 줄(머지 커밋 줄과 H 확인 1·2·4)은 D 와 상관이 없다. (4) 전에 같은 작업트리에서 먼저 돌려 두면 (4) 와 (5) 사이가 짧아진다. 일곱째 줄(H 확인 3)과 `cf:deploy` 는 (4) 뒤에 돌린다.
- 셋째 줄의 `<epic root 머지 커밋>` 은 epic root 를 main 에 머지한 PR 의 머지 커밋이다. PR 번호와 그 머지 커밋 sha 를 아래 표에 적는다. 종료 코드 0 이어야 한다. 머지 커밋이 H 의 조상이 아니면 이 커밋은 H 가 아니다.
- H 확인 넷이다. 결과는 3.4 의 `근거 7`~`근거 9` 와 `근거 12` 에 적는다.
  1. `git merge-base --is-ancestor R H` 가 종료 코드 0 이다.
  2. `git diff --quiet P2 H -- <약관 파일 경로>` 가 종료 코드 0 이다. 약관 파일이 P2 와 같다. `<약관 파일 경로>` 는 (2) 의 약관 파일 목록이다(3.3 의 `근거 5`). 종료 코드가 1 이면 E 뒤에 epic root 의 약관이 또 바뀐 것이다. (5) 를 하지 않고 (2) 를 새 E 로 처음부터 다시 낸 뒤 두 페이지 확인을 다시 하고 3.3 의 근거를 새 값으로 다시 채운 다음에 (5) 로 간다. 이 확인은 D 와 상관이 없어 (4) 전에 돌려 두면 (4) 뒤에 약관을 다시 내는 일이 없다.
  3. 5 직전에 운영 배포 기록을 다시 읽어 운영 커밋이 P2 인지 본다. `cf:deploy` 직전에 돌리는 `npx wrangler deployments list` 에서 생성 시각이 가장 늦은 항목이 3.3 의 `근거 11` 과 같으면 P2 다.
  4. 메시지 사전 키 비교다. 위 여섯째 줄이 빈 출력이면 해당 없음이다((2) 의 메시지 사전 소절. P2 에도 사전이 없다). 빈 출력이 아니면 사전마다 `diff <(git show P2:<사전> | jq -S '{openStepTerms, openStepLegal}') <(git show H:<사전> | jq -S '{openStepTerms, openStepLegal}')` 가 빈 출력이어야 한다(기존 약관 본문 키가 있으면 그 키도 고른다. 사전의 다른 키는 H 에서 늘어나는 것이 정상이다).
- 운영 커밋이 P2 가 아니면 2 와 5 사이에 다른 배포가 선 것이다. 그 배포를 낸 때의 HEAD sha R' 를 R 을 읽는 방법(2절 「운영 배포 기록과 뿌리 R」)대로 적고 R 대신 R' 로 `git merge-base --is-ancestor R' H` 를 다시 한다. 이어서 두 페이지(`/legal/refund`·`/legal/terms`)를 (2) 뒤와 같은 방법으로 다시 확인해 개정 약관이 운영에 남았는지 본다(AC-open-to-unlock-020·041, TC-open-to-unlock-028·064). R'·종료 코드·두 페이지 결과를 3.4 의 `근거 10` 에 적는다.
- 머지 커밋 줄과 H 확인 넷 중 하나라도 통과하지 못하면 (5) 를 하지 않는다. (4) 를 이미 돌렸다면 4절 1번 규칙을 따른다.
- 운영에 선 시각은 3.4 의 `근거 3` 칸에 적는다. 곧바로 3.4 의 `근거 4` 조회를 돌리고 3.3 의 `근거 14`(두 페이지 재확인)를 적는다. 3.4 의 `근거 11` 조회는 근거 3 뒤 30분이 지난 다음에 돌린다. 3.5 의 문의는 이 뒤에 처리한다.

| 칸 | 값 |
|---|---|
| epic root 머지 PR 번호와 머지 커밋 sha | |
| 머지 sha 줄의 종료 코드 | |
| 끝난 시각 | |

## 3. 다섯 항목

항목마다 칸은 상태, 확인 시각, 근거다. 개정 약관 운영 배포(3.3)와 열어보기 단계 운영 배포(3.4)와 약관 배포 뒤 열어보기 배포 전 환불 문의(3.5)는 근거를 여러 칸으로 나눈다. 3.1 에서 3.4 까지는 첫 판의 항목이고 3.5 는 이번 판에서 더한 항목이다.

### 3.1 지침 대조 완료

근거는 지침 대조 기록의 위치와 대조 날짜다. 확인 시각은 D 보다 앞서야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 | `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 대조 날짜: |

### 3.2 대조 미충족 요건의 보강안 준비

고지 요건과 시험 사용 요건이 모두 충족이면 `해당 없음` 이다. 미충족이 있으면 근거에 그 요건을 메우는 보강안을 적고 그 보강안이 열어보기 단계와 함께 운영에 나갈 수 있음을 확인한 시각을 확인 시각에 적는다. 확인 시각은 D 보다 앞서야 한다.

근거 칸에 적는 것은 보강안이 어디에 있느냐에 따라 둘로 갈린다.

- 이 에픽 안의 보강(REQ-open-to-unlock-003·022·024·025·026)이면 (5) 에 낼 빌드의 커밋 sha 와 TC-open-to-unlock-006·046·047·050·051·052·053 의 결과를 적는다. 결과는 CIC-0002 가 그 커밋에서 돈 결과의 링크다. 이 보강은 모두 (5) 의 배포에 들어 열어보기 단계와 함께 나간다(ADR-0003 2절 5번).
- CR 이나 새 에픽의 보강이면 그 머지 위치를 적는다.

2026-10-13 에 처음 읽은 대조 결과는 고지 요건을 미충족으로 읽었다(A-open-to-unlock-01). 최종 대조가 이 에픽 보강 뒤 충족으로 남으면 이 항목은 `해당 없음` 이다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 | |

### 3.3 개정 약관 운영 배포

근거는 (2) 의 약관 배포 가지 기록과 운영 두 페이지 확인(AC-open-to-unlock-020·041)이다. 두 페이지 확인은 「이전 판」 접힘을 뺀 지금 판 본문으로 한다. 확인 시각은 (2) 의 배포가 운영에 선 시각이고 D 보다 늦지 않아야 한다. 이 시각이 3.5 의 T 다.

- 근거 1~13 과 근거 15·16 을 채우고 배포 전 확인 셋(근거 8~10)이 모두 `통과` 이고 근거 15 의 다섯 종료 코드가 모두 0 일 때 `확인됨` 으로 적는다.
- 근거 8~10 칸에는 종료 코드나 출력 요약과 함께 `통과` 또는 `실패` 를 적는다.
- 근거 12·13 에서 「이전 판」 접힘 안에서 찾은 건수는 실패로 세지 않는다. 지금 판 본문에서 찾은 건수가 실패 기준이다.
- 근거 14 는 (5) 뒤에 채운다. `확인됨` 의 조건이 아니다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 R sha | |
| 근거 2 R 의 출처 | |
| 근거 3 R 을 읽을 때 배포 목록에서 생성 시각이 가장 늦은 항목 (그 생성 시각이 근거 2 의 배포 시각과 맞는가) | |
| 근거 4 `git merge-base --is-ancestor R main` 종료 코드 | |
| 근거 5 가져온 파일 목록 (E 에서 `git checkout E --` 로 가져온 경로 인자 전체. 테스트 파일과 약관 파일 목록 밖 경로가 없는가. TASK-7 PR 본문이 확정한 목록과 같은가) | |
| 근거 6 E sha (`git rev-parse origin/epic/open-to-unlock` 값), 약관 task PR 의 머지 커밋, E 에서 돈 CIC-0002 결과 링크 (TC-open-to-unlock-027·060~063 green) | |
| 근거 7 P2 sha | |
| 근거 8 확인 1 운영 커밋이 여전히 R (배포 목록에서 생성 시각이 가장 늦은 항목이 근거 3 과 같은가) | |
| 근거 9 확인 2 `git merge-base --is-ancestor R P2` 종료 코드 | |
| 근거 10 확인 3 `git diff --name-only R P2` 결과 (약관 파일 목록 안의 경로만 있는가) | |
| 근거 11 (2) 직후 배포 목록에서 생성 시각이 가장 늦은 항목 | |
| 근거 12 환불 정책 페이지 확인 (AC-open-to-unlock-020·041. 확인 시각과 검색어별 건수를 지금 판 본문과 「이전 판」 접힘 안으로 나눠) | |
| 근거 13 이용약관 페이지 확인 (AC-open-to-unlock-041. 확인 시각과 검색어별 건수를 지금 판 본문과 「이전 판」 접힘 안으로 나눠) | |
| 근거 14 (5) 뒤 재확인 (확인 시각과 그때의 운영 커밋 H sha 와 두 페이지 결과) | |
| 근거 15 P2 로컬 게이트 (CIC-0001 다섯 명령의 종료 코드. install, test, typecheck, lint, build 순. P2 를 체크아웃한 깨끗한 작업트리에서) | |
| 근거 16 메시지 사전 확인 (`git ls-tree -r --name-only R -- apps/web/messages` 와 E 의 결과가 모두 빈 출력이면 `해당 없음`. 아니면 jq 비교 결과) | |

### 3.4 열어보기 단계 운영 배포

- 근거 칸을 모두 채우고 아래 조회를 마친 뒤에 `확인됨` 으로 적는다.
- 3.2 가 `확인됨` 도 `해당 없음` 도 아니면 이 항목을 `확인됨` 으로 적지 않는다.
- 확인 시각은 근거 칸을 모두 채운 시각이다.
- 근거 3(새 코드가 선 시각)은 근거 1(D)과 근거 5(채우기 실행 시각)보다 뒤여야 한다. 아니면 (4) 와 (5) 의 순서가 뒤바뀐 것이므로 `확인됨` 으로 적지 않는다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 배포 시각 D | |
| 근거 2 (4) 가 바꾼 행 수 | |
| 근거 3 새 코드가 선 시각 ((5) 가 운영에 선 시각이자 새 결제 화면 문구가 운영에 선 시각) | |
| 근거 4 `paid_at` 이 D 와 근거 3 의 시각 사이이고 `opened_at` 이 빈 행 수 | |
| 근거 5 채우기 실행 시각 ((4) 출력 첫 줄의 `실행 시각`) | |
| 근거 6 H sha ((5) 의 배포 커밋. epic root 가 main 에 머지된 뒤의 main 커밋) | |
| 근거 7 H 확인 1 `git merge-base --is-ancestor R H` 종료 코드 | |
| 근거 8 H 확인 2 `git diff --quiet P2 H -- <약관 파일 경로>` 종료 코드 | |
| 근거 9 H 확인 3 (5) 직전 운영 커밋이 P2 인가 (`예` 또는 `아니오`) | |
| 근거 10 근거 9 가 `아니오` 일 때 그 운영 커밋 R' 와 `git merge-base --is-ancestor R' H` 종료 코드와 두 페이지 재확인 결과 (`예` 이면 `해당 없음`) | |
| 근거 11 근거 3 뒤 30분 안의 결제 확인 칸 체크 건수 | |
| 근거 12 H 확인 4 메시지 사전 확인 (`git ls-tree -r --name-only H -- apps/web/messages` 가 빈 출력이면 `해당 없음`. 아니면 jq 비교 결과) | |

판독 규칙: 결제 확인 칸 체크 시각이 새 결제 화면 문구가 운영에 선 시각보다 앞이면 옛 문구, 같거나 뒤면 새 문구에 동의한 것으로 읽는다

근거 4 를 세는 읽기 전용 조회다. select 한 문장만 쓴다. `<D>` 와 `<근거 3>` 에는 위 칸의 값을 그대로 넣는다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select count(*) as gap_rows from purchases where settled = 1 and product_id in ('luck-deep', 'match-deep') and opened_at is null and julianday(paid_at) >= julianday('<D>') and julianday(paid_at) <= julianday('<근거 3>')"
```

구간은 양 끝을 포함한다. `paid_at` 이 D 와 같은 행은 (4) 의 채우기에 들지 않아 새 코드가 서기 전에 열람 시각 없이 남는다. 0 이 아니어도 수를 그대로 적는다. 이 문서는 그 행의 처리를 정하지 않는다.

이 조회는 (5) 가 운영에 선 직후에 돌리고 조회한 시각을 `근거 4` 칸에 함께 적는다. 새 코드가 선 뒤 구매자가 열어보기를 누르면 그 행의 열람 시각이 채워져 수가 줄어든다.

근거 11 을 세는 읽기 전용 조회다. select 한 문장만 쓴다. `<근거 3>` 에는 위 칸의 값을 그대로 넣는다. 구매 기록 `purchases.consented_at`(결제 확인 칸을 받은 시각, 마이그레이션 0004)을 센다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select count(*) as consent_rows from purchases where product_id in ('luck-deep', 'match-deep') and consented_at is not null and julianday(consented_at) >= julianday('<근거 3>') and julianday(consented_at) <= julianday('<근거 3>', '+30 minutes')"
```

구간은 양 끝을 포함한다. 구매 기록에 남은 체크 시각만 센다. 체크하고 결제를 끝내지 않은 시도는 기록에 없다. 이 수는 판독 규칙으로 옛 문구와 새 문구를 가를 때 경계 근처 체크가 얼마나 되는지 알려 준다. 근거 3 뒤 30분이 지난 다음에 조회하고 조회한 시각을 `근거 11` 칸에 함께 적는다. 두 조회 문장은 `--local` 이나 `--remote --env dev` 로 먼저 돌려 형식 오류가 없는지 볼 수 있다.

D 변경 이력이다. (4) 를 새 D' 로 다시 실행할 때마다 한 줄을 더한다.

| 이전 D | 이전 D 로 바꾼 행 수 | 새 D' | 사유 |
|---|---|---|---|
| | | | |

### 3.5 약관 배포 뒤 열어보기 배포 전 환불 문의

이번 판에서 더한 항목이다. (5) 가 운영에 선 뒤에 채우는 항목이라 (4)·(5) 의 시작 조건이 아니다. 칸은 상태와 확인 시각과 근거 둘이고 문의마다 한 줄씩 적는 표가 따른다.

- 구간은 3.3 의 확인 시각 T 뒤부터 3.4 의 `근거 3`(새 코드가 선 시각) 앞까지다. (4) 와 (5) 사이에 접수된 문의도 든다.
- 이 구간에 접수된 환불 문의는 옛 환불 스크립트로도 새 환불 스크립트로도 바로 판정하지 않는다. 접수 시각만 아래 표에 적고 결과 칸을 `미처리` 로 둔다.
- (5) 가 운영에 선 뒤 문의마다 새 환불 스크립트를 `--inquiry-at <문의 접수 시각>` 으로 돌린다. 그 문의의 구매가 D 전에 결제 확인됐으면 채우기로 열람 시각이 D 라 `열람함` 으로 거절되고 기록은 바뀌지 않는다(AC-open-to-unlock-037).
- `확인됨` 은 `근거 2` 가 채워져 있고(0 포함) 표의 줄 수와 같으며 결과가 `미처리` 인 줄이 없을 때 적는다. 건수가 0 이면 0 을 적고 표를 비운 채 `확인됨` 으로 적는다. 이 항목에는 `해당 없음` 을 쓰지 않는다. 확인 시각은 이 조건을 채운 시각이다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 처리 규칙 | 약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 환불 문의는 열람 시각 채우기를 마친 뒤 새 환불 스크립트로 판정한다 |
| 근거 2 접수 건수 (문의 메일함에서 접수 시각으로 센 구간 안의 문의 수. 없으면 0) | |

문의마다 새 환불 스크립트를 돌린다. 새 판은 H 를 체크아웃한 작업트리(또는 H 를 담은 뒤의 main)에서 돌린다. P2 작업트리에는 옛 판이 있다. 스크립트에는 문의에 적힌 결제 아이디를 넘긴다. dry-run 이 기본이고 환불로 판정되면 같은 명령에 `--execute` 를 붙여 다시 돌린다. 인자는 `scripts/ops/refund.mjs` 머리말을 따른다.

```text
node scripts/ops/refund.mjs <결제 아이디> --reason "<사유>" --inquiry-at <문의 접수 시각> --remote
```

종료 코드는 0 이 환불(`--execute`)이거나 dry-run 계획이고 2 가 판정 거절(열람함·기간 지남, 이미 취소됨·결제 완료 아님 등)이며 1 이 오류다. 출력 첫 줄 `실행 시각: …` 을 표에 옮긴다(TASK-5). 표에는 결과를 정한 마지막 실행을 적는다. 환불은 `--execute` 실행이고 거절과 오류는 그 판정이 나온 실행이다. 구매 id 는 출력 끝 JSON 줄의 `purchaseId` 다. 아직 돌리지 않은 줄은 결제 아이디로 읽기 전용 조회를 돌려 찾는다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select id from purchases where payment_id = '<결제 아이디>'"
```

| 구매 id | 문의 접수 시각 | 새 환불 스크립트 실행 시각 | 결과 |
|---|---|---|---|
| | | | |

- 결과는 `환불` · `거절: 열람함` · `거절: 기간 지남` · `오류` · `미처리` 다섯 중 하나다. 아직 돌리지 않은 문의는 `미처리` 로 두고 실행 시각 칸을 비운다.
- 종료 코드 2 가운데 열람함·기간 지남이 아닌 거절(이미 취소됨·결제 완료 아님 등)은 `오류` 로 적고 출력의 사유를 같은 칸에 덧붙인다.
- 결과가 `미처리` 가 아닌 줄의 실행 시각은 3.4 의 `근거 5`(채우기 실행 시각)보다 뒤여야 한다. 아니면 채우기를 마치기 전에 판정한 것이므로 이 항목을 `확인됨` 으로 적지 않는다(AC-open-to-unlock-038).
- 문의 접수 시각은 3.3 의 확인 시각(T) 뒤이고 3.4 의 `근거 3` 앞이어야 한다. 이 밖의 문의는 이 표에 넣지 않는다.

## 4. 운영 규칙

1. (5) 가 실패하거나 미뤄지면 (4) 를 새 D' 로 다시 실행하고 3.4 의 `근거 1 배포 시각 D` 를 D' 로, `근거 2` 를 D' 실행이 바꾼 행 수로 고친다. 옛 D 와 그때 바꾼 행 수는 D 변경 이력에 남긴다. D 와 D' 사이에 확인된 기록만 D' 로 채워지고 이미 D 로 채운 행은 바뀌지 않는다. (5) 가 한 번이라도 운영에 선 뒤에는 (4) 를 다시 실행하지 않는다. 새 코드가 선 뒤 확인된 결제가 열지 않았는데도 열람 시각을 받기 때문이다.
2. 롤백은 (2) 만 되돌린다. 마이그레이션 0005 가 더한 열은 지우지 않는다.
3. (5) 뒤에는 롤백하지 않고 앞으로 고친다. 운영 결제가 열려 있어 옛 코드로 돌아가면 D 뒤에 확인된 실구매에 열람 시각 없이 본문이 나간다(REQ-open-to-unlock-009).
4. (4) 가 채운 열람 시각은 어느 경우에도 지우지 않는다.
5. 매달 대조 도구는 `node apps/web/scripts/ops/unopened-rate.ts --deployed-at <D> --measured-at <M> --remote` 와 `node apps/web/scripts/ops/refunded-after-open.ts --deployed-at <D> --remote` 로 돌린다. `<D>` 에는 3.4 에 마지막으로 적은 D 를 넣고 `<M>` 에는 그 달 1일 00:00+09:00 을 넣는다(TC-open-to-unlock-032). 출력 첫 줄의 D 가 같은지 5절 표에 적는다. 다르면 그 출력을 쓰지 않는다.
6. 환불 스크립트 새 판은 (5) 뒤에만 운영 문의에 쓴다. 새 판은 `scripts/ops/refund.mjs` 이고 TASK-5 가 만든다. 새 판이 읽고 쓰는 열은 (1) 전에는 운영 D1 에 없다. 새 판의 열람 판정은 ADR-0003 2절 5번대로 (5) 의 배포에 든다. (4) 전에는 D 전 결제의 열람 시각이 비어 있어 이미 본 결제도 열지 않은 결제로 읽힌다.
7. 약관 운영 배포 T 뒤 새 코드가 선 시각 전에 접수된 환불 문의는 옛 환불 스크립트로도 새 환불 스크립트로도 바로 판정하지 않는다. 접수 시각만 3.5 의 표에 적고 결과 칸을 `미처리` 로 둔다. (5) 가 선 뒤 문의마다 새 환불 스크립트를 `--inquiry-at <문의 접수 시각>` 으로 돌린다. (4) 와 (5) 사이에 접수된 문의도 이 규칙에 든다(ADR-0003 2절 보류 규칙).
8. (4) 를 새 D' 로 다시 실행하면 3.4 의 `근거 5`(채우기 실행 시각)도 D' 실행 출력 첫 줄의 실행 시각으로 고친다. 옛 실행 시각은 D 변경 이력의 사유 칸에 함께 적는다.

## 5. 매달 대조 기록

| 실행 날짜 | 도구 | 넣은 D | 넣은 측정 시각 | 출력 첫 줄의 D | 같은가 |
|---|---|---|---|---|---|
| | | | | | |
