<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261116-i4
task-id: TASK-3
deps: [TASK-0m, TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i4-001, REQ-epic-20261116-i4-004, REQ-epic-20261116-i4-005, UX-epic-20261116-i4-01]
tested-by: [TC-epic-20261116-i4-001, TC-epic-20261116-i4-004, TC-epic-20261116-i4-007]
decided-by: [ADR-0053, UXDR-0049]
input-docs:
  - .planning/epics/epic-20261116-i4/brief.md
  - .planning/epics/epic-20261116-i4/context/TASK-3.md
  - .planning/epics/epic-20261116-i4/context/TASK-0a.md
  - .planning/epics/epic-20261116-i4/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 영어 유형 페이지 다섯 절의 겹친 문장을 새로 쓰고, 두 로캘을 합친 겹침 0·CI 이미지 일치·목록 검사 게이트를 켜며, 배포 전 확인을 마친다

## 1. 목적

통합 흐름 task 다. 모든 구현 task 에 기댄다. 세 가지 일이다. (가) TASK-0a 가 기록한 영어 고칠 위치마다 새 문장을 `TYPE_PAGE_FIXES` 영어 기록에 쓴다(ADR-0053 2.1). (나) ADR-0053 6절 게이트 가운데 남은 것을 켠다: 영어·합친 겹침, `share image baseline image matches ci`, 새 목록 경로의 `acceptance diff list rows are valid`. (다) S5·S6 앞 확인을 한다: 인수 시험 전체의 새 실패 0, S6 이 도는 운영 빌드·검색 정적 검사, TC-005 서명 준비물.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i4-001(영어 쪽과 합친 겹침), REQ-epic-20261116-i4-004(기존 인수 시험), REQ-epic-20261116-i4-005(운영 반영 준비, 배포는 S6). UX-epic-20261116-i4-01(영어 유형 페이지).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 영어 유형 페이지 32장에서도 같은 문장이 사라진다. 두 로캘 모두 겹침이 0 이고 나눌 수 없는 대유형 결과가 같은 글을 보인다. S6 가 이 판을 운영에 낼 전제(hypothesis 3절 (1)~(4))가 모두 시험으로 선다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - (가) `packages/narrate/src/subtypes/type-page-fixes-en.ts`(커지면 절별 파일 `type-page-fixes-en-<절>.ts` 를 두고 이 파일이 합친다).
  - (나) 비인수 단위 시험(CIC-0001 에서 돈다): `type page fixes match overlaps (en)`·`type page sentences do not overlap (en)`, 두 로캘을 합친 `type page sentences do not overlap`(`typePageOverlaps()` 빈 목록, `page`·`subtype` 모두)과 `type page fixes match overlaps`(두 로캘 위치 집합 = `TYPE_PAGE_FIXES` 칸 집합). `share image baseline image matches ci`(`apps/web/test-support/__tests__/`, `share-image-baseline.json` 의 `name@digest` = ci.yml CIC-0002 `container.image`). `acceptance diff list rows are valid` 가 읽는 목록을 i3 목록에서 TASK-0d 가 이 에픽 인수 시험 디렉터리에 둔 `acceptance-diff.md` 로 옮기고 행 규칙을 근거 AC 셋(`AC-epic-20261116-i4-001`·`002`·`003`)으로 바꾼다(`apps/web/test-support/acceptance-diff.ts`·`readAcceptanceDiffList`. 목록 파일 자체는 읽기만 한다).
  - (다) 확인 기록 `.planning/epics/epic-20261116-i4/impl/TASK-3.md`: 인수 시험 전체 결과, 운영 빌드·검색 정적 검사 결과, TC-005 서명자용 네 유형 다섯 절 문장 목록. 목록은 새 스크립트 `apps/web/scripts/ops/print-type-page-sentences.ts`(유형 키를 인자로 받아 지금 판 `typePageSentences(typeKey, 절, 'ko')` 다섯 절을 JSON 으로 찍는다)로 뽑는다. TASK-0a 확인 12 의 `node -e` 한 줄은 기준 파일(B)의 값이고 무인 워커 위험 명령 훅이 `node -e` 를 막아 쓰지 않는다.
