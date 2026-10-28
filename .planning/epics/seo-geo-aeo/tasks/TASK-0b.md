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
related:
  - .planning/epics/seo-geo-aeo/impl/TASK-0b.md
supersedes: null
superseded-by: null
---

# TASK-0b: 웨이브 2 — S3 재승인 테스트 계획에서 바뀐 공통 규칙·TC 로 인수 테스트와 지원 모듈을 고치고 바뀐 단언이 assertion 으로 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): S3 재승인 테스트 계획(Q-seo-geo-aeo-20·21 답, ADR-0009·0011 판 변화. `context/TASK-0b.md` 1~3절)의 자동 TC 56개. 인수 테스트는 스텁(웨이브 2 TASK-0a)만 보고 쓴다. 웨이브 1 의 인수 테스트·지원 모듈·골든은 epic root 에 머지돼 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 웨이브 2 구현 task(TASK-6·7·8·9)의 `tested-by` TC 가 바뀐 단언으로 서 있어 구현이 끝나면 green 으로 바뀌는 것을 task 검증이 본다. 동작이 그대로인 TC 는 green 을 지킨다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/seo-geo-aeo/support/`·`fixtures/` 의 공통 도우미와 픽스처(웨이브 1 TASK-0d 판): slug 목록 `TYPE_SLUGS`·`SYSTEM_SLUGS`·`COMPARE_SLUGS` 와 `publicPageSlugs` 머리 확인, `expectedCount`, slug 마다 `/system/<slug>`·`/compare/<slug>` 를 담는 `expectedPublicUrls`, 경로 비교 `pathOf`·`underPath`·`restOf`·`privateLike`, `screenFaq`, `CHECKOUT_HREF_SAMPLES`(TASK-0a 대응표), `RECORDS_OK` 칸 이름(`context/TASK-0a.md` 2.3), `r-paid` 걷기.
  - 바뀐 TC 의 테스트 파일(`context/TASK-0b.md` 4절 표의 "바뀜" 칸): 001·003·009·010·011·012·014·015·018·031·040·043·051·057·060·061·062. TC-015 골든은 테스트 계획 원문의 파일 이름 꼴과 개수(`2 × (32 + N_SYS + N_CMP)`)로 맞추고 이 에픽 전 코드(main 의 epic root 분기점)로 렌더한 텍스트를 쓴다. TC-010 골든은 고치지 않고 비교 전 FAQ 표지 속성 넷만 지우는 단계를 더한다.
  - 웨이브 1 테스트가 옛 심볼 `checkoutPagePath`·`CHECKOUT_PAGE_PATTERNS` 를 import 하면 걷는다(TASK-6 이 옛 심볼을 지운다).
- 명시적 제외 (non-goals): `apps/web/**` 수정, 공유 설정(`vitest.config.ts`), `package.json` 의존성, 테스트 계획에 없는 단언 더하기, `baseline: green` 밖의 TC 를 task 글로 green 허용하기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, 이전 에픽의 인수 TC, 웨이브 1 에서 done 인 task 몫 TC 가운데 테스트 계획에서 동작이 그대로인 TC 의 green.

## 3. 의존성

- 선행 task: TASK-0a(웨이브 2 스텁·대응표), TASK-0c(CIC-0002 JSON 리포트, done), TASK-0d(지원 모듈, done)
- 외부 자원·결정: S3 재승인 테스트 계획 원문(Product `epics/seo-geo-aeo/test-plan.md`, sha256 `0e48e76b…`). `context/TASK-0b.md` 3절은 바뀐 단언의 길잡이일 뿐이다. 원문을 받지 못하면 blocked 다.

## 4. 검증 기준

- [ ] V1 [integration·widget·golden]: `rg -o --no-filename "TC-seo-geo-aeo-[0-9]{3}" test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo | sort -u` 의 집합이 frontmatter `authors` 56개와 같고 device_manual 7개(019·045·046·047·048·053·058)는 0건이다. 각 ID 는 `it(`·`test(` 의 이름 문자열 앞머리에만 나온다. `rg -n "checkoutPagePath|CHECKOUT_PAGE_PATTERNS|r-paid" test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo` 가 0건이다.
- [ ] V2 [integration·widget·golden]: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 을 이 PR 의 base 와 이 PR 에서 돌린 TC·테스트 별 결과 표가 PR 본문에 있다. 표에서 base 에서 red 이거나 없던 테스트가 이 PR 에서 green 인 것이 0개이고(TC-010·015 의 `baseline: green` 은 예외), 이 PR 의 실패는 모두 assertion 실패(`AssertionError`·`expect(` 계열)다. import·구문 오류로 실패한 파일이 0개다.
- [ ] V3 [integration]: 이 PR 에서 TC-011·012·060·061·062 가 assertion 실패이고, 실패 메시지가 웨이브 2 스텁 값(`siteRootUrl` `''`, `faqItemsFor` `null`, `runUnlockReportForTest` 의 0, `CHECKOUT_LINK_PATTERNS`·`PAID_ENTRY_SITES` 빈 배열, `englishSmokeTargets` `[]`)에서 나온다는 줄이 PR 본문 결과 표에 있다.
- [ ] V4 [golden]: TC-015 골든 파일 수가 `2 × (32 + N_SYS + N_CMP)` 이고 이 에픽 전 코드 렌더에서 만들어졌다. PR 본문에 렌더한 커밋 sha·파일 수·만든 명령을 적고, 골든 파일을 지운 뒤 같은 명령으로 다시 만들면 `git diff --exit-code` 가 0 이다. TC-010 골든 파일은 `git diff` 에 없다.
- [ ] V5 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 이 task 가 더하거나 고친 파일이 0개이고 CIC-0001 다섯 명령이 종료 코드 0 이다. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `test/acceptance/seo-geo-aeo/**`·`integration_test/acceptance/seo-geo-aeo/**`·`.planning/epics/seo-geo-aeo/impl/TASK-0b.md` 밖을 담지 않는다.

## N. Notes

- 웨이브 2 재계획(2026-10-28): S3 재승인으로 이 task 를 다시 열었다. 웨이브 1 판의 V(자동 TC 56개 작성과 골든 두 묶음)는 머지됐다.
- 테스트 쪽 결함(고정 개수·부분 문자열)만 고쳐 이미 done 인 구현으로 바로 green 이 되는 TC 가 나오면 V2 를 지킬 수 없다. task 글로 풀지 말고 멈춰 PR 본문과 impl 문서에 그 TC 를 적는다. S3 테스트 계획을 고칠 상류 결함이다(`plan-qa-04`, `context/TASK-0b.md` 5절).
- TC-012 의 대조 페이지 `F`(FAQ 없는 유형 페이지)는 웨이브 1 확인으로 있다(홈만 FAQ 를 보인다). TASK-0a 대응표에서 다시 확인한다.
- TC-026 의 `G_AITONE_EN` 전제(영어 AI 투 규칙)는 웨이브 1 확인 L7 대로 `docs/conventions.md` 에 없다. 이 TC 는 테스트 계획에서 바뀌지 않았고 웨이브 1 판 그대로 둔다.
