<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: draft
epic-key: epic-20261102
task-id: TASK-8
input-docs:
  - .planning/epics/epic-20261102/tasks/TASK-8.md
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-8.md
  - .planning/epics/epic-20261102/context/TASK-0d.md
  - .planning/epics/global-launch/deploy-checklist.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 배포 체크리스트에 배포 전 확인 여섯·운영 배포 D·배포 뒤 확인·환불 다툼 문의 주간 기록·접힘 되돌림 F·판정 기간 끝 합계 항목을 두고 접힘 되돌림 커밋 둘을 적는다

## 판정 요약

- 만드는 것: `.planning/epics/epic-20261102/deploy-checklist.md` 한 파일입니다. 앞 에픽(global-launch) 체크리스트 꼴을 따라 쓰는 법·항목 표(ADR-0025 6절 순서 열하나, 모두 미확인)·배포 순서·배포 전 확인·배포 뒤 확인·주간 기록 표·합계 표·접힘 되돌림·롤백 절을 둡니다. 코드는 바꾸지 않습니다. 문서 하나라 batch 하나입니다.
- 지금 판정할 것:
  1. 시험 고침 커밋이 둘입니다. task 는 「TASK-0b 의 open-to-unlock 시험 고침 커밋」 sha 하나를 기대했습니다. TASK-0b PR #337 안에는 고침 커밋 `c09b7146` 과 그 커밋이 지운 TC-053 시험 이름 공백을 되살린 `c2c54795` 가 있고 둘 다 같은 파일을 고칩니다. `c09b7146` 만 revert 하면 이름 고침이 남아 053 이름만 바뀐 채로 남거나 revert 가 충돌합니다. 그래서 고침 커밋은 `c09b7146` 로 적고 `c2c54795` 를 함께 revert 하라고 적었습니다(`c2c54795` 본문도 같은 말을 합니다).
  2. 되돌림 충돌 경고를 더했습니다. TASK-4 머지 뒤 결제 화면 이벤트 변경(PR #345)이 `CheckoutPayFlow.tsx`·`SaleCheckoutForm.tsx` 를 다시 고쳐 `e6043002` revert 가 충돌할 수 있습니다. ADR 은 「메인·시작 표시·GA4 는 그대로 둔다」 고 했으므로 충돌하면 이벤트 줄은 남기라고 적었습니다. revert 를 실제로 돌려 보지는 않았습니다(무인 워커는 revert 를 쓰지 않습니다).
  3. 개정 시행일 줄은 항목 표에 열두째 줄로 두지 않고 4절 7 과 `운영 배포(D)` 근거 칸에 두었습니다. ADR-0025 6절의 항목은 열하나이고 V1 이 열하나를 셉니다.
- 남은 위험: V3 `[device]` 는 판정 기간 끝 뒤 서명이라 이 task 에서 잴 수 없습니다. PR 본문에 TC-028 관측 결과와 칸의 대응표만 둡니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | | |

## 1. 가정·전제

- A1: worktree base 는 `2ca1705d`(그때 epic root)입니다. 자를 때 TASK-7 PR #348 이 열려 있었고 곧 epic root(`285f2273`)에 머지됐습니다. 브랜치를 새 epic root 로 옮기는 명령(`reset --hard`·`merge --ff-only`·`rebase`)은 무인 워커에서 막혀 있습니다. 이 task 는 문서 하나만 더하고 TASK-7 코드를 import 하지 않으므로 옛 base 위에 커밋합니다. `2ca1705d` 는 새 epic root 의 조상이라 PR diff 와 V4 의 세 점 diff 에는 이 task 파일만 나옵니다. 개정 시행일 상수 자리는 `git show 285f2273:apps/web/lib/analytics/settings.ts` 로 읽었습니다.
- A2: 운영 배포 기록에서 D 를 읽는 곳은 Cloudflare Workers 배포 목록, 문의 창구는 이메일·문의 양식으로 둡니다(ADR-0025 N절 가정, ADR-0020 과 같음).
- A3: 주간 기록의 한 주는 D 의 날짜(KST)부터 7일로 잡고 판정 기간 56일에 맞춰 8줄을 미리 둡니다. 연장(112일)이면 운영자가 줄을 더합니다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `.planning/epics/epic-20261102/deploy-checklist.md` | 새 파일 |
| `.planning/epics/epic-20261102/impl/TASK-8.md` | 이 문서 |

## 3. Commit 로드맵

| batch | 커밋 | 내용 |
|---|---|---|
| 1 | `docs: epic-20261102 배포 체크리스트를 둔다` | 체크리스트와 구현 문서 |

## 4. 검증 매핑

| V | 방법 |
|---|---|
| V1 | `grep -nE` 로 V1 정규식 줄 수 11, 각 줄 상태 칸 `미확인` |
| V2 | 8절과 `접힘 되돌림(F)` 근거의 sha 를 `git cat-file -t` 로 확인. `G-[A-Z0-9]{4,}` 0줄 |
| V3 | PR 본문에 TC-028 관측 결과 문장과 체크리스트 칸 대응표 |
| V4 | `git diff --name-only origin/epic/epic-20261102...HEAD` 가 두 파일만 낸다 |
| 게이트 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102` |

## 5. 리스크·트레이드오프

- 되돌림 명령을 미리 돌려 보지 않았습니다. 충돌 가능 파일 둘을 문서에 적어 운영자가 그날 안에 판단하게 했습니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static `grep -nE` 11줄(21~31행), 모두 `미확인`<br>V2 충족 · static `git cat-file -t` 가 `e6043002`·`c09b7146`·`c2c54795` 모두 `commit`. `G-[A-Z0-9]{4,}` 0건<br>V3 준비 · device 대응표는 PR 본문. 서명은 판정 기간 끝 뒤<br>V4 충족 · static `git diff --name-only origin/epic/epic-20261102...HEAD` 가 이 두 파일만 냄<br>게이트 · `gate_verify.sh --base origin/epic/epic-20261102` GATE_VERIFY_RESULT=green checks=5 sha=10b998dc | skip: 코드 심볼을 바꾸지 않음 | 해당 없음: 문서만 바꿈 | 테스트: 새로 쓴 테스트 없음(문서 task, V 가 모두 static·device) |

## N. Notes

- TC-028 대응(PR 본문과 같은 내용): 「빈 주 없이 주마다 줄·각 줄 수」 → 6절 표(1~8주, 빈 주도 `0`). 「D·끝 날짜·합계, 합계 = 주별 수의 합 = 0」 → 7절 표의 시작 D·끝 날짜·주별 수의 합·합계. 「F 해당 없음」 → 2절 `접힘 되돌림(F)` 상태와 7절 접힘 되돌림 여부. 「애매한 문의 셈 여부」 → 6절 요지·셈에 넣음 칸.
