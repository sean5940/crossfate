<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-14
last-reviewed: 2026-10-14
status: active
epic-key: open-to-unlock
task-id: TASK-8
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-8.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-6.md
supersedes: null
superseded-by: null
---

# Impl: TASK-8 배포 체크리스트에 약관 배포 가지·약관 배포 뒤 문의 보류 항목·새 결제 화면 문구가 선 시각과 동의 문구 판 규칙·이 에픽 보강안 근거를 더한다 (재계획 판)

## 판정 요약

- 만드는 것: 코드 없이 첫 판 산출물 문서 둘을 이번 판(ADR-0003·0004 2026-10-13 판)에 맞춰 고친다. batch 1 은 `measurements/ftc-guideline-review.md` 의 근거 칸 예시 줄이다(판정·날짜 칸은 비워 둔다). batch 2~4 는 `deploy-checklist.md` 다. batch 2 가 (2) 약관 배포 가지와 3.3 개정 약관 근거 칸을 쓰고 batch 3 이 3.2 보강안 근거 규칙과 (4) 채우기 실행 시각과 (5) 의 H 확인과 3.4 근거 칸(새 코드가 선 시각·판독 규칙·30분 안 체크 건수)을 쓴다. batch 4 가 새 항목 3.5 환불 문의와 운영 규칙(보류 규칙, 환불 스크립트 새 판은 (5) 뒤에만)을 쓴다. 바뀌는 구역의 새 전문과 V5 대응표는 N절에 있고 대응표는 PR 본문에 그대로 옮긴다. 테스트 계획은 2026-10-14 승인 커밋 `1edf5e4` 의 새 판을 읽었다(1절 A1). V6 의 `main` 은 cut base 로 읽는다(1절 A2).
- 지금 판정할 것:
  1. 운영 커밋 sha 를 남기는 기록이 저장소와 배포 설정 어디에도 없다(1절 A5). 그래서 R 은 사람이 적는 칸과 출처 칸으로 두었다. "운영에 다른 배포가 끼지 않았다" 는 확인은 `npx wrangler deployments list` 가장 위 항목의 식별 값을 적어 두었다가 배포 전 확인 1 과 (5) 직전에 다시 읽어 견주게 했다. 이 식별 값 방식은 task 에 없는 내 설계다. wrangler 의 출력 형식을 이 환경에서 확인하지 못했다(원격 명령을 돌리지 않는다). 운영자가 한 번 돌려 쓸 만한 식별 값이나 커밋 sha·메시지가 있는지 알려 주면 R 의 출처 칸을 그에 맞춘다. 없어도 칸이 "출력에 나오는 값 그대로" 라서 문서는 그대로 쓰인다.
  2. 새 항목 3.5 의 상태 값 규칙은 task 에 없어 내가 정했다. `확인됨` 은 접수 건수 칸이 채워져 있고(0 포함) 문의별 줄 수와 같으며 결과가 `미처리` 인 줄이 없을 때다. 건수가 0 이면 0 을 적고 표를 비운 채 `확인됨` 이다. `해당 없음` 은 이 항목에 쓰지 않는다. TC-open-to-unlock-056 은 "0 이면 0" 만 말하고 0 건일 때 상태를 정하지 않았다.
- 남은 위험:
  - V5 는 `device` 만 받는 V 다. TC-open-to-unlock-029·030·056·057 은 열어보기 단계 운영 배포 뒤에 039 는 지침 대조 기록 확정 뒤에 사람이 서명하므로 이 PR 이 열린 때는 확인할 수 없다. 기계로 하는 `static` 행은 대응표가 가리키는 칸 이름이 두 문서에 실제로 있는지만 본다.
  - 체크리스트 줄 일부는 다른 task 의 PR 이 값을 정한다(TASK-5 환불 스크립트 출력 첫 줄, TASK-6 채우기 출력 첫 줄, TASK-7 시험 파일 목록, TASK-9 결제·계약 내용 화면 Key). 이 task 가 먼저 머지되면 그 자리는 칸으로 남는다. N절 「채울 칸과 채울 PR」 표에 있다.
  - 에픽을 main 에 합칠 때 squash 로 합치면 약관 커밋이 낱개로 남지 않아 (2) 의 가지 절차가 서지 않는다(5절 R2).
  - 30분 조회 SQL 의 `julianday(…, '+30 minutes')` 는 이 환경에서 돌려 보지 못했다(5절 R5).
  - `verify_gate_mapping.py` 가 task 의 V 줄 꼴(`V1 [static]:`)을 못 읽어 `skipped` 로 끝났다. 판정을 안 한 것이라 통과로 세지 않고 4절을 손으로 V1~V6 에 맞대어 확인했다. 사유와 대체 확인은 5절 끝 「게이트 매핑 검사 결과」에 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 약관 개정일(`apps/web/i18n/legal/KR.ko.json` 의 `updatedAt`)을 누가 어느 커밋에서 정하는가. 첫 판 체크리스트는 배포할 커밋을 고르기 전에 `updatedAt` 을 이 배포 날짜로 바꾸라고 했다(2026-10-12 사용자 결정 "이 배포 날짜를 개정일로 적는다"). 이번 판 P2 는 main 에 낸 커밋만 `git cherry-pick -x` 로 얹으므로 개정일은 약관 task 커밋을 쓴 날짜로 굳는다. 지금 `KR.ko.json` 의 `updatedAt` 은 6·212·595행 모두 `2026-10-23` 이다 | PO 와 약관 task(TASK-7) 소유자 | 개정일을 배포 날짜에 맞추는 방법을 정한다. 정해지면 (2) 에 확인 줄 하나를 더한다. 그 전에는 체크리스트가 개정일을 확인하지 않는다. task 2절이 첫 판 약관 문장 문단(개정일 줄 포함)을 걷으라고 해서 그 줄도 함께 걷힌다 |
| 약관 두 페이지 아래 「바뀌기 전 판」(`previous`) 블록의 옛 문장을 AC-open-to-unlock-041 확인에 넣는지(`context/TASK-0a.md` 4.2 의 약관 본문 행, task 3절의 상류 확인 요청 1) | QA·PO 의 답 | 확인 범위를 지금 판 본문으로 좁히는 답이 오면 3.3 의 `근거 12`·`근거 13` 의 확인 문장을 그 답에 맞춘다. 그 전에는 TC-open-to-unlock-064 원문 그대로 두 페이지 어디에도 없다고 적었다. `previous` 블록에 옛 문장이 보이면 운영자가 이 칸에서 막힌다 |

## 1. 가정·전제

- A1: 정본은 task 파일, `context/TASK-0a.md`(ADR-0003 2절·6절 끝 체크리스트 꼴·ADR-0004 2절·4.1·4.2), brief 5.3·5.9, 테스트 계획이다. 테스트 계획은 worktree 의 `context/TASK-0b.md` 가 한 판 옛 사본이라 2026-10-14 승인 커밋 `1edf5e4` 의 `context/TASK-0b.md` 를 읽었다. 판 차이는 이 줄 하나다. 새 판은 TC-open-to-unlock-029 관측에 개정 약관 항목의 R·P2 sha·얹은 커밋 목록·배포 전 확인 셋 결과와 열어보기 항목의 H sha·H 확인 결과(5 직전 운영 커밋이 P2 가 아니면 그 커밋으로 한 첫째 확인과 TC-open-to-unlock-028·064 재확인 결과)를 더했고 TC-open-to-unlock-064 에 배포 순서 5 뒤 재확인과 확인마다의 운영 커밋 sha(2 뒤 P2, 5 뒤 H)를 더했으며 5절에 R 에 있는 변경의 테스트가 P2·H 에서 통과해야 한다는 회귀 줄을 더했다. 이 문서는 새 판을 따른다. 다른 task 파일은 TASK-7(2절 「PR 꼴」·V6), TASK-6(채우기 출력 꼴), TASK-5(`--inquiry-at`·출력 첫 줄)의 지정한 곳만 읽었고 `tasks/INDEX.md` 는 읽지 않았다.
- A2: V6 의 `git diff --name-only main` 은 SDLC 에픽이라 epic root 인 cut base `a05dd6f66bfea49dfed43192d3af7f3b784bcb62`(`origin/epic/open-to-unlock`)를 기준으로 읽는다. 구현 문서 `impl/TASK-8.md` 는 하네스 산출물이라 V6 의 두 파일 밖이지만 같은 PR 에 커밋된다. 그래서 `impl/TASK-8.md` 경로는 비교에서 뺀다. 이 task 가 두 문서 밖을 건드리지 않는다는 V6 의 뜻은 그대로이고 비교 기준 이름과 하네스 문서 한 줄만 달리 읽는다. 이 읽기는 이 에픽의 다른 task 계획도 같은 방식이라 판정 대상으로 올리지 않았다.
- A3: 첫 판 체크리스트는 한 번도 채워진 적이 없다. cut base 의 `deploy-checklist.md` 는 칸이 모두 비어 있다(`배포 sha` 칸이 66·113행). 그래서 보존할 값이 없다. 회귀 금지는 글자 구조에 대해서다. 다섯 단계 제목과 순서, 3.1~3.4 의 칸과 시각 규칙, D' 재실행·롤백·매달 대조 규칙(운영 규칙 1~5)과 5절 매달 대조 기록 표는 글자 그대로 둔다. 바뀌는 것은 task 2절이 정한 곳과 거기에 딸린 번호 인용뿐이다.
- A4: 번호를 옮기지 않는다. `docs/architecture.md` 230행이 체크리스트 "2절 (4)" 와 "3.4 의 `근거 1`" 을 가리킨다. 그래서 3.4 의 `근거 1`~`근거 4` 번호와 뜻을 그대로 두고 새 근거는 `근거 5` 부터 뒤에 잇는다. 새 항목은 3.5 다. 3.3 은 첫 판에 `근거` 한 행뿐이었으므로 근거 14 칸으로 나눈다.
- A5: 조사 결과(운영 배포 기록의 위치)다. 운영 커밋 sha 를 읽을 기록이 없다고 판정했다. 근거는 다섯이다. (가) `apps/web/package.json` 12행 `cf:deploy` 는 `opennextjs-cloudflare build && opennextjs-cloudflare deploy` 이고 sha·메시지·태그 인자가 없다. 14행 `d1:remote` 는 이관만 적용한다. (나) `apps/web/wrangler.jsonc`(69줄 전체를 읽음)에 버전 메타데이터 바인딩이 없다. 운영 D1 이름은 37행 `crossfate-db`. (다) `apps/web` 의 ts·tsx·mjs·json·jsonc 에서 `generateBuildId|BUILD_ID|GIT_SHA|COMMIT_SHA|VERCEL_GIT|version_metadata` 가 0건이다(2026-10-14 Grep). (라) `.github/workflows/ci.yml` 은 하나뿐이고 배포 job 이 없다. `docs/architecture.md` 196행이 "운영 배포(`cf:deploy`)도 CI 가 하지 않는다. 사용자 승인 뒤에 로컬에서 부른다" 라고 적는다. (마) `docs/` 와 `.planning/epics/` 에 `wrangler deployments`·`--message`·`--tag` 쓴 기록이 0건이다. 첫 판 체크리스트의 `배포 sha` 칸은 `git rev-parse HEAD` 값을 적는 칸이지만 아직 비어 있고 2026-10-12 통신판매업 신고번호 같은 체크리스트 밖 배포는 어디에도 sha 가 남지 않는다. `wrangler deployments list` 가 커밋 sha 를 내는지는 코드와 설정만으로 가릴 수 없다. 이 worktree 에 `node_modules` 가 없어 설치된 wrangler 를 읽지 못했다. 그래서 sha 를 낸다고 가정하지 않았다. 체크리스트는 R 과 그 출처를 사람이 적는 칸으로 두고 배포 목록 가장 위 항목의 식별 값을 보조로 적게 한다(판정 요약 1번).
- A6: 약관 파일 일곱 경로가 cut base 에 실재한다. `apps/web/app/[locale]/legal/[slug]/page.tsx` 와 `apps/web/i18n/legal/`(국가·언어별 약관 본문 파일과 `open-step-terms.json`)와 `apps/web/components/open-step/` 의 `refund-policy-page.tsx`·`legal-clause-messages.ts`·`OpenStepClauseSentence.tsx`·`terms-messages.ts`·`OpenStepTermsSection.tsx` 다(Glob 확인). 경로의 대괄호 때문에 `git log` 의 경로 인자는 따옴표로 감싼다. 이 worktree 에서 `git log --oneline -2 -- 'apps/web/app/[locale]/legal'` 가 커밋 둘을 내 따옴표 경로가 실재 디렉터리와 글자 그대로 맞는 것을 확인했다. 이 일곱 경로는 TASK-7 V6 (나) 와 같고 시험 파일의 목록은 TASK-7 의 PR 본문이 적는다.
- A7: 30분 조회는 `purchases.consented_at` 기준이다. 열은 `apps/web/migrations/0004_purchase_consent.sql` 4행이 `text` 로 더했다. 값은 `apps/web/lib/unlock.ts` 52행이 `deps.now().toISOString()`(UTC `Z`)으로 만들고 `apps/web/lib/db/d1.ts` 의 `recordPurchase` 가 구매 행을 만들 때 함께 쓴다. 그래서 체크하고 결제를 끝내지 않은 시도는 기록에 없다. `settled` 로 거르지 않았다. 운영에서는 구매 행이 결제를 기록한 뒤에만 생기고 `consented_at` 은 그 행에만 실려서다. 상품은 채우기와 같이 `luck-deep`·`match-deep` 으로 거른다. 구간은 양 끝을 포함한다(근거 4 의 조회와 같은 규칙).
- A8: 3.3 에 `근거 14`(5 뒤 재확인)를 더했다. task V4 는 두 페이지 확인을 가리키라고만 한다. 새 테스트 계획의 TC-open-to-unlock-064 서명이 배포 순서 5 뒤 재확인과 그때의 운영 커밋 sha 를 요구하는데 그 값을 적을 칸이 없어서다. 이 칸은 (5) 뒤에 채우므로 3.3 의 `확인됨` 조건에 넣지 않았다(3.3 은 (4) 의 시작 조건이다).
- A9: 운영 규칙 1~5 를 글자 그대로 두고 D' 로 다시 돌릴 때 `근거 5`(채우기 실행 시각)도 고친다는 줄을 규칙 8 로 따로 더했다. 규칙 1 에 한 구절을 끼우는 것보다 첫 판 규칙을 그대로 보존하는 쪽을 골랐다. 규칙 6 은 task 가 "(1) 뒤에만 `--remote`" 를 대신하라고 한 줄이다. 규칙 7 은 보류 규칙이다.
- A10: 규칙 6 의 문장은 V3 의 글자 "환불 스크립트 새 판은 (5) 뒤에만 운영 문의에 쓴다" 를 그대로 쓴다. task 2절은 "새 판(TASK-5)은" 으로 적었는데 두 문장이 글자가 달라 V 쪽을 따랐다. TASK-5 는 뒤 문장에 적는다.
- A11: V 문구 열에 V 문장을 옮길 때 문체 훅이 막는 연결어미 뒤 쉼표 두 곳(V1 의 "내지 않고," 와 V4 의 "있고,")만 뺐다. 표 칸 안의 세로선은 `\|` 로 이스케이프했다.
- A12: 이 task 는 UI task 도 결함 수정 task 도 아니다. 새 화면을 띄우지 않고 결함을 고치지 않으므로 컨테이너 대안 표와 근본 원인 표를 두지 않는다. Gate 1 은 통과다. 영향 파일이 경로 단위로 정해져 있고 V1~V6 이 grep·diff 로 판정되는 문장이다.
- A13: 문서 두 개에 "초안" 낱말을 쓰지 않는다. V1 의 `rg -n "초안"` 이 약관 문장 초안을 가리키는 줄을 내지 않으려면 지침 대조 쪽의 "2026-10-13 초안" 도 "2026-10-13 에 처음 읽은 대조 결과" 로 바꿔 쓴다(3.2).
- A14: 운영 명령은 하나도 실행하지 않는다. 체크리스트의 `npx wrangler deployments list` 와 `d1 execute` 조회는 운영자가 사용자 승인 뒤에 돌리는 명령이다(`AGENTS.md` 「배포」).

