<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-22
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
evidence: verify-open-to-unlock-TASK-8-edf9c3b3f5ef-r1
---

# TASK-8: 배포 체크리스트 (2)·(5) 의 약관 파일 목록을 별도 파일 둘로 좁히고 jq 단계를 걷어 배포 전 확인 (3)·H 확인을 파일 이름·약관 파일 비교만으로 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-017·019(열어보기 단계 운영 배포는 개정 약관과 지침 대조·보강안이 갖춰졌을 때만), 018(지침 대조 기록), 027(약관 배포 뒤·열어보기 배포 전 문의 보류), 028(동의 문구 판). ADR-0003 2절 2026-10-22 판의 약관 배포 가지(Q-open-to-unlock-36 답 "별도 파일 둘": 열어보기 약관 문구는 `KR.ko.json` 옆 별도 파일 둘이고 파일째 가져온다, `KR.ko.json` 은 가져오지도 고치지도 않는다, jq 단계가 없다, 확인 (3) 은 파일 이름만 견주고 `KR.ko.json`·다른 판 파일·메시지 사전이 나오면 실패, H 확인은 별도 파일 둘을 포함한 약관 파일의 `git diff --quiet P2 H`)와 개정 약관 확인 범위(Q-open-to-unlock-34·35 답: 한국 약관 판 KR.ko 페이지만), 6절 끝 체크리스트 칸(`context/TASK-0a.md` 2.3·3.3·4.5). 2026-10-21 판 범위(경로 가져오기, P2 로컬 게이트, 지금 판 본문 확인, H 가 epic root 머지 뒤 main)는 epic root 의 `deploy-checklist.md` 에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 체크리스트의 약관 파일 목록대로 E 에서 별도 파일 둘을 포함한 약관 파일만 가져와 P2 를 만들고, JSON 도구 없이 `git diff --name-only R P2` 하나로 `KR.ko.json`·다른 나라 약관 판 파일이 실리지 않았는지 확인한다. R 의 `KR.ko.json` 에 있는 운영 변경은 되돌려지지 않는다. 두 페이지 확인은 한국 약관 판(`ko`) 페이지만 연다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.planning/epics/open-to-unlock/deploy-checklist.md`(원격 epic root 판에서 시작한다).
  - (2) 「약관 파일 목록」(지금 95~117행): `apps/web/i18n/legal/*.json` 줄과 경로 인자의 `'apps/web/i18n/legal/*.json'` 을 `apps/web/i18n/legal/open-step-terms.json`·`apps/web/i18n/legal/open-step-legal.json` 두 경로로 바꾼다. `apps/web/lib/legal.ts` 줄은 "들지 않는다(약관 밖 모듈)" 로 바꾼다(`context/TASK-0a.md` 4.5, TASK-7 2절). `apps/web/i18n/legal/KR.ko.json`·다른 나라 약관 판 파일(`apps/web/i18n/legal/<국가>.<언어>.json`, KR.ko 밖)·메시지 사전·테스트 파일은 넣지 않는다는 줄과 그 까닭(`KR.ko.json` 을 파일째 실으면 R 의 운영 변경이 되돌려진다, ADR-0003 4절 J; 다른 판은 이 에픽이 바꾸지 않는다, Q-open-to-unlock-34)을 적는다. "TASK-7 머지 때 맞춤" 표시는 둔다.
  - (2) 「메시지 사전」 소절(지금 134~154행): jq 갈기·jq 비교와 `jq --version` 줄을 걷는다. 대신 "열어보기 약관 문구는 별도 파일 둘에 있어 파일째 가져온다. `KR.ko.json`·다른 판 파일·메시지 사전 `apps/web/messages/<locale>.json` 은 가져오지도 고치지도 않는다. 키를 가르는 JSON 도구 단계가 없다" 는 줄로 둔다(ADR-0003 2절 얹는 법). 소절 이름은 「`KR.ko.json`·다른 판·메시지 사전」 처럼 바꿔도 된다.
  - (2) 배포 전 확인 3(지금 184행): `git diff --name-only R P2` 가 약관 파일 목록 안의 경로만 내고, `apps/web/i18n/legal/KR.ko.json`, 다른 나라 약관 판 파일, 메시지 사전이 하나라도 나오면 실패라는 문장으로 바꾼다. 메시지 사전 키 비교 문장을 걷는다. 확인은 파일 이름만 견준다.
  - (5) H 확인(지금 266~272행): 둘째 줄(`git diff --quiet P2 H -- <약관 파일 경로>`)에 "별도 파일 둘을 포함한 약관 파일. `KR.ko.json` 은 약관 파일이 아니라 H 에서 운영 변경으로 바뀔 수 있다" 를 더하고, 넷째 줄(메시지 사전 jq 비교)을 걷는다. 남는 H 확인은 셋(`git merge-base --is-ancestor R H`, `git diff --quiet P2 H -- <약관 파일 경로>`, 5 직전 운영 커밋이 P2)이다.
  - 3.3 근거 칸: `근거 5`(가져온 파일 목록) 설명에 "별도 파일 둘이 있고 `KR.ko.json`·다른 판 파일이 없는가" 를 더하고, `근거 10`(확인 3) 설명에 "`KR.ko.json`·다른 판 파일·메시지 사전이 없는가" 를 더한다. `근거 16`(메시지 사전 확인)은 걷거나 "해당 없음(Q-open-to-unlock-36, JSON 도구 단계 없음)" 으로 고정한다. 3.4 의 `근거 12`(H 확인 4 메시지 사전)도 같다. 근거 번호를 다시 매기면 체크리스트 안의 번호 참조를 모두 맞춘다.
  - 두 페이지 확인 줄((2) 끝, TC-open-to-unlock-028·064)과 (5) 뒤 재확인 줄에 "한국 약관 판(KR.ko) 페이지(`ko`)만 열고 다른 나라·언어 판 페이지는 보지 않는다(Q-open-to-unlock-35)" 를 더한다.