- 명시적 제외 (non-goals): 한국어 문장과 결과 묶음(TASK-2). ci.yml(TASK-1). 인수 시험과 목록 파일 행(QA 소유. 기대값이 바뀐 시험의 행은 시험 수정 task 가 쓴다). 운영 배포와 배포 리포트(S6). `release.json`(Product).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 한국어 `TYPE_PAGE_FIXES`, B 에서 겹치지 않던 영어 문장과 겹침 묶음의 첫 위치, 유형 페이지 메타·Key, 결과·궁합·공유 그림, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(ci.yml 컨테이너 줄. 게이트 `share image baseline image matches ci` 가 그 값을 본다), TASK-2(한국어 문장과 결과 묶음. 합친 겹침과 TC-001 이 그 값을 본다).
- 외부 자원·결정: ADR-0053 2.1·2.5·2.6·6절(사본 `context/TASK-3.md`, `context/TASK-0a.md`, S3 재개 판). TASK-0a 확인 1·7·12.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. `git diff --stat epic/epic-20261116-i4 -- test/acceptance integration_test/acceptance .github packages/narrate/src/subtypes/type-page-fixes-ko.ts` 출력이 비어 있다.
- [ ] V2: 두 로캘 겹침이 0 이다. `corepack pnpm test packages/narrate/src/subtypes apps/web/test-support/__tests__` 에서 2절 (나) 게이트가 모두 통과한다. TC-epic-20261116-i4-001 이 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i4/type-page-overlap.test.ts`). 영어 새 문장에 `certain`·`definitely`·`guaranteed` 가 0개다.
- [ ] V3: 기존 인수 시험에 새 실패가 없고 목록이 빠짐없다. TC-epic-20261116-i4-004 가 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i4/acceptance-baseline.test.ts`). TC-epic-20261116-i4-007 이 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i4/type-page-ux-key.test.ts`). 이 에픽의 자동 TC 여덟이 모두 통과한다(`corepack pnpm test test/acceptance/epic-20261116-i4 integration_test/acceptance/epic-20261116-i4` 와 TC-003 은 `corepack pnpm --filter @crossfate/web test:share-image:linux`). 결과를 `impl/TASK-3.md` 에 적는다.
- [ ] V4: S6 가 배포 전에 도는 검사를 먼저 돈다. `corepack pnpm --filter @crossfate/web release:build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/.open-next --base-url https://crossfate.app` 를 돌린다. 찾은 것에 `legal_link_missing`·`page_title_duplicate`·`page_description_duplicate` 가 없고 개수가 이 task 를 시작할 때 epic root 에서 같은 두 명령으로 얻은 개수보다 늘지 않는다. 두 결과를 `impl/TASK-3.md` 에 적는다. `release:build` 가 필수 환경 값이 없어 빌드 전에 멈추면 그 출력 첫 줄을 적고 이 검사는 S6 가 본다.
- [ ] V5: TC-005(device_manual, `phase: post_deploy`) 서명 준비물이 있다. `impl/TASK-3.md` 에 이 task 머리 커밋에서 `node apps/web/scripts/ops/print-type-page-sentences.ts 발산-순환-속전-확장-만기 발산-순환-속전-확장-조기 축적-순환-속전-심화-만기 축적-순환-속전-확장-만기` 로 뽑은 네 유형(「구름을 딛는 매」·「새벽의 제비」·「밤의 부엉이」·「안개 속 여우」, 키는 TASK-0a 확인 12)의 한국어 다섯 절 문장 목록과 그 명령이 있다. 그 목록에서 매·제비 두 장의 성격·애정·직업·재물 절 문장 가운데 정규화가 같은 것이 0개다. TC-005 서명은 S6 운영 반영 뒤 사람이 한다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/references/infra/cloudflare-workers.md`(V4 의 운영 빌드만)
- 순서: 영어 문장을 절 단위 batch(성격 → 애정 → 직업 → 재물 → 흐름)로 쓰고 batch 마다 커밋한다. 이어 게이트를 켜고 V3~V5 를 돈다. 세션 안에 못 끝내면 끝난 절까지 커밋하고 남은 절과 위치 수를 PR 본문에 적는다.
- 문장 양: TASK-0a 확인 1 이 영어 1050 위치(절마다 210, 모두 (가) 위치)로 셌다. 위치 목록은 `impl/type-page-fix-targets.json` 의 `en` 이다.
- TC-007 은 승인된 테스트 계획에서 `baseline: green` 이다(S3 재개 판). B 의 `typePageUxKey` 를 고치지 않고 그 상태를 지킨다.
- B red 는 17건이다(TASK-0a 확인 6). V3 의 새 실패 판정은 `baseline-red.json` 의 이름으로만 한다. 문장 규칙은 `context/TASK-3.md` 2절이다. 영어 문장은 문체 검사가 없고 겹침 게이트만 받는다.
- 목록 행: TASK-2·3 이 앞 에픽 시험의 기대값을 바꿔야 하면 그 task 가 `needs_test_fix` 로 멈추고 QA 시험 수정 task 가 시험과 `acceptance-diff.md` 행을 함께 고친다(목록 파일이 QA 경로다). TC-004 는 그 행이 다 있어야 green 이다.
- B red: `baseline-red.json` 의 시험은 고치지 않는다(ADR-0053 2.5, A-epic-20261116-i4-08). TC-004 가 그 이름 밖의 실패만 막는다.
- V4 의 `release:build` 는 S6 가 `SDLC_SITE_URL` 같은 필수 환경 값을 넣어 돈다(ADR-0043 2.9 `REQUIRED_BUILD_ENV`). 워커는 명령 앞에 환경 값을 붙이지 않는다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크): 이 앱에는 앞 에픽들이 이미 두었고 이 증분은 바꾸지 않는다(ADR-0053 2.6, PRD 5절). lite 묶음 상한 때문에 따로 task 를 두지 않고 V4(검색 정적 검사·법적 링크)와 TASK-2 V4(TC-006 이벤트·동의)로 확인한다.
- 남은 위험: 영어 문장 양. 운영 빌드가 워커 환경에서 필수 환경 값 없이 서지 않을 수 있다(V4 끝 문장).
