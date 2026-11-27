<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: done
epic-key: epic-20261116-i4
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i4-002, REQ-epic-20261116-i4-003]
decided-by: [ADR-0053]
input-docs:
  - .planning/epics/epic-20261116-i4/brief.md
  - .planning/epics/epic-20261116-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261116-i4-TASK-0a-a0465aa7b33a
---

# TASK-0a: ADR-0053 확인 항목을 답하고, 기준 파일 둘(회귀·공유 그림)을 B 에서 뽑으며, 유형 페이지 문장 원천을 다섯 절로 넓히고 나머지 6절 심볼은 스텁으로 둔다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 사용자에게 보이는 글과 모양은 바꾸지 않는다. Source 를 읽어야 아는 사실(ADR-0053 N절 확인 항목 1~8)을 답하고 멈출 사유가 있으면 멈춘다. 기준 파일 둘을 이 증분의 B(바꾸기 전 커밋)에서 뽑는다. 문장 task(TASK-2·3)가 고칠 위치를 알고 서로 기대지 않게 유형 페이지 문장 원천을 다섯 절로 넓힌다(ADR-0053 N절 구현 순서 (가)). 기록이 비어 있는 동안 화면 글은 그대로다.

- 연결되는 brief 능력 (Capability): ADR-0053 2.1(다섯 절 원천·고칠 위치), 2.3(회귀 기준 파일), 2.4(공유 그림 기준 파일과 고정 이미지), 2.5(시험 도움), 6절 시그니처. 사본은 `context/TASK-0a.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 개발자와 TASK-0d 는 6절 심볼을 import 해 컴파일할 수 있다. `typePageFixTargets('ko')`·`('en')` 이 다섯 절 위치를 낸다. 기준 파일 둘이 B 기준으로 커밋돼 있고 확인 답이 `impl/TASK-0a.md` 에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이름과 자리는 `context/TASK-0a.md` 2·3절이다. B 에 이미 있는 심볼(`typePageUxKey`·`TYPE_PAGE_UX_ELEMENTS`·`applyTypePageSentences`·`typePageSentences`·`typePageFixTargets`·`typePageOverlaps`·`diffTypePageMeta`·`PINNED_NODE_VERSION`)은 다시 만들지 않고 넓히거나 시그니처만 대조한다.
  - batch 1 (아무것도 고치기 전): 확인 항목 1~8 과 덧붙인 확인 9~12(`context/TASK-0a.md` 4절)를 코드를 읽고 돌려 답한다. 확인 6 은 B 의 기존 인수 시험 전체를 고정 이미지 안에서 돌린 실패 이름 목록이다. 결과를 `.planning/epics/epic-20261116-i4/impl/baseline-red.json`(칸 `sourceCommit`·`image`·`failures`)에 쓴다. TASK-0d 가 이 파일을 인수 시험 디렉터리로 옮긴다. 멈춤 조건에 걸리면 확인 기록만 커밋하고 멈춘다(4절 V5).
  - batch 2 (시험 도움, 운영 파일을 고치기 전):
    - `apps/web/test-support/subtype-regression.ts`: 기준 칸 `typePageSentences` 를 다섯 절로, 새 칸 `typePageUxKeys`·`analyticsEventParams`, `diffTypePageUxKeys`, 다섯 절 `diffTypePageFixes`. 공유 그림 해시 칸은 기준 파일에서 뺀다. B 의 다섯 절 값은 B 의 유형 페이지가 그리는 함수(`apps/web/server/type-pages/type-page-content.ts` 의 `typeDomainBody`)로 뽑는다.
    - 새 파일 `apps/web/test-support/share-image-baseline.ts`, `apps/web/test-support/acceptance-baseline.ts`(6절 꼴 그대로).
    - 그 단위 시험(`apps/web/test-support/__tests__/`).
  - batch 3 (스크립트): `apps/web/scripts/dump-share-image-baseline.ts` 와 `apps/web/package.json` 스크립트 둘(`share-image:baseline`·`test:share-image:linux`). 덤프 스크립트 `apps/web/scripts/dump-subtype-regression.ts` 가 새 칸을 쓴다.
  - batch 4 (기준 뽑기): `apps/web/test-support/__fixtures__/subtype-regression-base.json` 을 B 에서 고정 Node 판으로 다시 뽑는다. `apps/web/test-support/__fixtures__/share-image-baseline.json` 을 digest 로 고정한 이미지 안에서 뽑는다.
  - batch 5 (운영 파일, 기준을 뽑은 뒤):
    - `packages/narrate/src/subtypes/type-page-fixes.ts`: `TypePageSection`·`TYPE_PAGE_SECTIONS`·`typePageBaseSentences` 실제. `TypePageFixes`·`TypePageFixTarget`·`typePageFixTargets`·`typePageSentences`·`typePageOverlaps`·`applyTypePageSentences` 의 절 타입과 훑는 범위를 다섯 절로. 원천 데이터와 `type-page-fixes-ko.ts`·`type-page-fixes-en.ts` 의 값은 고치지 않는다.
    - `apps/web/server/type-pages/type-page-content.ts`: 다섯 절 모두 `typePageSentences(typeKey, 절, locale)` 를 `[headline, copy, ...points]` 순서로 읽는다. 기록이 비면 글이 B 와 같다.
    - 스텁: 새 파일 `packages/narrate/src/subtypes/follow-type-page.ts`(`followTypePageSentences` 는 받은 읽기를 그대로 돌려준다. `RESULT_SECTION_TYPE_PAGE_SECTION` 은 확인 2 의 값), 새 파일 `apps/web/components/result/shared-sentences.tsx`(`SHARED_SENTENCES_UX_KEY` 실제, `sharedSentenceRuns` 는 빈 목록). 결과 화면 렌더는 바꾸지 않는다.
    - 고칠 위치 기록 `.planning/epics/epic-20261116-i4/impl/type-page-fix-targets.json` 과 그것을 읽는 기록 시험(`type-page-fix-targets-record.test.ts`)의 경로.
  - 비인수 단위 시험(CIC-0001 에서 돈다): `diffTypePageUxKeys`·다섯 절 `diffTypePageFixes` 거짓 통과 시험(한 칸 바꾼 사본이 빈 목록이 아님), `newAcceptanceFailures`·`changedAcceptanceTests`·`readAcceptanceDiffList` 손 자료 시험, `shareImageEnvMatches` 네 값 시험, `share image baseline node pin`(대상 파일을 `share-image-baseline.json` 으로), ADR-0053 6절 심볼 export 줄 시험(`adr-0053-exports.test.ts`, 선례 `adr-0049-exports.test.ts`).
  - 확인 기록: `.planning/epics/epic-20261116-i4/impl/TASK-0a.md`, PR 본문.
- 명시적 제외 (non-goals): `TYPE_PAGE_FIXES` 문장(TASK-2·3). `followTypePageSentences`·`sharedSentenceRuns` 실제와 결과 화면 묶음(TASK-2). `.github/workflows/ci.yml`(인프라 소유, TASK-1). 인수 시험 경로 `test/acceptance/`·`integration_test/acceptance/`(QA 소유, TASK-0d). `acceptance diff list rows are valid` 시험의 대상 경로 바꾸기(목록 파일은 TASK-0d 가 만든다. TASK-3 이 옮긴다). `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 모든 결과 문장과 결과 화면 HTML, 반응 항목과 항목 키, 유형 페이지 32장(ko·en)의 글·메타·Key, `computeAxes`, `SUB_AXIS_IDS`·`TYPE_KEYS`(순서 포함), 공유 그림 바이트, `apps/web/server/results/__fixtures__/selection-base.json`, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0053 2.1~2.5·6절·N절(사본 `context/TASK-0a.md`). 워커 머신의 Node 22.23.4(`.nvmrc`)와 docker. 공식 이미지 `node:22.23.4-bookworm` 을 받을 네트워크.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261116-i4 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다.
- [ ] V2: `corepack pnpm test apps/web/test-support/__tests__ apps/web/scripts/ops/__tests__ apps/web/server/type-pages packages/narrate/src/subtypes` 가 통과하고 건너뜀이 0 이며 2절 「비인수 단위 시험」 이 모두 돈다. ADR-0053 6절 심볼이 모두 export 된다(`adr-0053-exports.test.ts`). PR 본문에 심볼마다 상태(실제·스텁·B 에 이미 있음·넓힘)를 한 줄씩 적는다.
- [ ] V3: 회귀 기준 파일을 B 에서 고정 Node 판으로 뽑았다. `node --version` 이 `v22.23.4` 인 환경에서 `node apps/web/scripts/dump-subtype-regression.ts` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 파일의 `sourceCommit` 이 B 의 40자 sha(`git merge-base HEAD epic/epic-20261116-i4`)다. `typePageSentences` 가 ko·en × 32 유형 × 다섯 절이고 절마다 목록이 비어 있지 않다. `typePageMeta`·`typePageUxKeys`(ko·en × 32)와 `analyticsEventParams`(여섯 이벤트, `calc_start` 는 빈 목록)가 있다. 공유 그림 해시 칸이 없다. 운영 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 1 로 멈춘다(확인 뒤 되돌린다).
- [ ] V4: 공유 그림 기준 파일을 고정 이미지에서 뽑았고 바뀐 글이 없다. `share-image-baseline.json` 의 `image.digest` 가 `sha256:` 뒤 64자 16진수이고 `nodeVersion` 이 `22.23.4`, `platform` 이 `linux` 이며 `hashes` 가 비어 있지 않다. `corepack pnpm --filter @crossfate/web share-image:baseline` 을 한 번 더 돌린 뒤 `git status --short apps/web/test-support/__fixtures__/share-image-baseline.json` 출력이 비어 있다(바이트까지 같다). batch 5 뒤 `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다(차이 0개). `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. `git diff --stat --diff-filter=M epic/epic-20261116-i4 -- apps/web/components apps/web/server/result-view packages/narrate/src/subtypes/type-page-fixes-ko.ts packages/narrate/src/subtypes/type-page-fixes-en.ts` 출력이 비어 있다.
- [ ] V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 `context/TASK-0a.md` 4절 확인 1~12 의 답이 한 줄씩 있다. 아래 가운데 하나라도 맞으면 batch 1 커밋과 확인 기록만 남기고 그 뒤 batch 를 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈추며 사유에 그 항목과 셈 값을 적는다: (1) 다섯 절 고칠 위치 수가 두 로캘 모두 0, (2) 나눌 수 없는 대유형 결과의 공용 문장이 유형 페이지 같은 절 원천과 다른 자료이거나 순번이 맞지 않음, (3) 나눌 수 없는 대유형 결과 가운데 반응 항목이 고칠 위치 문장인 결과가 1 이상, (4) crossfate.app 이 이 Worker 의 `routes` 에 묶이지 않음. 워커 머신 Node 가 22.23.4 가 아니거나 docker 를 쓸 수 없으면 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 그 사실을 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/references/infra/cloudflare-workers.md`(확인 7 의 `routes` 만 읽는다)
- batch 순서를 지킨다. 덤프 스크립트 가드는 B 이후 기존 운영 파일 수정을 세어 종료 1 을 낸다. batch 5 를 먼저 하면 기준을 뽑을 수 없다. 앞 증분 `.planning/epics/epic-20261116-i3/impl/TASK-0a.md` 3절이 같은 순서를 썼다.
- 다섯 절 원천은 B 의 화면 그대로다. B 의 유형 페이지는 성격·재물운만 `typePageSentences` 를 읽고 애정·직업·흐름은 `domainCopy(영역, 쪽, locale)` 을 그대로 읽는다(`type-page-content.ts` 60~75행). 영역은 성격 A·애정 C·직업 D·재물 B·흐름 E 이고 쪽은 라우트 `DOMAIN_ORDER`(`apps/web/app/[locale]/type/[slug]/page.tsx` 100~106행)가 고른다.
- 위치 수 예상: 영역마다 쪽이 둘뿐이라 한 쪽 문장을 유형 16개가 함께 쓴다. 절마다 문장이 7개이면 로캘마다 32×7×5 − 2×7×5 = 1050 위치다(앞 증분 확인은 두 절 420). PRD N절은 흐름 절에 겹침이 없다고 짐작했으나 흐름도 같은 꼴이다. 셈 값이 이 예상과 크게 다르면 사유와 함께 적고 멈추지는 않는다.
- 공유 그림 이미지: digest 는 이미지 색인이 아니라 플랫폼 하나의 digest 를 적고 `docker run --platform` 도 그 플랫폼으로 둔다. 플랫폼은 CIC-0002 가 실제로 도는 곳과 같아야 해시가 같다(확인 8). 플랫폼과 이유를 확인 기록에 적는다.
- 스텁이 TC 를 red 로 둔다: `followTypePageSentences` 는 읽기를 그대로, `sharedSentenceRuns` 는 빈 목록이라 TC-001 의 결과 화면 갈래가 red 다. 겹침이 남아 TC-001·009 도 red 다.
- 남은 위험: 확인 12개·기준 뽑기 둘·다섯 절 넓히기를 한 워커 세션(3600초)에 다 못 끝낼 수 있다. 확인 6(B 인수 시험 전체, 앞 증분 약 10분)과 컨테이너 안 렌더가 길다. 못 끝내면 끝난 batch 까지 커밋하고 이어받게 PR 에 적는다. 이어받는 세션은 batch 4 를 끝내기 전에 운영 파일을 고치지 않는다.

### blocked 사유 (2026-11-27)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: docker 를 쓸 수 없음: `docker version` 이 무인 권한 설정에서 거부됐고 `ultra.config.json` 허용 목록에 docker 와 `share-image:baseline` 명령이 없어 확인 6과 batch 4(고정 이미지 렌더)를 돌릴 수 없다(Node 는 v22.23.4 로 맞음, task V5 의 docker 정지 조건). · 세션 eb8a483d-e718-4f4d-8e53-91134285c29f · 기록: ultra_run_one (2026-11-27)