## 2. 영향 파일

경로는 모두 `Read`·`Grep`·`Glob`·`git log` 로 실재를 확인했다. qmd codebase 질의(`cf:deploy`·`anyoneOpensNotice`·`CheckoutOpenStepBlock`)는 세 번 모두 0건이어서 출처는 `read` 다. 변경하는 파일은 앞의 둘과 이 문서뿐이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.planning/epics/open-to-unlock/deploy-checklist.md` | 수정 | (2) 약관 배포 가지, 3.2·3.3·3.4 근거 칸, 3.5 환불 문의 항목, 운영 규칙 6~8. V1~V4 | read |
| `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` | 수정 | 근거 칸이 가리킬 화면 요소의 예시 줄. 판정 칸은 비움. V5 | read |
| `.planning/epics/open-to-unlock/impl/TASK-8.md` | 수정 | 이 구현 문서(재계획 판으로 덮어씀). 하네스 문서라 V6 비교에서 경로 제외 | read |
| `apps/web/package.json` | 읽기 전용 | `cf:deploy`(12행)·`d1:remote`(14행) 이름과 인자 확인 | read |
| `apps/web/wrangler.jsonc` | 읽기 전용 | 버전 메타데이터 바인딩 없음, 운영 D1 `crossfate-db`(37행) | read |
| `docs/architecture.md` | 읽기 전용 | 4.5 배포(189·196행), 230행이 체크리스트 번호를 인용 | read |
| `.github/workflows/ci.yml` | 읽기 전용 | 배포 job 이 없음을 확인 | read |
| `apps/web/migrations/0004_purchase_consent.sql` `0005_open_step_columns.sql` | 읽기 전용 | `consented_at`(0004)과 `opened_at` 등 세 열(0005) 이름 | read |
| `apps/web/lib/unlock.ts` `apps/web/lib/db/d1.ts` `apps/web/lib/payment/consent.ts` | 읽기 전용 | `consented_at` 이 UTC ISO 이고 구매 행이 생길 때만 쓰임 | read |
| `apps/web/scripts/ops/backfill-opened-at.ts` | 읽기 전용 | 지금 출력은 `배포 시각` 이 첫 줄. TASK-6 이 `실행 시각` 첫 줄로 바꿈 | read |
| `scripts/ops/refund.mjs` `apps/web/server/refund/run-refund.ts` | 읽기 전용 | 사용법 머리말(`--inquiry-at`·`--execute`·종료 코드 0/1/2)과 `purchaseId`·`ranAt` | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 읽기 전용 | 약관 파일 경로 1. 약관 두 페이지의 route | read |
| `apps/web/i18n/legal/KR.ko.json` `open-step-terms.json` | 읽기 전용 | 약관 파일 경로 2. `updatedAt`·`previous` 확인(미결 사안 1) | read |
| `apps/web/components/open-step/refund-policy-page.tsx` `legal-clause-messages.ts` `OpenStepClauseSentence.tsx` `terms-messages.ts` `OpenStepTermsSection.tsx` | 읽기 전용 | 약관 파일 경로 3~7. `REFUND_POLICY_SLUG`=`refund`·`TERMS_SLUG`=`terms`, `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 위치 | read |
| `apps/web/components/open-step/ux-key.ts` `OpenStepReport.tsx` `CheckoutOpenStepBlock.tsx` `ContractDeliveryMethod.tsx` | 읽기 전용 | ftc 예시 줄의 UX Key. 앞 둘은 `anyone_opens_notice`·`toc` 가 있고 뒤 둘은 TASK-0a 스텁 | read |
| `.planning/epics/open-to-unlock/context/TASK-0a.md` | 읽기 전용 | ADR-0003 2절·6절 끝 체크리스트 꼴·ADR-0004 2절·4.1·4.2 | read |
| `.planning/epics/open-to-unlock/context/TASK-0b.md` | 읽기 전용 | worktree 사본은 옛 판. TC-029·030·039·056·057·064 본문은 `1edf5e4` 새 판으로 맞춤 | read |

**손대지 말 것**: payment-launch 의 `tasks/TASK-6.md` 와 `measurements/` 기존 기록. 이 에픽의 `brief.md`·`tasks/`·`context/` 와 `apps/web/**`·`scripts/**`·`docs/**`. 다른 TASK 의 `impl/` 문서. 체크리스트의 다섯 단계 제목과 순서, 3.1~3.4 의 칸과 시각 규칙, 운영 규칙 1~5, 5절 매달 대조 기록 표.

## 3. Commit 로드맵

책임 하나가 commit 하나다. 약관 배포 가지는 운영 일정이 앞서고(2) 열어보기 단계 항목은 (4)·(5) 날 쓰며 문의 항목은 (5) 뒤에 쓴다. 쓰는 때가 달라 batch 를 나눴다. 양식은 체크리스트 3.1 이 가리키므로 가장 작은 것을 먼저 낸다. 바뀌는 구역은 N절 「변경 전문」에 R-a~R-k 로 적었다. 줄 수는 그 전문과 현재 체크리스트에서 센 예상값이다(2026-10-14). 코드와 판정 로직이 없어 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치는 batch 는 없고 새 테스트 파일도 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 지침 대조 기록 양식에 이번 판 보강의 위치 예시 줄을 더한다 (약 +10줄 1파일) | `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f66bfea49dfed43192d3af7f3b784bcb62` |
| 2 | (2) 를 약관 배포 가지로 바꾸고 3.3 개정 약관 근거 칸을 둔다. 1절 인용 문장도 맞춘다 (약 +130 −45줄 1파일. R-a·R-b·R-h) | `.planning/epics/open-to-unlock/deploy-checklist.md` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f66bfea49dfed43192d3af7f3b784bcb62` |
| 3 | 3.2 보강안 근거 규칙과 (4) 채우기 실행 시각과 (5) 의 H 확인과 3.4 근거 칸을 둔다 (약 +95 −35줄 1파일. R-c·R-d·R-e·R-g·R-i) | `.planning/epics/open-to-unlock/deploy-checklist.md` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f66bfea49dfed43192d3af7f3b784bcb62` |
| 4 | 3.5 환불 문의 항목과 운영 규칙(보류 규칙, 새 환불 스크립트는 (5) 뒤에만, D' 때 근거 5 갱신)을 둔다 (약 +50 −3줄 1파일. R-f·R-j·R-k) | `.planning/epics/open-to-unlock/deploy-checklist.md` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f66bfea49dfed43192d3af7f3b784bcb62` |

정적 확인(grep·git)은 batch 마다 4절의 해당 S 번호를 돌린다. 래퍼는 문서만 바꾸는 batch 1~3 마다 돌릴 이유가 작아 batch 4 뒤에 한 번 돌려도 된다. 마지막 줄이 `GATE_VERIFY_RESULT=green` 이어야 하고 `GATE_REPEAT_STOP` 줄이 나오면 더 고치지 않고 그 줄을 보고서에 옮긴다. batch 2 커밋 시점에는 1절이 인용하는 3.4 `근거 6` 이 아직 없다. batch 3 이 채운다. 한 batch 의 줄 수가 200줄을 넘으면 R 단위로 쪼개 다음 batch 로 넘기고 그 사실을 6절에 적는다.

## 4. 검증 매핑

마지막 칸은 `tasks/TASK-8.md` 4절의 V 문구 전문이다. 문체 훅이 막는 연결어미 뒤 쉼표 두 곳만 뺐다(1절 A11). 시나리오 칸의 `S` 번호는 표 아래 「정적 검사 명령」에 있다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | static | S1-1~S1-8. 단계 제목 다섯이 (1)~(5) 순서. 운영 배포 기록 절과 R 문장과 R 칸. `git log`·`git show`·`git cherry-pick -x` 줄. 확인 셋 세 줄. CIC-0001 다섯 명령. P2 를 main 에 머지하지 않는다는 줄. 두 페이지 확인을 (4) 보다 먼저 끝낸다는 문장. 첫 판 sha 줄과 초안 낱말이 없음 | `deploy-checklist.md` 의 (2) 에 ADR-0003 2절 약관 배포 가지 절차가 있다. 운영 배포 기록과 R 을 읽는 명령(또는 사람이 R 과 출처를 적는 칸), 뿌리 R = 배포 직전 운영 main 커밋이라는 문장, 얹을 커밋을 내는 `git log --reverse --no-merges --format=%H R..main -- <약관 파일 경로>` 와 커밋마다 약관 파일만 바꾸는지 보는 `git show --name-only` 줄, `git cherry-pick -x` 줄, 배포 전 확인 셋((1) 운영 커밋 다시 읽기, (2) `git merge-base --is-ancestor R P2`, (3) `git diff --name-only R P2` 와 `git diff R P2 -- apps/web/i18n/legal`), 로컬 게이트를 돌리면 CIC-0001 다섯 명령을 같은 순서로 쓴다는 줄, P2 를 main 에 머지하지 않는다는 줄, 두 페이지 확인을 (4) 보다 먼저 끝낸다는 문장이 있다. `rg -n "첫 판 TASK-7 머지\|TASK-7·TASK-2·TASK-4 머지 sha\|<TASK-7 머지 sha>" .planning/epics/open-to-unlock/deploy-checklist.md` 가 아무 줄도 내지 않고 첫 판의 약관 문장 초안 문단이 없다(`rg -n "초안" .planning/epics/open-to-unlock/deploy-checklist.md` 가 약관 문장 초안을 가리키는 줄을 내지 않는다). (5) 의 배포 커밋 H 조건이 이번 판 TASK-2~7·TASK-9 머지이고 그 확인 명령과 H 확인 셋(`git merge-base --is-ancestor R H`, `git diff --quiet P2 H -- <약관 파일 경로>`, 5 직전 운영 커밋이 P2)이 있다. |
| V1 | 3 | static | S1-9. (5) 의 H 조건 문장 `TASK-2~7·TASK-9` 와 H 확인 두 명령과 5 직전 확인 | `deploy-checklist.md` 의 (2) 에 ADR-0003 2절 약관 배포 가지 절차가 있다. 운영 배포 기록과 R 을 읽는 명령(또는 사람이 R 과 출처를 적는 칸), 뿌리 R = 배포 직전 운영 main 커밋이라는 문장, 얹을 커밋을 내는 `git log --reverse --no-merges --format=%H R..main -- <약관 파일 경로>` 와 커밋마다 약관 파일만 바꾸는지 보는 `git show --name-only` 줄, `git cherry-pick -x` 줄, 배포 전 확인 셋((1) 운영 커밋 다시 읽기, (2) `git merge-base --is-ancestor R P2`, (3) `git diff --name-only R P2` 와 `git diff R P2 -- apps/web/i18n/legal`), 로컬 게이트를 돌리면 CIC-0001 다섯 명령을 같은 순서로 쓴다는 줄, P2 를 main 에 머지하지 않는다는 줄, 두 페이지 확인을 (4) 보다 먼저 끝낸다는 문장이 있다. `rg -n "첫 판 TASK-7 머지\|TASK-7·TASK-2·TASK-4 머지 sha\|<TASK-7 머지 sha>" .planning/epics/open-to-unlock/deploy-checklist.md` 가 아무 줄도 내지 않고 첫 판의 약관 문장 초안 문단이 없다(`rg -n "초안" .planning/epics/open-to-unlock/deploy-checklist.md` 가 약관 문장 초안을 가리키는 줄을 내지 않는다). (5) 의 배포 커밋 H 조건이 이번 판 TASK-2~7·TASK-9 머지이고 그 확인 명령과 H 확인 셋(`git merge-base --is-ancestor R H`, `git diff --quiet P2 H -- <약관 파일 경로>`, 5 직전 운영 커밋이 P2)이 있다. |
| V2 | 3 | static | S2-1~S2-5. 3.4 의 근거 라벨(D·바꾼 행 수·새 코드가 선 시각·채워지지 않은 행 수·채우기 실행 시각·H sha·H 확인 셋·30분 체크 건수). 판독 규칙 줄 한 줄. `select count` 두 문장과 쓰기 구문 없음. 시각 순서 규칙 문장 | 열어보기 단계 운영 배포 항목 근거 칸에 D, H sha 와 H 확인 셋의 결과 칸, 채우기 실행 시각, 바꾼 행 수, 새 코드가 선 시각, 그 사이 채워지지 않은 행 수, 판독 규칙 줄(AC-open-to-unlock-039 문장 그대로), 30분 안 체크 건수 칸과 두 읽기 전용 조회 명령이 있다. "새 코드가 선 시각은 D 와 채우기 실행 시각보다 뒤" 규칙이 있다. |
| V3 | 4 | static | S3-1~S3-6. 3.5 제목. 처리 규칙 줄 글자 그대로. 보류 규칙과 `--inquiry-at` 줄. 건수 칸. 표 머리 네 열과 결과 값 다섯. 실행 시각이 채우기 실행 시각보다 뒤라는 규칙. 운영 규칙 6·7·8. 운영 규칙 1~5 가 글자 그대로 남음 | "약관 배포 뒤 열어보기 배포 전 환불 문의" 항목에 처리 규칙 줄(ADR-0003 2절 글 그대로), 보류 규칙, 건수 칸, 문의별 표의 네 열과 결과 값 다섯, 실행 시각 > 채우기 실행 시각 규칙이 있다. 운영 규칙에 "환불 스크립트 새 판은 (5) 뒤에만 운영 문의에 쓴다" 가 있다. |
| V4 | 2 | static | S4-1·S4-2. 3.3 의 근거 라벨(R sha·얹은 커밋 목록·P2 sha·확인 셋 셋)과 두 페이지 AC 문장 | 보강안 준비 항목 근거 칸 규칙에 이 에픽 보강의 근거(빌드 커밋과 TC-open-to-unlock-006·046·047·050~053 결과)와 CR·새 에픽 보강의 근거(머지 위치)가 둘 다 있고 개정 약관 운영 배포 항목 근거 칸이 R sha·P2 sha·얹은 커밋 목록·배포 전 확인 셋의 결과 칸을 두고 두 페이지의 AC-open-to-unlock-020·041 확인을 가리킨다. 첫 판의 네 항목 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D, 보강안이 확인됨·해당 없음이 아니면 열어보기 단계 운영 배포를 확인됨으로 적지 않음)이 그대로 있다. |
| V4 | 3 | static | S4-3·S4-4. 3.2 의 근거 규칙 두 갈래(이 에픽 보강의 빌드 커밋과 TC 일곱, CR·새 에픽 보강의 머지 위치). 네 항목 시각 규칙 문장이 그대로 있음 | 보강안 준비 항목 근거 칸 규칙에 이 에픽 보강의 근거(빌드 커밋과 TC-open-to-unlock-006·046·047·050~053 결과)와 CR·새 에픽 보강의 근거(머지 위치)가 둘 다 있고 개정 약관 운영 배포 항목 근거 칸이 R sha·P2 sha·얹은 커밋 목록·배포 전 확인 셋의 결과 칸을 두고 두 페이지의 AC-open-to-unlock-020·041 확인을 가리킨다. 첫 판의 네 항목 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D, 보강안이 확인됨·해당 없음이 아니면 열어보기 단계 운영 배포를 확인됨으로 적지 않음)이 그대로 있다. |
| V5 | 1·4 | static | S5-1·S5-2. 양식 근거 칸 예시 줄과 판정·날짜 칸이 비어 있음. N절 V5 대응표 `확인하는 칸` 열의 칸 이름이 두 문서에 실제로 있음 | device_manual TC-open-to-unlock-029·030·039·056·057 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 다섯 TC 의 서명은 사람이 한다(029·030·056·057 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6). |
| V5 | 4 | device | 사람이 `sdlc sign` 으로 TC-open-to-unlock-029·030·039·056·057 에 서명한다. 029·030·056·057 은 (5) 가 끝난 뒤 `deploy-checklist.md` 와 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 를 열어 서명하고 039 는 대조 기록을 확정한 뒤 두 문서를 함께 열어 서명한다. 서명에 적을 값은 N절 V5 대응표 넷째 열에 있다. 기록은 두 문서의 채워진 칸이다. 대응표는 PR 본문에 옮긴다 | device_manual TC-open-to-unlock-029·030·039·056·057 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 다섯 TC 의 서명은 사람이 한다(029·030·056·057 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6). |
| V6 | 4 | static | S6-1·S6-2. batch 4 커밋 뒤 cut base 대비 변경이 두 파일뿐(구현 문서 경로 제외, 1절 A2). 체크리스트에 자격 값 줄이 없음 | `git diff --name-only main` 이 `.planning/epics/open-to-unlock/deploy-checklist.md` 와 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 안에만 있다. 체크리스트에 운영 자격 값(토큰·계정 id·비밀번호 꼴)이 없다(`rg -n -i "token\|secret\|password\|account_id" .planning/epics/open-to-unlock/deploy-checklist.md` 가 자격 값을 담은 줄을 내지 않는다). |

