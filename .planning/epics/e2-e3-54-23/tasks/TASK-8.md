<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: e2-e3-54-23
task-id: TASK-8
deps: [TASK-0m, TASK-11, TASK-7]
kind: impl
owner_function: engineer
risk: medium
tested-by: [TC-e2-e3-54-23-033, TC-e2-e3-54-23-034, TC-e2-e3-54-23-035]
derived: true
derived-reason: ADR-0028 2·6절의 배포 체크리스트. 배포 전제 시험(NFR-e2-e3-54-23-01·02)의 결과와 경계 상수·운영 확인을 배포 앞에 한 문서로 묶는 운영 산출물이라 REQ 가 없다
decided-by: [ADR-0028]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-8.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-8-d4b1149ae27e
---

# TASK-8: 배포 체크리스트에 배포 전 확인 여섯·운영 배포 D·배포 뒤 확인·해 경계 확인·판정 기간 멈춤 H·롤백 항목을 두고 이 에픽에서 확정된 경계 상수·골든 출처 커밋을 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0028 2절(배포 전 확인·배포·배포 뒤 확인·해 경계 확인·판정 기간 멈춤·롤백)과 6절(배포 체크리스트 꼴)(원문 사본 `context/TASK-8.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 체크리스트 하나를 따라 배포 전제 시험 green·경계 상수·epic-20261102 운영 열림·GA4 속성·지난 4주 조회 수·바꾸기 전 픽스처를 확인한 뒤 한 번 배포하고, D·배포 뒤 확인·해 경계 확인·멈춤 H·롤백을 같은 문서에 적는다. S6 는 열리지 않는다(release.json `target` none).

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.planning/epics/e2-e3-54-23/deploy-checklist.md`(ADR-0028 6절 경로 가정. epic-20261102 의 `.planning/epics/epic-20261102/deploy-checklist.md` 와 같은 꼴).
  - 항목 열하나(ADR-0028 6절 순서): 배포 전제 시험 | 경계 상수 기록 | epic-20261102 운영 열림 | GA4 속성 설정 | 지난 4주 결과 페이지 조회 수 | 바꾸기 전 픽스처 | 운영 배포(D) | 배포 뒤 확인 | 해 경계 확인 | 판정 기간 멈춤(H) | 롤백. 칸은 상태(확인됨·해당 없음·미확인), 확인 시각(ISO 8601 + 오프셋), 근거. 항목마다 근거에 적을 것을 ADR-0028 6절 그대로 옮긴다.
  - 「배포 전제 시험」 근거 칸에는 ADR-0028 6절 새 판대로 성별을 넣은 집단과 합친 표본의 유형 키 수(각 32)를 막는 조건으로, 성별을 지운 집단의 유형 키 수와 나오지 않은 유형 키를 「기록만, 배포 기준 아님」 으로 나눠 적을 자리를 둔다. 그 값은 TC-e2-e3-54-23-034 가 내는 기록 줄 `TIMING_TYPE_COVERAGE withGender=<n> combined=<n> withoutGender=<n> missingWithoutGender=<…>` 에서 옮긴다. 성별을 지운 집단 수가 S3 표본 값(31, 빠진 키 하나)보다 줄었으면 PO 에게 알린다고 적는다.
  - 이 task 가 미리 채우는 근거: 경계 상수 기록(TASK-11 PR 의 `TIMING_BAND_CUTS.withGender`·`E2_E3_SCALE` 값, 유형 키별 인원 표, `TIMING_SPEC_DOC_PATH` 와 표지 블록이 `TIMING_AXIS_SPEC` 과 같은 커밋), 바꾸기 전 픽스처(epic root 가 갈라진 main 커밋, 골든 파일별 `source_commit`, `selection-base.json` 의 `baseCommit` 이 이 에픽 커밋인지). 운영자 확인이 필요한 항목은 모두 상태 「미확인」 으로 둔다.
  - 「해 경계 확인」 은 D 가 2027-01-01 0시 KST 보다 앞이면 「해당 없음」 으로 둘 수 없다고 적는다(ADR-0028 3절 리스크).
  - 롤백 항목에 「옛 고정 기준 시각 판으로 되돌리지 않고 앞으로 고친다. 5xx 일 때만 revert」 와 GA4 이벤트만 끄는 길(운영 빌드 환경에서 `GA4_MEASUREMENT_ID` 를 지우면 epic-20261102 이벤트도 꺼진다)을 적는다.
- 명시적 제외 (non-goals): 운영 배포·GA4 속성 설정·Cloudflare Web Analytics 조회(운영자), `pipeline.yaml` 의 `release.enabled`(켜지 않는다, ADR-0028 4절 A), 코드·시험 변경, 측정 ID 값을 문서에 적기, Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): epic-20261102 배포 체크리스트(읽기만 한다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-11(dropped 된 TASK-2 를 대신한다. 경계 상수와 골든 `baseCommit`), TASK-7(이 에픽 코드 마지막 task. 체크리스트의 배포 뒤 확인 이벤트 다섯이 그 뒤에 선다)
- 외부 자원·결정: ADR-0027 N절 상류 확인 요청(처리방침 GA4 항목, MET-e2-e3-54-23-03 측정 방법)의 답은 체크리스트 「epic-20261102 운영 열림」 근거 칸에 적을 자리만 둔다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 배포 전제 TC-e2-e3-54-23-033·034·035 의 테스트가 이 PR 머리 커밋에서 통과하고, 그 실행 커밋 sha·시각·통과 수와 같은 실행 출력의 `TIMING_TYPE_COVERAGE …` 한 줄이 체크리스트 「배포 전제 시험」 근거 칸에 「S4b 확인」 이라는 머리로 적혀 있다(상태 칸은 「미확인」 그대로 두고, 운영 배포 커밋의 확인은 운영자가 다시 적는다).
- [ ] V2 [static]: `rg -c "^\| (배포 전제 시험|경계 상수 기록|epic-20261102 운영 열림|GA4 속성 설정|지난 4주 결과 페이지 조회 수|바꾸기 전 픽스처|운영 배포\(D\)|배포 뒤 확인|해 경계 확인|판정 기간 멈춤\(H\)|롤백) \|" .planning/epics/e2-e3-54-23/deploy-checklist.md` 가 11 이다. 각 행에 상태·확인 시각·근거 칸이 있다.
- [ ] V3 [static]: 체크리스트의 경계 상수 값이 `packages/axes/src/timing/spec.ts` 의 `TIMING_AXIS_SPEC` 와 같고(`rg -n "bandCutsWithGender|scale" packages/axes/src/timing/spec.ts` 출력과 대조), 골든 `source_commit` 이 `git merge-base origin/main origin/epic/e2-e3-54-23` 와 같다. `rg -n "G-[A-Z0-9]{4,}" .planning/epics/e2-e3-54-23/deploy-checklist.md` 가 0줄이다(측정 ID 값을 적지 않는다).
- [ ] V4 [static]: `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `.planning/epics/e2-e3-54-23/deploy-checklist.md` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- 배포는 운영자가 이 체크리스트로 한다. S5 승인 뒤 epic root 가 main 에 머지돼도 체크리스트 배포 전 확인 여섯이 모두 확인됨이기 전에는 운영 배포를 하지 않는다(ADR-0028 2절).
- 지난 4주 결과 페이지 조회 수가 주 38 세션에 못 미칠 것으로 보이면 PO 에게 알리지만 배포를 막지 않는다(ADR-0028 2절 배포 전 확인 5).
- 2026-11-06 재계획(Q-e2-e3-54-23-02 답 「조건 낮추기」)에서 고쳤다. 선행을 TASK-2 에서 TASK-11 로, `tested-by` 에 TC-e2-e3-54-23-035 를 더했고 2절 「배포 전제 시험」 근거와 V1 에 성별을 지운 집단 기록 줄을 더했다. 성별을 지운 집단의 유형 키 수는 배포를 막는 조건이 아니다(AC-e2-e3-54-23-029). 원문은 `context/TASK-8.md` 2·3·4절 새 판이다.
