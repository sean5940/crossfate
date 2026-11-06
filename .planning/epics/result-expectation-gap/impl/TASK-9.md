<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: draft
epic-key: result-expectation-gap
task-id: TASK-9
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-9.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-9 배포 체크리스트에 이관·배포 전 확인·한 배포와 D·배포 뒤 확인·P·전환 대조·다시 묻기 항목을 둔다

## 판정 요약

- 만드는 것: Source 문서 `.planning/epics/result-expectation-gap/deploy-checklist.md` 새 파일 1개. ADR-0020 6절 항목 아홉(이관 운영 적용 ... 다시 묻기 기록)마다 상태·확인 시각·근거 칸과 6절 근거 목록, 할 일·명령, 롤백 줄, 실패 관측 줄을 둔다. 코드는 한 줄도 바꾸지 않는다. 문서가 200줄을 넘기므로 batch 둘(항목 1~5, 항목 6~9와 마무리 절)로 나눈다.
- 지금 판정할 것(task V·brief·ADR 과 다르게 가는 결정과 상류에 올릴 사실):
  1. 이관 파일 이름은 이 작업트리에 있는 `apps/web/migrations/0008_result_reactions.sql` 로 적는다. context 3절은 0006 이라 했고 TASK-0a 구현 문서 N절도 0006 이었으나, 지금 파일은 0008 이다(`ls` 확인). 머지 때 번호가 바뀌면 이 줄을 같은 꼴로 고친다(task 3절).
  2. 두 스크립트 명령은 `node apps/web/scripts/ops/conversion-rate.ts --from <S> --to <E> --remote` 꼴로 적는다. task 명세의 CLI 는 `--from`·`--to` 뿐인데 `ops-cli.ts` 머리 주석은 `--local`·`--remote` 중 하나를 꼭 받는다고 한다. 두 스크립트 몸체는 TASK-0a 스텁이라(`conversion-rate.ts` 10행까지 스텁) 최종 꼴은 TASK-6 이 정한다. 체크리스트에는 `--remote` 를 넣어 적고 TASK-6 이 다른 꼴로 머지하면 그 줄을 고친다.
  3. 처리방침 개정일에 D 의 KST 날짜를 넣는 단계가 TASK-7 이 둔 자리와 같은지는 확인하지 못했다. 이 작업트리의 `apps/web/app/[locale]/legal/[slug]/page.tsx` 에는 `ReactionPrivacyItem` 이 아직 없다(TASK-7 미머지). 체크리스트에는 ADR-0020 2절·TASK-0a 조사 결과(`updatedAt` 을 D 의 KST 날짜로 바꾸고 지금 판 글을 `previous` 맨 앞에 더함)대로 쓰고 「TASK-7 자리 대조」 칸을 비워 둔다. 또 D 는 배포가 끝나야 알 수 있는데 개정일은 배포 코드에 들어 있어야 해서 순서가 맞물린다. 배포 전에 배포 예정일(KST)을 넣고, 끝난 시각의 KST 날짜가 다르면(자정 넘김) 개정일만 고쳐 다시 내고 그 배포가 끝난 시각을 D 로 삼는 줄을 둔다. 이 풀이는 task 의 "다시 내면 그 배포가 끝난 시각을 D 로"에서 끌어낸 가정이다.
  4. P 근거가 모호하다. payment-launch TASK-6 완료 기록은 2026-10-11 에 "실카드 결제와 콘솔 취소"까지 했다고 적는다(그 task 파일 64행). 이것이 첫 비테스트 결제인지 확인용 결제인지 이 문서에서 가르지 않는다. 체크리스트는 P 의 근거를 두 갈래(TASK-6 체크리스트 줄 또는 첫 비테스트 결제 행의 `paid_at`)로 두고 값은 자리로 둔다.
  5. 항목 제목 아홉은 ADR-0020 6절 항목 목록(`context/TASK-0a.md` 443행)의 글자 그대로 쓴다. 다만 task 2절의 항목 이름 나열은 `테스트 결제 금액 분포`·`배포 빌드 확인` 등 같은 아홉이고 어긋남이 없다.
