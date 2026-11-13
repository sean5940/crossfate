<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-12
last-reviewed: 2026-11-12
status: draft
epic-key: e2-e3-54-23
task-id: TASK-8
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-8.md
  - .planning/epics/e2-e3-54-23/context/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 배포 체크리스트에 배포 전 확인 여섯과 배포·배포 뒤·해 경계·멈춤·롤백 항목을 두고 확정된 경계 상수와 골든 출처 커밋을 적는다

## 판정 요약

**CR/blocked 판정: 해당 없음. 이 task 는 진행할 수 있다.**

- 만드는 것: `.planning/epics/e2-e3-54-23/deploy-checklist.md` 한 문서. ADR-0028 6절 항목 열하나를 2절 표에 그 순서로 두고 칸은 상태·확인 시각·근거다. 꼴은 `.planning/epics/epic-20261102/deploy-checklist.md` 를 따랐다.
- 미리 채운 근거(「S4b 확인」 머리): 배포 전제 시험(실행 커밋·시각·통과 수·`TIMING_TYPE_COVERAGE` 기록 줄), 경계 상수 기록(`[0.2, 0.356]`·`0.5`, 문서 경로, 같은 커밋 `47da13c4`), 바꾸기 전 픽스처(merge-base `7734b7f6`, 골든 여섯의 `source_commit`, `selection-base.json` 의 `baseCommit` `3bb78658` 이 에픽 커밋), epic-20261102 체크리스트의 현재 상태. 상태 칸은 열하나 모두 `미확인` 이다.
- 지금 판정할 것: 없다. task·ADR 과 다르게 가는 결정이 없다.
- 남은 위험: 인수 시험을 돌린 코드 트리는 epic root 머리 `1ba3f8cc` 이고 이 PR 머리는 그 위에 `.planning` 문서 둘만 더한다(V4). 운영 배포 커밋의 확인은 운영자가 다시 적는다(V1 이 정한 대로).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 체크리스트 경로는 ADR-0028 6절 가정 경로 `.planning/epics/e2-e3-54-23/deploy-checklist.md` 다.
- A2: 문서 한 편이라 batch 하나로 메인 세션이 직접 썼다. 코드·시험 변경이 없어 impl-worker 에 넘길 판단이 없다.
- A3: 유형 키별 인원 표는 2절 근거 칸에 넣으면 칸이 너무 길어져 6절 표로 따로 두고 근거 칸이 그 절을 가리킨다. V2 정규식이 2절 항목 줄만 세도록 다른 표의 첫 칸에는 항목 이름을 쓰지 않았다.
- A4: ADR-0026 N절과 ADR-0027 N절 답은 Product 저장소에 있어 이 워커가 읽지 못한다. 확인 자리만 두고 운영자가 채운다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.planning/epics/e2-e3-54-23/deploy-checklist.md` | 추가 | 배포 체크리스트 | ADR-0028 6절 |
| `.planning/epics/e2-e3-54-23/impl/TASK-8.md` | 추가 | 이 문서 | - |

**손대지 말 것**: `.planning/epics/epic-20261102/deploy-checklist.md`(읽기만), 코드·시험, `pipeline.yaml`, Product 저장소.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 배포 체크리스트 | 위 두 경로 | V1 인수 시험 실행, V2·V3 검색, V4 diff 경로, 래퍼 전체 게이트 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `corepack pnpm test test/acceptance/e2-e3-54-23` | TC-033·034·035 통과, 기록 줄이 「배포 전제 시험」 근거에 「S4b 확인」 머리로 있음, 상태 `미확인` |
| V2 | 1 | static | 항목 열하나 정규식 세기 | 11 |
| V3 | 1 | static | `spec.ts` 값·merge-base·골든 머리 대조, `G-` 측정 ID 검색 | 값 같음, 0줄 |
| V4 | 1 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` | 위 두 경로뿐 |

## 5. 리스크·트레이드오프

- `corepack pnpm test test/acceptance/e2-e3-54-23` 는 vitest 경로 필터가 부분 문자열이라 `integration_test/acceptance/e2-e3-54-23` 도 함께 돈다. V1 이 적은 `integration_test/...` 명령만 돌린 실행(13파일 70건, 2026-11-12T10:59:48+09:00)도 통과했다. 체크리스트에는 두 경로를 다 담은 실행(20파일 99건)을 적었다. TC-006·007·012 가 `test/acceptance` 쪽에 있어서다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `corepack pnpm test test/acceptance/e2-e3-54-23 --reporter=verbose` 2026-11-12T11:00:05+09:00 코드 트리 `1ba3f8cc` 20파일 99건 통과. TC-033·034 통과, TC-035 세 건 통과, 기록 줄 `TIMING_TYPE_COVERAGE withGender=32 combined=32 withoutGender=31 missingWithoutGender=축적-축적-속전-심화-만기` 를 근거 칸에 옮김. 상태 `미확인`<br>V2 충족 · static Grep 으로 같은 정규식 11줄, 열하나 모두 네 칸(상태·확인 시각·근거)<br>V3 충족 · static `spec.ts` 의 `TIMING_BAND_CUTS.withGender` `[0.2, 0.356]`·`E2_E3_SCALE` `0.5` 와 문서 표지 블록 값이 체크리스트와 같음. merge-base `7734b7f6a19685e34d3bdad4f0d56bcdd0e89255` 와 골든 여섯 `source_commit` 같음. `G-[A-Z0-9]{4,}` 0줄<br>V4 충족 · static 두 경로뿐<br>래퍼 `GATE_VERIFY_RESULT=green checks=5` | 공용 심볼 변경 없음(문서만) | 돌리지 않음. 코드·시험 변경이 없다 | 테스트: 미작성 — 코드 변경이 없는 문서 task 다. 인수 시험은 실행만 했다<br>테스트 이름: 새 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 해당 없음 |

## N. Notes

- 성별을 지운 집단의 유형 키 수 31(빠진 키 하나)은 S3 표본 값과 같아 PO 알림 대상이 아니다. 배포를 막는 조건도 아니다(AC-e2-e3-54-23-029).
