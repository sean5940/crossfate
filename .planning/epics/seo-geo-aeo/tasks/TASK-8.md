<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: seo-geo-aeo
task-id: TASK-8
deps: [TASK-0m, TASK-2, TASK-5, TASK-6]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-seo-geo-aeo-014, REQ-seo-geo-aeo-016, REQ-seo-geo-aeo-025, REQ-seo-geo-aeo-026, REQ-seo-geo-aeo-027, REQ-seo-geo-aeo-028, REQ-seo-geo-aeo-029, REQ-seo-geo-aeo-031, REQ-seo-geo-aeo-032, REQ-seo-geo-aeo-039]
tested-by: [TC-seo-geo-aeo-019, TC-seo-geo-aeo-021, TC-seo-geo-aeo-022, TC-seo-geo-aeo-034, TC-seo-geo-aeo-035, TC-seo-geo-aeo-036, TC-seo-geo-aeo-037, TC-seo-geo-aeo-038, TC-seo-geo-aeo-039, TC-seo-geo-aeo-041, TC-seo-geo-aeo-042, TC-seo-geo-aeo-046, TC-seo-geo-aeo-047, TC-seo-geo-aeo-048, TC-seo-geo-aeo-058, TC-seo-geo-aeo-062, TC-seo-geo-aeo-063]
decided-by: [ADR-0011]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-8: 측정 주 계산·운영 기록 검사기와 운영자 CLI 셋을 두고 배포 A·B 와 측정·판정 절차를 배포 체크리스트와 기록 양식으로 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0011 2절 「배포 순서」 0~7·「AI 인용 측정」·「기록 검사」·「주 평균 검사」·「롤백」과 6절 기록 표 꼴. REQ-seo-geo-aeo-014·016·025~029·031·032·039 는 운영자가 하는 일이고 이 task 는 그 일을 판정할 도구와 절차를 만든다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 배포 체크리스트대로 배포 A(소유 확인 메타만) → 소유 확인 → 기준값 4주 → 배포 B(표지·영어 켬) → 영어 운영 확인·사이트맵 제출·앞단 설정 확인 → 배포 뒤 9~12주째 측정 → 판정을 하고, 매 단계 `seo-records-check --stage <단계>` 로 기록 꼴을 확인한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/seo-ops/measurement.ts`(KST 날짜 문자열로만 셈해 `TZ` 에 기대지 않음)·`records.ts`(`parseQueryResearch`·`parseSeoRecords`·`checkSeoRecords`, 날짜·개수·산술 규칙과 `RecordProblem.ac`) 몸체.
  - 운영자 CLI `apps/web/scripts/ops/seo-records-check.ts`·`seo-crawler-check.ts`(6개 AI user-agent × 페이지, robots.txt 바이트 대조)·`seo-english-smoke.ts`(`englishSmokeTargets()` 순수 함수, 상태·`<html lang>`·제목·`countPaidEntryPoints`·결제 페이지 404). 실행은 ADR-0011 6절 사용 줄(`pnpm --filter @crossfate/web exec tsx …`). `tsx` 가 없으면 TASK-0a 대응표의 기존 운영 스크립트 실행 방법을 따르고 새 의존성을 들이지 않는다.
  - 기록 양식: `.planning/epics/seo-geo-aeo/ops-log.md`·`metrics.md` 를 ADR-0011 6절의 절 제목과 표 열 그대로 빈 표로 만든다. `query-research.md` 는 운영자가 TASK-5 전에 쓰므로 이미 있으면 고치지 않는다.
  - 배포 체크리스트 `.planning/epics/seo-geo-aeo/deploy-checklist.md`: ADR-0011 2절 배포 순서 0~7 과 롤백을 단계마다 명령·기록 칸·확인 TC(019·046·047·048·058)로 적는다. 배포 A·B 의 환경값 표(`SEO_GEO_AEO_INDEXING`·`ENABLED_LOCALES`·`GOOGLE_SITE_VERIFICATION`·`NAVER_SITE_VERIFICATION`·`NEXT_PUBLIC_SITE_URL`)와 "두 값 가운데 하나만 넣은 빌드는 내지 않는다" 를 담는다.
- 명시적 제외 (non-goals): 실제 운영 배포·도구 등록·측정·판정(사람 몫), 측정 자동 수집(ADR-0011 4절 D), CI 에 운영 자격 넣기, CLI 를 CI 체크로 두기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 다른 에픽의 운영 스크립트(`apps/web/scripts/ops/`)와 그 배포 체크리스트, CIC-0001 가 UTC 실행기에서 도는 것.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`listPublicPages`·`publicPageHeading`), TASK-5(TC-seo-geo-aeo-021·062 가 실제 글 20편과 조사 기록을 본다), TASK-6(`checkoutPagePath`·`countPaidEntryPoints`·`isCheckoutHref`)
- 외부 자원·결정: device_manual TC 019·046·047·048·058 은 배포 A·B 와 배포 뒤 12주가 지나야 서명할 수 있다. 이 task 는 서명 준비(체크리스트·양식·CLI)까지만 하고 서명 시점과 S5 면제는 PO·사람이 정한다(INDEX N절 9).

## 4. 검증 기준

- [ ] V1 [integration]: TC-seo-geo-aeo-021·022·034·035·036·037·038·039·041·042·062·063 이 CIC-0002 명령에서 통과한다.
- [ ] V2 [static]: `TZ=UTC corepack pnpm test test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo -t "TC-seo-geo-aeo-035"` 와 `TZ=Asia/Seoul` 판이 모두 통과한다. `rg -n "getTimezoneOffset|toLocaleDateString|new Date\(\)" apps/web/server/seo-ops` 결과가 0건이다.
- [ ] V3 [static]: TASK-0d 픽스처 `RECORDS_OK` 를 세 파일 마크다운으로 쓴 임시 디렉터리에 `seo-records-check --stage judged --dir <그 디렉터리>` 를 돌리면 종료 코드 0, 한 행을 지운 판은 종료 코드 1 과 `AC-seo-geo-aeo-0NN` 이 든 줄을 낸다. `seo-english-smoke --help` 와 `seo-crawler-check --help` 가 종료 코드 0 이다. 세 출력을 PR 본문에 붙인다.
- [ ] V4 [device]: TC-seo-geo-aeo-019·046·047·048·058 서명 준비. `deploy-checklist.md` 가 배포 순서 0~7 과 롤백을 모두 담고 단계마다 기록할 표 이름과 그 단계에서 서명할 TC 를 적는다. `ops-log.md`·`metrics.md` 의 절 제목과 표 머리 행이 ADR-0011 6절과 글자까지 같고 `parseSeoRecords` 가 빈 양식을 오류 없이 읽는다.
- [ ] V5 [static]: CIC-0001 다섯 명령이 종료 코드 0 이고 `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 경로와 `impl/TASK-8.md` 밖을 내지 않는다.

## N. Notes

- 운영 기록 안의 값이 도구 화면과 같은지는 검사기가 보지 않고 사람이 본다(ADR-0011 2절 「기록 검사」).
- 판정 뒤 표지와 `LEGACY_*` 를 걷는 일은 다음 에픽 몫이다(ADR-0011 3절).