- 남은 위험: (a) TC-030·031·032 서명은 D 뒤에만 가능해 S5 출구와 때가 어긋난다. task N절대로 사람이 만든 면제(WVR)로 넘기며 이 문서가 풀 수 없다. (b) V2 [device] 는 기계 게이트가 아니다. 칸 존재는 static 행으로 따로 받고 PR 본문 대응표는 사람이 읽는다. (c) 이관 번호·스크립트 CLI 꼴·개정일 자리 셋은 머지 전 값이 바뀔 수 있다. (d) 이 문서는 운영 값(구매 금액, 시각, 시크릿)을 하나도 적지 않으므로 칸이 모두 `미확인` 으로 시작한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 이관 파일 번호(0006 대 0008)와 머지 때 재번호 | TASK-0a 머지 결과 | 머지 때 `ls apps/web/migrations` 로 확인해 항목 1 의 파일 이름 줄을 고친다 |
| 스크립트 CLI 에 `--remote` 가 들어가는지 | TASK-6 (ADR-0018 6절) | TASK-6 머지 뒤 항목 7·8·부록 명령 줄을 같은 꼴로 고친다 |
| 처리방침 개정일 자리와 D 날짜 순서 | TASK-7 | TASK-7 머지 뒤 「TASK-7 자리 대조」 칸을 채우고 개정일 줄이 다르면 고친다 |
| P 의 값을 정하는 근거(2026-10-11 실카드 결제가 비테스트인가) | 운영자 | 항목 7 의 두 갈래 중 하나로 운영자가 정한다 |

## 1. 가정·전제

- A1: 새 문서 하나만 만든다. 코드, 다른 에픽 체크리스트(`.planning/epics/open-to-unlock/deploy-checklist.md`, payment-launch 체크리스트)는 고치지 않는다. open-to-unlock 문서는 꼴(쓰는 법, 단계별 명령 블록, 칸 표, 운영 규칙)만 따른다.
- A2: 모든 상태 칸은 `미확인`, 확인 시각·근거 칸은 빈 자리로 둔다. 운영 값, 접근 토큰, 비밀 값, 계정 식별 값은 쓰지 않는다. 낱말 `secret`·`token`·`password` 는 "적지 않는다" 는 설명 문장 안에서만 쓴다(V3).
- A3: 운영 D1 이관 적용, 운영 배포, 측정 실행, 서명은 모두 사람이 한다. 이 문서는 명령과 칸만 준다. `d1:remote`·`cf:deploy` 는 사용자 승인 뒤에 한다는 문장을 쓰는 법에 둔다(AGENTS.md 배포 절).
- A4: 시각 규칙은 open-to-unlock 문서와 같다. 초 단위 ISO 8601, 오프셋 `+09:00`.
- A5: 새 화면을 띄우지 않는다. 컨테이너 대안 판단은 해당 없음(문서 task).
- A6: 명령은 `apps/web` 에서 부르는 `wrangler`·`corepack pnpm` 과 저장소 뿌리의 `node apps/web/scripts/ops/*.ts` 로 나눠 적는다. 근거는 AGENTS.md 배포 절의 `d1:remote` 순서와 `ops-cli.ts` 머리 주석이다.
- A7: 구조는 번호 절 둘이다. `1. 쓰는 법`, `2. 아홉 항목`(항목마다 소절 `2.1`~`2.9`), `3. 운영 규칙`(롤백·실패 관측·반응 집계 선택 명령), `4. 대조 기록`. 항목 소절이 곧 6절 항목 목록 순서다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.planning/epics/result-expectation-gap/deploy-checklist.md` | 신규 | 배포 체크리스트(이 task 의 산출물) | read |
| `.planning/epics/result-expectation-gap/impl/TASK-9.md` | 신규 | 이 구현 문서 | read |

읽기만 하고 고치지 않는 참조 파일은 모두 실재를 확인했다: `.planning/epics/open-to-unlock/deploy-checklist.md`(꼴), `.planning/epics/result-expectation-gap/context/TASK-0a.md`(ADR-0020 2절·6절, 443~453행, 393~464행), `context/TASK-0b.md`(TC-030 283행, TC-031 290행, TC-032 297행), `apps/web/migrations/0008_result_reactions.sql`, `apps/web/scripts/ops/{conversion-rate,reaction-tally,ops-cli}.ts`, `.github/workflows/ci.yml`(CIC-0001 `cic-0001-local-gates`·CIC-0002 `cic-0002-acceptance`).

찾지 못해 자리로 두는 값: `apps/web/server/results/__fixtures__/selection-base.json`(TASK-1 이 만들 파일이라 이 작업트리에 아직 없다. 항목 4 는 경로만 적는다), payment-launch P 시각 값, TASK-7 개정일 자리, 운영 값 전부.

**손대지 말 것**: 위 참조 파일 전부, 특히 open-to-unlock·payment-launch 체크리스트.

## 3. Commit 로드맵

문서 하나라 batch 는 책임 기준으로 나눈다. 둘 다 같은 파일을 편집하고 파일 수는 1개다. 한 batch 가 200줄을 넘지 않게 항목을 나눈다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰는 batch 는 없고 테스트 파일은 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 체크리스트 앞부분: 쓰는 법과 항목 1~5(이관, 처리방침 확인, 금액 분포, 빌드 확인, 한 배포와 D) | `.planning/epics/result-expectation-gap/deploy-checklist.md` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` |
| 2 | 체크리스트 뒷부분: 항목 6~9(배포 뒤 확인, P, 전환 대조, 다시 묻기), 운영 규칙, 대조 기록 | `.planning/epics/result-expectation-gap/deploy-checklist.md` | 같은 래퍼 한 줄 |

