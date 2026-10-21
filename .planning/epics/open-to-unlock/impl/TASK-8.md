<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-21
last-reviewed: 2026-10-21
status: draft
epic-key: open-to-unlock
task-id: TASK-8
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-8.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/deploy-checklist.md
related:
  - .planning/epics/payment-launch/tasks/TASK-6.md
supersedes: null
superseded-by: null
---

# Impl: TASK-8 배포 체크리스트 (2) 의 약관 배포 가지를 epic root 끝 약관 파일 경로 가져오기·P2 로컬 게이트로 바꾸고 개정 약관 확인을 지금 판 본문으로 좁힌다 (2026-10-21 재계획 판)

## 판정 요약

- 만드는 것: 코드 없이 `deploy-checklist.md` 한 파일을 2026-10-21 판(ADR-0003 2절, Q-open-to-unlock-31·32 답)에 맞춰 고친다. batch 1 은 (2) 의 약관 배포 가지 절차(가져올 곳 E, 약관 파일 목록, `git checkout E --` 커밋, 메시지 사전 줄, 만든 뒤 빌드, 배포 전 확인 셋, 두 페이지 확인)와 1절의 커밋 이름 줄이다. batch 2 는 3.3 개정 약관 근거 칸과 (5) 의 H 확인(epic root 머지 뒤 main 의 커밋 H, H 확인 넷)과 3.4 근거 칸이다. 바뀌는 구역의 새 전문과 V4 대응표(PR 본문에 옮길 초안)는 N절에 있다. 시각 규칙, 보류 규칙, 판독 규칙, 3.1·3.2·3.5, 운영 규칙, 매달 대조 기록은 한 줄도 지우지 않는다(V3).
- 지금 판정할 것:
  1. 3.3 근거 번호를 옮기지 않았다. `근거 5`·`근거 6` 의 뜻만 바꾸고(옛 시험 파일 목록 → 가져온 파일 목록, 옛 얹은 커밋 목록 → E sha 와 CIC-0002 결과 링크) 새 칸은 끝에 잇는다(3.3 `근거 15` P2 로컬 게이트, `근거 16` 메시지 사전 확인, 3.4 `근거 12` H 확인 4). 1절·(5)·`docs/architecture.md` 가 번호를 인용하고 옛 체크리스트에 번호가 박혀 있어서다. task 는 번호 방침을 말하지 않았다. 번호를 앞에서부터 다시 매기려면 batch 2 의 표 두 곳과 (2)·(5) 의 인용을 함께 고쳐야 한다.
  2. 약관 파일 경로 인자의 대괄호를 `':(literal)apps/web/app/[locale]/legal/[slug]/page.tsx'` 로 썼다. task 는 이 꼴을 정하지 않았다. 이 환경에서 git 명령을 돌릴 수 없어(권한 거부) 이 꼴을 직접 돌려 보지 못했다. 첫 판 체크리스트는 따옴표만 쓴 디렉터리 경로(`'apps/web/app/[locale]/legal'`)로 `git log` 가 도는 것을 확인했지만 `git checkout E -- <경로>` 는 확인한 적이 없다.
  3. 배포 전 확인 3 에서 옛 둘째 명령 `git diff R P2 -- apps/web/i18n/legal` 줄(바뀐 값이 약관 키뿐인지 보던 확인)을 뺐다. 이제 `apps/web/i18n/legal/*.json` 은 E 의 파일을 통째로 가져와 약관 키 밖에서도 값이 달라질 수 있다. task V1 의 확인 3 은 `git diff --name-only R P2` 가 약관 파일 목록 안에만 있는지만 요구한다.
  4. E 조건 중 "TASK-7 PR 이 머지됐다" 는 명령이 아니라 GitHub PR 페이지의 머지 표시와 머지 커밋이 E 의 조상인지로 보게 했다. 머지 커밋 sha 를 이 체크리스트에 박지 않는다(V1).
- 남은 위험:
  - V4 는 `device` 로 받는 V 다. TC-open-to-unlock-029·030·056·057 은 열어보기 단계 운영 배포 뒤에 039 는 지침 대조 기록 확정 뒤에 사람이 서명하므로 이 PR 이 열린 때는 확인할 수 없다. 기계로 하는 `static` 행은 대응표가 가리키는 칸 이름이 체크리스트에 실제로 있는지만 본다.
  - 약관 파일 목록은 잠정이다. TASK-7 PR 이 이 worktree 의 cut base(`4c4a3aa`)에 머지되지 않았다(2절 근거). 목록은 `context/TASK-0a.md` 4.3 값과 "TASK-7 머지 때 맞춤" 표시로 둔다.
  - 메시지 사전 확인 명령 `git ls-tree -r --name-only origin/epic/open-to-unlock -- apps/web/messages` 를 직접 돌리지 못했다(Bash 의 git 권한 거부). 대신 `4c4a3aa` 를 체크아웃한 이 worktree 에서 `apps/web/messages/**` 를 Glob 해 0건임을 보았다. 운영자는 배포 날 R·E·H 에서 이 명령을 직접 돈다(체크리스트 줄).
  - 약관 개정일(`KR.ko.json` 의 `updatedAt`)을 배포 날짜에 맞추는 방법은 2026-10-14 판부터 정해지지 않았다. 체크리스트는 "정해지기 전에는 개정일을 확인하지 않는다" 고 적어 두었고 이 판도 그 줄을 `E 의 약관 파일` 로 글자만 맞춰 둔다.
  - 이 판은 에픽을 main 에 squash 로 합쳐도 서는 방법이다(경로 기반이라 낱개 커밋이 필요 없다). 다만 H 의 조상 확인(`epic root 머지 커밋`)은 squash 면 그 squash 커밋을 가리킨다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 약관 파일 목록의 최종값. 지금은 `context/TASK-0a.md` 4.3 목록(잠정)이다. `apps/web/lib/legal.ts` 포함 여부와 `apps/web/i18n/legal/*.json` 외 파일이 TASK-7 PR 에서 정해진다 | TASK-7 PR 본문 「PR 꼴」 | TASK-7 이 머지될 때 그 PR 이 (2) 의 목록 줄을 맞춘다(그 PR 범위 밖이면 사람이 고친다). 이 PR 은 목록 줄에 "TASK-7 머지 때 맞춤" 표시를 둔다 |
| P2 로컬 게이트에서 R 의 기존 약관 테스트(`apps/web/lib/__tests__/legalPageRefundSection.test.ts` 가 R 에 있을 때)가 옛 기대값으로 깨지면 어떻게 하는가. 테스트 계획 N절 22 의 선택지 (가) 약관 파일 목록에 그 테스트를 넣는다 / (나) R 에서 기대를 확인한 뒤 (가) / (다) 게이트에서 그 테스트만 뺀다 | 상류 확인 요청 10(INDEX N절. 엔지니어·QA → PO·사람). 질문 파일에 아직 없다 | 답이 오면 (2) 「만든 뒤 빌드」 의 "상류 확인 요청 10 의 답대로" 줄을 그 답으로 바꾼다. 답이 (가) 면 약관 파일 목록에 테스트 파일이 든다(TC-029 의 "가져온 파일 목록에 테스트 파일이 없다" 도 함께 고쳐야 하므로 테스트 계획 쪽 확인이 먼저다). 답 전에는 체크리스트가 "깨지면 멈춘다" 로 둔다 |

## 1. 가정·전제

