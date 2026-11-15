# context TASK-21 — TC-049·TC-034 원문, 시험 자식 실행 규칙, 골든 prior-acceptance-inventory.json

S4b 워커는 Product 저장소를 읽지 못한다. 아래는 2026-11-14 S3 재실행 뒤 테스트 계획의 해당 절을 글자 그대로 옮긴 사본이다. 공통 규칙(픽스처 P1·P2, 시각 `T_NEW`, `server-only` 대체, 결제 화면 시험 진입점)은 `context/TASK-0d.md`, 골든 출처 커밋 찾기와 머리 칸 규칙은 `context/TASK-0b.md` 와 같다.

## 1. 출처

| 원본 경로(Product) | git_blob | 실린 곳 |
|---|---|---|
| epics/epic-20261104/test-plan.md | 5bfb251640aaedae460152b9eee444a10b9ba2ad | 1절 「시험 자식 실행」·「골든 파일」 머리와 `prior-acceptance-inventory.json` 줄(아래 3절), TC-034(아래 2절), TC-049(아래 2절), 4절 시험 시간 줄(아래 4절), N절 9·15 발췌(아래 4절) |
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 721ae2f5368c943b7d6ff5949a5c1712fcf1f265 | 2.4 미리보기 카드 글 문단(`context/TASK-22.md` 2절) |

## 2. TC 원문

### TC-epic-20261104-034 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 새 판에서 실패 0 이다
verifies: AC-epic-20261104-032; oracle: integration; baseline: green

- 전제: 골든 `prior-acceptance-inventory.json`. 1절 「시험 자식 실행」.
- 동작: 골든의 `paths` 가 비지 않았고 다섯 에픽 이름이 모두 든 경로가 있으며 `epic-20261104` 가 든 경로가 없는지 먼저 본다. `paths` 전체를 자식 실행으로 한 번 돌려 리포트를 읽는다. 리포트의 파일마다 통과한 시험 이름 앞머리 TC ID 집합과 skip·todo 수를 모은다.
- 관측 결과: `numFailedTests` 가 0 이고 자식 종료 코드가 0 이다(실패가 있으면 파일 경로와 시험 이름을 실패 메시지에 싣는다). 골든 `paths` 의 파일이 모두 리포트에 있다. 골든 파일마다 `tc_ids` 의 모든 TC ID 가 지금 리포트의 같은 파일 통과 시험 앞머리에 있다(시험을 지우거나 skip 으로 돌려 통과시키지 않았다. 빠진 TC ID 를 싣는다). 파일마다 skip·todo 수가 골든 `skipped` 이하다. 이 TC 는 결과만 본다. 고친 단언이 문장·순서·Key 기대값만 바꿨는지, 통째 비교를 칸 견줌으로 바꾼 단언이 보던 칸과 기대값을 지켰는지(ADR-0029 2.9)는 그 시험을 고친 task PR 의 검토가 diff 로 본다(N절 15). N절 3 의 CR 이 승인되기 전에는 그 CR 이 필요한 단언을 고칠 수 없어 이 TC 가 red 로 남을 수 있다.

### TC-epic-20261104-049 결제 미리보기 카드 글이 투명도·가림 없이 그려진다
verifies: NFR-epic-20261104-01; oracle: integration

- 측정 방법: `checkoutPageElement({ product, subjectId, locale: 'ko', now: T_NEW })` 를 luck-deep(P1 결과)·match-deep(잠긴 궁합)으로 렌더하고 JSDOM 으로 읽는다. `04.preview_card` 와 그 모든 자손, 그리고 `preview_card` 에서 `04.checkout_block` 까지의 조상(둘 포함)의 class 토큰과 `style` 속성을 모은다. 판정 함수를 견본으로 먼저 본다: class 토큰 `opacity-60`·`text-muted/60`·`text-[#333]/50`·`bg-gradient-to-b`·`bg-linear-to-b`·`from-transparent`·`mask-b-from-50%` 는 위반, `opacity-100`·`text-muted`·`bg-card`·`border-line` 은 위반이 아니다. `style` 의 `opacity` 가 1 이 아닌 값, `color` 의 `rgba(`·`hsla(`·`/` 알파, `mask`·`-webkit-mask`, `linear-gradient`·`radial-gradient` 는 위반이다.
- 기준값: 두 렌더 모두 `preview_card` 가 1개이고 `04.preview_desc` 글이 비지 않았으며, 모은 class 토큰과 `style` 에서 위반이 0건이다(있으면 요소 경로와 토큰을 실패 메시지에 싣는다). 위반 꼴은 ADR-0029 2.4 가 미리보기 카드 글에 걸지 말라고 적은 것(불투명도·색 투명도 꼴 클래스, 글자 위 그라데이션 가림)이다. 계산된 대비 값은 jsdom 이 내지 못하므로 TC-epic-20261104-047 이 실제 브라우저로 잰다. 이 TC 는 그 측정 전에 같은 결함이 다시 들어오는 것을 막는다.

S4a 가 본 지금 값(epic root, 2026-11-14): `apps/web/components/premium/LuckChapterCard.tsx` 65행 `text-[var(--color-gold)]/80`, 68행 `text-[var(--color-text)]/85`, `apps/web/components/premium/MatchAxisCard.tsx` 30행 `text-[var(--color-gold)]/70`. 미리보기 카드는 `plain` 갈래로 이 카드를 그린다. 그래서 TC-049 는 작성 직후 assertion 으로 실패할 것이다. 판정 함수의 색 투명도 꼴은 임의 값 괄호(`text-[var(--color-gold)]/80`)도 위반으로 잡아야 한다(견본 `text-[#333]/50` 과 같은 꼴).