게이트와 테스트는 이 래퍼로만 돌린다(`corepack pnpm` 을 개별로 부르지 않는다). 래퍼가 V4 의 다섯 명령과 변경 파일 경계를 본다.

### batch 1 항목별 할 일·명령·근거 목록 초안

체크리스트 항목 제목(6절 글자 그대로): 항목 칸은 상태(확인됨 | 해당 없음 | 미확인), 확인 시각(오프셋이 붙은 ISO 8601), 근거.

0. 쓰는 법 절: open-to-unlock 1절을 옮긴다(승인 뒤에만 `d1:remote`·`cf:deploy`, 시각 꼴, 상태 셋, 비밀 값 금지). 커밋 이름도 정한다. B 는 빌드 커밋, D 는 항목 5 의 배포가 운영에 선 시각, P 는 항목 7 의 시각이다.
1. **이관 운영 적용**: 할 일은 운영 D1 에 `apps/web/migrations/0008_result_reactions.sql` 을 적용하는 것이다. 표와 색인만 더하고 기존 표는 바꾸지 않아 옛 코드와 함께 돈다(그래서 배포 전에 먼저). 명령은 `cd apps/web` 에서 `npx wrangler d1 migrations list crossfate-db --remote`(대기 목록이 이 파일 하나인지 본다. 다른 이관이 함께 있으면 `d1:remote` 를 돌리지 않고 먼저 확인), `npx wrangler d1 time-travel info crossfate-db`(북마크 기록), `corepack pnpm d1:remote`, `npx wrangler d1 execute crossfate-db --remote --command "pragma table_info(result_reactions)"`(칸 넷 확인), `npx wrangler d1 execute crossfate-db --remote --command "select count(*) from result_reactions"`(0). 근거 칸: 이관 파일 이름, 적용 시각, 적용 뒤 `result_reactions` 행 수.
2. **처리방침 반응 기록 항목 운영자 확인**: 운영자가 배포 직전 빌드(항목 4 의 B)를 로컬에서 띄우거나 개발 서버(`env.dev`, AGENTS.md 배포 절 개발 서버 줄)에서 ko·en 처리방침을 연다. 확인할 것: 항목 제목·수집 항목·목적·보유 문구가 UX-result-expectation-gap-04 3절 표 ko·en 과 글자가 같은가, 놓은 자리(KR.ko 는 4번 「결과 주소와 공개 범위」 뒤, 5번 「보유 기간과 파기」 앞. 나머지 열한 판은 판마다 위치를 TASK-7 이 정한 대로 적는다), 「이전 판」 접힘 안에는 없는가, 개정일(`updatedAt`)과 지난 판 더하기가 맞는가. 개정일 줄은 판정 요약 3번의 순서 풀이를 쓴다. 근거 칸: 확인한 ko·en 문구와 판마다 놓는 자리, 개정일 처리, 법무 검토 날짜와 결과(받았으면). 별도 칸 「TASK-7 자리 대조」(TASK-7 머지 뒤 채움).
3. **테스트 결제 금액 분포**: 운영 D1 읽기 전용 쿼리 한 문장. `npx wrangler d1 execute crossfate-db --remote --command "select count(*) as test_rows, min(case when amount > 1000 then amount end) as min_real from purchases where product_id = 'luck-deep' and settled = 1"` 꼴. `currency` 칸이 운영 D1 에 있으면 `and currency = 'KRW'` 을 더한다(조사 결과: main 의 0007 이관이 칸을 더한다). 출력의 `test_rows` 가 amount 1000 이하 건수, `min_real` 이 실판매가 최저값이다. 1000 초과 소액이 있거나 실판매가가 1000 이하이면 `TEST_PAYMENT_MAX_AMOUNT.KRW` 를 먼저 고쳐야 한다는 문장을 둔다(ADR-0018 2절). 판정 요약에서 이미 `luck-deep` 가격이 1000 인 사실이 올라와 있다(TASK-0a 구현 문서 판정 요약 1번). 근거 칸: 건수, 최저값, 읽은 시각.
4. **배포 빌드 확인**: 빌드 커밋 B 를 체크아웃한 깨끗한 작업트리(`git status --porcelain` 빈 출력). 필수 CI 체크 `CIC-0001 local gates`(`cic-0001-local-gates`)가 B 에서 green 인지 PR/커밋 체크 목록으로 본다(CIC-0002 는 비필수). `git rev-parse HEAD` 값이 B. `selection-base.json` 의 `baseCommit` 이 `git merge-base origin/main <epic root>` 값과 같은지 확인한다. 명령은 `git fetch origin` 후 `git merge-base origin/main origin/epic/result-expectation-gap` 와 `node -p "require('./apps/web/server/results/__fixtures__/selection-base.json').baseCommit"`. epic root 가 main 에 머지된 뒤면 epic root 이름이 사라질 수 있어, 그때는 머지 커밋의 첫 부모 쪽 갈래 지점을 쓴다고 적는다(자리). 근거 칸: 빌드 커밋 sha, 필수 CI 체크 결과, `baseCommit` 과 갈라진 main 커밋 두 값.
5. **화면 변경 운영 배포(D)**: 시작 조건은 항목 1~4 의 확인 시각이 적혀 있는 것(처리방침 문구 확인이 처리방침을 포함한 B 를 본 뒤여야 함). B 를 체크아웃한 깨끗한 작업트리에서 `git status --porcelain`(빈 출력), `git rev-parse HEAD`(= B), `corepack pnpm cf:deploy`(`cd apps/web`). 배포가 끝난 시각을 D 로 적는다. 운영 배포 기록은 `npx wrangler deployments list` 에서 생성 시각이 가장 늦은 항목으로 읽는다(항목 순서로 고르지 않는다. open-to-unlock 문서의 같은 줄을 따른다). 근거 칸: 배포 커밋 sha, 운영 배포 기록에서 읽은 배포가 끝난 시각(= D). D 변경 이력 표(이전 D, 사유, 새 D)를 둔다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | static | `rg -n "^### 2\.[1-9] " deploy-checklist.md` 가 소절 아홉을 내고, 소절 제목이 ADR-0020 6절 항목 아홉(`context/TASK-0a.md` 443행)과 글자가 같다. 항목마다 `상태`·`확인 시각`·`근거` 칸 줄이 있고 6절 근거 목록 낱말이 근거 칸 머리말에 있다. 대조표(항목 제목 아홉 | 6절 줄 | 체크리스트 소절 | 칸 셋 유무)를 PR 본문에 적는다 | `deploy-checklist.md` 의 항목 제목 아홉이 ADR-0020 6절 항목 목록과 글자 그대로 같고 항목마다 상태·확인 시각·근거 세 칸과 6절 근거 목록이 있다는 대조표가 PR 본문에 있다. |
| V2 | 2 | static | `rg -n "물은 날짜\|지인 수\|바꾸기 전\|바꾸기 뒤\|출처" deploy-checklist.md` 가 「다시 묻기 기록」 소절 안에서 나오고, 「실결제를 연 시각(P)」·「전환 대조 측정」 소절에서 `실행 시각`·`종료 코드`·`%p`·`미환불 운영 테스트 결제` 가 각각 한 줄 이상 나온다 | TC-result-expectation-gap-030·031 의 서명 근거 자리(「다시 묻기 기록」 항목의 물은 날짜·지인 수·두 질문 바꾸기 전·뒤 수·출처 칸)와 TC-result-expectation-gap-032 의 근거 자리(「실결제를 연 시각(P)」·「전환 대조 측정」 항목의 두 출력·실행 시각·종료 코드·%p·미환불 테스트 결제 수 칸)가 있다. |
| V2 | 2 | device | TC-030(`context/TASK-0b.md` 283~288행)·031(290~295행)·032(297~302행)의 "관측 결과" 문장을 토막으로 끊어 체크리스트의 칸에 하나씩 잇는 대조표를 PR 본문에 적는다. 서명은 D 뒤 사람이 하므로 서명 시점의 읽기는 이 task 밖이다 | 세 TC 의 관측 결과 문장마다 체크리스트의 어느 칸이 대응하는지 표로 PR 본문에 적는다. |
| V3 | 2 | static | `rg -n "conversion-rate\|reaction-tally\|result_reactions\|Cache-Control" deploy-checklist.md` 가 낱말마다 한 줄 이상. `rg -n -i "secret\|token\|password" deploy-checklist.md` 결과가 설명 문장뿐 | `rg -n "conversion-rate\|reaction-tally\|result_reactions\|Cache-Control" .planning/epics/result-expectation-gap/deploy-checklist.md` 가 각 낱말에 한 줄 이상을 낸다. 체크리스트에 자격 값·비밀값이 없다(`rg -n -i "secret\|token\|password" .planning/epics/result-expectation-gap/deploy-checklist.md` 결과가 설명 문장뿐). |
| V4 | 1, 2 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 두 경로만 낸다. 다섯 명령은 게이트 래퍼 한 줄이 같은 순서로 돌린다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `.planning/epics/result-expectation-gap/deploy-checklist.md` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-9.md` 밖의 경로를 담지 않는다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

batch 2 항목별 할 일·명령·근거 목록 초안:

6. **배포 뒤 확인**: D 뒤 1시간 안에 셋. (가) 결과 페이지 응답 헤더 `Cache-Control` 이 `private`·`no-store`: `curl -sI https://crossfate.app/ko/result/<결과 id>` 의 `cache-control` 줄(운영 도메인. 본인이 만든 확인용 결과 id). (나) ko·en 처리방침 항목 있음: 두 로캘 `/legal/privacy` 를 브라우저로 열어 항목 제목과 「이전 판」 접힘 밖 위치를 본다(ko 외 `en` 이 지금 켜져 있지 않으면 해당 없음과 사유. TASK-0a 조사: 켠 로캘 `["ko"]` 하나). (다) 결과 없는 반응 행 수 0: `npx wrangler d1 execute crossfate-db --remote --command "select count(*) from result_reactions where result_id not in (select id from readings)"`. 근거 칸: Cache-Control 값, ko·en 처리방침 항목 있음, 결과 없는 반응 행 수(0). 1시간 안에 못 하면 시각을 적고 상태를 `확인됨` 으로 적지 않는다.
7. **실결제를 연 시각(P)**: 근거는 둘 중 하나. payment-launch 의 TASK-6 체크리스트 중 실결제를 연 줄과 그 시각(그 task 파일 64행 완료 기록이 출발점이다), 또는 첫 비테스트 결제 확인 행 id 와 `paid_at`(`select id, paid_at from purchases where product_id = 'luck-deep' and settled = 1 and amount > 1000 order by paid_at limit 1`). 칸: 상태, 확인 시각, 근거. 값은 자리다. P 가 D 보다 늦거나 같으면 전환 대조를 하지 않고 이유를 적는다.
8. **전환 대조 측정**: 측정 시점은 D + (D − P) 가 지난 뒤 같은 날. 두 명령을 같은 날 연달아 돌린다. `node apps/web/scripts/ops/conversion-rate.ts --from <P> --to <D> --remote` 와 `node apps/web/scripts/ops/conversion-rate.ts --from <D> --to <D + (D − P)> --remote`. 출력 첫 줄의 기간이 넣은 값과 같은지 본다(대조 기록 표). 근거 칸: 실행 시각, 두 출력(결과 수 | 결제 확인 결과 수 | 비율 | orphanPaid), 두 실행의 종료 코드, 뒤 비율 − 앞 비율(%p, 소수 둘째 자리), 실판매가로 내고 환불하지 않은 운영 테스트 결제 수(0 이 아니면 서명 근거에 그 사실을 적는다. 항목 3 의 쿼리를 `amount > 1000` 이 아니라 운영자가 아는 테스트 결제 id 목록으로 센다), 뒤 기간 안 다른 배포의 커밋과 시각(`npx wrangler deployments list`). 비율이 null(결과 수 0)이면 상태를 `확인됨` 으로 적지 않는다.
9. **다시 묻기 기록**: 같은 지인들에게 D 뒤에 다시 묻는다. 칸: 물은 날짜(D 뒤), 물은 지인 수, "운세를 기대했는데 다른 것이 나왔다" 바꾸기 전·뒤 수, "끝까지 읽기 쉽다" 바꾸기 전·뒤 수, 바꾸기 전 수의 출처(two-pager·elicitation-log). 명령은 없다. 뒤 수가 바꾸기 전 수보다 적은지(첫 질문)와 많은지(둘째 질문)는 서명자가 TC-030·031 로 읽는다. 문서는 판정을 적지 않고 숫자만 받는다.

