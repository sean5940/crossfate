<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-8
deps: [TASK-0m, TASK-4, TASK-7]
kind: impl
owner_function: engineer
risk: low
implements: [NFR-epic-20261102-02]
tested-by: [TC-epic-20261102-028]
decided-by: [ADR-0025]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-8.md
  - .planning/epics/epic-20261102/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-8-ee2f6c68f8d5
---

# TASK-8: 배포 체크리스트에 배포 전 확인 여섯·운영 배포 D·배포 뒤 확인·환불 다툼 문의 주간 기록·접힘 되돌림 F·판정 기간 끝 합계 항목을 두고 접힘 되돌림 커밋 둘을 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0025 2절(배포 전 확인·배포·배포 뒤 확인·판정 기간 기록·롤백)과 6절의 체크리스트 꼴(원문 사본 `context/TASK-8.md` 2·3절), NFR-epic-20261102-02(`verification: manual`)와 그 AC-epic-20261102-026 의 사람 확인 근거.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 한 문서를 따라 GA4 속성·측정 ID·시험 빌드의 동의 배너와 처리방침 GA4 항목·지난 4주 메인 조회 수·결제 화면·그룹 기능 열림을 확인한 뒤 배포하고, D 와 배포 뒤 확인을 적으며, 판정 기간 동안 환불 다툼 문의를 주마다 세고, 한 건이 오면 접힘만 되돌릴 커밋을 바로 찾는다. TC-epic-20261102-028 서명자가 이 문서로 판정한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.planning/epics/epic-20261102/deploy-checklist.md`(ADR-0025 6절 경로). 앞 에픽 `.planning/epics/global-launch/deploy-checklist.md` 의 꼴(항목·상태·확인 시각·근거 칸)을 따른다.
  - 항목 열하나(ADR-0025 6절 순서): GA4 속성 설정, 측정 ID 빌드 환경, 분석 동의 배너·처리방침 GA4 항목(시험 빌드), 지난 4주 메인 조회 수, 결제 화면 운영자 확인, 그룹 기능 운영 열림, 운영 배포(D), 배포 뒤 확인, 환불 다툼 문의 주간 기록, 접힘 되돌림(F), 판정 기간 끝 문의 합계. 항목마다 상태(확인됨·해당 없음·미확인, 처음은 모두 미확인)·확인 시각(ISO 8601 + 오프셋)·근거 칸과 ADR-0025 6절의 근거 내용 안내.
  - GA4 속성 설정 근거 안내에 ADR-0024 2.6 의 설정(보존 14개월 = `GA4_DATA_RETENTION_MONTHS`, Google 신호·광고 개인화 끔, 향상된 측정 모두 끔, 주요 이벤트 둘, 사용자 정의 측정기준 셋)을 적는다. 분석 동의(시험 빌드) 근거 안내에 선택자 `[data-sdlc-consent=accept]`·`[data-sdlc-consent=reject]`, 쿠키 `analytics_consent`, 처리방침 보유 기간과 확인 1의 대조를 적는다.
  - 배포 전 항목에 「`PRIVACY_GA4_EFFECTIVE_DATE` 를 배포 날짜로 바꾼 커밋」 줄을 둔다(ADR-0024 2.5, TASK-7).
  - 「접힘 되돌림(F)」 근거 안내에 함께 revert 할 커밋 둘(TASK-4 PR 머지 커밋, TASK-0b PR 안 open-to-unlock 시험 고침 커밋)의 sha 를 적고 revert 커밋도 CIC-0001 다섯 명령을 로컬 게이트로 돌린 뒤 낸다고 적는다(INDEX N절 상류 확인 요청 2, ADR-0025 7절).
  - 「환불 다툼 문의 주간 기록」 은 D 부터 판정 기간 끝까지 주마다 한 줄(주 시작·끝, 해당 문의 수, 애매한 문의 요지와 셈에 넣었는지) 표로 둔다. 「판정 기간 끝 문의 합계」 는 D·끝 날짜·합계 칸.
  - 롤백 절: 메인·시작 표시·GA4 PR revert, GA4 만 끄기(`GA4_MEASUREMENT_ID` 지우고 다시 빌드), 결과 수만 끄기(`HOME_READING_COUNT=off`).
- 명시적 제외 (non-goals): 체크리스트 항목에 실제 확인 값 채우기(운영자 몫), 측정 ID 값(적지 않는다), 배포 실행, Product 저장소, 코드.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 배포 체크리스트 파일들.

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(접힘 되돌림에 적을 머지 커밋), TASK-7(개정 시행일 상수 자리)
- 외부 자원·결정: 운영 문의 창구 종류와 운영 배포 기록에서 배포 끝 시각을 읽는 방법은 ADR-0025 N절의 가정(ADR-0020 과 같다)을 따른다.

## 4. 검증 기준

- [ ] V1 [static]: `.planning/epics/epic-20261102/deploy-checklist.md` 에 ADR-0025 6절 항목 열하나가 그 순서로 있고(`rg -n "^\| (GA4 속성 설정|측정 ID 빌드 환경|분석 동의|지난 4주|결제 화면 운영자|그룹 기능 운영|운영 배포\(D\)|배포 뒤 확인|환불 다툼|접힘 되돌림\(F\)|판정 기간 끝)" ` 가 11줄), 항목마다 상태·확인 시각·근거 칸이 있으며 상태가 모두 「미확인」 이다.
- [ ] V2 [static]: 「접힘 되돌림(F)」 항목에 TASK-4 PR 머지 커밋과 TASK-0b 의 open-to-unlock 시험 고침 커밋 sha 두 개가 있고 두 sha 가 `git cat-file -t` 로 commit 이다. 체크리스트 전체에 `G-` 로 시작하는 측정 ID 값이 없다(`rg -n "G-[A-Z0-9]{4,}"` 0줄).
- [ ] V3 [device]: TC-epic-20261102-028 서명 준비. 「환불 다툼 문의 주간 기록」 표와 「판정 기간 끝 문의 합계」 칸이 TC-028 의 관측 결과(빈 주 없는 주별 줄, D·끝 날짜·합계, F 해당 없음, 애매한 문의 셈 여부)를 그대로 판정할 수 있는 꼴인지 PR 본문에 TC-028 관측 결과 문장과 칸의 대응표로 보인다. 서명은 판정 기간 끝 뒤에 하고 그 전 S5 는 면제(WVR)로 넘긴다(테스트 계획 3절).
- [ ] V4 [static]: `git diff --name-only origin/epic/epic-20261102...HEAD` 가 `.planning/epics/epic-20261102/deploy-checklist.md` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- NFR-epic-20261102-02 는 `verification: manual` 이라 자동 TC 가 없다. 이 task 의 산출물이 그 사람 확인 근거 자리다.
- 배포는 S6 가 아니라 운영자가 이 체크리스트로 한다(release.json `target: none`, ADR-0025 7절).
