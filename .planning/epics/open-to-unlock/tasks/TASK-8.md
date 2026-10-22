<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-21
status: done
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
evidence: verify-open-to-unlock-TASK-8-4c3586849c2d-r1
---

# TASK-8: 배포 체크리스트 (2) 의 약관 배포 가지를 epic root 끝 약관 파일 경로 가져오기·P2 로컬 게이트로 바꾸고 개정 약관 확인을 지금 판 본문으로 좁힌다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-017·019(열어보기 단계 운영 배포는 개정 약관과 지침 대조·보강안이 갖춰졌을 때만), 018(지침 대조 기록), 027(약관 배포 뒤·열어보기 배포 전 문의 보류), 028(동의 문구 판). ADR-0003 2절 2026-10-21 판의 약관 배포 가지(Q-open-to-unlock-32 답: R 위에 epic root 끝 E 의 약관 파일만 경로로 가져온 커밋 하나, P2 로컬 게이트, 배포 전 확인 셋 그대로, H 확인)와 개정 약관 확인 범위(Q-open-to-unlock-31 답: 「이전 판」 접힘을 뺀 지금 판 본문), 6절 끝 체크리스트 칸(`context/TASK-0a.md` 2.3·3.3). 2026-10-13 판 범위(보류 항목, 새 코드가 선 시각과 동의 문구 판 규칙, 이 에픽 보강안 근거, cherry-pick 배포 가지)는 epic root 의 `deploy-checklist.md` 에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 체크리스트 하나를 따라 운영 커밋 R 위에 epic root 끝 E 의 약관 파일만 가져온 배포 커밋 P2 를 만들고, P2 에서 로컬 게이트를 돌린 뒤 배포 전 확인 셋을 거쳐 약관만 먼저 낸다. 두 페이지의 개정 약관은 지금 판 본문으로 확인하고 「이전 판」 접힘 안에서 찾은 옛 문장은 따로 센다. 열어보기 코드 배포 커밋 H 는 epic root 가 머지된 뒤의 main 에서 따서 P2 의 약관을 되돌리지 않았는지 확인한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.planning/epics/open-to-unlock/deploy-checklist.md`(원격 epic root 판에서 시작한다. 로컬 체크아웃은 뒤일 수 있다, `context/TASK-0a.md` 4.3).
  - (2) 약관 절만 담은 배포: ADR-0003 2절 「약관 배포 가지」 2026-10-21 판대로 바꾼다.
    - 운영 배포 기록과 뿌리 R: 2026-10-13 판이 정한 기록·명령(또는 사람이 R 과 출처를 적는 칸)은 그대로 둔다. R 은 배포 직전에 다시 읽는다(질문 때 값 `31a9f70` 을 적어 두지 않는다).
    - 가져올 곳 E: `git fetch origin` 뒤 `git rev-parse origin/epic/open-to-unlock`. E 는 TASK-7 PR 이 머지됐고 그 커밋의 CIC-0002 에서 TC-open-to-unlock-027·060~063 이 green 인 커밋이어야 한다는 줄과 그 결과 링크 칸.
    - 얹는 법: `git switch -c <가지 이름> R` 뒤 `git checkout E -- <약관 파일 목록>` 과 `git commit -m "<메시지에 E sha>"`. 결과가 P2 다. `git cherry-pick` 을 쓰지 않는다는 줄과 그 까닭(머지된 약관 관련 커밋 셋이 약관 밖 파일도 바꿨다, ADR-0003 4절 H)을 적는다.
    - 약관 파일 목록: TASK-7 PR 본문이 확정한 목록을 옮긴다. 그 PR 이 아직 머지되지 않았으면 `context/TASK-0a.md` 4.3 의 목록(`apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/PreviousVersions.tsx`, `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, `apps/web/i18n/legal/*.json`, 바뀌었으면 `apps/web/lib/legal.ts`)을 두고 TASK-7 머지 때 맞출 칸으로 표시한다. 테스트 파일은 넣지 않는다.
    - 메시지 사전: Source 에 `apps/web/messages/<locale>.json` 이 없어 사전 키 갈기(jq)와 사전 키 비교는 "해당 없음" 이라는 줄과 그 확인 명령(`git ls-tree -r --name-only R -- apps/web/messages`, `git ls-tree -r --name-only E -- apps/web/messages` 가 빈 출력). 빈 출력이 아니면 ADR-0003 2절의 jq 꼴을 그대로 쓰고 운영자 터미널의 `jq --version` 을 먼저 확인하라는 줄.
    - 만든 뒤 빌드: P2 를 체크아웃한 깨끗한 작업트리(`git status --porcelain` 이 빈 출력)에서 CIC-0001 다섯 명령을 같은 순서로 돌리고 종료 코드를 적는다. 약관 파일이 R 에 없는 약관 밖 모듈을 불러 깨지면 약관 밖 파일을 P2 에 더하지 않고 멈춰 S4a 로 돌린다. R 의 기존 약관 테스트가 옛 기대값으로 깨지면 멈추고 상류 확인 요청 10(INDEX N절)의 답대로 한다는 줄. TASK-7 V6 의 P2' 기록(어느 테스트가 깨졌는지)을 가리킨다.
    - 배포 전 확인 셋(셋 다 통과해야 `cf:deploy`): (1) 운영 배포 기록을 다시 읽어 운영 커밋이 여전히 R. 바뀌었으면 처음부터. (2) `git merge-base --is-ancestor R P2` 종료 코드 0. (3) `git diff --name-only R P2` 가 약관 파일 목록 안에만 있다(사전 키 비교는 위 메시지 사전 줄대로).
    - 칸: R sha 와 출처, E sha 와 CIC-0002 결과 링크, P2 sha, 가져온 파일 목록, P2 로컬 게이트 다섯 명령의 종료 코드, 확인 셋 결과, 운영에 선 시각(T).
    - P2 는 main 에도 epic root 에도 머지하지 않는다는 줄.
    - 배포 뒤 두 페이지 확인(TC-open-to-unlock-028·064): 운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms` 를 열어 찾은 자리를 지금 판 본문과 「이전 판」 접힘 안으로 나눠 세고, 접힘 안에서 찾은 것은 실패로 세지 않는다는 줄. 이 확인을 (4) 보다 먼저 끝낸다.
  - (5) 열어보기 코드 배포: 배포 커밋 H 는 epic root 가 main 에 머지된 뒤의 main 커밋이다(ADR-0003 2절, pipeline 3절. 2026-10-13 판의 "TASK-2~7·9 머지 sha 가 조상" 확인 줄은 epic root 머지 PR 번호와 그 머지 커밋이 H 의 조상인지 보는 줄로 바꾼다). H 확인: `git merge-base --is-ancestor R H` 종료 코드 0, `git diff --quiet P2 H -- <약관 파일 목록>` 종료 코드 0, 사전 키 비교는 (2) 의 메시지 사전 줄대로, 5 직전 운영 커밋이 P2. `git diff --quiet P2 H` 가 실패하면 E 뒤에 epic root 의 약관이 또 바뀐 것이므로 (2) 를 새 E 로 다시 내고 개정 약관 확인을 다시 한 뒤 (5) 로 간다는 줄. P2 가 아니면 그 커밋으로 첫째 확인을 다시 하고 두 페이지를 다시 확인한다.
  - 3.3 개정 약관 운영 배포 항목 근거 칸: 「이전 판」 접힘을 뺀 지금 판 본문으로 한 AC-open-to-unlock-020·041 확인(TC-open-to-unlock-028·064 서명 위치), R·E·P2 sha, 가져온 파일 목록, P2 로컬 게이트 결과, 배포 전 확인 셋 결과.
  - 3.4 열어보기 단계 운영 배포 항목 근거 칸: H sha 와 H 확인 결과(위 넷). 그 밖의 칸(D, 채우기 실행 시각과 바꾼 행 수, 새 코드가 선 시각, 판독 규칙 줄, 30분 안 체크 건수)은 2026-10-13 판 그대로다.
- 명시적 제외 (non-goals): 지침 대조 자체, 보강안 내용(PRD 5절), 운영 배포·스크립트 실행·가지 만들기(사람), payment-launch TASK-6 체크리스트, `measurements/ftc-guideline-review.md`(이 판에 바뀌지 않음), 코드.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 다섯 단계 순서와 다섯 항목의 칸·시각 규칙, 보류 규칙과 문의별 표, 동의 문구 판 판독 규칙 줄, D 재실행(D')·롤백·매달 대조 규칙, payment-launch 의 `tasks/TASK-6.md`·`measurements/` 기존 기록.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이 판 진입 웨이브. 이 task 는 이 판 진입 웨이브의 스텁·TC 를 쓰지 않지만 deps 는 그대로 둔다, INDEX N절)
- 외부 자원·결정: 약관 파일 목록의 최종 값은 TASK-7 PR 이 정한다. 이 task 가 먼저 머지되면 그 자리를 `context/TASK-0a.md` 4.3 목록과 "TASK-7 머지 때 맞춤" 표시로 두고, TASK-7 의 PR 이 그 칸을 고친다(그 PR 범위 밖이면 사람이 고친다). 상류 확인 요청 10 의 답이 P2 의 기존 약관 테스트 처리를 정하면 (2) 「만든 뒤 빌드」 줄을 그 답에 맞춘다.

## 4. 검증 기준

- [ ] V1 [static]: `deploy-checklist.md` 의 (2) 에 ADR-0003 2절 약관 배포 가지 2026-10-21 판 절차가 있다. 운영 배포 기록과 R 을 읽는 명령(또는 사람이 R 과 출처를 적는 칸), E 를 읽는 `git fetch origin` 과 `git rev-parse origin/epic/open-to-unlock` 줄과 E 조건(TASK-7 머지, TC-open-to-unlock-027·060~063 green), `git switch -c <가지 이름> R` 와 `git checkout E -- <약관 파일 목록>` 과 메시지에 E sha 를 적는 커밋 줄, 약관 파일 목록, 메시지 사전 해당 없음 줄과 그 확인 명령, P2 에서 CIC-0001 다섯 명령을 같은 순서로 돌리는 「만든 뒤 빌드」 줄과 깨질 때 멈추는 규칙, 배포 전 확인 셋, P2 를 main·epic root 에 머지하지 않는다는 줄, 두 페이지 확인을 지금 판 본문과 접힘 안으로 나눠 (4) 보다 먼저 끝낸다는 문장이 있다. `rg -n "cherry-pick" .planning/epics/open-to-unlock/deploy-checklist.md` 가 "쓰지 않는다" 를 적은 줄만 내고, `rg -n "<TASK-7 머지 sha>|R\.\.main" .planning/epics/open-to-unlock/deploy-checklist.md` 가 아무 줄도 내지 않는다.
- [ ] V2 [static]: (5) 에 H 가 epic root 가 main 에 머지된 뒤의 main 커밋이라는 줄과 그 확인 명령, H 확인 넷(`git merge-base --is-ancestor R H`, `git diff --quiet P2 H -- <약관 파일 목록>`, 사전 키 비교 해당 없음 또는 jq 비교, 5 직전 운영 커밋이 P2)과 `git diff --quiet P2 H` 실패 때 (2) 를 새 E 로 다시 내는 줄이 있다. 3.4 근거 칸에 H sha 와 H 확인 결과 칸이 있다.
- [ ] V3 [static]: 3.3 개정 약관 운영 배포 항목 근거 칸이 R·E·P2 sha, 가져온 파일 목록, P2 로컬 게이트 결과, 배포 전 확인 셋 결과 칸을 두고, 「이전 판」 접힘을 뺀 지금 판 본문으로 한 두 페이지의 AC-open-to-unlock-020·041 확인(TC-open-to-unlock-028·064 서명 위치)을 가리킨다. 2026-10-13 판의 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D, 새 코드가 선 시각은 D 와 채우기 실행 시각보다 뒤)과 보류 항목·판독 규칙 줄이 그대로 있다(`git diff origin/epic/open-to-unlock -- .planning/epics/open-to-unlock/deploy-checklist.md` 에서 지침 대조 완료·보강안 준비·약관 배포 뒤 열어보기 배포 전 환불 문의 세 항목과 운영 규칙 절의 지운 줄이 0).
- [ ] V4 [device]: device_manual TC-open-to-unlock-029·030·039·056·057 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 테스트 계획 2026-10-21 판의 TC-open-to-unlock-029 새 관측(E sha, 가져온 파일 목록에 테스트 파일과 약관 파일 밖 경로가 없음, P2 로컬 게이트 결과, 사전 약관 키 비교, H 확인 넷)과 TC-open-to-unlock-028·064 의 지금 판 본문·접힘 안 나눈 건수가 각각 어느 칸인지 적는다. 다섯 TC 의 서명은 사람이 한다(029·030·056·057 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6).
- [ ] V5 [static]: `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `.planning/epics/open-to-unlock/deploy-checklist.md` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-8.md` 안에만 있다. 체크리스트에 운영 자격 값(토큰·계정 id·비밀번호 꼴)이 없다(`rg -n -i "token|secret|password|account_id" .planning/epics/open-to-unlock/deploy-checklist.md` 가 자격 값을 담은 줄을 내지 않는다).

## N. Notes

- 각 항목의 sha·확인 시각·D·건수와 문의별 줄은 사람이 체크리스트를 실행하며 채운다. 이 task 는 칸과 규칙을 만든다.
- 코드 변경이 없어 CIC-0001 명령은 V 로 두지 않았다. PR 의 CIC-0001 필수 체크는 그대로 green 이어야 한다.
- 이 task 는 이 판 진입 웨이브(TASK-0a·0b)의 스텁·TC 를 쓰지 않는다. 그래도 deps 의 TASK-0b 를 걷지 않은 까닭: 2026-10-13 판에서 TASK-0b 를 두어 진입 웨이브 머지 뒤에 열리게 한 규칙(INDEX N절)을 이 판에도 같게 두고, 이 task 가 TASK-7 과 같은 약관 파일 목록을 쓰므로 TASK-7 과 같은 때 열리게 한다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-8-afd94e88daee`). PRD 의 REQ-open-to-unlock-027·028(AC-open-to-unlock-037~039)과 ADR-0003·0004 새 판으로 다시 열었다.
- 2026-10-21 재계획: 이 task 는 2026-10-13 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-8-47edafcff600-r1`). ADR-0003 2절이 Q-open-to-unlock-32 답으로 cherry-pick 배포 가지를 epic root 끝 E 의 약관 파일 경로 가져오기와 P2 로컬 게이트로 바꾸고, Q-open-to-unlock-31 답으로 개정 약관 확인을 지금 판 본문으로 좁혀 다시 열었다. 2026-10-13 판의 (2) 얹을 커밋·cherry-pick 줄과 "(5) 의 H 는 TASK-2~7·9 머지 main 커밋" 줄을 이 판으로 바꾸고 나머지 항목은 그대로 둔다. 상태를 todo 로 되돌렸다.