### 정적 검사 명령

`CL` 은 `.planning/epics/open-to-unlock/deploy-checklist.md` 이고 `FR` 은 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 다. 경로 대신 `CL`·`FR` 로 적었다. 실행할 때 경로로 바꿔 넣는다. 파이프는 쓰지 않고 파일 하나에 grep 한 번씩이다. 기대값이 적히지 않은 줄은 한 줄 이상이다.

```text
# S1-1 (batch 2) 단계 제목 다섯이 (1)~(5) 순서다. 줄 번호가 오름차순이고 제목이 마이그레이션 0005 / 약관 절만 / 지침 대조 / 배포 시각 D / 열어보기 코드 배포 순서다. 회귀 확인을 겸한다
grep -nE '^### \([1-5]\) ' CL
# S1-2 (batch 2) 운영 배포 기록 절. 뿌리 R 문장 한 줄. 배포 목록 읽기 명령은 (2) 읽기와 확인 1 과 (5) 직전에 있어 셋 이상. R 을 적는 칸 라벨
grep -nF '뿌리 R 은 배포 직전 운영 main 커밋이다' CL
grep -nF 'npx wrangler deployments list' CL
grep -nF '근거 1 R sha' CL
grep -nF '근거 2 R 의 출처' CL
grep -nF 'git merge-base --is-ancestor R main' CL
# S1-3 (batch 2) 얹을 커밋을 내는 명령은 한 줄이고 끝에 따옴표 경로 일곱이 이어진다. git show 줄. cherry-pick 줄
grep -nF 'git log --reverse --no-merges --format=%H R..main --' CL
grep -nF "'apps/web/app/[locale]/legal'" CL
grep -nF 'git show --name-only --format=' CL
grep -nF 'git cherry-pick -x' CL
# S1-4 (batch 2) 배포 전 확인 셋 세 줄
grep -nF 'git merge-base --is-ancestor R P2' CL
grep -nF 'git diff --name-only R P2' CL
grep -nF 'git diff R P2 -- apps/web/i18n/legal' CL
# S1-5 (batch 2) CIC-0001 다섯 명령이 이 순서다. 줄 번호가 오름차순이어야 한다
grep -nF 'CIC-0001' CL
grep -nE 'pnpm install --frozen-lockfile|pnpm test --exclude|corepack pnpm typecheck|--filter @crossfate/web lint|corepack pnpm build' CL
# S1-6 (batch 2) P2 는 main 에 머지하지 않는다
grep -nF 'P2 는 main 에 머지하지 않는다' CL
# S1-7 (batch 2) 두 페이지 확인을 (4) 보다 먼저 끝낸다. 줄 번호가 (2) 제목과 (3) 제목 사이다
grep -nF '(4) 보다 먼저 끝낸다' CL
# S1-8 (batch 2) task V1 의 금지 낱말. 둘 다 출력이 없어야 한다. 첫 판의 sha 줄도 없어야 한다
rg -n "첫 판 TASK-7 머지|TASK-7·TASK-2·TASK-4 머지 sha|<TASK-7 머지 sha>" CL
rg -n "초안" CL
grep -nE '<TASK-[24] 머지 sha>|TASK-2~6' CL
# S1-9 (batch 3) (5) 의 H 조건과 H 확인 명령
grep -nF 'TASK-2~7·TASK-9' CL
grep -nF 'git merge-base --is-ancestor R H' CL
grep -nF 'git diff --quiet P2 H -- <약관 파일 경로>' CL

# S2-1 (batch 3) 3.4 근거 라벨이 모두 있다. 라벨마다 한 줄이고 3.4 안에 있다
grep -nF '근거 1 배포 시각 D' CL
grep -nF '근거 2 (4) 가 바꾼 행 수' CL
grep -nF '근거 3 새 코드가 선 시각' CL
grep -nF '근거 4 `paid_at` 이 D 와 근거 3 의 시각 사이' CL
grep -nF '근거 5 채우기 실행 시각' CL
grep -nF '근거 6 H sha' CL
grep -nF '근거 7 H 확인 1' CL
grep -nF '근거 8 H 확인 2' CL
grep -nF '근거 9 H 확인 3' CL
grep -nF '근거 10 근거 9 가' CL
grep -nF '근거 11 근거 3 뒤 30분 안' CL
# S2-2 (batch 3) 판독 규칙 줄은 한 줄이다. 기대 1줄
grep -nF '결제 확인 칸 체크 시각이 새 결제 화면 문구가 운영에 선 시각보다 앞이면 옛 문구, 같거나 뒤면 새 문구에 동의한 것으로 읽는다' CL
# S2-3 (batch 3) 조회 문장 둘. 기대 개수 2 / 쓰기 구문이 같은 줄에 있는지 0
grep -c 'select count' CL
grep -nE 'select .*(insert|update|delete|alter|drop)' CL
# S2-4 (batch 3) 새 코드가 선 시각이 D 와 채우기 실행 시각보다 뒤라는 규칙
grep -nF '근거 3(새 코드가 선 시각)은 근거 1(D)과 근거 5(채우기 실행 시각)보다 뒤여야 한다' CL
# S2-5 (batch 3·4 뒤) 모든 d1 execute 줄이 읽기 전용이다. 줄마다 pragma 나 select 인지 눈으로 본다
grep -nF 'd1 execute' CL

# S3-1 (batch 4) 3.5 제목이 있다
grep -nF '### 3.5 약관 배포 뒤 열어보기 배포 전 환불 문의' CL
# S3-2 (batch 4) 처리 규칙 줄이 ADR 글 그대로다. 기대 1줄
grep -nF '약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 환불 문의는 열람 시각 채우기를 마친 뒤 새 환불 스크립트로 판정한다' CL
# S3-3 (batch 4) 보류 규칙. 바로 판정하지 않는다는 문장은 3.5 와 운영 규칙 7 에 하나씩이라 기대 2줄. --inquiry-at 줄
grep -nF '바로 판정하지 않는다' CL
grep -nF -- '--inquiry-at <문의 접수 시각>' CL
# S3-4 (batch 4) 건수 칸과 문의별 표 머리 네 열과 결과 값 다섯
grep -nF '근거 2 접수 건수' CL
grep -nF '| 구매 id | 문의 접수 시각 | 새 환불 스크립트 실행 시각 | 결과 |' CL
grep -nF '`환불` · `거절: 열람함` · `거절: 기간 지남` · `오류` · `미처리`' CL
# S3-5 (batch 4) 실행 시각이 채우기 실행 시각보다 뒤라는 규칙과 접수 시각 구간 규칙
grep -nF '가 아닌 줄의 실행 시각은 3.4 의 `근거 5`(채우기 실행 시각)보다 뒤여야 한다' CL
grep -nF '문의 접수 시각은 3.3 의 확인 시각(T) 뒤이고 3.4 의 `근거 3` 앞이어야 한다' CL
# S3-6 (batch 4) 운영 규칙. 6 은 새 판이 (5) 뒤에만. 옛 규칙 문구는 없다. 1~5 회귀는 아래 R-1
grep -nF '환불 스크립트 새 판은 (5) 뒤에만 운영 문의에 쓴다' CL
grep -nF '(1) 뒤에만' CL
# R-1 (batch 2·3·4 마다) 첫 판 규칙이 글자 그대로 남는다. 운영 규칙 1~5 가 서로 다른 줄이고 6~8 도 다른 줄이다
grep -nF "새 D'" CL
grep -nF 'D 변경 이력' CL
grep -nF '(2) 만 되돌린다' CL
grep -nF '(5) 뒤에는 롤백하지 않고' CL
grep -nF '열람 시각은 어느 경우에도 지우지 않는다' CL
grep -nF '마지막으로 적은' CL
grep -nF '출력 첫 줄' CL
grep -nF '| 실행 날짜 | 도구 | 넣은 D | 넣은 측정 시각 | 출력 첫 줄의 D | 같은가 |' CL
grep -c 'select count(\*) as gap_rows' CL

# S4-1 (batch 2) 3.3 근거 라벨. R sha 는 S1-2 에서 봤다
grep -nF '근거 6 얹은 커밋 목록' CL
grep -nF '근거 7 P2 sha' CL
grep -nF '근거 8 확인 1' CL
grep -nF '근거 9 확인 2' CL
grep -nF '근거 10 확인 3' CL
# S4-2 (batch 2) 두 페이지 AC 확인을 가리킨다. (2) 문장과 3.3 라벨에 있어 두 줄 이상
grep -nF 'AC-open-to-unlock-020·041' CL
grep -nF '근거 12 환불 정책 페이지 확인' CL
grep -nF '근거 13 이용약관 페이지 확인' CL
# S4-3 (batch 3) 3.2 근거 규칙 두 갈래. 기대 각 1줄
grep -nF 'TC-open-to-unlock-006·046·047·050·051·052·053' CL
grep -nF 'CR 이나 새 에픽의 보강이면 그 머지 위치' CL
# S4-4 (batch 2·3·4 마다) 첫 판 네 항목 시각 규칙이 그대로 남는다. 앞 둘은 3.1·3.2 에 하나 이상씩 셋째는 3.3 에 넷째는 3.4 에 있다
grep -nF 'D 보다 앞서' CL
grep -nF 'D 보다 늦지 않' CL
grep -nE '확인됨.*으로 적지 않는다' CL
grep -nF 'ISO 8601' CL
grep -nE '^### 3\.[1-5] ' CL

# S5-1 (batch 1) 양식에 이번 판 보강 위치 예시가 있다. 판정·날짜 칸은 그대로 비어 있다. 기대 개수는 차례로 2 / 2
grep -nF 'anyone_opens_notice' FR
grep -nF 'CheckoutOpenStepBlock' FR
grep -nF 'ContractDeliveryMethod' FR
grep -nF 'OpenStepClauseSentence' FR
grep -cE '^\| (고지 요건|시험 사용 요건) *\|( *\|){2}$' FR
grep -cE '^\| (대조 날짜|대조한 사람) *\| *\|$' FR
# S5-2 (batch 4) N절 V5 대응표 `확인하는 칸` 열의 칸 이름이 두 문서에 실제로 있다. CL 에서는 3.1~3.5 제목과 3.3 근거 1~14 와 3.4 근거 1~11 과 판독 규칙과 접수 건수와 구매 id 를, FR 에서는 대조한 조항·고지 요건·시험 사용 요건·대조 날짜·대조한 사람을 grep -nF 로 한 번씩 찾아 모두 한 줄 이상이다

# S6-1 (batch 4 커밋 뒤) 정확히 두 줄이 나와야 한다
git diff --name-only a05dd6f66bfea49dfed43192d3af7f3b784bcb62...HEAD -- . ':!.planning/epics/open-to-unlock/impl/TASK-8.md'
# S6-2 (batch 4) 자격 값을 담은 줄이 없다. 출력이 없어야 한다
rg -n -i "token|secret|password|account_id" CL
```

