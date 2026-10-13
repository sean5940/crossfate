<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-13
status: todo
epic-key: open-to-unlock
task-id: TASK-8
deps: [TASK-0m, TASK-0b]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-open-to-unlock-017, REQ-open-to-unlock-018, REQ-open-to-unlock-019, REQ-open-to-unlock-027, REQ-open-to-unlock-028]
tested-by: [TC-open-to-unlock-029, TC-open-to-unlock-030, TC-open-to-unlock-039, TC-open-to-unlock-056, TC-open-to-unlock-057]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-6.md
supersedes: null
superseded-by: null
---

# TASK-8: 배포 체크리스트에 약관 배포 가지·약관 배포 뒤 문의 보류 항목·새 결제 화면 문구가 선 시각과 동의 문구 판 규칙·이 에픽 보강안 근거를 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-017·019(열어보기 단계 운영 배포는 개정 약관과 지침 대조·보강안이 갖춰졌을 때만), 018(지침 대조 기록), 027(약관 배포 뒤·열어보기 배포 전 문의는 채우기 뒤 새 환불 스크립트로 판정), 028(동의 문구 판은 체크 시각을 새 결제 화면 문구가 운영에 선 시각과 견줘 가린다). ADR-0003 2절 새 판의 배포 순서·배포 체크리스트·보류 규칙, 6절 끝 체크리스트 꼴, ADR-0004 2절 동의 문구 판. 첫 판 범위(배포 순서 다섯 단계, 네 항목의 칸과 시각 규칙, 운영 규칙, 지침 대조 기록 양식)는 main 의 두 파일에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 체크리스트 하나를 따라 이번 판의 약관 변경(새 절 + 고친 기존 조항)을 열어보기 코드 없이 배포 가지로 내고, 약관 배포 뒤 들어온 환불 문의를 열어보기 코드가 선 뒤까지 보류했다가 문의마다 새 환불 스크립트 실행 결과를 적으며, 새 코드가 선 시각과 동의 문구 판 판독 규칙과 그 뒤 30분 안 체크 건수를 적는다. 지침 대조가 미충족이면 이 에픽 보강(REQ-open-to-unlock-003·022·024·025·026)을 담은 빌드와 그 TC 결과를 보강안 근거로 적는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.planning/epics/open-to-unlock/deploy-checklist.md`(첫 판 TASK-8 이 만든 파일, `context/TASK-0a.md` 4.1).
  - (2) 약관 절만 담은 배포: 이번 판에서는 main 머리에 첫 판 TASK-2·TASK-4 가 이미 들어 있어 main 커밋을 고를 수 없다. ADR-0003 2절 「약관 배포 가지」 대로 바꾼다(Q-open-to-unlock-30 답). 첫 판의 "TASK-7 머지 sha 는 HEAD 의 조상, TASK-2·TASK-4 머지 sha 는 조상 아님" 확인 줄(지금 46~48·60·67행)과 그 sha 칸은 걷는다. 첫 판 TASK-7 머지 커밋이나 그 밖의 옛 커밋을 뿌리로 쓰지 않는다(ADR-0003 4절 G).
    - 운영 배포 기록: 운영 커밋 sha 를 읽을 곳과 명령을 (2) 머리에 적는다. 운영 배포는 `cf:deploy` 가 부른 작업트리를 올리므로 첫 판 체크리스트의 배포 sha 칸(`git rev-parse HEAD`)이 후보다. 이 체크리스트 밖 배포(예: 2026-10-12 통신판매업 신고번호)의 sha 가 어디 남는지 확인해 적고, 기록이 없으면 사람이 R 을 적는 칸과 그 출처 칸으로 둔다(ADR-0003 N절 S4a 몫, `context/TASK-0a.md` 4.2).
    - 뿌리 R: 배포 직전에 그 기록에서 읽은 운영 main 커밋. `git merge-base --is-ancestor R main` 이 종료 코드 0 인지 함께 본다.
    - 얹을 커밋: `git log --reverse --no-merges --format=%H R..main -- <약관 파일 경로>` 가 낸 커밋. 커밋마다 `git show --name-only --format= <커밋>` 이 약관 파일 안에만 있어야 하고, 밖을 함께 바꾼 커밋이 있으면 내지 않고 멈춘다. 약관 파일 목록은 이번 판 TASK-7 2절 「PR 꼴」 과 같고 체크리스트에 그대로 옮긴다. `git log` 의 경로 인자는 그 가운데 테스트 파일 밖 경로(TASK-7 V6 (나) 의 일곱 경로)다.
    - 가지 만들기: `git switch -c <가지 이름> R` 뒤 그 커밋을 그 순서로 `git cherry-pick -x`. 결과가 P2 다. 로컬 게이트를 돌리면 CIC-0001 다섯 명령을 같은 순서로 쓴다(ADR-0003 7절). P2 는 main 에 머지하지 않는다.
    - 배포 전 확인 셋(셋 다 통과해야 `cf:deploy`): (1) 운영 배포 기록을 다시 읽어 운영 커밋이 여전히 R 이다. 바뀌었으면 새 운영 커밋을 R 로 삼아 처음부터 다시 한다. (2) `git merge-base --is-ancestor R P2` 종료 코드 0. (3) `git diff --name-only R P2` 가 약관 파일만 내고 `git diff R P2 -- apps/web/i18n/legal` 에서 바뀐 값이 약관 절 문구·`openStepLegal.*` 키와 고친 기존 약관 본문 값뿐이다. 그 뒤 P2 를 체크아웃한 깨끗한 작업트리(`git status --porcelain` 이 빈 출력)에서 `cf:deploy` 한다.
    - 칸: R sha 와 출처, P2 sha, 얹은 커밋 목록, 확인 셋 결과(종료 코드·출력), 운영에 선 시각.
    - 첫 판의 "기존 약관 문장 초안" 문단(지금 52~58행)은 걷고 고친 문장이 UXDR-0004 2절 표(이번 판 TASK-7 이 넣음)라고 적는다. 배포 뒤 운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms` 두 페이지 확인(AC-open-to-unlock-020·041, TC-open-to-unlock-028·064)을 (4) 보다 먼저 끝내고, 이 배포가 운영에 선 시각을 개정 약관 운영 배포 확인 시각과 아래 문의 항목의 T 로 적는다.
  - (3) 지침 대조·보강안 확인: 보강안 준비 항목 근거 칸에 이 에픽 보강이면 (5) 에 낼 빌드의 커밋 sha 와 TC-open-to-unlock-006·046·047·050·051·052·053 결과(CIC-0002 그 커밋의 결과 링크), CR·새 에픽 보강이면 그 머지 위치를 적는다. 2026-10-13 초안이 고지 요건을 미충족으로 읽었다(A-open-to-unlock-01)는 줄과 최종 대조가 충족이면 해당 없음이라는 규칙을 적는다.
  - (4) 채우기: 출력 첫 줄 `실행 시각: …`(TASK-6)을 열어보기 단계 운영 배포 항목의 채우기 실행 시각 칸에, 바꾼 행 수를 그 옆 칸에 옮긴다.
  - (5) 열어보기 코드 배포: 배포할 커밋 H 는 이번 판 TASK-2~7·TASK-9 가 모두 머지된 main 커밋이다(TASK-1 은 첫 판에서 머지). 결제·계약 내용 화면 문구가 이 배포에 든다(ADR-0004 2절). 명령의 머지 sha 확인 줄을 이 목록으로 고친다. H 확인(ADR-0003 2절): `git merge-base --is-ancestor R H` 종료 코드 0, `git diff --quiet P2 H -- <약관 파일 경로>` 종료 코드 0, 5 직전에 운영 배포 기록을 다시 읽어 운영 커밋이 P2 인지 본다. P2 가 아니면 그 커밋으로 첫째 확인을 다시 하고 두 페이지의 AC-open-to-unlock-020·041 을 다시 확인한다.
  - 열어보기 단계 운영 배포 항목 근거 칸: D, H sha 와 H 확인 셋의 결과, 채우기 실행 시각과 바꾼 행 수, 새 코드가 선 시각(= 새 결제 화면 문구가 운영에 선 시각, 오프셋 붙은 ISO 8601), 그 사이 채워지지 않은 행 수와 읽기 전용 조회 명령, 판독 규칙 한 줄 "결제 확인 칸 체크 시각이 새 결제 화면 문구가 운영에 선 시각보다 앞이면 옛 문구, 같거나 뒤면 새 문구에 동의한 것으로 읽는다", 새 코드가 선 시각 뒤 30분 안의 결제 확인 칸 체크 건수와 그 수를 세는 읽기 전용 조회 명령(`purchases.consented_at` 기준, TASK-0a 대응표의 표·칸).
  - 새 항목 "약관 배포 뒤 열어보기 배포 전 환불 문의": 처리 규칙 한 줄 "약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 환불 문의는 열람 시각 채우기를 마친 뒤 새 환불 스크립트로 판정한다", 보류 규칙(T 뒤·새 코드가 선 시각 전 접수 문의는 옛·새 스크립트 어느 것으로도 바로 판정하지 않고 접수 시각만 적는다, (5) 가 선 뒤 문의마다 `--inquiry-at <문의 접수 시각>` 으로 돌린다), 그 사이 접수 건수(0 이면 0), 문의마다 한 줄 표(구매 id | 문의 접수 시각 | 새 환불 스크립트 출력 첫 줄의 실행 시각 | 결과(환불 · 거절: 열람함 · 거절: 기간 지남 · 오류 · 미처리)), "결과가 미처리가 아닌 줄의 실행 시각은 채우기 실행 시각보다 뒤" 규칙.
  - 개정 약관 운영 배포 항목 근거 칸: (2) 의 R sha, P2 sha, 얹은 커밋 목록, 배포 전 확인 셋의 결과, 환불 정책·이용약관 두 페이지의 AC-open-to-unlock-020·041 확인(TC-open-to-unlock-028·064 서명 위치).
  - 운영 규칙(4절)에 보류 규칙과 "환불 스크립트 새 판(TASK-5)은 (5) 뒤에만 운영 문의에 쓴다"(첫 판의 "(1) 뒤에만 `--remote`" 를 대신한다)를 더한다. 매달 대조 도구에 마지막 D 를 넣는 규칙과 롤백 규칙은 그대로다.
  - `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md`: 양식(조항, 고지·시험 사용 요건 판정과 근거, 대조 날짜, 대조한 사람)은 그대로 둔다. 근거 칸이 가리킬 화면 요소에 이번 판 보강(누구나 열기 고지, 결제·계약 내용 화면 문구, 약관 기존 조항)의 위치를 예시 줄로 더한다. 판정 칸은 비워 둔다.
- 명시적 제외 (non-goals): 지침 대조 자체, 보강안 내용(PRD 5절), 운영 배포·스크립트 실행·가지 만들기(사람), payment-launch TASK-6 체크리스트(ADR-0003 2절이 고치지 않기로 했다), 코드.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 첫 판 체크리스트의 다섯 단계 순서와 네 항목의 칸·시각 규칙, D 재실행(D')·롤백·매달 대조 규칙, payment-launch 의 `tasks/TASK-6.md`·`measurements/` 기존 기록.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이번 판 진입 웨이브. 이번 판 스텁·인수 테스트가 있는 main 위에서 시작한다, INDEX N절)
- 외부 자원·결정: 체크리스트 줄이 가리키는 값(이번 판 TASK-7 의 약관 파일 목록과 V6 P2' 기록, TASK-0a 의 약관 스텁 커밋, TASK-6 의 출력 꼴, TASK-0a 대응표의 체크 시각 표·칸)은 다른 task 의 PR 이 정한다. 이 task 가 먼저 머지되면 그 자리를 채울 칸으로 두고 그 칸을 채울 PR 을 적는다. 상류 확인 요청 1(INDEX N절)의 답이 바뀌기 전 판(`previous`) 처리를 정하면 (2) 의 확인 문장을 그 답에 맞춘다.

## 4. 검증 기준

- [ ] V1 [static]: `deploy-checklist.md` 의 (2) 에 ADR-0003 2절 약관 배포 가지 절차가 있다. 운영 배포 기록과 R 을 읽는 명령(또는 사람이 R 과 출처를 적는 칸), 뿌리 R = 배포 직전 운영 main 커밋이라는 문장, 얹을 커밋을 내는 `git log --reverse --no-merges --format=%H R..main -- <약관 파일 경로>` 와 커밋마다 약관 파일만 바꾸는지 보는 `git show --name-only` 줄, `git cherry-pick -x` 줄, 배포 전 확인 셋((1) 운영 커밋 다시 읽기, (2) `git merge-base --is-ancestor R P2`, (3) `git diff --name-only R P2` 와 `git diff R P2 -- apps/web/i18n/legal`), 로컬 게이트를 돌리면 CIC-0001 다섯 명령을 같은 순서로 쓴다는 줄, P2 를 main 에 머지하지 않는다는 줄, 두 페이지 확인을 (4) 보다 먼저 끝낸다는 문장이 있다. `rg -n "첫 판 TASK-7 머지|TASK-7·TASK-2·TASK-4 머지 sha|<TASK-7 머지 sha>" .planning/epics/open-to-unlock/deploy-checklist.md` 가 아무 줄도 내지 않고, 첫 판의 약관 문장 초안 문단이 없다(`rg -n "초안" .planning/epics/open-to-unlock/deploy-checklist.md` 가 약관 문장 초안을 가리키는 줄을 내지 않는다). (5) 의 배포 커밋 H 조건이 이번 판 TASK-2~7·TASK-9 머지이고 그 확인 명령과 H 확인 셋(`git merge-base --is-ancestor R H`, `git diff --quiet P2 H -- <약관 파일 경로>`, 5 직전 운영 커밋이 P2)이 있다.
- [ ] V2 [static]: 열어보기 단계 운영 배포 항목 근거 칸에 D, H sha 와 H 확인 셋의 결과 칸, 채우기 실행 시각, 바꾼 행 수, 새 코드가 선 시각, 그 사이 채워지지 않은 행 수, 판독 규칙 줄(AC-open-to-unlock-039 문장 그대로), 30분 안 체크 건수 칸과 두 읽기 전용 조회 명령이 있다. "새 코드가 선 시각은 D 와 채우기 실행 시각보다 뒤" 규칙이 있다.
- [ ] V3 [static]: "약관 배포 뒤 열어보기 배포 전 환불 문의" 항목에 처리 규칙 줄(ADR-0003 2절 글 그대로), 보류 규칙, 건수 칸, 문의별 표의 네 열과 결과 값 다섯, 실행 시각 > 채우기 실행 시각 규칙이 있다. 운영 규칙에 "환불 스크립트 새 판은 (5) 뒤에만 운영 문의에 쓴다" 가 있다.
- [ ] V4 [static]: 보강안 준비 항목 근거 칸 규칙에 이 에픽 보강의 근거(빌드 커밋과 TC-open-to-unlock-006·046·047·050~053 결과)와 CR·새 에픽 보강의 근거(머지 위치)가 둘 다 있고, 개정 약관 운영 배포 항목 근거 칸이 R sha·P2 sha·얹은 커밋 목록·배포 전 확인 셋의 결과 칸을 두고 두 페이지의 AC-open-to-unlock-020·041 확인을 가리킨다. 첫 판의 네 항목 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D, 보강안이 확인됨·해당 없음이 아니면 열어보기 단계 운영 배포를 확인됨으로 적지 않음)이 그대로 있다.
- [ ] V5 [device]: device_manual TC-open-to-unlock-029·030·039·056·057 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 다섯 TC 의 서명은 사람이 한다(029·030·056·057 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6).
- [ ] V6 [static]: `git diff --name-only main` 이 `.planning/epics/open-to-unlock/deploy-checklist.md` 와 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 안에만 있다. 체크리스트에 운영 자격 값(토큰·계정 id·비밀번호 꼴)이 없다(`rg -n -i "token|secret|password|account_id" .planning/epics/open-to-unlock/deploy-checklist.md` 가 자격 값을 담은 줄을 내지 않는다).

## N. Notes

- 각 항목의 확인 시각·D·건수와 문의별 줄은 사람이 체크리스트를 실행하며 채운다. 이 task 는 칸과 규칙을 만든다.
- 코드 변경이 없어 CIC-0001 명령은 V 로 두지 않았다. PR 의 CIC-0001 필수 체크는 그대로 green 이어야 한다.
- 보류 규칙의 구간 끝은 D 가 아니라 새 코드가 선 시각이다(ADR-0003 2절. PRD 의 "열어보기 단계가 운영에 나가기 전" 을 넓게 읽음). 4 와 5 사이 문의도 보류에 든다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-8-afd94e88daee`). PRD 의 REQ-open-to-unlock-027·028(AC-open-to-unlock-037~039)과 ADR-0003·0004 새 판으로 다시 열었다. 배포 순서 2 를 main 커밋에서 배포 가지로 바꾼 까닭은 첫 판 구현 task 가 모두 main 에 머지돼 "약관만 담은 main 커밋" 이 이번 판 약관 변경을 담을 수 없기 때문이다.
- 2026-10-13 S4a 반복 2(findings `TASK-open-to-unlock-7|plan-infra-03`): 반복 1 의 (2)·V1 은 ADR-0003 4절 G 가 거절한 배포 가지(기준 = 첫 판 TASK-7 머지 커밋, 파일 옮기기)를 실었다. ADR-0003 2절대로 뿌리 R(배포 직전 운영 main 커밋) + 약관 커밋 `git cherry-pick -x` + 배포 전 확인 셋으로 바꾸고, (5) 에 H 확인과 두 항목 근거 칸의 R·P2·H 칸을 더했다.
