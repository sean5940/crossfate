<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: seo-geo-aeo
task-id: TASK-0b
deps: [TASK-0a, TASK-0c, TASK-0d]
kind: scaffold
owner_function: qa
risk: high
authors: [TC-seo-geo-aeo-001, TC-seo-geo-aeo-002, TC-seo-geo-aeo-003, TC-seo-geo-aeo-004, TC-seo-geo-aeo-005, TC-seo-geo-aeo-006, TC-seo-geo-aeo-007, TC-seo-geo-aeo-008, TC-seo-geo-aeo-009, TC-seo-geo-aeo-010, TC-seo-geo-aeo-011, TC-seo-geo-aeo-012, TC-seo-geo-aeo-013, TC-seo-geo-aeo-014, TC-seo-geo-aeo-015, TC-seo-geo-aeo-016, TC-seo-geo-aeo-017, TC-seo-geo-aeo-018, TC-seo-geo-aeo-020, TC-seo-geo-aeo-021, TC-seo-geo-aeo-022, TC-seo-geo-aeo-023, TC-seo-geo-aeo-024, TC-seo-geo-aeo-025, TC-seo-geo-aeo-026, TC-seo-geo-aeo-027, TC-seo-geo-aeo-028, TC-seo-geo-aeo-029, TC-seo-geo-aeo-030, TC-seo-geo-aeo-031, TC-seo-geo-aeo-032, TC-seo-geo-aeo-033, TC-seo-geo-aeo-034, TC-seo-geo-aeo-035, TC-seo-geo-aeo-036, TC-seo-geo-aeo-037, TC-seo-geo-aeo-038, TC-seo-geo-aeo-039, TC-seo-geo-aeo-040, TC-seo-geo-aeo-041, TC-seo-geo-aeo-042, TC-seo-geo-aeo-043, TC-seo-geo-aeo-044, TC-seo-geo-aeo-049, TC-seo-geo-aeo-050, TC-seo-geo-aeo-051, TC-seo-geo-aeo-052, TC-seo-geo-aeo-054, TC-seo-geo-aeo-055, TC-seo-geo-aeo-056, TC-seo-geo-aeo-057, TC-seo-geo-aeo-059, TC-seo-geo-aeo-060, TC-seo-geo-aeo-061, TC-seo-geo-aeo-062, TC-seo-geo-aeo-063]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0b.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0b: 테스트 계획의 자동 TC 56개를 인수 테스트로 쓰고 골든 두 묶음을 남겨 스텁 대상으로 assertion 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): S3 승인 테스트 계획 2절·3절·3a절의 integration·widget·golden TC(`context/TASK-0b.md` 2절 표, device_manual 7개 제외). 인수 테스트는 스텁(TASK-0a)만 보고 쓴다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 마다 `tested-by` TC 가 CIC-0002 에서 red 로 서 있어 구현이 끝나면 green 으로 바뀌는 것을 task 검증이 본다. 이 에픽 전 코드의 한국어 비공개 페이지 HTML 과 유형·체계 해설·비교 본문 텍스트가 골든으로 남는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - widget·golden TC 는 `test/acceptance/seo-geo-aeo/`, integration TC 는 `integration_test/acceptance/seo-geo-aeo/`. TASK-0d 의 지원 모듈·픽스처를 가져다 쓴다.
  - 골든: TC-seo-geo-aeo-010 의 `test/acceptance/seo-geo-aeo/__golden__/private-<kind>.ko.html` 셋, TC-seo-geo-aeo-015 의 `__golden__/body-text/<locale>/<page>.txt`. 이 PR 의 base(epic root, 진입 웨이브 스텁만 든 이 에픽 전 코드)로 렌더해 만든다. 체계 해설·비교가 slug 여럿이면(TASK-0a 대응표) 골든 파일은 실제 페이지 수만큼이고 PR 본문에 그 수와 테스트 계획의 `2 × 34` 가 다른 까닭을 적는다.
  - 테스트 이름 앞머리에 TC-ID 를 둔다. device_manual TC(019·045·046·047·048·053·058)는 테스트를 쓰지 않는다.
  - 테스트 계획 1절 전제 확인(`SUPPORTED_LOCALES` 9개·`ja` 포함, Key 상수, 고정 문구, `JSONLD_REQUIRED` 와 독립 표, 픽스처 글 `validateGuideArticles`, `RECORDS_OK` 가 빈 문제)은 TC 머리에서 assertion 으로 둔다.