- 명시적 제외 (non-goals): 지침 대조 자체, 보강안 내용(PRD 5절), 운영 배포·스크립트 실행·가지 만들기(사람), payment-launch TASK-6 체크리스트, `measurements/ftc-guideline-review.md`(이 판에 바뀌지 않음), 코드, 약관 파일(TASK-7).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 다섯 단계 순서와 다섯 항목의 칸·시각 규칙, R·E 를 읽는 명령, `git checkout E --` 경로 가져오기와 cherry-pick 금지 줄, P2 로컬 게이트 다섯 명령과 깨질 때 멈추는 규칙, 배포 전 확인 1·2, H 가 epic root 머지 뒤 main 이라는 줄, `git diff --quiet P2 H` 실패 때 (2) 를 새 E 로 다시 내는 줄, 보류 규칙과 문의별 표, 동의 문구 판 판독 규칙 줄, D 재실행(D')·롤백·매달 대조 규칙, payment-launch 의 `tasks/TASK-6.md`·`measurements/` 기존 기록.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이 판 진입 웨이브. 이 task 는 이 판 진입 웨이브의 스텁·TC 를 쓰지 않지만 deps 는 그대로 둔다, INDEX N절)
- 외부 자원·결정: 약관 파일 목록의 최종 값은 TASK-7 PR 이 정한다. 이 task 가 먼저 머지되면 그 자리를 `context/TASK-0a.md` 4.5 목록과 "TASK-7 머지 때 맞춤" 표시로 두고, TASK-7 PR 본문의 목록이 다르면 재계획으로 이 task 를 다시 연다. 상류 확인 요청 10 의 답이 P2 의 기존 약관 테스트 처리를 정하면 (2) 「만든 뒤 빌드」 줄을 그 답에 맞춘다.

## 4. 검증 기준

- [ ] V1 [static]: `deploy-checklist.md` 의 (2) 「약관 파일 목록」 이 `context/TASK-0a.md` 4.5 의 아홉 경로(`page.tsx`, `PreviousVersions.tsx`, `components/open-step/` 다섯, `apps/web/i18n/legal/open-step-terms.json`, `apps/web/i18n/legal/open-step-legal.json`)와 같고, 경로 인자 줄도 같은 아홉 경로다. `rg -n "i18n/legal/\*\.json|i18n/legal/\*" .planning/epics/open-to-unlock/deploy-checklist.md` 가 아무 줄도 내지 않는다. `KR.ko.json`·다른 나라 약관 판 파일·메시지 사전·테스트 파일을 넣지 않는다는 줄과 그 까닭이 있다.
- [ ] V2 [static]: `rg -n "jq" .planning/epics/open-to-unlock/deploy-checklist.md` 가 "JSON 도구 단계가 없다"·"jq 단계가 없다" 를 적은 줄 밖의 줄을 내지 않는다. 배포 전 확인 3 이 `git diff --name-only R P2` 에 `KR.ko.json`·다른 나라 약관 판 파일·메시지 사전이 하나라도 나오면 실패라고 적는다. (5) H 확인이 셋(`git merge-base --is-ancestor R H`, 별도 파일 둘을 포함한 약관 파일 `git diff --quiet P2 H -- <약관 파일 경로>`, 5 직전 운영 커밋이 P2)이고 `KR.ko.json` 이 약관 파일에 들지 않는다는 줄이 있다.
- [ ] V3 [static]: 3.3·3.4 근거 칸이 V1·V2 와 맞는다(`근거 5`·`근거 10` 설명에 별도 파일 둘·`KR.ko.json`·다른 판 조건, 메시지 사전 jq 칸 없음 또는 해당 없음 고정). 근거 번호 참조가 모두 실제 칸을 가리킨다(`rg -o "근거 [0-9]+" .planning/epics/open-to-unlock/deploy-checklist.md | sort -u` 와 표의 칸 번호 목록을 PR 본문에 나란히 적는다). 2026-10-21 판의 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D, 새 코드가 선 시각은 D 와 채우기 실행 시각보다 뒤)과 보류 항목·판독 규칙 줄이 그대로 있다(`git diff origin/epic/open-to-unlock -- .planning/epics/open-to-unlock/deploy-checklist.md` 에서 지침 대조 완료·보강안 준비·약관 배포 뒤 열어보기 배포 전 환불 문의 세 항목과 운영 규칙 절의 지운 줄이 0).
- [ ] V4 [device]: device_manual TC-open-to-unlock-029·030·039·056·057 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 테스트 계획 새 판(N절 25·27)의 TC-open-to-unlock-029 관측(확인 (3) 에 `KR.ko.json`·다른 판 파일·메시지 사전이 없음, 가져온 파일 목록에 별도 파일 둘이 있고 `KR.ko.json`·다른 판 파일이 없음, jq 같은 JSON 도구 단계가 없음, H 확인 셋, H 확인 약관 파일에 `KR.ko.json` 없음)과 TC-open-to-unlock-028·064 의 KR.ko 판 페이지만 연다는 줄이 각각 어느 칸·줄인지 적는다. 다섯 TC 의 서명은 사람이 한다(029·030·056·057 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6).
- [ ] V5 [static]: `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `.planning/epics/open-to-unlock/deploy-checklist.md` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-8.md` 안에만 있고, 세션이 Product 저장소에 쓴 파일이 0개다. 체크리스트에 운영 자격 값(토큰·계정 id·비밀번호 꼴)이 없다(`rg -n -i "token|secret|password|account_id" .planning/epics/open-to-unlock/deploy-checklist.md` 가 자격 값을 담은 줄을 내지 않는다).