운영 규칙은 여덟 줄이다. R-1 의 결과 줄 번호가 서로 다른 줄이어야 한다(규칙 하나가 다른 규칙을 대신 채우지 않았는지 본다). 6절에 줄 번호를 적는다. 변경 줄이 R 구역 안에만 있는지 batch 마다 `git diff -U0 -- CL` 로 눈으로 본다.

## 5. 리스크·트레이드오프

- R1: 운영 커밋 sha 기록이 없어 R 을 잘못 적으면 약관 배포가 그 전에 운영에 나간 변경을 되돌린다(ADR-0003 리스크 표 둘째 줄).
  - 대응: R 과 출처를 사람이 적고 짐작하지 못하게 했다. 배포 목록 가장 위 항목의 식별 값을 R 을 읽을 때 적고 확인 1 에서 다시 읽어 견준다. 확인 2·3 이 기계로 한 번 더 막는다. 남는 위험은 wrangler 출력 형식이 식별 값으로 쓸 칸을 주지 않는 경우다. 그때는 식별 값 칸이 비게 되어 확인 1 이 사람 판단이 된다(판정 요약 1번).
- R2: 에픽을 main 에 합칠 때 squash 로 합치면 약관 커밋이 낱개로 남지 않는다. `git log --no-merges R..main -- <약관 경로>` 가 약관 밖 파일을 함께 바꾼 커밋 하나를 내고 (2) 가 멈춘다.
  - 대응: (2) 의 확인 줄이 약관 밖을 함께 바꾼 커밋을 만나면 멈추게 했다(TASK-7 V6 (가)·(나) 와 같은 규칙). 에픽을 main 에 합치는 방식은 이 task 가 정하지 못한다. 합치는 쪽에 merge commit 으로 하라고 알린다.
- R3: 다른 task 의 PR 이 값을 정하는 줄이 어긋난다. 어긋나는 경우는 넷이다. TASK-5 가 환불 스크립트 인자나 출력 첫 줄을 바꾼다. TASK-6 의 채우기 출력 첫 줄이 `실행 시각:` 이 아니다. TASK-7 이 시험 파일 목록을 PR 본문에 적지 않는다. TASK-9 의 UX Key 가 ADR 6절과 다르다. 그러면 체크리스트·양식 줄이 어긋난다.
  - 대응: N절 「채울 칸과 채울 PR」 표에 줄마다 정하는 task 와 이 task 가 둔 것을 적었다. 해당 task 가 머지되면 그 PR 의 스크립트·코드를 한 번 대조한다. 어긋나면 체크리스트를 먼저 고친다.
- R4: 일곱 경로 가운데 `apps/web/app/[locale]/legal` 의 대괄호가 셸이나 git 경로 확장에 걸린다.
  - 대응: 따옴표로 감싼다. 이 worktree 에서 따옴표 경로로 `git log` 가 커밋을 내는 것을 확인했다(1절 A6).
- R5: 30분 조회의 `julianday(x, '+30 minutes')` 와 `+09:00` 이 붙은 값 비교가 운영 D1 에서 기대대로 도는지 이 환경에서 돌려 보지 못했다(로컬 SQLite 실행 권한이 없다).
  - 대응: SQLite 날짜 시간 함수 문서의 시간 문자열 꼴(`YYYY-MM-DDTHH:MM:SS[+-]HH:MM`)과 `NNN minutes` 수정자 꼴을 따랐다. 같은 꼴의 `julianday(paid_at) >= julianday('<D>')` 는 첫 판 근거 4 조회가 이미 쓴다. 체크리스트 3.4 에 `--local` 이나 `--remote --env dev` 로 먼저 돌려 볼 수 있다고 적었다.
- R6: 근거 칸이 많아져 운영자가 채우기 번거롭다(3.3 이 열네 칸).
  - 대응: 칸 라벨에 어디서 오는 값인지 적었고 (2)·(5) 단계 표는 끝난 시각과 깨끗한 작업트리만 두어 값을 두 곳에 적지 않게 했다(첫 판 A6 과 같은 원칙). 3.3 의 `근거 14` 는 (5) 뒤에 채운다.
- R7: 약관 개정일(`updatedAt`)이 cherry-pick 만 하는 P2 에서 배포 날짜와 어긋난다(미결 사안 1).
  - 대응: 이 task 가 정할 수 없어 미결 사안으로 올렸다. 정해지기 전에는 체크리스트가 개정일을 확인하지 않는다.
- R8: 첫 판 문장을 걷는 범위(task 2절의 52~58행)에 개정일 줄과 `previous` 이동 줄이 함께 들어 있어 그 지침이 사라진다.
  - 대응: R7 과 같다. 둘 다 미결 사안 1 이 답을 받으면 (2) 에 한 줄로 되돌린다.
- graphify skip 사유: graphify MCP 연결이 끊겼고 변경이 문서 두 개뿐이라 fan-in 을 볼 export 심볼이 없다.

### 게이트 매핑 검사 결과