- 명시적 제외 (non-goals): `apps/web/**` 수정, 공유 설정(`vitest.config.ts`), `package.json` 의존성, TASK-0d 지원 모듈의 몸체 변경(모자라면 PR 본문에 적고 TASK-0d 판을 따른다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, 이전 에픽의 인수 TC.

## 3. 의존성

- 선행 task: TASK-0a(스텁·Source 대응표), TASK-0c(골든 TC 판정에 쓸 CIC-0002 JSON 리포트), TASK-0d(지원 모듈·픽스처)
- 외부 자원·결정: S3 승인 테스트 계획 원문(Product `epics/seo-geo-aeo/test-plan.md`, sha256 `0221a91b…`). `context/TASK-0b.md` 는 TC 본문을 담지 않는다. 원문을 받지 못하면 blocked 다(INDEX N절 5).

## 4. 검증 기준

- [ ] V1 [integration·widget·golden]: `rg -o --no-filename "TC-seo-geo-aeo-[0-9]{3}" test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo | sort -u` 의 집합이 frontmatter `authors` 56개와 같고, device_manual 7개(019·045·046·047·048·053·058)는 0건이다. 각 ID 는 `it(`·`test(` 의 이름 문자열 앞머리에만 나온다.
- [ ] V2 [integration·widget·golden]: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 의 JSON 보고에서 TC-seo-geo-aeo-010·015 는 통과하고(`baseline: green`), 나머지 54개는 모두 실패이며 실패 메시지가 assertion 실패(`AssertionError`·`expect(` 계열)다. import·구문·타입 오류로 실패한 파일이 0개다. TC 별 결과 표가 PR 본문에 있다.
- [ ] V3 [golden]: 골든 파일이 base 커밋 렌더에서 만들어졌다. PR 본문에 base sha, 골든 파일 수(비공개 3개, 본문 텍스트 `ko`·`en` × 실제 페이지 수), 만든 명령을 적고, 골든 파일을 지운 뒤 같은 명령으로 다시 만들면 `git diff --exit-code` 가 0 이다.
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 CIC-0001 다섯 명령이 종료 코드 0 이다.
- [ ] V5 [static]: `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `test/acceptance/seo-geo-aeo/**`·`integration_test/acceptance/seo-geo-aeo/**` 밖의 경로를 담지 않는다(`impl/TASK-0b.md` 는 예외).

## N. Notes

- `baseline: green` 은 S3 승인본이 TC-seo-geo-aeo-010·015 에만 달았다. 그 밖에 스텁 대상에서 통과하는 TC 가 나오면 task 글로 풀지 않고 S3 테스트 계획을 고칠 상류 결함으로 PR 본문과 INDEX 에 돌린다(`plan-qa-04`). 대표 후보는 TC-seo-geo-aeo-033 의 `LEGACY_*` 단언이고 같은 TC 의 다른 단언이 red 라 TC 단위로는 red 다.
- TC-seo-geo-aeo-026 의 `G_AITONE_EN` 은 `docs/conventions.md` 7번 섹션에 영어 AI 투 규칙이 있어야 선다. TASK-0a 가 없다고 적으면 이 TC 는 전제 확인 단언으로 실패하고 PR 본문에 상류 확인 요청(ADR-0010 N절)을 옮긴다.
- 경로 모양(`/system`·`/compare`)은 테스트 계획 1절이 "TASK-0a 가 고치면 이 도우미만 고친다" 고 적었다. 그 도우미는 TASK-0d 에 있다.