## 3. 테스트 계획 1절 사본

- 시험 자식 실행(TC-epic-20261104-017·034): 테스트 파일 안 도움 함수가 CIC-0002 와 같은 작업 디렉터리에서 `corepack pnpm test <경로…> --reporter=json --outputFile.json=<임시 파일>`(이름 거르기가 있으면 `-t <정규식>` 을 더한다)을 `child_process.spawnSync` 로 돌리고 그 JSON 리포트를 읽는다. 자식 환경에서 `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 를 지운다. 경로 목록에 `epic-20261104` 가 든 경로는 넣지 않는다(자기 자신을 다시 돌리지 않는다). 읽은 리포트마다 거짓 통과를 막으려고 먼저 단언한다: 임시 파일이 있고 JSON 으로 읽힌다, `numTotalTests` 가 1 이상이다, `numFailedTests`·`numPassedTests`·`numPendingTests`·`numTodoTests` 가 `testResults[].assertionResults[].status` 를 센 값과 같다, 자식 종료 코드가 0 인 것과 `numFailedTests` 가 0 인 것이 같은 참·거짓이다. 이 TC 들은 파일 안 시간 제한을 10분으로 둔다.

골든 파일: TASK-0b 가 이 에픽 epic root 가 갈라진 main 커밋에서 아래를 뽑아 `test/acceptance/epic-20261104/__golden__/` 에 커밋한다. 파일마다 머리 칸 `source_commit`(뽑은 커밋 sha)과 `extracted_by`(뽑은 명령)를 둔다. 뽑는 코드는 그 커밋에 이미 있는 심볼만 쓴다. 그 동작을 바꾸는 PR 보다 앞선 PR 에 담는다(ADR-0030 7절 전제). CI 는 git 을 부르지 않고 커밋된 파일만 읽는다.

- `prior-acceptance-inventory.json`: 그 커밋에서 1절 「시험 자식 실행」 으로 돌린 앞 에픽 시험 목록. 칸은 `paths`(epic-20261102·result-expectation-gap·fortune-calendar·open-to-unlock·e2-e3-54-23 의 인수 시험 디렉터리, smoke 문자열을 단언하는 시험 파일, ADR-0019 골든 시험 파일. 모두 CIC-0001·0002 가 이미 돌리는 경로다), 파일마다 `tc_ids`(통과한 시험 이름 앞머리 `^TC-[a-z0-9-]+-[0-9]{3}` 의 집합)·`skipped`(skip 과 todo 수)·`total`, 그리고 `legal_list`(open-to-unlock 테스트 계획에서 법정 문장 목록을 보는 TC ID 와 그 시험 파일 경로. TASK-0b 가 그 계획과 파일을 읽어 적는다)다. 그 커밋 실행의 `numFailedTests` 가 0 이었는지도 적는다(0 이 아니면 TASK-0b 가 사람 대기로 올린다).

S4a 주: 이 골든은 TASK-0b 가 끝난 뒤 테스트 계획에 더해졌다. 그래서 이 task(TASK-21)가 뽑는다. 「TASK-0b」 를 「TASK-21」 로 읽는다. `legal_list` 의 open-to-unlock 테스트 계획은 워커가 읽지 못한다. 그 칸은 `test/acceptance/open-to-unlock/`·`integration_test/acceptance/open-to-unlock/` 에서 시험 이름이나 본문에 법정 문장 목록(`OPEN_STEP_*`·법정 문장)을 단언하는 시험의 TC ID 와 파일 경로로 채우고, 계획을 직접 대조하지 못했다고 골든 옆 주석이나 PR 본문에 적는다. 출처 커밋에서 뽑을 때는 일회 worktree 를 그 커밋으로 열어 돌린다(`git worktree add --detach <임시 경로> <커밋>`, 끝나면 `git worktree remove`).

## 4. 그 밖 발췌

- 4절 시험 시간: 「TC-epic-20261104-031(83회 렌더)·046(지연 2초 × 다섯)과 시험 자식 실행을 쓰는 017·034 는 vitest 기본 제한을 넘을 수 있어 파일 안에서 시간 제한을 정한다. job 명령에 인자를 더하지 않는다. 034 는 CIC-0002 가 이미 돌리는 앞 에픽 인수 시험을 한 번 더 돌리므로 그 job 시간이 그만큼 는다.」
- N절 9: 「`baseline: green` 은 TC-epic-20261104-020·021·026·027·033·034 에만 붙였다. … 034 는 앞 에픽 시험이 바꾸기 전처럼 통과하는지만 본다(반복 2 에서 더함, N절 15).」
- N절 15 의 TC-034 줄: 「S4a 는 034 를 작성 task(`authors`)와 앞 에픽 시험을 고치는 task 마다(`tested-by`) 배정한다. 그 task 들이 모두 034 를 green 으로 지켜야 한다.」
- 테스트 루트(4절): integration TC 는 `integration_test/acceptance/epic-20261104/`, 골든은 `test/acceptance/epic-20261104/__golden__/`. integration TC 파일 머리에 `// @vitest-environment node`. 코드 앵커는 TC-ID 를 시험 이름 앞머리에 둔다.