마무리 절(batch 2): 운영 규칙 — 이관은 되돌리지 않는다(표는 지우지 않는다), 항목 5 뒤에는 롤백하지 않고 앞으로 고친다, 다시 내면 그 배포가 끝난 시각을 D 로 삼고 항목 6~8 을 새 D 로 다시 한다. 실패 관측 — 기존 서버 로그로 `/api/result-reactions` 의 500(`store_failed`)·403·400(`unknown_item`) 수와 결과 페이지의 운세 요약 `short`·반응 항목 3개 미만 로그 수를 본다(로그 확인 명령은 자리. 이 저장소에 로그 조회 명령 문서가 없어 `wrangler tail` 만 후보로 적는다). 선택 명령 — 반응 집계 `node apps/web/scripts/ops/reaction-tally.ts --from <S> --to <E> --remote`. 대조 기록 표(실행 날짜 | 도구 | 넣은 기간 | 출력 첫 줄 기간 | 같은가).

## 5. 리스크·트레이드오프

- 리스크: 이 task 는 export 된 hook·util·component·공용 type 을 고치지 않는다(새 문서만). graphify skip 사유: 변경이 신규 문서뿐이고 이 worktree 에서 graphify MCP 호출이 hook 으로 막힌다.
- 리스크: 비밀값 누출. 대응: 칸에 쓰는 값 종류를 시각·sha·수·파일 이름·헤더 값으로 한정하고 V3 의 rg 로 막는다.
- 리스크: 이관·스크립트·개정일 값 변경(판정 요약 표 셋). 대응: 해당 task 머지 때 PR 이 이 문서 줄을 같은 꼴로 고친다(task 3절).
- 리스크: 항목 3 의 금액 쿼리가 운영 D1 의 `currency` 칸 유무에 따라 달라진다. 대응: 쿼리 두 꼴을 적고 칸이 없으면 앞 꼴을 쓰라고 한다. 운영 칸 유무는 이 세션이 확인하지 못했다.
- 트레이드오프: batch 를 둘로 나눠 한 파일을 두 번 편집한다. 한 번에 쓰면 200줄 상한을 넘는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4 부분 충족 · static `gate_verify.sh` (GATE_VERIFY_RESULT=green, 다섯 명령 통과, 변경 경로는 체크리스트와 이 문서뿐). V3 의 낱말 중 `result_reactions` 는 2.1 에서 확인, `conversion-rate`·`reaction-tally`·`Cache-Control` 은 batch 2 범위라 미해당. 비밀 낱말 rg 는 0건. V1 은 소절 2.1~2.5 까지 확인(2.6~2.9 는 batch 2). V2 는 batch 2 | skip: 변경이 신규 문서뿐이고 export 심볼을 바꾸지 않음 | 해당 없음: 테스트 대상 판정 없음(문서만) | 테스트: 미작성, 결함 종류 다섯을 새로 쓰거나 고치지 않는 문서 batch<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 소절 2.1~2.9 제목이 ADR-0020 6절 항목과 같음 · static rg `^### 2\.`. V2 static 칸 존재 확인(2.9 에 물은 날짜·지인 수·바꾸기 전·뒤·출처, 2.7·2.8 에 실행 시각·종료 코드·%p·미환불 운영 테스트 결제 수) · device 서명은 D 뒤 사람 몫(gate: 대기 — device, satisfied: not-yet). V3 static 네 낱말 모두 1줄 이상, 비밀 낱말은 설명 문장뿐. V4 static `gate_verify.sh` 결과는 최종 보고에 적음 | skip: 변경이 문서뿐이고 export 심볼을 바꾸지 않음 | 해당 없음: 테스트 대상 판정 없음(문서만) | 테스트: 미작성, 결함 종류 다섯을 새로 쓰거나 고치지 않는 문서 batch<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 게이트와 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 래퍼로만 돌린다.
- ADR-0020 6절 항목 제목 아홉(출처 `.planning/epics/result-expectation-gap/context/TASK-0a.md` 443행): 이관 운영 적용 / 처리방침 반응 기록 항목 운영자 확인 / 테스트 결제 금액 분포 / 배포 빌드 확인 / 화면 변경 운영 배포(D) / 배포 뒤 확인 / 실결제를 연 시각(P) / 전환 대조 측정 / 다시 묻기 기록.
- 6절 근거 목록 출처: 같은 파일 444~453행.