`python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-8` 의 마지막 줄은 `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only` 였다(2026-10-14). 판정을 안 한 것이라 통과로 세지 않는다. 사유는 task 의 V 줄 꼴(`- [ ] V1 [static]: …`)을 스크립트가 못 읽어서다. 스크립트의 V 줄 정규식은 `V1` 바로 뒤에 `:` 를 기대하고 `[static]` 태그를 건너뛰지 못한다. 첫 판 구현 문서도 같은 사유로 skipped 였다. 그래서 두 가지를 했다. 첫째 4절 표를 손으로 V1~V6 에 맞대어 빠진 번호가 없음을 확인했다(V1·V4 는 batch 마다 두 행, V5 는 `static`·`device` 두 행). 둘째 4절 표의 `Task 검증 (Vn)`·`Batch`·`게이트`·`시나리오` 열을 그대로 옮기고 task V 줄을 `- [ ] V1: …` 꼴로 줄여 쓴 사본을 저장소 밖 scratchpad 에 두고 `--planning-root` 로 돌렸더니 `GATE_MAPPING=green tasks=1 fail=0 warn=0` 이었다. device 행에 `measurements/` 경로가 있다는 검사도 그 실행에서 통과했다. 이 사본은 마지막 열 V 문구를 옮기지 않았고 스크립트도 그 열을 읽지 않는다.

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
| 1 | V5 batch 1 몫 충족 · static S5-1 (양식에 예시 줄 일곱 줄이 들어갔다. 낱말 검사 넷: `anyone_opens_notice` 29·30행 2줄, `CheckoutOpenStepBlock` 30행 1줄, `ContractDeliveryMethod` 31행 1줄, `OpenStepClauseSentence` 33행 1줄. 빈 칸 검사 둘: 판정 칸 비어 있는 행 2 (기대 2), 대조 날짜·대조한 사람 비어 있는 행 2 (기대 2)). 빈 칸 검사 둘은 무인 실행에서 Bash 의 `grep -cE` 가 권한 거부되어 Grep 도구의 count 모드로 같은 정규식을 돌렸다. V5 의 S5-2 와 device 행은 batch 4 몫이라 이 batch 에서 판정하지 않았다. `gate_verify.sh` 는 문서만 바꾸는 batch 1~3 에서 돌리지 않는다(3절) | skip: 문서 한 파일만 바꿔 export 심볼이 없고 graphify MCP 연결도 끊겨 있다 | 안 돌림: 코드·테스트가 없어 되돌려 빨개질 판별 테스트가 없다. 대신 편집 전 파일을 Read 로 읽어 네 낱말(`anyone_opens_notice` 등)이 없던 것을 확인했고 편집 뒤 위 검사 넷이 1줄 이상 나온다 | 테스트: 미작성 — 마크다운 양식 한 파일의 안내 줄만 더했고 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고친 판정이 없다<br>테스트 이름: 제목 0개 대조, 쓴 테스트가 없어 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: ftc-guideline-review.md:29 `리포트 자리` — 구현 문서 N절 전문 그대로 옮긴 ADR 6절 용어(화면의 리포트 영역)라 고치지 않았다. 그 밖에 직역·의인화 0건 |
| 2 | V1 batch 2 몫 미충족 1건(S1-8 셋째 검사) · static S1-1~S1-8. S1-1 단계 제목 다섯이 21·40·169·178·194행 오름차순이고 순서가 마이그레이션 0005 / 약관 절만 / 지침 대조 / 배포 시각 D / 열어보기 코드 배포다. S1-2 뿌리 R 문장 50행 1줄, `npx wrangler deployments list` 65·130·136·148행(배포 직전 확인 (5) 몫은 batch 3 이 더한다), `근거 1 R sha` 58·252행, `근거 2 R 의 출처` 59·253행, `git merge-base --is-ancestor R main` 74·255행. S1-3 `git log --reverse --no-merges --format=%H R..main --` 84행 1줄에 따옴표 경로 일곱이 이어지고 `git show --name-only --format=` 101행, `git cherry-pick -x` 110행. S1-4 `R P2` 확인 셋 131·132·133행. S1-5 `CIC-0001` 115행, 다섯 명령 118~122행 오름차순. S1-6 113행 1줄. S1-7 152행(40행 (2) 제목과 169행 (3) 제목 사이). S1-8 첫째 rg(`첫 판 TASK-7 머지` 등)와 둘째 rg(`초안`)는 출력 없음(기대대로). S1-8 셋째 grep(`<TASK-[24] 머지 sha>` 또는 `TASK-2~6`)은 196·212·213행 세 줄이 나왔다(기대는 출력 없음). 세 줄은 모두 (5) 의 첫 판 문장과 표라서 R-e 구역(batch 3 몫)이고 이 batch 에서는 손대지 않았다. batch 3 이 R-e 를 옮기면 사라지는 줄이다. 3절은 R-e 를 batch 3 으로, 4절 S1-8 은 같은 검사를 batch 2 로 적어 두 절이 어긋난다. V4 batch 2 몫 충족 · static S4-1·S4-2. S4-1 `근거 6 얹은 커밋 목록` 257행, `근거 7 P2 sha` 13·56·258행(258행이 칸 라벨), `근거 8 확인 1` 259행, `근거 9 확인 2` 260행, `근거 10 확인 3` 261행. S4-2 `AC-open-to-unlock-020·041` 152·242·263행, `근거 12 환불 정책 페이지 확인` 263행, `근거 13 이용약관 페이지 확인` 264행. 회귀 R-1: 새 D' 292·300행, D 변경 이력 292·300행, (2) 만 되돌린다 301행, (5) 뒤에는 롤백하지 않고 302행, 열람 시각은 어느 경우에도 지우지 않는다 303행, 마지막으로 적은 304행, 매달 대조 표 머리 309행, `gap_rows` 개수 1. 운영 규칙 1~5 가 300·301·302·303·304행으로 서로 다르다. 회귀 S4-4: `D 보다 앞서` 186·222·232행(3.1 은 222행, 3.2 는 232행), `D 보다 늦지 않` 242행(3.3), 확인됨 으로 적지 않는다 270행(3.4), ISO 8601 9행, 3.1~3.4 제목 220·230·240·267행. 변경 줄은 `git diff -U0` 로 9·13·14행 뒤(R-a)와 (2) 구역(R-b)과 3.3 구역(R-h) 안에만 있는 것을 확인했다. 검사 명령은 모두 Bash 의 grep·rg 로 돌렸고 권한 거부는 없었다. `gate_verify.sh` 는 문서만 바꾸는 batch 1~3 에서 돌리지 않는다(3절) | skip: 문서 한 파일만 바꿔 export 심볼이 없고 graphify MCP 연결도 끊겨 있다 | 안 돌림: 코드·테스트가 없어 되돌려 빨개질 판별 테스트가 없다. 대신 편집 전 파일을 Read 로 읽어 `근거 1 R sha`·`뿌리 R`·`git cherry-pick -x` 같은 새 라벨이 현재 파일에 없던 것을 확인했고 편집 뒤 위 검사가 1줄 이상 나온다 | 테스트: 미작성 — 마크다운 체크리스트 한 파일의 절차 문장과 칸 이름만 바꿨고 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고친 판정이 없다<br>테스트 이름: 제목 0개 대조, 쓴 테스트가 없어 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건. 변경 줄에서 `덮는`·`가른`·`가르`·`흘려보`·`집는`·`붙잡`·`자리` 와 한자 문자를 Grep 으로 찾아 0건이다. 문장은 구현 문서 N절 전문 그대로 옮겼다 |
| 3 | V1 batch 3 몫 충족 · static S1-9. `TASK-2~7·TASK-9` 196·224행, `git merge-base --is-ancestor R H` 206·215·303행, `git diff --quiet P2 H -- <약관 파일 경로>` 207·216·304행, 5 직전 확인 `npx wrangler deployments list` 208·217행. V1 의 S1-8 은 batch 2 에서 셋째 검사가 (5) 구역 세 줄로 실패했던 것을 R-e 반영 뒤 다시 돌렸다. 첫째 rg(`첫 판 TASK-7 머지` 등)·둘째 rg(`초안`)·셋째 grep(`<TASK-[24] 머지 sha>` 또는 `TASK-2~6`) 모두 출력 없음(기대대로)이라 batch 2 의 미충족이 풀렸다. V2 충족 · static S2-1~S2-5. S2-1 3.4 근거 라벨 열한 개가 각 1줄이다(`근거 1 배포 시각 D` 297행, `근거 2 (4) 가 바꾼 행 수` 298행, `근거 3 새 코드가 선 시각` 299행, `근거 4 paid_at 이 D 와 근거 3 의 시각 사이` 300행, `근거 5 채우기 실행 시각` 301행, `근거 6 H sha` 302행, `근거 7 H 확인 1` 303행, `근거 8 H 확인 2` 304행, `근거 9 H 확인 3` 305행, `근거 10 근거 9 가` 306행, `근거 11 근거 3 뒤 30분 안` 307행. 모두 3.4 제목 286행 뒤). 다만 `근거 1 배포 시각 D` 는 (4) 설명 180행과 운영 규칙 337행에도, `근거 6 H sha` 는 1절 13행과 56행에도 글자가 있어 위 표 행 말고 더 나온다. 표 행이 3.4 안(297·302행)에 하나씩 있는 것으로 갈음했다. S2-2 판독 규칙 309행 1줄(기대 1). S2-3 `select count` 개수 2(기대 2), 쓰기 구문 검사 출력 없음(기대대로). S2-4 시각 순서 규칙 291행 1줄. S2-5 `d1 execute` 줄 셋이다: 29행 `pragma table_info(purchases)`, 314행 `select count(*) as gap_rows`, 324행 `select count(*) as consent_rows`. 모두 읽기 전용이다. 3.5 가 들어오는 batch 4 뒤에 한 번 더 본다. V4 batch 3 몫 충족 · static S4-3·S4-4. S4-3 이 에픽 보강 근거 규칙 248행 1줄, CR·새 에픽 보강 규칙 249행 1줄. S4-4 `D 보다 앞서` 186·234·244행(3.1 은 234, 3.2 는 244), `D 보다 늦지 않` 261행(3.3), 확인됨 으로 적지 않는다 289·291행(3.4), ISO 8601 9행, 3.1~3.4 제목 232·242·259·286행(3.5 는 batch 4 몫). 회귀 R-1: 새 D' 329·331·337행, D 변경 이력 329·337행, (2) 만 되돌린다 338행, (5) 뒤에는 롤백하지 않고 339행, 열람 시각은 어느 경우에도 지우지 않는다 340행, 마지막으로 적은 341행, 출력 첫 줄 186·301·341·346행, 매달 대조 표 머리 346행, `gap_rows` 개수 1. 운영 규칙 1~5 가 337·338·339·340·341행으로 서로 다르다. 회귀 S1-1 단계 제목 다섯이 21·40·169·178·194행 오름차순이다. S1-2 `git merge-base --is-ancestor R main` 74·274행, S1-7 152행, S4-2 `AC-open-to-unlock-020·041` 152·218·261·282행도 batch 2 뒤와 같다. 변경 줄은 `git diff -U0` 로 (3) 한 줄(R-c)·(4) 설명 문단(R-d)·(5) 구역(R-e)·3.2 설명 문단(R-g)·3.4 제목 아래 목록·표·조회 문단(R-i) 안에만 있는 것을 확인했다. 3.1·3.3·D 변경 이력·운영 규칙·5절 표는 diff 에 없다. 검사 명령은 Bash 의 grep·rg 로 돌렸다. 단 S2-1 의 근거 4 라벨(백틱이 든 `paid_at` 이 D 와 근거 3 의 시각 사이) 한 건은 Bash 가 권한 거부되어 Grep 도구(파일 하나 지정)로 같은 문자열을 돌렸고 300행 1줄이 나왔다. `gate_verify.sh` 는 문서만 바꾸는 batch 1~3 에서 돌리지 않는다(3절) | skip: 문서 한 파일만 바꿔 export 심볼이 없고 graphify MCP 연결도 끊겨 있다 | 안 돌림: 코드·테스트가 없어 되돌려 빨개질 판별 테스트가 없다. 대신 편집 전 파일을 Read 로 읽어 `근거 5 채우기 실행 시각`·`H sha`·`consent_rows` 같은 새 라벨이 현재 파일에 없던 것을 확인했고 편집 뒤 위 검사가 1줄 이상 나온다 | 테스트: 미작성 — 마크다운 체크리스트 한 파일의 절차 문장과 칸 이름만 바꿨고 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고친 판정이 없다<br>테스트 이름: 제목 0개 대조, 쓴 테스트가 없어 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건. 파일 전체에서 `덮는`·`가른`·`가르`·`흘려보`·`집는`·`붙잡`·`자리` 와 한자 문자를 Grep 으로 찾아 0건이다. 문장은 구현 문서 N절 전문 그대로 옮겼다 |
| 4 | V3 충족 · static S3-1~S3-6. S3-1 3.5 제목 335행 1줄. S3-2 처리 규칙 348행 1줄(기대 1). S3-3 `바로 판정하지 않는다` 340·379행 2줄(기대 2. 3.5 와 운영 규칙 7 에 하나씩)이고 `--inquiry-at <문의 접수 시각>` 은 341·354·379행이다. S3-4 `근거 2 접수 건수` 349행 1줄. 표 머리 네 열 363행 1줄. 결과 값 다섯 367행 1줄. S3-5 실행 시각 규칙 368행 1줄. 접수 시각 구간 규칙 369행 1줄. S3-6 `환불 스크립트 새 판은 (5) 뒤에만 운영 문의에 쓴다` 378행 1줄이고 옛 문구 `(1) 뒤에만` 은 출력 없음(기대대로). 회귀 R-1: 새 D' 329·331·373·380행, D 변경 이력 329·373·380행, `(2) 만 되돌린다` 374행, `(5) 뒤에는 롤백하지 않고` 375행, `열람 시각은 어느 경우에도 지우지 않는다` 376행, `마지막으로 적은` 377행, 출력 첫 줄 186·301·357·377·380행, 매달 대조 표 머리 384행, `gap_rows` 개수 1. 운영 규칙 1~5 가 373·374·375·376·377행이고 6~8 이 378·379·380행으로 여덟 줄이 서로 다르다. V1 회귀 충족 · static S1-1 단계 제목 다섯이 21·40·169·178·194행 오름차순이다. S1-8 첫째 rg(`첫 판 TASK-7 머지` 등)·둘째 rg(`초안`)·셋째 grep(`<TASK-[24] 머지 sha>` 또는 `TASK-2~6`) 모두 출력 없음(기대대로). V4 회귀 충족 · static S4-4. `D 보다 앞서` 186·234·244행(3.1 은 234 3.2 는 244). `D 보다 늦지 않` 261행(3.3). `확인됨` 으로 적지 않는다 289·291·368행(3.4 는 289·291 3.5 는 368). `ISO 8601` 9행. 3.1~3.5 제목 232·242·259·286·335행. V5 batch 4 static 충족 · S5-2. 체크리스트에서 3.1~3.5 제목은 S4-4 의 다섯 줄(232·242·259·286·335행)이다. 3.3 근거 1~14 가 271~284행에 열네 줄(근거 4 는 274행). 3.4 근거 1~11 이 297~307행에 열한 줄(근거 4 는 300행). 판독 규칙 309행. `근거 1 처리 규칙` 348행. `근거 2 접수 건수` 349행. `구매 id` 363행. 양식에서 `대조한 조항` 17행. `고지 요건` 23·26행. `시험 사용 요건` 24·27·34행. `대조 날짜` 8·10·40행. `대조한 사람` 36·41행. 칸 이름마다 한 번씩 찾았고 모두 1줄 이상이다. V5 device 행은 `gate: 대기 — device .planning/epics/open-to-unlock/deploy-checklist.md · .planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` · `satisfied: not-yet`. TC-open-to-unlock-029·030·056·057 은 (5) 가 운영에 선 뒤에 039 는 대조 기록 확정 뒤에 사람이 서명한다. V6 충족 · static S6-1·S6-2. S6-1 `git diff --name-only a05dd6f…HEAD -- . ':!…impl/TASK-8.md'` 가 `deploy-checklist.md` 와 `ftc-guideline-review.md` 두 줄이다. batch 4 변경이 아직 커밋 전이라 작업 트리까지 포함한 `git diff --name-only a05dd6f -- .` 도 같은 두 줄이다. 메인이 batch 4 를 커밋한 뒤 한 번 더 돌리면 된다. S6-2 `token\|secret\|password\|account_id` 검사는 출력 없음이라 자격 값 줄이 없다. S2-3 `select count` 개수 2(기대 2)이고 쓰기 구문 검사는 출력 없음. S2-5 `d1 execute` 줄 넷이 29행 `pragma table_info(purchases)` 314행 `select count(*) as gap_rows` 324행 `select count(*) as consent_rows` 360행 `select id from purchases where payment_id` 이고 모두 읽기 전용이다. 변경 줄은 `git diff -U0` 로 228·230행(R-f)과 335~370행 추가(R-j)와 378행 변경에 379·380행 추가(R-k) 안에만 있는 것을 확인했다. 다섯 단계 제목·3.1~3.4·D 변경 이력 표·운영 규칙 1~5·5절 표는 diff 에 없다. 게이트: `gate_verify.sh --base a05dd6f66bfea49dfed43192d3af7f3b784bcb62` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=6aaf842 tree=a9c9ca079a4ea93bd22749f07b302bf05d7f9401 tests=unset`. install·test·typecheck·lint·build 다섯이 모두 ok 이고 `GATE_REPEAT_STOP` 줄과 `format WARN` 줄은 없었다. 문서만 바꾸는 이 task 라 테스트·빌드가 문서에 닿는 길은 없다. Bash 의 grep 이 백틱이 든 패턴 세 건(S3-4 결과 값 다섯·S3-5 두 줄)과 S5-2 의 두 건(3.3 근거 4·3.4 근거 4)에서 권한 거부되어 Grep 도구(파일 하나 지정)로 같은 정규식을 돌렸다 | skip: 문서 한 파일만 바꿔 export 심볼이 없고 graphify MCP 연결도 끊겨 있다 | 안 돌림: 코드·테스트가 없어 되돌려 빨개질 판별 테스트가 없다. 대신 편집 전 파일을 Read 로 읽어 `3.5`·`근거 2 접수 건수`·운영 규칙 7·8 같은 새 라벨이 현재 파일에 없던 것을 확인했고 편집 뒤 위 검사가 1줄 이상 나온다. 옛 규칙 6 문구 `(1) 뒤에만` 은 편집 뒤 출력이 없다 | 테스트: 미작성 — 마크다운 체크리스트 한 파일의 절차 문장과 칸 이름만 바꿨고 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고친 판정이 없다<br>테스트 이름: 제목 0개 대조, 쓴 테스트가 없어 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건. 파일 전체에서 `덮는`·`가른`·`가르`·`흘려보`·`집는`·`붙잡`·`자리` 와 한자 문자를 Grep 으로 찾아 0건이다. 문장은 구현 문서 N절 전문 그대로 옮겼다 |

### 리뷰 반영 (메인, 2026-10-14)

batch 4 뒤 `code-reviewer` 가 cut base 기준 diff 를 task V·ADR-0003 사본·테스트 계획 새 판(`1edf5e4`)과 대조했다. V1~V4·V6 은 반영됨, V5 는 PR 본문 대응표 대기였다. 소견 10건을 원문에서 재현해 모두 맞는 것을 확인하고 체크리스트를 메인이 직접 고쳤다. N절 「변경 전문」은 승인 판 그대로 두고 고친 곳은 아래에만 적는다.

| 소견 | 등급 | 고친 곳 |
|---|---|---|
| (5) 끝이 `근거 11` 조회를 곧바로 돌리라 하고 3.4 는 30분 뒤라 해 서로 어긋난다 | 변경필요 | (5) 끝 글머리에서 `근거 11` 을 빼고 30분 뒤 조회로 적음 |
| 확인 1 은 배포 목록 값이 그대로인지만 봐서 R 을 잘못 적으면 확인 1~3 이 모두 통과한다. "가장 위 항목 = 가장 나중 배포" 도 확인되지 않았다 | 변경필요 | R 출처에 배포 시각을 적고 배포 목록에서 생성 시각이 가장 늦은 항목이 그 시각과 맞는지 보게 함. 안 맞으면 멈춤. "가장 위 항목" 을 모두 "생성 시각이 가장 늦은 항목" 으로 바꿈(3.3 근거 3·8·11 라벨 포함) |
| 약관 밖을 함께 바꾼 커밋에서 멈춘 뒤 갈 곳이 없고 squash 합치기 전제가 체크리스트에 없다 | 확인필요 | 멈추면 근거 6 에 적고 엔지니어에게 넘긴다는 줄과 squash 면 멈춘다는 전제 줄을 더함 |
| H 를 (5) 에서야 적는데 (4) 가 H 작업트리를 요구하고 3.2 의 빌드 커밋과 H 를 맞추는 줄이 없다 | 확인필요 | (4) 에 "H 는 (4) 전에 정한다", (5) 에 3.2 빌드 커밋 = H 확인과 D 와 무관한 확인을 (4) 전에 돌려 둘 수 있다는 줄을 더함 |
| 종료 코드 2 에 열람함·기간 지남 밖의 거절(이미 취소됨 등)도 있다(`scripts/ops/refund.mjs` 33행) | 확인필요 | 종료 코드 설명을 머리말대로 고치고 그 밖의 거절은 `오류` 로 적고 사유를 덧붙이게 함(결과 값 다섯은 그대로) |
| 약관 개정일·`previous` 지침이 걷혀 운영자가 공백을 모른다 | 확인필요 | (2) 두 페이지 확인 뒤에 개정일은 정해지지 않았고 체크리스트가 확인하지 않는다는 줄을 더함(미결 사안 1 은 그대로) |
| 새 환불 스크립트를 돌릴 체크아웃이 없다 | 제안 | 3.5 에 H 작업트리에서 돌린다는 줄을 더함 |
| TC-057 시각 꼴은 초가 필수다 | 제안 | 1절 시각 규칙에 "초까지" 를 더함 |
| (5) 의 `<약관 파일 경로>` 에 대괄호 따옴표 안내가 없고 worktree 로 만들면 `git switch -c` 가 실패한다 | 제안 | 따옴표 안내와 worktree 경로일 때 `git switch -c` 를 건너뛴다는 줄을 더함 |
| 3.5 접수 건수의 출처가 없다 | 제안 | `근거 2 접수 건수` 라벨에 문의 메일함·접수 시각 기준을 적음(라벨 접두 유지) |

고친 뒤 4절 S1-2·S1-8·S3-4·S4-1·S6-2 가 찾는 글자를 다시 Grep 해 모두 그대로 있고 금지 낱말·자격 값은 0건임을 확인했다.

## N. Notes

- 착수 지점: a05dd6f

### V5 대응표 (PR 본문에 그대로 옮긴다)