- A1: 정본은 task 파일(2026-10-21 판. 메인 체크아웃 `.planning/epics/open-to-unlock/tasks/TASK-8.md` 를 읽었다. worktree 사본은 옛 판), `context/TASK-0a.md` 2.3(ADR-0003 2절 원문 사본)·3.3(6절 체크리스트 칸)·4.3(2026-10-21 판에서 새로 확인한 것), `context/TASK-0b.md` 의 TC-open-to-unlock-028·029·030·039·056·057·064, INDEX N절 상류 확인 요청 10 이다. `docs/adr/0003-cross-comparison-in-fold.md` 는 이 저장소의 다른 ADR(교차 비교 접힘)이라 이 task 와 무관하다. 이 에픽의 ADR-0003(open-step-deployment)은 Product 저장소에 있고 Source 에는 `context/TASK-0a.md` 2.3 의 사본뿐이다. 다른 task 파일은 읽지 않았다. INDEX 는 N절 상류 확인 요청 10 한 항목만 읽었다.
- A2: worktree 의 `deploy-checklist.md` 는 원격 epic root 판(cut base `4c4a3aa`)이고 2026-10-13 판이다. 메인 체크아웃의 같은 이름 파일도 전문 읽어 같은 판임을 눈으로 대조했다(둘 다 393줄이고 단계 제목·표·운영 규칙이 같다. 글자 단위 diff 는 돌리지 못했다). 그래서 이 문서의 줄 번호는 worktree 판 기준이다. 아래 N절 「보호 구간」 줄 번호도 같다.
- A3: 바뀌는 곳은 task 2절이 정한 곳과 거기에 딸린 번호 인용뿐이다. 다섯 단계 제목과 순서, (1)·(3)·(4) 단계, 3.1·3.2·3.5, 3.4 의 판독 규칙·조회 문장·D 변경 이력 표, 운영 규칙 1~8, 5절 매달 대조 기록은 글자 그대로 둔다.
- A4: 번호를 옮기지 않는다(판정 요약 1번). 새 근거는 3.3 `근거 15`·`근거 16` 과 3.4 `근거 12` 다. 3.3 `확인됨` 조건은 근거 1~13 과 15·16 을 채우는 것으로 바꾼다. 근거 14 는 (5) 뒤에 채우는 칸이라 이전 판 그대로 조건 밖이다.
- A5: 이 task 는 UI task 도 결함 수정 task 도 아니다. 새 화면을 띄우지 않고 결함을 고치지 않아 컨테이너 대안 표와 근본 원인 표를 두지 않는다. Gate 1 은 통과다. 영향 파일이 경로 단위로 정해져 있고 V1~V5 가 grep·diff 로 판정되는 문장(V4 는 사람 서명)이다.
- A6: 운영 명령은 하나도 실행하지 않는다. 체크리스트의 `npx wrangler deployments list`·`d1 execute`·`git switch -c`·`git checkout E --`·`cf:deploy` 는 운영자가 사용자 승인 뒤에 돌리는 명령이다(`AGENTS.md` 「배포」, `tasks/INDEX.md` 의 사람 대기 줄).
- A7: R 을 읽는 기록과 명령(「운영 배포 기록과 뿌리 R」 소절, `근거 1`~`근거 4`)은 2026-10-13 판을 그대로 둔다. R 은 배포 직전에 다시 읽는다(질문 때 값 `31a9f70` 을 체크리스트에 적지 않는다). 소절 안에서 고치는 곳은 한 문장이다(`아래 main` → `위 명령의 main`, R-b).
- A8: 주석 문체. 문서에 한자와 이모지를 쓰지 않고 연결어미 뒤 쉼표를 피한다. V 문구를 옮길 때 그 쉼표 한 곳(V1 의 `내고,`)만 뺐다.

## 2. 영향 파일

