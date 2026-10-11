<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-10
status: todo
epic-key: open-to-unlock
task-id: TASK-8
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-open-to-unlock-017, REQ-open-to-unlock-018, REQ-open-to-unlock-019]
tested-by: [TC-open-to-unlock-029, TC-open-to-unlock-030, TC-open-to-unlock-039]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-6.md
supersedes: null
superseded-by: null
---

# TASK-8: 운영 첫 실결제 체크리스트에 열어보기 배포·개정 약관·지침 대조·보강안 네 항목을 더하고 지침 대조 기록 양식을 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-017(첫 실결제는 열어보기 단계와 개정 약관이 운영에 있을 때만), 018(지침 대조 기록), 019(미충족이면 보강안 운영 배포까지 실결제 보류). ADR-0003 2절의 TASK-6 체크리스트 네 항목과 배포 순서.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 payment-launch TASK-6 체크리스트를 따라가며 열어보기 단계 배포(마이그레이션 → 코드 배포 → 채우기), 개정 약관 배포, 지침 대조 완료, 대조 미충족 요건의 보강안 배포(또는 해당 없음)를 확인 시각과 함께 적은 뒤에만 첫 실결제를 연다. 지침 대조는 정해진 양식에 조항·요건별 판정·날짜로 남긴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `.planning/epics/payment-launch/tasks/TASK-6.md` 2절 사람 게이트 체크리스트에 네 항목을 더한다. 항목마다 `확인 시각:` 칸과 확인 근거를 둔다. (1) 열어보기 단계 운영 배포: ADR-0003 2절 순서(마이그레이션 0005 적용 → 코드 배포 → 새 코드가 선 시각으로 `apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <시각>` 실행)와 롤백 규칙, 근거는 채우기 스크립트가 출력한 바꾼 행 수. (2) 개정 약관 운영 배포: AC-open-to-unlock-020 확인(운영 환불 정책 페이지의 절과 세 문장). (3) 지침 대조 완료: 대조 기록 위치와 대조 날짜. (4) 대조 미충족 요건의 보강안 운영 배포: 미충족 요건마다 보강안(CR·새 에픽)과 그 운영 배포 확인, 두 요건 모두 충족이면 `해당 없음`. 네 항목의 확인 시각이 모두 첫 실결제 시각보다 앞서야 실결제를 연다는 규칙을 적는다.
  - 지침 대조 기록 양식 `.planning/epics/payment-launch/measurements/` 아래 새 파일(TASK-6 이 측정 기록을 두는 곳): 대조한 공정위 디지털 콘텐츠 청약철회 지침 조항, 고지 요건 판정(충족·미충족)과 근거(안내 문구·약관 문장 위치), 시험 사용 요건 판정과 근거(열기 전 목차 공개), 대조 날짜, 대조한 사람 칸. 판정 칸은 비워 둔다.
- 명시적 제외 (non-goals): 지침 대조 자체(운영자가 한다), 보강안의 내용(PRD 5절), 운영 배포·실결제 실행, 체크리스트의 기존 1~9번 항목 문장 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): payment-launch TASK-6 의 기존 항목·V1~V5·`status: blocked`(사람 게이트), 2026-10-10 진행 기록.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: payment-launch TASK-6.md 는 다른 에픽의 task 파일이고 `templates/_conventions.md` 6절이 task 본문을 박제로 둔다. 이 task 의 PR 이 그 본문에 항목을 더하는 것은 ADR-0003 2절이 정한 일이며 사람이 PR 리뷰에서 승인한다. 승인되지 않으면 이 task 를 blocked 로 두고 상류로 돌린다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff main -- .planning/epics/payment-launch/tasks/TASK-6.md` 가 2절 체크리스트에 네 항목을 더하기만 하고(삭제·기존 줄 수정 0), 네 항목 각각에 `확인 시각:` 칸과 확인 근거(바꾼 행 수, 환불 정책 페이지 확인, 대조 기록 위치와 날짜, 미충족 요건별 보강안 배포 또는 `해당 없음`)가 있으며, "네 항목의 확인 시각이 모두 운영 첫 실결제 시각보다 앞서야 결제를 연다" 는 문장이 있다.
- [ ] V2 [static]: 첫 항목이 배포 순서를 마이그레이션 0005 적용 → 코드 배포 → `apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <새 코드가 선 시각>` 로 적고, 배포 시각이 마이그레이션 실행 시각이 아니라는 것과 운영 첫 실결제 뒤에는 롤백하지 않고 앞으로 고친다는 롤백 규칙을 담는다(ADR-0003 2절).
- [ ] V3 [static]: 지침 대조 기록 양식 파일에 조항, 고지 요건 판정, 시험 사용 요건 판정(각 `충족 | 미충족`), 요건별 근거, 대조 날짜, 대조한 사람 칸이 있고 판정 칸이 비어 있다.
- [ ] V4 [device]: device_manual TC-open-to-unlock-029·030·039 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 세 TC 의 서명은 운영 첫 실결제 시점에 사람이 한다(테스트 계획 N절 6).
- [ ] V5 [static]: `git diff --name-only main` 이 `.planning/epics/payment-launch/tasks/TASK-6.md` 와 `.planning/epics/payment-launch/measurements/` 아래 새 파일만 담는다.

## N. Notes

- 운영 첫 실결제 시각보다 앞선 확인 시각 기록(AC-open-to-unlock-021)과 대조 날짜(AC-open-to-unlock-022)는 사람이 체크리스트를 실행하며 채운다. 이 task 는 칸과 규칙을 만든다.
- 코드 변경이 없어 CIC-0001 명령은 V 로 두지 않았다. PR 의 CIC-0001 필수 체크는 그대로 green 이어야 한다.
