<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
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

# TASK-8: 이 에픽의 열어보기 배포 체크리스트(배포 순서와 네 항목)와 지침 대조 기록 양식을 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-017(열어보기 단계 운영 배포는 개정 약관과 지침 대조가 갖춰졌을 때만), 018(지침 대조 기록), 019(미충족이면 보강안 준비까지 열어보기 단계 운영 배포 미룸). ADR-0003 2절의 배포 순서와 배포 체크리스트(6절 끝 꼴).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 체크리스트 하나를 위에서 아래로 따라가며 마이그레이션 0005 적용 → 약관 절만 담은 배포 → 지침 대조 완료·보강안 항목 확인 → 배포 시각 D 를 정해 채우기 → 곧바로 열어보기 코드 배포를 하고, 네 항목마다 상태·확인 시각·근거를 적는다. 지침 대조는 정해진 양식에 조항·요건별 판정·날짜로 남긴다. 대조 도구를 돌릴 때 넣을 D 를 이 문서에서 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 배포 체크리스트 `.planning/epics/open-to-unlock/deploy-checklist.md`(ADR-0003 2절·6절의 경로. S4a 가 payment-launch 배치를 보고 그대로 두기로 했다, `context/TASK-0a.md` 4절):
    - 배포 순서 다섯 단계를 이 순서로 적고 단계마다 실행 명령과 끝난 시각 칸을 둔다. (1) 운영 D1 에 마이그레이션 0005 적용(`apps/web` 의 `d1:remote`). (2) 약관 절만 담은 배포: 배포할 커밋은 TASK-7 머지 커밋 이상이고 TASK-2·TASK-4 머지 커밋보다 앞선 main 커밋이며 그 sha 를 적는다. (3) 지침 대조 완료와 보강안 준비 항목 확인. 둘 가운데 하나라도 확인됨(보강안은 해당 없음 포함)이 아니면 (4) 로 가지 않는다. (4) 운영자가 지금 시각을 D 로 정해 적고 `apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <D>` 실행. (5) 곧바로 TASK-2~6 이 모두 머지된 main 커밋을 배포하고 sha 와 운영에 선 시각을 적는다.
    - 네 항목(지침 대조 완료 | 대조 미충족 요건의 보강안 준비 | 개정 약관 운영 배포 | 열어보기 단계 운영 배포)마다 칸 셋: 상태(확인됨 | 해당 없음 | 미확인), 확인 시각(ISO 8601 + 오프셋), 근거. 항목별 규칙: 지침 대조 완료는 근거가 지침 대조 기록 위치와 대조 날짜이고 확인 시각이 D 보다 앞선다. 보강안 준비는 두 요건 충족이면 해당 없음, 미충족이면 근거가 그 요건을 메우는 CR·새 에픽이고 확인 시각이 D 보다 앞서며 확인됨이 아니면 열어보기 단계 운영 배포 항목도 확인됨이 될 수 없다. 개정 약관 운영 배포는 근거가 (2) 의 배포 sha 와 AC-open-to-unlock-020 확인(운영 환불 정책 페이지의 절과 세 문장)이고 확인 시각이 D 보다 늦지 않다. 열어보기 단계 운영 배포는 근거 칸에 D, (4) 의 바꾼 행 수, (5) 가 운영에 선 시각, `paid_at` 이 D 와 그 시각 사이이고 `opened_at` 이 빈 행 수(읽기 전용 조회 명령을 함께 적는다)를 둔다.
    - 운영 규칙: (5) 가 실패하거나 미뤄지면 (4) 를 새 D' 로 다시 실행하고 체크리스트의 D 를 D' 로 고친다. 롤백은 (2) 만 되돌리고 칸은 지우지 않으며 (5) 뒤에는 롤백하지 않고 앞으로 고친다. (4) 가 채운 열람 시각은 지우지 않는다. 매달 대조 도구(`unopened-rate`·`refunded-after-open`)에는 이 문서에 마지막으로 적은 D 를 넣고 출력 첫 줄의 D 가 같은지 적는다. 환불 스크립트 새 판(TASK-5)은 (1) 뒤에만 `--remote` 로 쓴다.
  - 지침 대조 기록 양식 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md`(payment-launch 가 운영 기록을 `measurements/` 에 둔 배치를 따른다): 대조한 공정위 디지털 콘텐츠 청약철회 지침 조항, 고지 요건 판정(충족 | 미충족)과 근거(안내 문구·약관 문장 위치), 시험 사용 요건 판정(충족 | 미충족)과 근거(열기 전 목차 공개), 대조 날짜, 대조한 사람 칸. 판정 칸은 비워 둔다.
- 명시적 제외 (non-goals): 지침 대조 자체(운영자가 한다), 보강안의 내용(PRD 5절), 운영 배포·스크립트 실행, payment-launch TASK-6 체크리스트(이미 done 이고 ADR-0003 2절이 고치지 않기로 했다), 코드.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): payment-launch 의 `tasks/TASK-6.md`·`measurements/` 기존 기록.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 두 파일은 `.planning/epics/open-to-unlock/` 아래 task·context 밖 경로다. Product `pipeline.yaml` 의 엔지니어 소스 쓰기 범위가 이 경로를 담지 않으면 S4b 검증이 `scope_violation` 으로 막는다. 그때는 이 task 를 blocked 로 두고 사람이 범위 줄을 고치거나 두 파일을 직접 커밋한다(INDEX N절).

## 4. 검증 기준

- [ ] V1 [static]: `deploy-checklist.md` 에 배포 순서 다섯 단계가 (1) 마이그레이션 0005 → (2) 약관 절만 담은 배포 → (3) 지침 대조·보강안 확인 → (4) D 를 정해 `apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <D>` → (5) 열어보기 코드 배포 순서로 있고, (2) 의 배포 커밋 조건(TASK-7 머지 커밋 이상, TASK-2·TASK-4 머지 커밋 앞)과 (3) 에서 멈추는 조건과 (5) 의 커밋 조건(TASK-2~6 머지 뒤)이 문장으로 있다.
- [ ] V2 [static]: 네 항목(지침 대조 완료, 대조 미충족 요건의 보강안 준비, 개정 약관 운영 배포, 열어보기 단계 운영 배포)마다 상태(`확인됨 | 해당 없음 | 미확인`)·확인 시각(ISO 8601 + 오프셋)·근거 칸이 있고, 항목별 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D)과 "보강안 준비가 확인됨·해당 없음이 아니면 열어보기 단계 운영 배포를 확인됨으로 적지 않는다" 는 문장이 있다. 열어보기 단계 운영 배포 근거 칸에 D·바꾼 행 수·새 코드가 선 시각·그 사이 채워지지 않은 행 수 네 칸과 그 수를 세는 읽기 전용 조회 명령이 있다.
- [ ] V3 [static]: 운영 규칙에 D' 재실행과 체크리스트 D 고치기, 롤백 규칙((2) 만 되돌림, (5) 뒤 롤백 없음, 채운 열람 시각 유지), 매달 대조 도구에 마지막 D 를 넣고 출력 첫 줄과 견주기, 환불 스크립트 새 판은 (1) 뒤에만 `--remote` 로 쓰기가 있다(ADR-0003 2절 운영 항목·3절 리스크).
- [ ] V4 [static]: `measurements/ftc-guideline-review.md` 에 조항, 고지 요건 판정, 시험 사용 요건 판정(각 `충족 | 미충족`), 요건별 근거, 대조 날짜, 대조한 사람 칸이 있고 판정·날짜 칸이 비어 있다. 체크리스트의 지침 대조 완료 항목 근거 칸이 이 파일 경로를 가리킨다.
- [ ] V5 [device]: device_manual TC-open-to-unlock-029·030·039 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 세 TC 의 서명은 사람이 한다(029·030 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6).
- [ ] V6 [static]: `git diff --name-only main` 이 `.planning/epics/open-to-unlock/deploy-checklist.md` 와 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 둘만 담는다.

## N. Notes

- 각 항목의 확인 시각과 D(AC-open-to-unlock-021·029)와 대조 날짜(AC-open-to-unlock-022)는 사람이 체크리스트를 실행하며 채운다. 이 task 는 칸과 규칙을 만든다.
- 코드 변경이 없어 CIC-0001 명령은 V 로 두지 않았다. PR 의 CIC-0001 필수 체크는 그대로 green 이어야 한다.
- 2026-10-12 재계획: PRD 2026-10-11 결정과 ADR-0003 새 판이 운영 첫 실결제(payment-launch TASK-6, 2026-10-11 끝남)를 기준점에서 빼고 이 에픽의 배포 체크리스트를 따로 두게 해, 이전 판의 "payment-launch TASK-6.md 에 네 항목 더하기" 를 걷고 이 에픽 경로의 두 파일로 다시 썼다.