TC 본문 출처는 승인 커밋 `1edf5e4` 의 `context/TASK-0b.md` 2절 새 판이다. 체크리스트는 `.planning/epics/open-to-unlock/deploy-checklist.md`(아래 `체크리스트`)이고 양식은 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md`(아래 `양식`)다. 표의 칸 이름은 4절 정적 검사가 찾는 라벨과 같다. 서명은 사람이 한다. TC-029·056·057 은 열어보기 단계 운영 배포 (5) 가 끝난 뒤에 TC-030 도 같은 때에 TC-039 는 지침 대조 기록을 확정한 뒤에 한다(테스트 계획 N절 6). TC-028·064(두 페이지 서명)는 3.3 `근거 12`·`근거 13`·`근거 14` 가 가리키는 별도 서명이다.

| TC | 관측 항목 | 확인하는 칸 | 서명에 옮겨 적는 값 |
|---|---|---|---|
| 029 | 열어보기 단계 운영 배포 항목에 배포 시각 D 가 있다 | 체크리스트 3.4 `근거 1 배포 시각 D` | D |
| 029 | 같은 항목에 채우기 스크립트의 바꾼 행 수가 있다 | 체크리스트 3.4 `근거 2` | 기록 위치 |
| 029 | 같은 항목에 새 코드가 선 시각이 있다 | 체크리스트 3.4 `근거 3` | 기록 위치 |
| 029 | 개정 약관 운영 배포 항목이 있고 상태가 확인됨이다 | 체크리스트 3.3 `상태` | 기록 위치 |
| 029 | 개정 약관 항목의 근거가 두 페이지의 AC-open-to-unlock-020·041 확인(TC-028·064 서명)을 가리킨다 | 체크리스트 3.3 `근거 12`·`근거 13` | 기록 위치 |
| 029 | 지침 대조 완료 항목이 있고 상태가 확인됨이다 | 체크리스트 3.1 `상태` | 기록 위치 |
| 029 | 두 항목의 확인 시각이 오프셋이 붙은 ISO 8601 이다 | 체크리스트 3.1 `확인 시각`·3.3 `확인 시각` (형식 규칙은 1절) | 두 확인 시각 |
| 029 | 지침 대조 완료의 확인 시각이 D 보다 앞선다 | 체크리스트 3.1 `확인 시각` 과 3.4 `근거 1 배포 시각 D` | 지침 대조 확인 시각 |
| 029 | 개정 약관 운영 배포의 확인 시각이 D 보다 늦지 않다 | 체크리스트 3.3 `확인 시각` 과 3.4 `근거 1 배포 시각 D` | 개정 약관 확인 시각 |
| 029 | 개정 약관 항목의 근거 칸에 R sha·P2 sha·얹은 커밋 목록·배포 전 확인 셋 결과가 있고 셋 모두 통과로 적혀 있다 | 체크리스트 3.3 `근거 1 R sha`·`근거 6 얹은 커밋 목록`·`근거 7 P2 sha`·`근거 8 확인 1`·`근거 9 확인 2`·`근거 10 확인 3` | R·P2 sha |
| 029 | 열어보기 단계 운영 배포 항목의 근거 칸에 H sha 와 H 확인 결과가 있다 | 체크리스트 3.4 `근거 6 H sha`·`근거 7 H 확인 1`·`근거 8 H 확인 2`·`근거 9 H 확인 3` | H sha |
| 029 | 5 직전 운영 커밋이 P2 가 아니라고 적혀 있으면 그 커밋으로 한 첫째 확인 결과와 두 페이지 재확인 결과(TC-028·064)가 함께 있다 | 체크리스트 3.4 `근거 9 H 확인 3` 과 `근거 10` | 기록 위치 |
| 029 | 서명에 체크리스트 위치, D, 두 확인 시각, R·P2·H sha 를 적는다 | 위 칸에서 옮겨 적는다(별도 칸 없음) | 체크리스트 위치, D, 두 확인 시각, R·P2·H sha |
| 030 | 체크리스트 지침 대조 완료 항목의 근거 칸이 가리키는 기록을 연다 | 체크리스트 3.1 `근거` (양식 경로) | 기록 위치 |
| 030 | 대조한 공정위 디지털 콘텐츠 청약철회 지침 조항이 있다 | 양식 `대조한 조항` | 기록 위치 |
| 030 | 고지 요건 판정(충족·미충족)이 있다 | 양식 `고지 요건` 행의 `판정` 칸 | 기록 위치 |
| 030 | 시험 사용 요건 판정(충족·미충족)이 있다 | 양식 `시험 사용 요건` 행의 `판정` 칸 | 기록 위치 |
| 030 | 대조 날짜가 있다 | 양식 `대조 날짜` | 대조 날짜 |
| 030 | 대조 날짜가 D 보다 앞선다. 날짜만 적혔으면 D 의 KST 날짜보다 이르거나 같고 같은 날이면 체크리스트의 지침 대조 완료 확인 시각이 D 보다 앞선다 | 양식 `대조 날짜` 와 체크리스트 3.4 `근거 1 배포 시각 D`. 같은 날이면 체크리스트 3.1 `확인 시각` 도 | 기록 위치, 대조 날짜, D |
| 039 | 대조 기록에 고지 요건이나 시험 사용 요건이 미충족으로 적혀 있다 | 양식 `고지 요건`·`시험 사용 요건` 행의 `판정` 칸 | 대조 판정 |
| 039 | 미충족이면 체크리스트에 보강안 준비 항목이 있고 근거 칸이 그 요건을 메우는 CR 이나 새 에픽(이 에픽 안의 보강이면 빌드 커밋과 TC-006·046·047·050~053 결과)을 가리킨다 | 체크리스트 3.2 `근거` | 항목 상태 |
| 039 | 열어보기 단계 운영 배포 항목에 D 가 적혀 있으면 D 가 보강안 준비 항목의 확인 시각보다 뒤다 | 체크리스트 3.4 `근거 1 배포 시각 D` 와 3.2 `확인 시각` | 확인 시각, D(있으면) |
| 039 | 보강안 준비 항목이 확인됨이 아니면 열어보기 단계 운영 배포 항목도 확인됨이 아니다 | 체크리스트 3.2 `상태` 와 3.4 `상태` | 항목 상태 |
| 039 | 두 요건이 모두 충족이면 보강안 준비 항목이 해당 없음으로 적혀 있다 | 양식 두 `판정` 칸과 체크리스트 3.2 `상태` | 대조 판정, 항목 상태 |
| 056 | 처리 규칙 줄이 있다 | 체크리스트 3.5 `근거 1 처리 규칙` | 기록 위치 |
| 056 | 그 사이 접수된 문의 건수가 숫자로 있고(0 이면 0) 문의별 줄 수와 같다 | 체크리스트 3.5 `근거 2 접수 건수` 와 문의별 표 | 건수 |
| 056 | 문의별 줄마다 구매 id·문의 접수 시각·새 환불 스크립트 실행 시각·결과가 있다 | 체크리스트 3.5 문의별 표의 네 열 | 기록 위치 |
| 056 | 문의 접수 시각이 개정 약관 운영 배포 확인 시각 T 와 새 코드가 선 시각 사이다 | 체크리스트 3.5 표의 `문의 접수 시각` 과 3.3 `확인 시각` 과 3.4 `근거 3` | 기록 위치 |
| 056 | 결과가 미처리가 아닌 줄의 실행 시각이 열어보기 단계 운영 배포 항목의 채우기 실행 시각보다 뒤다 | 체크리스트 3.5 표의 `새 환불 스크립트 실행 시각` 과 3.4 `근거 5 채우기 실행 시각` | 채우기 실행 시각, 가장 이른 문의별 실행 시각 |
| 056 | 서명에 체크리스트 위치, 건수, 채우기 실행 시각, 가장 이른 문의별 실행 시각을 적는다 | 위 칸에서 옮겨 적는다(별도 칸 없음) | 체크리스트 위치, 건수, 채우기 실행 시각, 가장 이른 문의별 실행 시각 |
| 057 | 새 코드가 선 시각이 오프셋이 붙은 ISO 8601 꼴로 있다 | 체크리스트 3.4 `근거 3` | 새 코드가 선 시각 |
| 057 | 판독 규칙 줄이 있다 | 체크리스트 3.4 `판독 규칙` 줄 | 기록 위치 |
| 057 | 그 시각이 같은 항목의 D 와 채우기 실행 시각보다 뒤다 | 체크리스트 3.4 `근거 3` 과 `근거 1`·`근거 5` | D |
| 057 | 그 시각 뒤 30분 안의 결제 확인 칸 체크 건수가 숫자로 있다 | 체크리스트 3.4 `근거 11` | 30분 안 체크 건수 |
| 057 | 서명에 체크리스트 위치, 새 코드가 선 시각, D, 30분 안 체크 건수를 적는다 | 위 칸에서 옮겨 적는다(별도 칸 없음) | 체크리스트 위치, 새 코드가 선 시각, D, 30분 안 체크 건수 |

양식의 `대조한 사람` 칸은 다섯 TC 의 관측 항목에 없고 첫 판 task V4 가 요구했다. 그래서 표에 행이 없다.

### 채울 칸과 채울 PR

이 task 가 다른 task 보다 먼저 머지되면 아래 줄은 값을 모르는 채 칸이나 문장으로 남는다. 줄마다 값을 정하는 task 와 이 task 가 둔 것이다.

| 체크리스트·양식의 줄 | 값을 정하는 곳 | 이 task 가 둔 것 |
|---|---|---|
| 약관 시험 파일 목록 (3.3 `근거 5`, (5) 의 `<약관 파일 경로>`) | TASK-7 PR 본문 「PR 꼴」 시험 파일 목록 | 칸. 운영자가 배포 날 PR 본문에서 옮겨 적는다 |
| 약관 스텁 커밋(R 뒤 `git log` 가 낼 커밋) | TASK-0a 가 세 스텁 파일을 약관 파일만 바꾸는 따로 된 커밋에 둠 | 별도 칸 없음. 약관 밖을 함께 바꾼 커밋이면 멈추는 확인 줄이 판정 |
| 채우기 출력 첫 줄 `실행 시각: …` ((4), 3.4 `근거 5`) | TASK-6 | 출력 순서 서술(첫 줄 실행 시각, 둘째 줄 배포 시각, 셋째 줄 바꾼 행 수)과 칸 |
| 환불 스크립트 `--inquiry-at` 인자와 출력 첫 줄 `실행 시각:` (3.5) | TASK-5 | 명령 꼴은 현재 `scripts/ops/refund.mjs` 머리말을 따름. 표 열 `새 환불 스크립트 실행 시각` |
| 이번 판 TASK-2~7·TASK-9 머지 sha ((5) 표) | 각 task PR 이 머지된 뒤 운영자 | 칸 |
| 결제 확인 칸 체크 시각 표·칸 `purchases.consented_at` (3.4 `근거 11`) | TASK-0a 대응표(4.2). 이관 `0004_purchase_consent.sql` | 조회 문장. 표·칸은 코드로 확인했다(1절 A7) |
| UX Key 04·05 (양식 예시 줄) | TASK-9 가 `CheckoutOpenStepBlock`·`ContractDeliveryMethod` 를 채움 | ADR-0004 6절 이름으로 적음. 구현 뒤 코드와 대조 |
| 약관 두 페이지 확인 문장의 `previous` 범위 | 상류 확인 요청 1 의 답 | TC-064 원문 그대로 |

### 변경 전문

`CL` 은 `.planning/epics/open-to-unlock/deploy-checklist.md` 이고 줄 번호는 cut base `a05dd6f` 의 현재 파일 기준이다. 바깥 울타리는 `~~~~` 이고 안쪽 울타리는 일반 코드 울타리다. 칸 이름과 고정 문구는 4절 grep 이 찾는 글자와 같다. 문장을 다듬을 때도 이 글자는 바꾸지 않는다. 표 칸에 `|` 를 쓰지 않는다. 지금 파일에서 R 구역이 아닌 줄(3.1, 3.4 의 근거 4 조회와 이하 문단, D 변경 이력, 운영 규칙 1~5, 5절 매달 대조 기록)은 그대로 둔다.

#### R-a (batch 2) CL 의 1절 쓰는 법: 9행과 13행을 바꾸고 14행 뒤에 한 줄을 더한다

9행을 아래 줄로 바꾼다.

~~~~markdown
- 시각은 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-02T10:00:00+09:00`). 시각끼리 견줄 때는 오프셋을 `+09:00` 으로 맞춰 적은 뒤 글자 순서로 본다.
~~~~

13행을 아래 줄로 바꾼다.

~~~~markdown
- `cf:deploy` 는 그 명령을 부른 작업트리를 빌드해 올린다. (2)·(5) 는 배포할 커밋을 체크아웃하고 `git status --porcelain` 이 아무것도 내지 않는 작업트리에서 한다. 그 작업트리의 `git rev-parse HEAD` 값을 (2) 는 3.3 의 `근거 7 P2 sha` 에 (5) 는 3.4 의 `근거 6 H sha` 에 적는다.
~~~~

14행(`- 운영에 선 시각은 ...`) 바로 뒤에 아래 줄을 더한다.

~~~~markdown
- 커밋 이름이다. R 은 배포 직전에 운영에 서 있는 main 커밋이다. P2 는 R 위에 약관 커밋만 얹어 (2) 에서 배포하는 커밋이다. H 는 (5) 에서 배포하는 커밋이다. T 는 (2) 의 배포가 운영에 선 시각이다.
~~~~

#### R-b (batch 2) CL 의 (2): 39~69행을 통째로 바꾼다

~~~~markdown
### (2) 약관 절만 담은 배포

이 배포는 약관 절(새 절 `OpenStepTermsSection`)과 고친 기존 조항만 운영에 낸다. 결과·궁합 페이지와 열어보기 route handler 는 바꾸지 않는다. (4)·(5) 와 같은 배포에 넣지 않는다. 같은 배포면 약관이 운영에 서는 시각이 D 보다 늦어 AC-open-to-unlock-021 의 "배포 시각보다 늦지 않다" 를 어긴다.

main 머리에는 결과·궁합 페이지와 열어보기 route handler 를 바꾼 첫 판 코드가 이미 들어 있다. 그래서 main 머리를 그대로 배포하지 못한다. 대신 지금 운영에 서 있는 main 커밋 R 에서 가지를 따고 그 위에 약관 커밋만 얹은 P2 를 배포한다(ADR-0003 2절 「약관 배포 가지」). 뿌리로 쓰는 것은 R 뿐이다. 이 에픽 첫 판 때의 약관 커밋 같은 옛 커밋에서 가지를 따지 않는다. 그 커밋 뒤에 운영에 나간 변경(예: 2026-10-12 통신판매업 신고번호)이 약관 배포로 운영에서 되돌려지기 때문이다(ADR-0003 4절 G).

아래 명령의 R·P2·H 는 3.3 과 3.4 에 적은 sha 로 바꿔 넣는다.