경로는 Glob·Read·Grep 으로 실재를 확인했다. qmd planning 질의(`약관 배포 가지`, `TC-open-to-unlock-029`)는 task 파일과 `context/TASK-0b.md` 를 냈고 코드 쪽은 task 가 경로를 직접 적어 출처는 `read` 다. 변경하는 파일은 앞의 둘뿐이고 나머지는 읽기 전용이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.planning/epics/open-to-unlock/deploy-checklist.md` | 수정 | 1절 커밋 이름 줄, (2) 약관 배포 가지, (5) H 확인, 3.3·3.4 근거 칸. V1~V3·V5 | qmd, read |
| `.planning/epics/open-to-unlock/impl/TASK-8.md` | 수정 | 이 구현 문서(2026-10-21 재계획 판으로 덮어씀). 하네스 문서라 V5 의 두 파일 안에 든다 | read |
| `apps/web/components/open-step/refund-policy-page.tsx` | 읽기 전용 | `currentVersionBodyText` 가 빈 문자열을 돌리는 스텁(58~60행). TASK-7 이 머지되지 않았다는 근거. 약관 파일 목록 항목 | read |
| `apps/web/components/PreviousVersions.tsx` | 읽기 전용 | 「이전 판」 접힘의 `<details>`(10행)·`<summary>`(11행). `data-ux-key` 가 아직 없다는 근거. 약관 파일 목록 항목 | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 읽기 전용 | 두 약관 페이지의 route. 대괄호 경로의 `:(literal)` 인자 대상. 약관 파일 목록 항목 | read |
| `apps/web/components/open-step/legal-clause-messages.ts` `OpenStepClauseSentence.tsx` `terms-messages.ts` `OpenStepTermsSection.tsx` | 읽기 전용 | 약관 파일 목록 항목. 모두 cut base 에 실재한다(Glob) | read |
| `apps/web/i18n/legal/*.json` | 읽기 전용 | 국가·언어별 약관 본문 12개와 `open-step-terms.json`. 사전 키 갈기가 필요 없다는 근거(`apps/web/messages` 없음) | read |
| `apps/web/lib/legal.ts` | 읽기 전용 | 약관 본문을 읽는 모듈. TASK-7 이 바꿨을 때만 목록에 든다 | read |
| `apps/web/lib/__tests__/legalPageRefundSection.test.ts` | 읽기 전용 | 상류 확인 요청 10 이 지목한 R 의 기존 약관 테스트. epic root 에 실재한다 | read |
| `.github/workflows/ci.yml` | 읽기 전용 | CIC-0001 다섯 명령(46·48·50·52·54행)이 체크리스트 119~125행과 같은 순서임을 확인. CIC-0002 job 이 따로 있음(61행) | read |
| `.planning/epics/open-to-unlock/context/TASK-0a.md` `context/TASK-0b.md` | 읽기 전용 | ADR-0003 2절 사본과 TC 본문 | read |

**손대지 말 것**: payment-launch 의 `tasks/TASK-6.md` 와 `measurements/` 기존 기록. 이 에픽의 `measurements/ftc-guideline-review.md`(이 판에 바뀌지 않음)·`brief.md`·`tasks/`·`context/`. `apps/web/**`·`scripts/**`·`docs/**` 전부. 다른 TASK 의 `impl/` 문서. 체크리스트의 다섯 단계 제목과 순서, (1)·(3)·(4) 단계, 3.1·3.2·3.5, 3.4 의 판독 규칙·조회 문장·D 변경 이력, 운영 규칙 절, 5절 표(N절 「보호 구간」).

## 3. Commit 로드맵

책임 하나가 commit 하나다. 약관을 R 위에 올리는 절차((2))와 그 결과를 적는 칸·H 확인((3.3)·(5)·3.4)은 쓰는 때가 다르다. (2) 는 약관 배포 날에, 3.3·(5)·3.4 의 칸은 (2) 이후 단계와 서명에 쓰인다. 바뀌는 구역은 N절 「변경 전문」에 R-a~R-f 로 적었다. 줄 수는 현재 체크리스트에서 센 예상값이다(2026-10-21). 코드와 판정 로직이 없어 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치는 batch 는 없고 새 테스트 파일도 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | (2) 를 epic root 끝 E 의 약관 파일 경로 가져오기·P2 로컬 게이트 절차로 바꾸고 1절 커밋 이름 줄을 맞춘다 (약 +105 −65줄 1파일. R-a·R-b·R-c) | `.planning/epics/open-to-unlock/deploy-checklist.md` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` |
| 2 | 3.3 근거 칸을 R·E·P2·가져온 파일·로컬 게이트·확인 셋·지금 판 본문으로 맞추고 (5) 를 epic root 머지 뒤 main 의 H 확인 넷으로, 3.4 근거 칸을 H 확인 결과로 맞춘다 (약 +45 −25줄 1파일. R-d·R-e·R-f) | `.planning/epics/open-to-unlock/deploy-checklist.md` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` |

정적 확인(grep·git)은 batch 마다 4절의 해당 S 번호를 돌린다. 마지막 줄이 `GATE_VERIFY_RESULT=green` 이어야 하고 `GATE_REPEAT_STOP` 줄이 나오면 더 고치지 않고 그 줄을 보고서에 옮긴다. 게이트·테스트는 이 래퍼로만 돌린다. batch 1 커밋 시점에는 (2) 가 가리키는 3.3 `근거 5`·`근거 6`·`근거 15`·`근거 16` 이 아직 옛 라벨이다. batch 2 가 맞춘다. 한 batch 의 줄 수가 200줄을 넘으면 R 단위로 쪼개 다음 batch 로 넘기고 그 사실을 6절에 적는다(쪼갠다면 R-c 의 「두 페이지 확인」 소절을 뒤 batch 로 넘긴다).

## 4. 검증 매핑

마지막 칸은 `tasks/TASK-8.md` 4절의 V 문구 전문이다. 연결어미 뒤 쉼표 한 곳(V1 의 `내고,`)만 뺐다(1절 A8). 시나리오 칸의 `S` 번호는 표 아래 「정적 검사 명령」에 있다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | S1-1~S1-10. 단계 제목 다섯이 (1)~(5) 순서. 운영 배포 기록과 R 문장. E 를 읽는 두 명령과 E 조건. `git switch -c`·`git checkout E --`·`git commit -m` 줄. 약관 파일 목록과 잠정 표시. 메시지 사전 줄과 확인 명령 둘. CIC-0001 다섯 명령 순서와 깨질 때 멈추는 규칙. 확인 셋 세 줄. P2 를 main·epic root 에 머지하지 않는다는 줄. 두 페이지 확인을 (4) 보다 먼저 끝낸다는 문장. cherry-pick 은 "쓰지 않는다" 줄뿐이고 옛 sha 줄과 `R..main` 이 없음 | `deploy-checklist.md` 의 (2) 에 ADR-0003 2절 약관 배포 가지 2026-10-21 판 절차가 있다. 운영 배포 기록과 R 을 읽는 명령(또는 사람이 R 과 출처를 적는 칸), E 를 읽는 `git fetch origin` 과 `git rev-parse origin/epic/open-to-unlock` 줄과 E 조건(TASK-7 머지, TC-open-to-unlock-027·060~063 green), `git switch -c <가지 이름> R` 와 `git checkout E -- <약관 파일 목록>` 과 메시지에 E sha 를 적는 커밋 줄, 약관 파일 목록, 메시지 사전 해당 없음 줄과 그 확인 명령, P2 에서 CIC-0001 다섯 명령을 같은 순서로 돌리는 「만든 뒤 빌드」 줄과 깨질 때 멈추는 규칙, 배포 전 확인 셋, P2 를 main·epic root 에 머지하지 않는다는 줄, 두 페이지 확인을 지금 판 본문과 접힘 안으로 나눠 (4) 보다 먼저 끝낸다는 문장이 있다. `rg -n "cherry-pick" .planning/epics/open-to-unlock/deploy-checklist.md` 가 "쓰지 않는다" 를 적은 줄만 내고 `rg -n "<TASK-7 머지 sha>\|R\.\.main" .planning/epics/open-to-unlock/deploy-checklist.md` 가 아무 줄도 내지 않는다. |
| V2 | 2 | static | S2-1~S2-5. (5) 의 H 조건 문장과 epic root 머지 커밋 조상 확인. H 확인 넷(`git merge-base --is-ancestor R H`, `git diff --quiet P2 H -- <약관 파일 경로>`, 메시지 사전 확인, 5 직전 운영 커밋). `git diff --quiet P2 H` 실패 때 (2) 를 새 E 로 다시 내는 줄. 3.4 `근거 6` H sha 와 `근거 7`~`근거 9`·`근거 12` 라벨 | (5) 에 H 가 epic root 가 main 에 머지된 뒤의 main 커밋이라는 줄과 그 확인 명령, H 확인 넷(`git merge-base --is-ancestor R H`, `git diff --quiet P2 H -- <약관 파일 목록>`, 사전 키 비교 해당 없음 또는 jq 비교, 5 직전 운영 커밋이 P2)과 `git diff --quiet P2 H` 실패 때 (2) 를 새 E 로 다시 내는 줄이 있다. 3.4 근거 칸에 H sha 와 H 확인 결과 칸이 있다. |
| V3 | 1 | static | S3-1·S3-2. batch 1 이 보호 구간(3.1·3.2·3.4 판독·조회·D 이력·3.5·4절·5절·(1)·(3)·(4))을 한 줄도 안 건드림. `git diff -U0` 옛 줄 범위가 보호 구간과 겹치지 않음 | 3.3 개정 약관 운영 배포 항목 근거 칸이 R·E·P2 sha, 가져온 파일 목록, P2 로컬 게이트 결과, 배포 전 확인 셋 결과 칸을 두고 「이전 판」 접힘을 뺀 지금 판 본문으로 한 두 페이지의 AC-open-to-unlock-020·041 확인(TC-open-to-unlock-028·064 서명 위치)을 가리킨다. 2026-10-13 판의 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D, 새 코드가 선 시각은 D 와 채우기 실행 시각보다 뒤)과 보류 항목·판독 규칙 줄이 그대로 있다(`git diff origin/epic/open-to-unlock -- .planning/epics/open-to-unlock/deploy-checklist.md` 에서 지침 대조 완료·보강안 준비·약관 배포 뒤 열어보기 배포 전 환불 문의 세 항목과 운영 규칙 절의 지운 줄이 0). |
| V3 | 2 | static | S3-1~S3-6. 3.3 근거 라벨(`근거 1`~`근거 16`)과 지금 판 본문·접힘 안으로 나눈 `근거 12`·`근거 13`. 시각 규칙 세 줄과 판독 규칙 줄이 그대로. batch 2 뒤 `git diff -U0` 옛 줄 범위가 보호 구간과 겹치지 않고 세 항목·운영 규칙 절의 지운 줄이 0 | 3.3 개정 약관 운영 배포 항목 근거 칸이 R·E·P2 sha, 가져온 파일 목록, P2 로컬 게이트 결과, 배포 전 확인 셋 결과 칸을 두고 「이전 판」 접힘을 뺀 지금 판 본문으로 한 두 페이지의 AC-open-to-unlock-020·041 확인(TC-open-to-unlock-028·064 서명 위치)을 가리킨다. 2026-10-13 판의 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D, 새 코드가 선 시각은 D 와 채우기 실행 시각보다 뒤)과 보류 항목·판독 규칙 줄이 그대로 있다(`git diff origin/epic/open-to-unlock -- .planning/epics/open-to-unlock/deploy-checklist.md` 에서 지침 대조 완료·보강안 준비·약관 배포 뒤 열어보기 배포 전 환불 문의 세 항목과 운영 규칙 절의 지운 줄이 0). |
| V4 | 2 | static | S4-1·S4-2. V4 대응표(N절)의 `확인하는 칸` 열 칸 이름이 체크리스트에 실제로 있음 | device_manual TC-open-to-unlock-029·030·039·056·057 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 테스트 계획 2026-10-21 판의 TC-open-to-unlock-029 새 관측(E sha, 가져온 파일 목록에 테스트 파일과 약관 파일 밖 경로가 없음, P2 로컬 게이트 결과, 사전 약관 키 비교, H 확인 넷)과 TC-open-to-unlock-028·064 의 지금 판 본문·접힘 안 나눈 건수가 각각 어느 칸인지 적는다. 다섯 TC 의 서명은 사람이 한다(029·030·056·057 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6). |
| V4 | 2 | device | 사람이 `sdlc sign` 으로 TC-open-to-unlock-029·030·039·056·057 에 서명하고 028·064 는 별도 서명이다. 029·030·056·057 은 (5) 가 끝난 뒤 `deploy-checklist.md` 와 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 를 열어 서명하고 039 는 대조 기록을 확정한 뒤 두 문서를 함께 열어 서명한다. 서명에 적을 값은 N절 V4 대응표 넷째 열에 있다. 기록은 두 문서의 채워진 칸이다. 대응표는 PR 본문에 옮긴다 | device_manual TC-open-to-unlock-029·030·039·056·057 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 테스트 계획 2026-10-21 판의 TC-open-to-unlock-029 새 관측(E sha, 가져온 파일 목록에 테스트 파일과 약관 파일 밖 경로가 없음, P2 로컬 게이트 결과, 사전 약관 키 비교, H 확인 넷)과 TC-open-to-unlock-028·064 의 지금 판 본문·접힘 안 나눈 건수가 각각 어느 칸인지 적는다. 다섯 TC 의 서명은 사람이 한다(029·030·056·057 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6). |
| V5 | 2 | static | S5-1·S5-2. batch 2 커밋 뒤 cut base 대비 변경이 체크리스트와 이 구현 문서뿐. 체크리스트에 자격 값 줄이 없음 | `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `.planning/epics/open-to-unlock/deploy-checklist.md` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-8.md` 안에만 있다. 체크리스트에 운영 자격 값(토큰·계정 id·비밀번호 꼴)이 없다(`rg -n -i "token\|secret\|password\|account_id" .planning/epics/open-to-unlock/deploy-checklist.md` 가 자격 값을 담은 줄을 내지 않는다). |

### 정적 검사 명령

`CL` 은 `.planning/epics/open-to-unlock/deploy-checklist.md` 다. 경로 대신 `CL` 로 적었다. 실행할 때 경로로 바꿔 넣는다. 파이프는 쓰지 않고 파일 하나에 grep 한 번씩이다. 기대값이 적히지 않은 줄은 한 줄 이상이다. 백틱·대괄호가 든 패턴을 Bash 가 거부하면 Grep 도구(파일 하나 지정)로 같은 문자열을 돌리고 6절에 적는다.

```text
# S1-1 (batch 1) 단계 제목 다섯이 (1)~(5) 순서다. 줄 번호가 오름차순이다. 회귀 확인을 겸한다
grep -nE '^### \([1-5]\) ' CL
# S1-2 (batch 1) 운영 배포 기록 소절과 R 문장은 그대로다
grep -nF '뿌리 R 은 배포 직전 운영 main 커밋이다' CL
grep -nF 'git merge-base --is-ancestor R main' CL
grep -nF 'npx wrangler deployments list' CL
# S1-3 (batch 1) E 를 읽는 두 명령과 E 조건
grep -nF 'git fetch origin' CL
grep -nF 'git rev-parse origin/epic/open-to-unlock' CL
grep -nF 'TC-open-to-unlock-027·060~063' CL
grep -nF 'CIC-0002' CL
# S1-4 (batch 1) 가지와 커밋 줄
grep -nF 'git switch -c <가지 이름> R' CL
grep -nF 'git checkout E -- <약관 파일 경로>' CL
grep -nF 'git commit -m' CL
# S1-5 (batch 1) 약관 파일 목록과 잠정 표시
grep -nF 'apps/web/components/PreviousVersions.tsx' CL
grep -nF 'apps/web/i18n/legal/*.json' CL
grep -nF 'TASK-7 머지 때 맞춤' CL
# S1-6 (batch 1) 메시지 사전 줄과 확인 명령 둘, jq 확인
grep -nF 'git ls-tree -r --name-only R -- apps/web/messages' CL
grep -nF 'git ls-tree -r --name-only E -- apps/web/messages' CL
grep -nF 'jq --version' CL
# S1-7 (batch 1) 만든 뒤 빌드. CIC-0001 다섯 명령이 이 순서다. 줄 번호가 오름차순이어야 한다
grep -nF 'CIC-0001' CL
grep -nE 'pnpm install --frozen-lockfile|pnpm test --exclude|corepack pnpm typecheck|--filter @crossfate/web lint|corepack pnpm build' CL
grep -nF '상류 확인 요청 10' CL
# S1-8 (batch 1) 배포 전 확인 셋 명령
grep -nF 'git merge-base --is-ancestor R P2' CL
grep -nF 'git diff --name-only R P2' CL
# S1-9 (batch 1) P2 를 머지하지 않는다는 줄. 두 페이지 확인을 (4) 보다 먼저 끝낸다는 문장. 접힘 안을 따로 센다는 줄
grep -nF 'P2 는 main 에도 epic root 에도 머지하지 않는다' CL
grep -nF '(4) 보다 먼저 끝낸다' CL
grep -nF '「이전 판」 접힘 안' CL
# S1-10 (batch 1·2 마다) 금지 패턴. 첫째 rg 는 "쓰지 않는다" 를 적은 줄만 낸다. 둘째 rg 와 셋째 grep 은 출력이 없어야 한다
rg -n "cherry-pick" CL
rg -n "<TASK-7 머지 sha>|R\.\.main" CL
grep -nE 'git cherry-pick -x|git log --reverse|<TASK-[0-9]+ 머지 sha>|TASK-2~7' CL

# S2-1 (batch 2) (5) 의 H 조건과 epic root 머지 커밋 확인
grep -nF 'epic root 가 main 에 머지된 뒤의 main 커밋' CL
grep -nF 'git merge-base --is-ancestor <epic root 머지 커밋> H' CL
# S2-2 (batch 2) H 확인 넷
grep -nF 'git merge-base --is-ancestor R H' CL
grep -nF 'git diff --quiet P2 H -- <약관 파일 경로>' CL
grep -nF 'git ls-tree -r --name-only H -- apps/web/messages' CL
# S2-3 (batch 2) 약관이 또 바뀌었을 때 (2) 를 새 E 로 다시 내는 줄
grep -nF '새 E 로' CL
# S2-4 (batch 2) 3.4 근거 라벨. 라벨마다 3.4 표에 한 줄씩
grep -nF '근거 6 H sha' CL
grep -nF '근거 7 H 확인 1' CL
grep -nF '근거 8 H 확인 2' CL
grep -nF '근거 9 H 확인 3' CL
grep -nF '근거 10 근거 9 가' CL
grep -nF '근거 12 H 확인 4' CL
# S2-5 (batch 2) 모든 d1 execute 줄이 읽기 전용이다. 줄마다 pragma 나 select 인지 눈으로 본다
grep -nF 'd1 execute' CL

# S3-1 (batch 1·2 마다) 단계 제목 다섯과 3.1~3.5 제목이 그대로다
grep -nE '^### 3\.[1-5] ' CL
# S3-2 (batch 1·2 마다) 보호 구간 회귀. 아래 diff 의 hunk 머리 `@@ -a,b` 옛 줄 범위가 N절 「보호 구간」 과 겹치지 않아야 한다
git diff -U0 origin/epic/open-to-unlock -- .planning/epics/open-to-unlock/deploy-checklist.md
# S3-3 (batch 2) 3.3 근거 라벨. 표 행마다 한 줄이다
grep -nF '근거 5 가져온 파일 목록' CL
grep -nF '근거 6 E sha' CL
grep -nF '근거 7 P2 sha' CL
grep -nF '근거 15 P2 로컬 게이트' CL
grep -nF '근거 16 메시지 사전 확인' CL
grep -nF '근거 12 환불 정책 페이지 확인' CL
grep -nF '근거 13 이용약관 페이지 확인' CL
# S3-4 (batch 2) 시각 규칙 세 줄이 그대로다
grep -nF '확인 시각은 D 보다 앞서야 한다' CL
grep -nF '확인 시각은 (2) 의 배포가 운영에 선 시각이고 D 보다 늦지 않아야 한다' CL
grep -nF '근거 3(새 코드가 선 시각)은 근거 1(D)과 근거 5(채우기 실행 시각)보다 뒤여야 한다' CL
# S3-5 (batch 2) 판독 규칙 줄은 한 줄이다. 기대 1줄
grep -nF '결제 확인 칸 체크 시각이 새 결제 화면 문구가 운영에 선 시각보다 앞이면 옛 문구, 같거나 뒤면 새 문구에 동의한 것으로 읽는다' CL
# S3-6 (batch 2) 보류 항목 3.5 와 운영 규칙 6~8 이 그대로다
grep -nF '### 3.5 약관 배포 뒤 열어보기 배포 전 환불 문의' CL
grep -nF '약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 환불 문의는 열람 시각 채우기를 마친 뒤 새 환불 스크립트로 판정한다' CL
grep -nF '환불 스크립트 새 판은 (5) 뒤에만 운영 문의에 쓴다' CL

# S4-1 (batch 2) V4 대응표의 칸 이름이 체크리스트에 있다. 3.3 은 위 S3-3 과 같다. 3.4 와 3.1·3.2·3.5 칸을 본다
grep -nF '근거 1 배포 시각 D' CL
grep -nF '근거 3 새 코드가 선 시각' CL
grep -nF '근거 5 채우기 실행 시각' CL
grep -nF '근거 11 근거 3 뒤 30분 안' CL
grep -nF '근거 1 처리 규칙' CL
grep -nF '근거 2 접수 건수' CL
grep -nF '| 구매 id | 문의 접수 시각 | 새 환불 스크립트 실행 시각 | 결과 |' CL
# S4-2 (batch 2) 양식 칸 이름은 이 판에 바뀌지 않은 양식에 있다
grep -nE '대조한 조항|고지 요건|시험 사용 요건|대조 날짜' .planning/epics/open-to-unlock/measurements/ftc-guideline-review.md

# S5-1 (batch 2 커밋 뒤) 변경 파일이 둘뿐이다
git diff --name-only origin/epic/open-to-unlock...HEAD
# S5-2 (batch 1·2 마다) 자격 값 줄이 없다
rg -n -i "token|secret|password|account_id" CL
```

## 5. 리스크·트레이드오프

- R1: 약관 파일 목록이 잠정이다. TASK-7 이 목록 밖 파일(예: `apps/web/lib/legal.ts`)을 바꾸거나 `open-step/ux-key.ts` 처럼 R 에 없는 약관 밖 모듈에 기대면 P2 가 깨지거나 약관 밖 파일을 더하게 된다.
  - 대응: 목록 줄에 "TASK-7 머지 때 맞춤" 표시를 두고 「만든 뒤 빌드」 가 깨질 때 약관 밖 파일을 더하지 않고 멈추게 했다. TASK-7 V6 의 P2' 기록을 가리킨다. 미결 사안 표 첫 줄.
- R2: 상류 확인 요청 10 이 답 없이 남았다. 답이 (가) 면 가져온 파일 목록에 테스트 파일이 들어 TC-open-to-unlock-029 의 "테스트 파일이 없다" 와 맞서고 (다) 면 게이트가 약해진다.
  - 대응: 체크리스트는 "깨지면 멈추고 답대로" 로만 적는다. 답 전에는 테스트 파일을 목록에 넣거나 게이트에서 빼지 않는다. 미결 사안 표 둘째 줄.
- R3: `git checkout E -- ':(literal)…[slug]/page.tsx'` 와 `'apps/web/i18n/legal/*.json'` 의 pathspec 해석을 이 환경에서 돌려 보지 못했다(판정 요약 2번).
  - 대응: 배포 전 확인 3(`git diff --name-only R P2` 가 약관 파일 목록 안에만 있다)이 결과를 기계로 한 번 더 막는다. 경로가 풀리지 않으면 가져온 파일이 빠져 확인 3 이 아니라 두 페이지 확인이 먼저 잡을 수 있으므로 `git status --short` 줄로 가져온 파일 수를 눈으로 본다고 적었다.
- R4: 메시지 사전 "해당 없음" 은 R·E·H 에 `apps/web/messages` 가 없다는 전제다. 이 환경에서는 cut base `4c4a3aa` 에서만 확인했다. 운영 R(질문 때 `31a9f70`)과 배포 날의 E·H 는 보지 못했다.
  - 대응: 확인 명령 둘(R, E)과 H 용 하나를 체크리스트에 두고 빈 출력이 아니면 ADR-0003 2절 jq 꼴로 돌아가게 했다.
- R5: H 의 epic root 머지 커밋을 에픽 머지 방식(merge commit·squash)에 맞춰 찾아야 한다. squash 면 그 squash 커밋이고 rebase 머지면 마지막 커밋이다.
  - 대응: "머지 PR 페이지의 머지 커밋" 으로만 적고 방식을 정하지 않았다. 경로 기반 P2 는 squash 여도 선다(옛 판은 약관 낱개 커밋이 필요해 squash 면 멈췄다).
- R6: 근거 칸이 3.3 열여섯, 3.4 열두 칸으로 늘어 운영자가 채우기 번거롭다.
  - 대응: 칸 라벨에 어디서 오는 값인지 적고 (2)·(5) 단계 표는 끝난 시각과 깨끗한 작업트리만 둬 값을 두 곳에 적지 않는다.
- R7: 개정일(`updatedAt`) 미정이 이어진다(판정 요약 남은 위험).
  - 대응: 이 task 가 정할 수 없다. 체크리스트 줄을 `E 의 약관 파일` 로만 고친다.
- graphify skip 사유: graphify MCP 가 worktree 에서 막혀 있고 변경이 문서 두 개뿐이라 fan-in 을 볼 export 심볼이 없다.

### 게이트 매핑 검사 결과

`python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-8` 의 마지막 줄은 이 문서를 쓴 뒤에도 `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only` 였다(2026-10-21. 「검증 기준」 에서 V{n} 항목을 못 읽음). task 의 V 줄 꼴(`- [ ] V1 [static]: …`)을 스크립트가 못 읽는 것이 사유다. 판정을 안 한 것이라 통과로 세지 않는다. 그래서 두 가지를 했다. 첫째 4절 표를 손으로 V1~V5 에 맞대어 빠진 번호가 없음을 확인했다(V3·V4 는 두 행, V4 는 `static`·`device` 두 행). 둘째 4절 표의 `Task 검증 (Vn)`·`Batch`·`게이트`·`시나리오` 열을 그대로 옮기고 task V 줄을 `- [ ] V1: …` 꼴로 줄여 쓴 사본을 저장소 밖 `/tmp/gm-task8` 에 두고 `--planning-root` 로 돌렸더니 `GATE_MAPPING=green tasks=1 fail=0 warn=0 skipped_format=0` 이었다. device 행에 `measurements/` 경로가 있다는 검사도 그 실행에서 통과했다. 이 사본은 마지막 열 V 문구를 옮기지 않았고 스크립트도 그 열을 읽지 않는다.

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
| 1 | V1 충족 · static (R-a·R-b·R-c 를 N절 전문대로 옮김. `rg cherry-pick` 은 "쓰지 않는다" 를 적은 132행뿐, `R\.\.main`·`git cherry-pick -x`·`git log --reverse` 매치 0). V3(batch 1 몫) 충족 · static (`git diff -U0 origin/epic/open-to-unlock` 의 hunk 옛 줄 범위가 15, 44, 46, 79, 81~162, 171 뿐이라 보호 구간과 겹치지 않고 지운 줄은 바뀐 줄뿐). 게이트 `gate_verify.sh --base origin/epic/open-to-unlock` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=4c4a3aa`. V1 의 `TASK-2~7` 은 (5) 의 247행에 남아 있다(batch 2 의 R-e 몫). 약관 파일 목록은 잠정(TASK-7 PR #84 미머지)이고 메시지 사전은 이 worktree 에서 `apps/web/messages` 가 없어 해당 없음 줄로 썼다 | skip: 코드 변경 없음(문서 한 파일), export 심볼 없음 | 해당 없음(코드·판정 변경 없음) | 테스트: 없음(문서 변경)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · static (S2-1~S2-5. (5) 에 H 가 epic root 가 main 에 머지된 뒤의 main 커밋이라는 줄과 `git merge-base --is-ancestor <epic root 머지 커밋> H`, H 확인 넷, `git diff --quiet P2 H` 실패 때 (2) 를 새 E 로 다시 내는 줄을 R-e 전문대로 옮김. 3.4 에 `근거 6 H sha` 라벨 갱신과 `근거 12 H 확인 4` 행 추가. `d1 execute` 4줄은 기존 읽기 전용 줄 그대로). V3(batch 2 몫) 충족 · static (S3-3~S3-6. 3.3 근거 5·6·10·12·13 라벨 갱신과 근거 15·16 행 추가. 시각 규칙 세 줄·판독 규칙 줄·3.5 제목·운영 규칙 6번 줄이 그대로. `git diff -U0 origin/epic/open-to-unlock` hunk 옛 줄 범위가 15, 44, 46, 79, 81~162, 171, 200, 209, 211, 217~222, 229, 266~269, 280~289, 307, 312(추가) 뿐이라 보호 구간(164, 166~169, 173~196, 198, 202, 223~225, 233~262, 291~296, 298~306, 308~313, 314~392)과 겹치지 않고 세 항목과 운영 규칙 절의 지운 줄 0). V1 의 잔여 확인도 충족 (`TASK-2~7`·`R\.\.main`·`git cherry-pick -x`·`git log --reverse`·`<이번 판` 매치 0, `cherry-pick` 은 132행 "쓰지 않는다" 줄뿐). V5(체크리스트 몫) 충족 · static (S5-2 `token\|secret\|password\|account_id` 대소문자 무시 매치 0건). V5 의 `git diff --name-only ...HEAD` 는 메인이 batch 커밋 뒤 돌린다(이 batch 는 커밋하지 않음). V4 static 은 대응표 칸 이름이 체크리스트에 실제로 있는지만 보는 항목으로, `근거 1 배포 시각 D` 등 기존 칸과 이 batch 가 만든 `근거 5`·`6`·`7`·`12`·`13`·`15`·`16`(3.3), `근거 6`·`12`(3.4) 가 있음. V4 device(서명)는 `gate: 대기 — device`, `satisfied: not-yet`. 게이트 `gate_verify.sh --base origin/epic/open-to-unlock` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=11bbe2c tree=dbe92e9973a82ba72f19fe662fd1b709dcbefa52 tests=unset`. 이 구현 문서의 frontmatter `status` 가 `draft` 였으나 무인 경로 brief 가 승인된 것으로 보라고 해 그대로 진행 | skip: 코드 변경 없음(문서 한 파일), export 심볼 없음 | 해당 없음(코드·판정 변경 없음) | 테스트: 없음(문서 변경)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

### 판정 근거 기록 (2026-10-21)

- TASK-7 미머지 근거: cut base `4c4a3aa` 에서 `apps/web/components/open-step/refund-policy-page.tsx` 의 `currentVersionBodyText` 가 `return ""` 스텁이고(58~60행) `apps/web/components/PreviousVersions.tsx` 의 `<details>`·`<summary>` 에 `data-ux-key` 가 없다. `apps/web` 에서 `previous_versions` 는 `PREVIOUS_VERSIONS_UX_KEY` 상수 한 줄뿐이다(Grep). `git log -30 origin/epic/open-to-unlock` 은 Bash 의 git 권한 거부로 돌리지 못했다. `.git/logs/refs/remotes/origin/epic/open-to-unlock` 의 마지막 항목이 `4c4a3aa11ddb575fc380292f4c6d93b9777c4721` 이고 이 worktree 의 `feat/open-to-unlock-TASK-8-r3` 도 같은 sha 다. 원격에 이 fetch 뒤 TASK-7 이 머지됐는지는 이 근거로 가릴 수 없다. 배포 날과 이 PR 을 만들기 전에 `git fetch origin` 뒤 다시 본다.
- 메시지 사전 사전 확인: 요청된 `git ls-tree -r --name-only origin/epic/open-to-unlock -- apps/web/messages` 는 같은 사유로 직접 돌리지 못했다. 대신 `4c4a3aa` 를 체크아웃한 worktree 에서 `Glob apps/web/messages/**` 가 "No files found" 를 냈다. 이 worktree 는 시작 때 `git status` 가 clean 이었다. 같은 커밋의 tree 가 비어 있다는 같은 뜻이지만 `ls-tree` 출력 자체는 아니다. 워커는 Bash 의 git 이 되면 이 명령을 직접 돌려 이 줄을 고친다.
- 약관 파일 목록 상태: 잠정. `context/TASK-0a.md` 4.3 값이다.
- 착수 지점은 오케스트레이터가 승인 뒤에 적는다.

### 보호 구간 (V3 의 "지운 줄 0" 을 보는 옛 줄 범위. worktree 판 `deploy-checklist.md` 기준)

batch 1·2 의 `git diff -U0 origin/epic/open-to-unlock -- <체크리스트>` hunk 머리 `@@ -a,b` 의 옛 줄 범위가 아래와 겹치면 안 된다. 겹치면 그 batch 를 되돌려 고친다.

| 구간 | 옛 줄 | 내용 |
|---|---|---|
| 1절 | 5~14, 16 | 쓰는 법 (15행만 바뀐다) |
| (1) | 21~38 | 마이그레이션 0005 |
| (2) 머리 | 40~43 | 제목과 첫 문단(4)·(5) 와 같은 배포에 넣지 않는다 |
| (2) 운영 배포 기록과 뿌리 R | 48~78 | 79행은 바뀐다(R-b) |
| (2) 깨끗한 작업트리 표 | 166~169 | 두 페이지 확인 표 |
| (2) 같은 날 연달아 | 164 | 문장 하나 |
| (3) | 173~180 | 지침 대조 완료와 보강안 준비 확인 |
| (4) | 182~196 | 배포 시각 D 와 채우기 |
| (5) 머리 | 198 | 제목 |
| (5) 시작 조건 | 202 | |
| (5) 마지막 두 글머리 | 223~225 | 운영 커밋이 P2 가 아닐 때 R' 재확인. 셋 중 하나 실패. 운영에 선 시각 |
| 3 머리 | 233~235 | 섹션 제목과 소개 문장 |
| 3.1 | 237~245 | 지침 대조 완료 |
| 3.2 | 247~262 | 보강안 준비 |
| 3.4 머리 글머리 | 291~296 | 근거 칸 규칙, 시각 순서 규칙 |
| 3.4 표 | 298~306, 308~313 | 307행(근거 6)만 바뀐다. 312행(근거 11) 뒤에 근거 12 행을 더한다. 더하는 hunk 는 `@@ -312,0` 꼴이라 겹침으로 세지 않는다 |
| 3.4 판독 규칙·조회·D 변경 이력 | 314~338 | |
| 3.5 | 340~375 | 환불 문의 |
| 4절 | 377~386 | 운영 규칙 1~8 |
| 5절 | 388~392 | 매달 대조 기록 |

### V4 대응표 (PR 본문에 그대로 옮긴다)

TC 본문 출처는 `context/TASK-0b.md` 2절(2026-10-21 판)이다. 체크리스트는 `.planning/epics/open-to-unlock/deploy-checklist.md`(아래 `체크리스트`)이고 양식은 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md`(아래 `양식`, 이 판에 바뀌지 않음)다. 표의 칸 이름은 4절 정적 검사가 찾는 라벨과 같다. 서명은 사람이 한다. TC-029·056·057 은 열어보기 단계 운영 배포 (5) 가 끝난 뒤에 TC-030 도 같은 때에 TC-039 는 지침 대조 기록을 확정한 뒤에 한다(테스트 계획 N절 6). TC-028·064(두 페이지 서명)는 3.3 `근거 12`·`근거 13`·`근거 14` 가 가리키는 별도 서명이다.

| TC | 관측 항목 | 확인하는 칸 | 서명에 옮겨 적는 값 |
|---|---|---|---|
| 029 | 열어보기 단계 운영 배포 항목에 배포 시각 D 가 있다 | 체크리스트 3.4 `근거 1 배포 시각 D` | D |
| 029 | 같은 항목에 채우기 스크립트의 바꾼 행 수가 있다 | 체크리스트 3.4 `근거 2` | 기록 위치 |
| 029 | 같은 항목에 새 코드가 선 시각이 있다 | 체크리스트 3.4 `근거 3` | 기록 위치 |
| 029 | 개정 약관 운영 배포 항목이 있고 상태가 확인됨이다 | 체크리스트 3.3 `상태` | 기록 위치 |
| 029 | 개정 약관 항목의 근거가 두 페이지의 AC-open-to-unlock-020·041 확인(「이전 판」 접힘을 뺀 지금 판 본문. TC-028·064 서명)을 가리킨다 | 체크리스트 3.3 `근거 12`·`근거 13` | 기록 위치 |
| 029 | 지침 대조 완료 항목이 있고 상태가 확인됨이다 | 체크리스트 3.1 `상태` | 기록 위치 |
| 029 | 두 항목의 확인 시각이 오프셋이 붙은 ISO 8601 이다 | 체크리스트 3.1 `확인 시각`·3.3 `확인 시각` (형식 규칙은 1절) | 두 확인 시각 |
| 029 | 지침 대조 완료의 확인 시각이 D 보다 앞선다 | 체크리스트 3.1 `확인 시각` 과 3.4 `근거 1 배포 시각 D` | 지침 대조 확인 시각 |
| 029 | 개정 약관 운영 배포의 확인 시각이 D 보다 늦지 않다 | 체크리스트 3.3 `확인 시각` 과 3.4 `근거 1 배포 시각 D` | 개정 약관 확인 시각 |
| 029 (새) | 개정 약관 항목에 뿌리 R(배포 직전 운영 커밋) sha 가 있다 | 체크리스트 3.3 `근거 1 R sha` | R sha |
| 029 (새) | 개정 약관 항목에 가져올 곳 E(원격 epic root 끝) sha 가 있다. E 가 약관 task PR 머지 뒤이고 CIC-0002 의 TC-027·060~063 green 인 커밋임을 보이는 링크가 있다 | 체크리스트 3.3 `근거 6 E sha` | E sha |
| 029 (새) | 개정 약관 항목에 배포 커밋 P2 sha 가 있다 | 체크리스트 3.3 `근거 7 P2 sha` | P2 sha |
| 029 (새) | 가져온 파일 목록이 있고 테스트 파일과 ADR-0003 2절의 약관 파일 밖 경로가 없다 | 체크리스트 3.3 `근거 5 가져온 파일 목록` 과 `근거 10 확인 3` (`git diff --name-only R P2` 결과) | 기록 위치 |
| 029 (새) | P2 로컬 게이트 다섯 명령의 결과가 통과로 적혀 있다 | 체크리스트 3.3 `근거 15 P2 로컬 게이트` | 다섯 종료 코드 |
| 029 (새) | 배포 전 확인 셋(운영 커밋이 R 그대로 / `git merge-base --is-ancestor R P2` 종료 코드 0 / `git diff --name-only R P2` 가 약관 파일만)의 결과가 통과로 적혀 있다 | 체크리스트 3.3 `근거 8 확인 1`·`근거 9 확인 2`·`근거 10 확인 3` | 세 결과 |
| 029 (새) | 사전 약관 키 비교 결과가 있다(메시지 사전 마다. 이 저장소는 사전 없음 → 해당 없음) | 체크리스트 3.3 `근거 16 메시지 사전 확인` (H 쪽은 3.4 `근거 12 H 확인 4`) | 해당 없음 또는 비교 결과 |
| 029 (새) | 열어보기 단계 운영 배포 항목의 근거 칸에 H sha 가 있다 | 체크리스트 3.4 `근거 6 H sha` | H sha |
| 029 (새) | H 확인 넷이 있다(`git merge-base --is-ancestor R H` 종료 코드 0 / 사전 밖 약관 파일 `git diff --quiet P2 H -- <약관 파일 경로>` 종료 코드 0 / 사전 약관 키가 P2 와 같음 / 5 직전 운영 커밋이 P2) | 체크리스트 3.4 `근거 7 H 확인 1`·`근거 8 H 확인 2`·`근거 12 H 확인 4`·`근거 9 H 확인 3` | 네 결과 |
| 029 (새) | 5 직전 운영 커밋이 P2 가 아니라고 적혀 있으면 그 커밋으로 한 첫째 확인 결과와 두 페이지 재확인 결과(TC-028·064)가 함께 있다 | 체크리스트 3.4 `근거 9 H 확인 3` 과 `근거 10` | 기록 위치 |
| 029 | 서명에 체크리스트 위치, D, 두 확인 시각, R·E·P2·H sha 를 적는다 | 위 칸에서 옮겨 적는다(별도 칸 없음) | 체크리스트 위치, D, 두 확인 시각, R·E·P2·H sha |
| 028 (새) | 환불 정책 페이지(`ko`)의 지금 판 본문에 "168" 을 환불 기간으로 적은 문장이 없다. 찾은 자리를 지금 판 본문과 「이전 판」 접힘 안으로 나눠 센다. 접힘 안은 실패로 세지 않는다 | 체크리스트 3.3 `근거 12 환불 정책 페이지 확인` 의 검색어별 건수 칸(지금 판 본문 / 「이전 판」 접힘 안) | 두 페이지 URL, 확인 시각, 배포 커밋(P2), 페이지마다 지금 판 본문과 접힘 안의 "168" 건수 |
| 028 | 이용약관 페이지의 지금 판 본문에도 "168" 환불 기간 문장이 없다 | 체크리스트 3.3 `근거 13 이용약관 페이지 확인` 의 같은 칸 | 위와 같음 |
| 064 (새) | 두 페이지의 지금 판 본문에 AC-open-to-unlock-041 의 다섯 문장과 "결제가 끝나"·"결제와 동시에" 가 없다(때를 적으면 실패). 접힘 안에서 찾은 것은 실패로 세지 않고 따로 센다. 검색어별 건수를 두 칸으로 나눠 적는다 | 체크리스트 3.3 `근거 12`·`근거 13` 의 검색어별 건수 칸(지금 판 본문 / 「이전 판」 접힘 안) | 두 페이지 URL, 확인 시각과 그때의 운영 커밋 sha(2 뒤 P2), 검색어별 건수 |
| 064 | 5 뒤에 같은 확인을 한 번 더 한다 | 체크리스트 3.3 `근거 14` | 5 뒤 확인 시각과 그때의 운영 커밋 sha(H), 검색어별 건수 |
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

양식의 `대조한 사람` 칸은 다섯 TC 의 관측 항목에 없다. 그래서 표에 행이 없다.

### 채울 칸과 채울 PR

이 task 가 다른 task 보다 먼저 머지되면 아래 줄은 값을 모르는 채 칸이나 문장으로 남는다.

| 체크리스트의 줄 | 값을 정하는 곳 | 이 task 가 둔 것 |
|---|---|---|
| 약관 파일 목록 ((2) 「약관 파일 목록」, 3.3 `근거 5`, (5) 의 `<약관 파일 경로>`) | TASK-7 PR 본문 「PR 꼴」 | `context/TASK-0a.md` 4.3 목록과 "TASK-7 머지 때 맞춤" 표시. TASK-7 PR 이 그 줄을 맞춘다(그 PR 범위 밖이면 사람이) |
| R 의 기존 약관 테스트가 깨질 때의 처리 ((2) 「만든 뒤 빌드」) | 상류 확인 요청 10 의 답과 TASK-7 V6 의 P2' 기록 | "멈추고 상류 확인 요청 10 의 답대로" 줄 |
| 채우기 출력 첫 줄 `실행 시각: …` ((4), 3.4 `근거 5`) | TASK-6 (머지됨) | 2026-10-13 판 그대로 |
| 환불 스크립트 `--inquiry-at` 와 출력 첫 줄 (3.5) | TASK-5 (머지됨) | 2026-10-13 판 그대로 |
| epic root 머지 PR 번호와 머지 커밋 ((5) 표) | S5 뒤 epic root 를 main 에 머지하는 사람 | 칸 |

### 변경 전문

옛 줄 번호는 worktree 판 `deploy-checklist.md` 기준이다. 새 전문의 `…` 는 옛 줄을 그대로 둔다는 표시다. 쓰는 사람은 이 전문을 글자 그대로 옮긴다. 옮기기 전에 옛 줄을 Read 로 읽어 일치를 확인한다.

#### R-a (1절 15행 바꿈)

옛:

> - 커밋 이름이다. R 은 배포 직전에 운영에 서 있는 main 커밋이다. P2 는 R 위에 약관 커밋만 얹어 (2) 에서 배포하는 커밋이다. H 는 (5) 에서 배포하는 커밋이다. T 는 (2) 의 배포가 운영에 선 시각이다.

새:

> - 커밋 이름이다. R 은 배포 직전에 운영에 서 있는 main 커밋이다. E 는 `git fetch origin` 뒤 원격 epic root(`origin/epic/open-to-unlock`)의 끝 커밋이다. P2 는 R 위에 E 의 약관 파일만 경로로 가져와 커밋 하나로 만든, (2) 에서 배포하는 커밋이다. H 는 epic root 가 main 에 머지된 뒤의 main 에서 따 (5) 에서 배포하는 커밋이다. T 는 (2) 의 배포가 운영에 선 시각이다.

#### R-b ((2) 44행·46행·79행 바꿈)

44행 새:

> main 머리에는 결과·궁합 페이지와 열어보기 route handler 를 바꾼 첫 판 코드가 이미 들어 있고 epic root 끝에는 이번 판 열어보기 코드까지 들어 있다. 그래서 어느 쪽 머리도 그대로 배포하지 못한다. 대신 지금 운영에 서 있는 main 커밋 R 에서 가지를 따고 그 위에 epic root 끝 E 의 약관 파일만 경로로 가져온 커밋 하나를 얹은 P2 를 배포한다(ADR-0003 2절 「약관 배포 가지」). 뿌리로 쓰는 것은 R 뿐이다. 이 에픽 첫 판 때의 약관 커밋 같은 옛 커밋에서 가지를 따지 않는다. 그 커밋 뒤에 운영에 나간 변경(예: 2026-10-12 통신판매업 신고번호)이 약관 배포로 운영에서 되돌려지기 때문이다(ADR-0003 4절 G).

46행 새:

> 아래 명령의 R·E·P2·H 는 3.3 과 3.4 에 적은 sha 로 바꿔 넣는다.

79행의 `아래 \`main\` 은` 를 `위 명령의 \`main\` 은` 으로 바꾼다. 나머지 문장은 그대로다.

#### R-c ((2) 81행 `#### 얹을 커밋과 가지` 부터 171행 `R·P2·얹은 커밋·…` 문장까지 바꿈)

옛 81~117행(얹을 커밋과 가지 소절 전체, 로컬 게이트 문단 포함)과 127~140행(확인 셋 소절 머리부터 확인 3 까지)과 152~162행(두 페이지 확인 소절의 본문)과 171행을 아래로 바꾼다. 옛 119~125행의 CIC-0001 다섯 명령 코드 블록과 142~150행의 배포 코드 블록과 문단, 164행, 166~169행 표는 그대로 둔다.

````markdown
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

가져온 경로 인자 전체를 3.3 의 `근거 5` 에 적는다.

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

[옛 119~125행 코드 블록 그대로]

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

1. 확인 1: [옛 138행 그대로]
2. 확인 2: [옛 139행 그대로]
3. 확인 3: `git diff --name-only R P2` 가 약관 파일 목록 안의 경로만 낸다. 테스트 파일이나 목록 밖 경로가 하나라도 있으면 실패다. 아래 `-- <약관 파일 경로>` 를 붙인 출력과 줄이 같으면 통과다. 메시지 사전 키 비교는 위 메시지 사전 소절대로 해당 없음이거나 `diff` 가 빈 출력이다.

[옛 142~150행 "세 확인을 마치면 …" 문단과 코드 블록과 그 아래 문단 그대로]

#### 두 페이지 확인

배포 뒤 운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms` 두 페이지를 브라우저로 연다(AC-open-to-unlock-020·041, TC-open-to-unlock-028·064). 이 확인은 (4) 보다 먼저 끝낸다. 확인 범위는 「이전 판」 접힘을 뺀 지금 판 본문이다(ADR-0003 2절). 「이전 판」 접힘은 페이지 아래의 지난 판 글이다.

- `/legal/refund`: [옛 156행 그대로]
- `/legal/terms`: [옛 157행 그대로]
- 「이전 판」 접힘이 있으면 페이지 아래에 있고 그 안에 고친 조항·새 절이 들지 않는다.
- 두 페이지에서 브라우저 찾기로 AC-open-to-unlock-041 의 다섯 문장과 `결제가 끝나`·`결제와 동시에`·`168` 을 찾는다. 다섯 문장은 `apps/web/components/open-step/legal-clause-messages.ts` 의 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 에 있다. 찾은 자리마다 「이전 판」 접힘 안인지 그 밖(지금 판 본문)인지 가르고 검색어별 건수를 두 칸(지금 판 본문, 「이전 판」 접힘 안)으로 나눠 적는다. 브라우저가 찾은 자리를 보이려고 접힘을 스스로 펼치면 그 자리는 접힘 안이다.
- 지금 판 본문 칸에는 다섯 문장과 환불 기간으로 적은 `168시간` 이 없어야 한다. `결제가 끝나`·`결제와 동시에` 가 지금 판 본문에서 나오면 그 문장이 제공 시작·열림·청약철회 제한의 때를 적는지 본다. 때를 적으면 실패다.
- 「이전 판」 접힘 안에서 찾은 것은 실패로 세지 않는다. 지난 판 글이라 건수만 따로 센다.

기존 약관의 고친 문장은 UXDR-0004 2절 표에 있고 이번 판 약관 task(TASK-7)가 코드에 넣는다. 이 문서는 문장을 다시 적지 않는다. 확인 결과는 3.3 의 `근거 12`·`근거 13` 에 적는다.

약관 개정일(`apps/web/i18n/legal/KR.ko.json` 의 `updatedAt`)과 바뀌기 전 판(`previous`)을 이 배포 날짜에 맞추는 방법은 아직 정해지지 않았다. P2 는 E 의 약관 파일을 그대로 가져오므로 개정일은 E 에 적힌 값이다. 정해지기 전에는 이 체크리스트가 개정일을 확인하지 않는다.
````

171행(표 아래 문장) 새:

> R·E·P2·가져온 파일 목록·로컬 게이트·확인 셋·두 페이지 결과는 3.3 의 칸에 적는다. 이 표의 끝난 시각은 두 페이지 확인까지 마친 시각이다.

#### R-d (3.3 266~270행 문단과 글머리, 표 277~289행 바꿈)

266행 새:

> 근거는 (2) 의 약관 배포 가지 기록과 운영 두 페이지 확인(AC-open-to-unlock-020·041)이다. 두 페이지 확인은 「이전 판」 접힘을 뺀 지금 판 본문으로 한다. 확인 시각은 (2) 의 배포가 운영에 선 시각이고 D 보다 늦지 않아야 한다. 이 시각이 3.5 의 T 다.

268~270행 새:

> - 근거 1~13 과 근거 15·16 을 채우고 배포 전 확인 셋(근거 8~10)이 모두 `통과` 이고 근거 15 의 다섯 종료 코드가 모두 0 일 때 `확인됨` 으로 적는다.
> - 근거 8~10 칸에는 종료 코드나 출력 요약과 함께 `통과` 또는 `실패` 를 적는다.
> - 근거 12·13 에서 「이전 판」 접힘 안에서 찾은 건수는 실패로 세지 않는다. 지금 판 본문에서 찾은 건수가 실패 기준이다.
> - 근거 14 는 (5) 뒤에 채운다. `확인됨` 의 조건이 아니다.

표(`| 칸 | 값 |` 머리와 상태·확인 시각·근거 1~4·7~9·11·14 행은 그대로) 바뀌는 행:

| 행 | 새 라벨 |
|---|---|
| 근거 5 | ``근거 5 가져온 파일 목록 (E 에서 `git checkout E --` 로 가져온 경로 인자 전체. 테스트 파일과 약관 파일 목록 밖 경로가 없는가. TASK-7 PR 본문이 확정한 목록과 같은가)`` |
| 근거 6 | ``근거 6 E sha (`git rev-parse origin/epic/open-to-unlock` 값), 약관 task PR 의 머지 커밋, E 에서 돈 CIC-0002 결과 링크 (TC-open-to-unlock-027·060~063 green)`` |
| 근거 10 | ``근거 10 확인 3 `git diff --name-only R P2` 결과 (약관 파일 목록 안의 경로만 있는가)`` |
| 근거 12 | ``근거 12 환불 정책 페이지 확인 (AC-open-to-unlock-020·041. 확인 시각과 검색어별 건수를 지금 판 본문과 「이전 판」 접힘 안으로 나눠)`` |
| 근거 13 | ``근거 13 이용약관 페이지 확인 (AC-open-to-unlock-041. 확인 시각과 검색어별 건수를 지금 판 본문과 「이전 판」 접힘 안으로 나눠)`` |

표 끝(근거 14 행 뒤)에 더하는 행:

> | 근거 15 P2 로컬 게이트 (CIC-0001 다섯 명령의 종료 코드. install, test, typecheck, lint, build 순. P2 를 체크아웃한 깨끗한 작업트리에서) | |
> | 근거 16 메시지 사전 확인 (`git ls-tree -r --name-only R -- apps/web/messages` 와 E 의 결과가 모두 빈 출력이면 `해당 없음`. 아니면 jq 비교 결과) | |

#### R-e ((5) 200행·206~214행 코드 블록·216~222행·229행 바꿈)

200행 새:

> (4) 를 마친 같은 터미널에서 곧바로 한다. (4) 와 (5) 사이에는 옛 코드가 돌고 그 사이 옛 코드가 확인한 결제는 `paid_at` 이 D 뒤라 채워지지 않는다. 배포할 커밋 H 는 epic root 가 main 에 머지된 뒤의 main 커밋이다(ADR-0003 2절, 이 에픽의 task PR 은 epic root 에 머지되고 epic root 는 S5 승인 뒤에 main 에 머지된다). 결제·계약 내용 화면 문구가 이 배포에 든다(ADR-0004 2절).

코드 블록 새:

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

216행: 그대로.

217행 새:

> - 셋째 줄부터 여섯째 줄(머지 커밋 줄과 H 확인 1·2·4)은 D 와 상관이 없다. (4) 전에 같은 작업트리에서 먼저 돌려 두면 (4) 와 (5) 사이가 짧아진다. 일곱째 줄(H 확인 3)과 `cf:deploy` 는 (4) 뒤에 돌린다.

218행 새:

> - 셋째 줄의 `<epic root 머지 커밋>` 은 epic root 를 main 에 머지한 PR 의 머지 커밋이다. PR 번호와 그 머지 커밋 sha 를 아래 표에 적는다. 종료 코드 0 이어야 한다. 머지 커밋이 H 의 조상이 아니면 이 커밋은 H 가 아니다.

219~222행 새:

> - H 확인 넷이다. 결과는 3.4 의 `근거 7`~`근거 9` 와 `근거 12` 에 적는다.
>   1. `git merge-base --is-ancestor R H` 가 종료 코드 0 이다.
>   2. `git diff --quiet P2 H -- <약관 파일 경로>` 가 종료 코드 0 이다. 약관 파일이 P2 와 같다. `<약관 파일 경로>` 는 (2) 의 약관 파일 목록이다(3.3 의 `근거 5`). 종료 코드가 1 이면 E 뒤에 epic root 의 약관이 또 바뀐 것이다. (5) 를 하지 않고 (2) 를 새 E 로 처음부터 다시 낸 뒤 두 페이지 확인을 다시 하고 3.3 의 근거를 새 값으로 다시 채운 다음에 (5) 로 간다. 이 확인은 D 와 상관이 없어 (4) 전에 돌려 두면 (4) 뒤에 약관을 다시 내는 일이 없다.
>   3. 5 직전에 운영 배포 기록을 다시 읽어 운영 커밋이 P2 인지 본다. `cf:deploy` 직전에 돌리는 `npx wrangler deployments list` 에서 생성 시각이 가장 늦은 항목이 3.3 의 `근거 11` 과 같으면 P2 다.
>   4. 메시지 사전 키 비교다. 위 여섯째 줄이 빈 출력이면 해당 없음이다((2) 의 메시지 사전 소절. P2 에도 사전이 없다). 빈 출력이 아니면 사전마다 `diff <(git show P2:<사전> | jq -S '{openStepTerms, openStepLegal}') <(git show H:<사전> | jq -S '{openStepTerms, openStepLegal}')` 가 빈 출력이어야 한다(기존 약관 본문 키가 있으면 그 키도 고른다. 사전의 다른 키는 H 에서 늘어나는 것이 정상이다).

223~225행: 그대로.

229행 새:

> | epic root 머지 PR 번호와 머지 커밋 sha | |

(231행 끝난 시각 행과 228행 머리, 230행 종료 코드 행은 그대로.)

#### R-f (3.4 표 바꿈)

307행 새:

> | 근거 6 H sha ((5) 의 배포 커밋. epic root 가 main 에 머지된 뒤의 main 커밋) | |

312행(근거 11) 뒤에 더하는 행:

> | 근거 12 H 확인 4 메시지 사전 확인 (`git ls-tree -r --name-only H -- apps/web/messages` 가 빈 출력이면 `해당 없음`. 아니면 jq 비교 결과) | |

그 밖의 3.4 줄(상태·확인 시각·근거 1~5·7~11, 규칙 글머리, 판독 규칙 줄, 조회 문장 둘, D 변경 이력)은 한 줄도 바꾸지 않는다.

### 자가검증 메모 (impl-plan 작성 직후)

- Gate 1: 통과. 영향 모듈이 파일 경로 하나로 정해져 있고 V1~V5 가 grep·diff·서명으로 판정된다.
- 영향 파일 경로 실재: 2절 표의 경로를 Glob·Read·Grep 으로 확인했다.
- V1~V5 전부 4절에 배정했다. 게이트 칸은 `static`·`device` 두 값만 쓴다.
- `verify_gate_mapping.py`: 실제 task 파일로는 `skipped`(V 줄 꼴), 같은 4절 열을 옮긴 `/tmp` 사본으로는 `GATE_MAPPING=green`(5절 끝 「게이트 매핑 검사 결과」).
- 도구 제약: Bash 의 `git` 명령(`ls-tree`·`log`)과 `cp` 는 권한 거부였다. `python3` 와 `ls` 는 통과했다.
- 코드 파일을 수정하지 않았고 커밋하지 않았다.