## N. Notes

- 각 항목의 sha·확인 시각·D·건수와 문의별 줄은 사람이 체크리스트를 실행하며 채운다. 이 task 는 칸과 규칙을 만든다.
- 코드 변경이 없어 CIC-0001 명령은 V 로 두지 않았다. PR 의 CIC-0001 필수 체크는 그대로 green 이어야 한다.
- 이 task 는 이 판 진입 웨이브(TASK-0a·0b)의 스텁·TC 를 쓰지 않는다. 그래도 deps 의 TASK-0b 를 걷지 않은 까닭: 2026-10-13 판에서 TASK-0b 를 두어 진입 웨이브 머지 뒤에 열리게 한 규칙(INDEX N절)을 이 판에도 같게 두고, 이 task 가 TASK-7 과 같은 약관 파일 목록을 쓰므로 TASK-7 과 같은 때 열리게 한다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-8-afd94e88daee`). PRD 의 REQ-open-to-unlock-027·028(AC-open-to-unlock-037~039)과 ADR-0003·0004 새 판으로 다시 열었다.
- 2026-10-21 재계획: 이 task 는 2026-10-13 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-8-47edafcff600-r1`). ADR-0003 2절이 Q-open-to-unlock-32 답으로 cherry-pick 배포 가지를 경로 가져오기와 P2 로컬 게이트로 바꾸고, Q-open-to-unlock-31 답으로 개정 약관 확인을 지금 판 본문으로 좁혀 다시 열었다.
- 2026-10-22(Q-open-to-unlock-34·35·36) 재계획: 이 task 는 2026-10-21 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-8-4c3586849c2d-r1`). ADR-0003 새 판(sha256 `2c8ebb6c…`)이 약관 파일을 별도 파일 둘로 정하고 `KR.ko.json` 을 약관 파일에서 빼며 jq 단계를 걷고 확인 (3) 에 `KR.ko.json`·다른 판 파일 실패 조건을 더해 다시 열었다. 지금 체크리스트의 `apps/web/i18n/legal/*.json` 은 `KR.ko.json` 과 다른 판 열한 파일을 담아 새 확인 (3) 과 맞서고, 운영자가 그 목록대로 가져오면 R 의 `KR.ko.json` 운영 변경이 되돌려진다. 2026-10-21 판의 나머지 항목은 그대로 둔다. 2026-10-22(Q-open-to-unlock-33) 판에서는 다시 열지 않았다(INDEX N절). 상태를 todo 로 되돌렸다.