#### 운영 배포 기록과 뿌리 R

뿌리 R 은 배포 직전 운영 main 커밋이다. 운영에 서 있는 커밋의 sha 를 자동으로 남기는 기록은 없다. 확인한 곳은 이렇다.

- `cf:deploy`(`apps/web/package.json`)는 `opennextjs-cloudflare build && opennextjs-cloudflare deploy` 라서 sha·메시지·태그 인자를 붙이지 않는다.
- `apps/web/wrangler.jsonc` 에 버전 메타데이터 바인딩이 없다. 빌드 식별자나 커밋 sha 를 Worker 에 넣는 코드도 `apps/web` 에 없다.
- 배포는 CI 가 아니라 운영자가 로컬에서 부른다(`docs/architecture.md` 4.5).

그래서 이 체크리스트 밖의 배포(예: 2026-10-12 통신판매업 신고번호)의 sha 는 어디에도 남지 않는다. 이 체크리스트 안의 배포는 3.3 의 `근거 7 P2 sha` 와 3.4 의 `근거 6 H sha` 가 남긴다. 그래서 R 은 사람이 배포 직전에 적는다.

1. 가장 나중에 `cf:deploy` 를 부른 때의 그 작업트리 HEAD sha 를 3.3 의 `근거 1 R sha` 에 적는다. 작업트리가 그 뒤 움직였으면 `git reflog --date=iso` 에서 그 배포 날짜의 HEAD 를 찾는다. 작업트리가 없으면 배포한 사람에게 sha 를 받는다.
2. 어느 작업트리나 누구에게서 어느 날짜 배포의 sha 를 읽었는지를 3.3 의 `근거 2 R 의 출처` 에 적는다.
3. R 을 정하지 못하면 내지 않고 멈춘다. 배포 시각이 가까운 main 커밋을 짐작해 R 로 적지 않는다.

운영에 다른 배포가 끼지 않았는지는 배포 목록으로 본다.

```text
npx wrangler deployments list
```

읽기 전용이다. 가장 위 항목(가장 나중 배포)의 식별 값을 출력에 나오는 그대로 3.3 의 `근거 3` 에 적는다. 배포 id·버전 id·생성 시각 가운데 출력에 있는 것을 모두 적는다. 출력에 커밋 sha 나 메시지가 있으면 그 줄도 `근거 2` 에 적는다. 배포 전 확인 1 과 (5) 직전 확인이 같은 명령을 다시 돌려 이 값이 그대로인지 본다.

R 이 main 에서 온 커밋인지 본다.

```text
git fetch origin
git merge-base --is-ancestor R main
```

종료 코드 0 이어야 한다. 0 이 아니면 R 이 main 에 없는 커밋이므로 내지 않고 멈춘다. 종료 코드는 3.3 의 `근거 4` 에 적는다. 아래 `main` 은 `git fetch origin` 뒤의 최신 main 이다. 로컬 main 이 뒤처졌으면 `origin/main` 으로 바꿔 쓴다.

#### 얹을 커밋과 가지

R 뒤의 main 에서 약관 파일을 바꾼 낱개 커밋을 오래된 것부터 낸다.

```text
git log --reverse --no-merges --format=%H R..main -- 'apps/web/app/[locale]/legal' apps/web/i18n/legal apps/web/components/open-step/refund-policy-page.tsx apps/web/components/open-step/legal-clause-messages.ts apps/web/components/open-step/OpenStepClauseSentence.tsx apps/web/components/open-step/terms-messages.ts apps/web/components/open-step/OpenStepTermsSection.tsx
```

`--` 뒤가 `<약관 파일 경로>` 다. 약관 파일은 아래와 같다(이번 판 TASK-7 의 「PR 꼴」).

- `apps/web/app/[locale]/legal/**`
- `apps/web/i18n/legal/**`
- `apps/web/components/open-step/refund-policy-page.tsx`
- `apps/web/components/open-step/legal-clause-messages.ts`
- `apps/web/components/open-step/OpenStepClauseSentence.tsx`
- `apps/web/components/open-step/terms-messages.ts`
- `apps/web/components/open-step/OpenStepTermsSection.tsx`
- 위 파일들을 시험하는 비인수 테스트 파일. 목록은 TASK-7 의 PR 본문에 있다. 3.3 의 `근거 5` 에 옮겨 적는다.

`git log` 의 경로 인자는 이 가운데 테스트 파일 밖 일곱 경로다. 낸 커밋마다 아래를 돌려 파일이 모두 약관 파일 안에 있는지 본다.

```text
git show --name-only --format= <커밋>
```

약관 밖을 함께 바꾼 커밋이 하나라도 있으면 P2 를 만들지 않고 그 커밋과 파일을 적은 채 멈춘다. 낸 커밋 목록은 3.3 의 `근거 6` 에 순서대로 적는다.

가지를 만들어 그 커밋을 위 순서 그대로 얹는다. 다른 세션이 쓰는 체크아웃이면 그 체크아웃의 가지를 바꾸지 말고 `git worktree add -b <가지 이름> <작업트리 경로> R` 로 따로 만든 작업트리에서 한다.

```text
git switch -c <가지 이름> R
git cherry-pick -x <커밋 1> <커밋 2> ...
```

충돌이 나면 `git cherry-pick --abort` 로 멈추고 내지 않는다. 얹은 결과의 머리가 P2 다. P2 는 main 에 머지하지 않는다. 얹은 커밋의 내용은 이미 main 에 있다.

P2 에 로컬 게이트를 돌릴 때는 CIC-0001 의 다섯 명령을 같은 순서로 쓴다(ADR-0003 7절). P2 는 main 으로 가는 pull request 가 아니라 CI 가 돌지 않는다. R 에 있는 변경(예: 2026-10-12 통신판매업 신고번호·공정위 링크)의 테스트도 이 게이트에서 함께 돌아 기존 기대값 그대로 통과해야 한다.

```text
corepack pnpm install --frozen-lockfile --prefer-offline
corepack pnpm test --exclude '**/acceptance/**'
corepack pnpm typecheck
corepack pnpm --filter @crossfate/web lint
corepack pnpm build
```

#### 배포 전 확인 셋과 배포

셋 다 통과해야 `cf:deploy` 를 한다. 하나라도 통과하지 못하면 내지 않는다. 결과는 3.3 의 `근거 8`~`근거 10` 에 종료 코드나 출력 요약과 함께 `통과` 또는 `실패` 로 적는다.

```text
npx wrangler deployments list
git merge-base --is-ancestor R P2
git diff --name-only R P2
git diff R P2 -- apps/web/i18n/legal
```

1. 확인 1: 운영 배포 기록을 다시 읽어 운영 커밋이 여전히 R 이다. `npx wrangler deployments list` 의 가장 위 항목이 3.3 의 `근거 3` 과 같아야 한다. 다르면 다른 배포가 끼어든 것이다. 새 운영 커밋을 R 로 삼아 처음부터 다시 한다.
2. 확인 2: `git merge-base --is-ancestor R P2` 가 종료 코드 0 이다. P2 가 운영 커밋의 자손이라 그 전에 운영에 나간 변경(예: 2026-10-12 통신판매업 신고번호)을 되돌리지 않는다.
3. 확인 3: `git diff --name-only R P2` 가 약관 파일만 낸다. `git diff R P2 -- apps/web/i18n/legal` 에서 바뀐 값이 약관 절 문구(`open-step-terms.json`)·`openStepLegal.*` 키와 고친 기존 약관 본문 값뿐이다.

세 확인을 마치면 P2 를 체크아웃한 깨끗한 작업트리에서 배포한다.

```text
git status --porcelain
git rev-parse HEAD
corepack pnpm cf:deploy
```

`git status --porcelain` 은 아무것도 내지 않아야 하고 `git rev-parse HEAD` 의 값은 P2 와 같다. 값을 3.3 의 `근거 7` 에 적는다. 배포가 성공으로 끝난 시각을 3.3 의 확인 시각(T)에 적고 곧바로 `npx wrangler deployments list` 를 다시 돌려 가장 위 항목을 `근거 11` 에 적는다.

#### 두 페이지 확인

배포 뒤 운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms` 두 페이지를 브라우저로 연다(AC-open-to-unlock-020·041, TC-open-to-unlock-028·064). 이 확인은 (4) 보다 먼저 끝낸다.

- `/legal/refund`: `유료 리포트 열어보기와 환불` 절과 그 아래 세 문장이 있다. 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 조항이 제목 그대로 있고 그 안 문장이 UXDR-0004 2절 표의 고친 문장이다.
- `/legal/terms`: 「유료 콘텐츠」 조항이 제목 그대로 있고 그 안 문장이 UXDR-0004 2절 표의 고친 문장이다.
- 두 페이지에서 브라우저 찾기로 AC-open-to-unlock-041 의 다섯 문장과 `결제가 끝나`·`결제와 동시에`·`168` 을 찾아 검색어별 건수를 적는다. 다섯 문장은 `apps/web/components/open-step/legal-clause-messages.ts` 의 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 에 있다. 다섯 문장과 환불 기간으로 적은 `168시간` 이 없어야 한다. `결제가 끝나`·`결제와 동시에` 가 나오면 그 문장이 제공 시작·열림·청약철회 제한의 때를 적는지 본다. 때를 적으면 실패다.

기존 약관의 고친 문장은 UXDR-0004 2절 표에 있고 이번 판 약관 task(TASK-7)가 코드에 넣는다. 이 문서는 문장을 다시 적지 않는다. 확인 결과는 3.3 의 `근거 12`·`근거 13` 에 적는다.

(2) 와 (4) 는 같은 날 연달아 낸다. 그 사이 운영 약관은 아직 운영에 없는 열어보기 단계를 설명하기 때문이다(ADR-0003 2절).

| 칸 | 값 |
|---|---|
| 깨끗한 작업트리 (`git status --porcelain` 이 빈 출력인가) | |
| 끝난 시각 | |

R·P2·얹은 커밋·확인 셋·두 페이지 결과는 3.3 의 칸에 적는다. 이 표의 끝난 시각은 두 페이지 확인까지 마친 시각이다.
~~~~

#### R-c (batch 3) CL 의 (3): 73행을 바꾼다

~~~~markdown
명령은 없다. `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 가 채워졌는지 보고 3.1 과 3.2 를 적는다. 3.1 이 `확인됨` 이 아니거나 3.2 가 `확인됨` 도 `해당 없음` 도 아니면 (4) 로 가지 않는다. 열어보기 단계 운영 배포는 보강안이 갖춰질 때까지 미룬다. 보강안이 이 에픽 안의 것이면 3.2 의 근거 칸에 (5) 에 낼 빌드의 커밋과 TC 결과를 적는다. 근거 칸에 적는 것은 3.2 에 있다.
~~~~

#### R-d (batch 3) CL 의 (4): 88행 끝의 두 문장을 바꾼다

지금 문장 `같은 D 로 다시 돌려도 더 바뀌는 행이 없다. 출력의 바꾼 행 수는 3.4 의 `근거 2` 칸에 적는다.` 를 아래로 바꾼다. 같은 줄의 앞 문장은 그대로 둔다.

~~~~markdown
같은 D 로 다시 돌려도 더 바뀌는 행이 없다. 이 명령은 (5) 에서 배포할 H 를 체크아웃한 작업트리에서 돌린다. 그래야 스크립트가 출력 첫 줄에 `실행 시각:` 을 낸다(TASK-6). 출력은 첫 줄 `실행 시각: …`, 둘째 줄 `배포 시각 …`, 셋째 줄 `바꾼 행 수: …`, 끝에 JSON 한 줄이다. 첫 줄의 실행 시각은 3.4 의 `근거 5` 칸에 글자 그대로 옮기고 바꾼 행 수는 `근거 2` 칸에 적는다.
~~~~

#### R-e (batch 3) CL 의 (5): 96~116행을 통째로 바꾼다

~~~~markdown
### (5) 열어보기 코드 배포

(4) 를 마친 같은 터미널에서 곧바로 한다. (4) 와 (5) 사이에는 옛 코드가 돌고 그 사이 옛 코드가 확인한 결제는 `paid_at` 이 D 뒤라 채워지지 않는다. 배포할 커밋 H 는 이번 판 TASK-2~7·TASK-9 가 모두 머지된 main 커밋이다(TASK-1 은 첫 판에서 머지). 결제·계약 내용 화면 문구(TASK-9)가 이 배포에 든다(ADR-0004 2절).

시작 조건은 (4) 의 끝난 시각과 3.4 의 `근거 1`·`근거 2`·`근거 5` 가 적혀 있는 것이다. (4) 를 빠뜨리고 (5) 를 내면 이미 본 결제가 열지 않은 것으로 남는다(ADR-0003 3절 리스크).

H 를 체크아웃한 깨끗한 작업트리에서 아래를 위에서 아래로 돌린다. 앞의 확인이 통과하지 못하면 `cf:deploy` 를 하지 않는다.

```text
git status --porcelain
git rev-parse HEAD
git merge-base --is-ancestor <이번 판 TASK-N 머지 sha> H
git merge-base --is-ancestor R H
git diff --quiet P2 H -- <약관 파일 경로>
npx wrangler deployments list
corepack pnpm cf:deploy
```

- `git status --porcelain` 은 아무것도 내지 않아야 한다. `git rev-parse HEAD` 의 값이 H 다. 3.4 의 `근거 6` 에 적는다.
- 셋째 줄은 N 이 2·3·4·5·6·7·9 일 때 각각 종료 코드 0 이어야 한다. 머지 sha 는 이번 판 각 task PR 의 머지 커밋이다. 첫 판의 머지 sha 가 아니다. 머지되지 않은 task 가 있으면 이 커밋은 H 가 아니다.
- H 확인 셋이다. 결과는 3.4 의 `근거 7`~`근거 9` 에 적는다.
  1. `git merge-base --is-ancestor R H` 가 종료 코드 0 이다.
  2. `git diff --quiet P2 H -- <약관 파일 경로>` 가 종료 코드 0 이다. 약관 파일이 P2 와 같다. `<약관 파일 경로>` 는 (2) 의 일곱 경로와 3.3 의 `근거 5` 시험 파일이다.
  3. 5 직전에 운영 배포 기록을 다시 읽어 운영 커밋이 P2 인지 본다. `cf:deploy` 직전에 돌리는 `npx wrangler deployments list` 의 가장 위 항목이 3.3 의 `근거 11` 과 같으면 P2 다.
- 운영 커밋이 P2 가 아니면 2 와 5 사이에 다른 배포가 선 것이다. 그 배포를 낸 때의 HEAD sha R' 를 R 을 읽는 방법(2절 「운영 배포 기록과 뿌리 R」)대로 적고 R 대신 R' 로 `git merge-base --is-ancestor R' H` 를 다시 한다. 이어서 두 페이지(`/legal/refund`·`/legal/terms`)를 (2) 뒤와 같은 방법으로 다시 확인해 개정 약관이 운영에 남았는지 본다(AC-open-to-unlock-020·041, TC-open-to-unlock-028·064). R'·종료 코드·두 페이지 결과를 3.4 의 `근거 10` 에 적는다.
- 셋 중 하나라도 통과하지 못하면 (5) 를 하지 않는다. (4) 를 이미 돌렸다면 4절 1번 규칙을 따른다.
- 운영에 선 시각은 3.4 의 `근거 3` 칸에 적는다. 곧바로 3.4 의 `근거 4`·`근거 11` 조회를 돌리고 3.3 의 `근거 14`(두 페이지 재확인)를 적는다. 3.5 의 문의는 이 뒤에 처리한다.

| 칸 | 값 |
|---|---|
| 이번 판 TASK-2~7·TASK-9 머지 sha | |
| 머지 sha 줄의 종료 코드 | |
| 끝난 시각 | |
~~~~

#### R-f (batch 4) CL 의 3절 머리: 118~120행을 바꾼다

~~~~markdown
## 3. 다섯 항목

항목마다 칸은 상태, 확인 시각, 근거다. 개정 약관 운영 배포(3.3)와 열어보기 단계 운영 배포(3.4)와 약관 배포 뒤 열어보기 배포 전 환불 문의(3.5)는 근거를 여러 칸으로 나눈다. 3.1 에서 3.4 까지는 첫 판의 항목이고 3.5 는 이번 판에서 더한 항목이다.
~~~~

#### R-g (batch 3) CL 의 3.2: 134행(설명 문단)을 아래 문단과 목록으로 바꾼다. 표(136~140행)는 그대로

~~~~markdown
고지 요건과 시험 사용 요건이 모두 충족이면 `해당 없음` 이다. 미충족이 있으면 근거에 그 요건을 메우는 보강안을 적고 그 보강안이 열어보기 단계와 함께 운영에 나갈 수 있음을 확인한 시각을 확인 시각에 적는다. 확인 시각은 D 보다 앞서야 한다.

근거 칸에 적는 것은 보강안이 어디에 있느냐에 따라 둘로 갈린다.

- 이 에픽 안의 보강(REQ-open-to-unlock-003·022·024·025·026)이면 (5) 에 낼 빌드의 커밋 sha 와 TC-open-to-unlock-006·046·047·050·051·052·053 의 결과를 적는다. 결과는 CIC-0002 가 그 커밋에서 돈 결과의 링크다. 이 보강은 모두 (5) 의 배포에 들어 열어보기 단계와 함께 나간다(ADR-0003 2절 5번).
- CR 이나 새 에픽의 보강이면 그 머지 위치를 적는다.

2026-10-13 에 처음 읽은 대조 결과는 고지 요건을 미충족으로 읽었다(A-open-to-unlock-01). 최종 대조가 이 에픽 보강 뒤 충족으로 남으면 이 항목은 `해당 없음` 이다.
~~~~

#### R-h (batch 2) CL 의 3.3: 142~150행을 통째로 바꾼다

~~~~markdown
### 3.3 개정 약관 운영 배포

근거는 (2) 의 약관 배포 가지 기록과 운영 두 페이지 확인(AC-open-to-unlock-020·041)이다. 확인 시각은 (2) 의 배포가 운영에 선 시각이고 D 보다 늦지 않아야 한다. 이 시각이 3.5 의 T 다.

- 근거 1~13 을 채우고 배포 전 확인 셋(근거 8~10)이 모두 `통과` 일 때 `확인됨` 으로 적는다.
- 근거 8~10 칸에는 종료 코드나 출력 요약과 함께 `통과` 또는 `실패` 를 적는다.
- 근거 14 는 (5) 뒤에 채운다. `확인됨` 의 조건이 아니다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 R sha | |
| 근거 2 R 의 출처 | |
| 근거 3 R 을 읽을 때 배포 목록 가장 위 항목 | |
| 근거 4 `git merge-base --is-ancestor R main` 종료 코드 | |
| 근거 5 약관 시험 파일 목록 (TASK-7 의 PR 본문에서 옮김) | |
| 근거 6 얹은 커밋 목록 (R 뒤 오래된 것부터. 커밋마다 `git show --name-only` 가 약관 파일 안에만 있었는가) | |
| 근거 7 P2 sha | |
| 근거 8 확인 1 운영 커밋이 여전히 R (배포 목록 가장 위 항목이 근거 3 과 같은가) | |
| 근거 9 확인 2 `git merge-base --is-ancestor R P2` 종료 코드 | |
| 근거 10 확인 3 `git diff --name-only R P2` 와 `git diff R P2 -- apps/web/i18n/legal` 결과 | |
| 근거 11 (2) 직후 배포 목록 가장 위 항목 | |
| 근거 12 환불 정책 페이지 확인 (AC-open-to-unlock-020·041. 확인 시각과 검색어별 건수) | |
| 근거 13 이용약관 페이지 확인 (AC-open-to-unlock-041. 확인 시각과 검색어별 건수) | |
| 근거 14 (5) 뒤 재확인 (확인 시각과 그때의 운영 커밋 H sha 와 두 페이지 결과) | |
~~~~

#### R-i (batch 3) CL 의 3.4: 152~165행(제목 아래 목록과 표)을 바꾸고 175행 뒤에 조회 문단을 더한다

152~165행을 아래로 바꾼다. 167~175행(근거 4 조회 문단)과 177~181행(D 변경 이력)은 그대로 둔다.

~~~~markdown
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
| 근거 6 H sha ((5) 의 배포 커밋) | |
| 근거 7 H 확인 1 `git merge-base --is-ancestor R H` 종료 코드 | |
| 근거 8 H 확인 2 `git diff --quiet P2 H -- <약관 파일 경로>` 종료 코드 | |
| 근거 9 H 확인 3 (5) 직전 운영 커밋이 P2 인가 (`예` 또는 `아니오`) | |
| 근거 10 근거 9 가 `아니오` 일 때 그 운영 커밋 R' 와 `git merge-base --is-ancestor R' H` 종료 코드와 두 페이지 재확인 결과 (`예` 이면 `해당 없음`) | |
| 근거 11 근거 3 뒤 30분 안의 결제 확인 칸 체크 건수 | |

판독 규칙: 결제 확인 칸 체크 시각이 새 결제 화면 문구가 운영에 선 시각보다 앞이면 옛 문구, 같거나 뒤면 새 문구에 동의한 것으로 읽는다
~~~~

175행(`이 조회는 (5) 가 운영에 선 직후에 돌리고 ...`) 바로 뒤에 아래 문단을 더한다.

~~~~markdown
근거 11 을 세는 읽기 전용 조회다. select 한 문장만 쓴다. `<근거 3>` 에는 위 칸의 값을 그대로 넣는다. 구매 기록 `purchases.consented_at`(결제 확인 칸을 받은 시각, 마이그레이션 0004)을 센다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select count(*) as consent_rows from purchases where product_id in ('luck-deep', 'match-deep') and consented_at is not null and julianday(consented_at) >= julianday('<근거 3>') and julianday(consented_at) <= julianday('<근거 3>', '+30 minutes')"
```

구간은 양 끝을 포함한다. 구매 기록에 남은 체크 시각만 센다. 체크하고 결제를 끝내지 않은 시도는 기록에 없다. 이 수는 판독 규칙으로 옛 문구와 새 문구를 가를 때 경계 근처 체크가 얼마나 되는지 알려 준다. 근거 3 뒤 30분이 지난 다음에 조회하고 조회한 시각을 `근거 11` 칸에 함께 적는다. 두 조회 문장은 `--local` 이나 `--remote --env dev` 로 먼저 돌려 형식 오류가 없는지 볼 수 있다.
~~~~

#### R-j (batch 4) CL 의 3.5: 181행(D 변경 이력 표의 빈 줄) 뒤, `## 4. 운영 규칙` 앞에 새 절을 더한다

~~~~markdown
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
| 근거 2 접수 건수 (구간 안에 접수된 문의 수. 없으면 0) | |

문의마다 새 환불 스크립트를 돌린다. 스크립트에는 문의에 적힌 결제 아이디를 넘긴다. dry-run 이 기본이고 환불로 판정되면 같은 명령에 `--execute` 를 붙여 다시 돌린다. 인자는 `scripts/ops/refund.mjs` 머리말을 따른다.

```text
node scripts/ops/refund.mjs <결제 아이디> --reason "<사유>" --inquiry-at <문의 접수 시각> --remote
```

종료 코드는 0 이 환불(`--execute`)이거나 dry-run 계획이고 2 가 거절(출력의 사유가 열람함 또는 기간 지남)이며 1 이 오류다. 출력 첫 줄 `실행 시각: …` 을 표에 옮긴다(TASK-5). 표에는 결과를 정한 마지막 실행을 적는다. 환불은 `--execute` 실행이고 거절과 오류는 그 판정이 나온 실행이다. 구매 id 는 출력 끝 JSON 줄의 `purchaseId` 다. 아직 돌리지 않은 줄은 결제 아이디로 읽기 전용 조회를 돌려 찾는다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select id from purchases where payment_id = '<결제 아이디>'"
```

| 구매 id | 문의 접수 시각 | 새 환불 스크립트 실행 시각 | 결과 |
|---|---|---|---|
| | | | |

- 결과는 `환불` · `거절: 열람함` · `거절: 기간 지남` · `오류` · `미처리` 다섯 중 하나다. 아직 돌리지 않은 문의는 `미처리` 로 두고 실행 시각 칸을 비운다.
- 결과가 `미처리` 가 아닌 줄의 실행 시각은 3.4 의 `근거 5`(채우기 실행 시각)보다 뒤여야 한다. 아니면 채우기를 마치기 전에 판정한 것이므로 이 항목을 `확인됨` 으로 적지 않는다(AC-open-to-unlock-038).
- 문의 접수 시각은 3.3 의 확인 시각(T) 뒤이고 3.4 의 `근거 3` 앞이어야 한다. 이 밖의 문의는 이 표에 넣지 않는다.
~~~~

#### R-k (batch 4) CL 의 4절 운영 규칙: 190행(규칙 6)을 바꾸고 규칙 7·8 을 이어 붙인다

운영 규칙 1~5(185~189행)는 그대로 둔다. 190행을 아래 세 줄로 바꾼다.

~~~~markdown
6. 환불 스크립트 새 판은 (5) 뒤에만 운영 문의에 쓴다. 새 판은 `scripts/ops/refund.mjs` 이고 TASK-5 가 만든다. 새 판이 읽고 쓰는 열은 (1) 전에는 운영 D1 에 없다. 새 판의 열람 판정은 ADR-0003 2절 5번대로 (5) 의 배포에 든다. (4) 전에는 D 전 결제의 열람 시각이 비어 있어 이미 본 결제도 열지 않은 결제로 읽힌다.
7. 약관 운영 배포 T 뒤 새 코드가 선 시각 전에 접수된 환불 문의는 옛 환불 스크립트로도 새 환불 스크립트로도 바로 판정하지 않는다. 접수 시각만 3.5 의 표에 적고 결과 칸을 `미처리` 로 둔다. (5) 가 선 뒤 문의마다 새 환불 스크립트를 `--inquiry-at <문의 접수 시각>` 으로 돌린다. (4) 와 (5) 사이에 접수된 문의도 이 규칙에 든다(ADR-0003 2절 보류 규칙).
8. (4) 를 새 D' 로 다시 실행하면 3.4 의 `근거 5`(채우기 실행 시각)도 D' 실행 출력 첫 줄의 실행 시각으로 고친다. 옛 실행 시각은 D 변경 이력의 사유 칸에 함께 적는다.
~~~~

### batch 1 변경 전문: ftc 양식 예시 줄

`measurements/ftc-guideline-review.md` 3절의 마지막 두 줄(`- 고지 요건의 근거에는 ...` 과 `- 시험 사용 요건의 근거에는 ...`, 지금 파일 26·27행) 바로 뒤에 아래 목록을 더한다. 표(21~24행)와 나머지 절은 그대로 둔다. 판정 칸은 비워 둔다.

~~~~markdown
- 근거 칸에 적을 위치의 예시다. 이번 판 보강의 화면 요소를 UX Key(`data-ux-key`)와 문구 출처로 가리킨다. 어느 요건의 근거로 쓸지는 대조하는 사람이 정한다. Key 는 ADR-0001·0003·0004 6절이 정한 이름이고 구현이 서면 코드의 값과 맞는지 대조할 때 함께 본다.
  - 누구나 열기 고지(리포트 자리): `ux.open_to_unlock.01.anyone_opens_notice`(luck-deep), `ux.open_to_unlock.02.anyone_opens_notice`(match-deep). 표시 컴포넌트는 `apps/web/components/open-step/` 의 `OpenStepReport.tsx` 다.
  - 결제 화면 문구(`CheckoutOpenStepBlock`): `ux.open_to_unlock.04.delivery_method`·`withdrawal_notice`·`anyone_opens_notice`·`consent_label`·`pay_button`. 문구 출처는 `checkout-messages.ts` 다.
  - 계약 내용 화면 문구(`ContractDeliveryMethod`): `ux.open_to_unlock.05.delivery_method_label`·`delivery_method`.
  - 약관 새 절(`OpenStepTermsSection`): `ux.open_to_unlock.03.open_terms` 와 문장 `clause_open_start`·`clause_refund_window`·`clause_toc_preview`.
  - 약관 기존 조항(`OpenStepClauseSentence`): 환불 정책 「리포트가 열리는 때」 `ux.open_to_unlock.03.refund_clause_open_timing`, 「청약철회가 제한되는 경우」 `ux.open_to_unlock.03.refund_clause_withdrawal_limit`, 이용약관 「유료 콘텐츠」 `ux.open_to_unlock.03.terms_clause_content_kind`·`ux.open_to_unlock.03.terms_clause_withdrawal_limit`. 문장 값은 UXDR-0004 2절 표다.
  - 열기 전 목차 공개(시험 사용 요건): `ux.open_to_unlock.01.toc`·`ux.open_to_unlock.02.toc`.
~~~~
