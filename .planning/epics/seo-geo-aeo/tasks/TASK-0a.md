<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: seo-geo-aeo
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related:
  - .planning/epics/seo-geo-aeo/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a: 웨이브 2 — S3 재승인 ADR 6절에서 바뀌거나 생긴 심볼을 스텁으로 더하고 결제 링크·FAQ 대조 페이지 대응을 대응표에 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): S3 재승인(Q-seo-geo-aeo-20·21 답, ADR-0009 FAQ 표지·`WebSite.url`, ADR-0011 영어 확인 대상)으로 바뀐 6절 공개 API(`context/TASK-0a.md` 2절)와 그 차이 표(3절). 두 번째 웨이브의 인터페이스 스텁이다. 웨이브 1 의 스텁·Source 대응(`impl/TASK-0a.md`)은 epic root 에 머지돼 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b)가 바뀐 TC 를 새 심볼(`publicPageSlugs`·`countPublicPages`·`siteRootUrl`·`faqItemsFor`·`listFaqPages`·`FAQ_DOM_ATTRS`·`normalizeFaqText`·`CHECKOUT_LINK_PATTERNS`·`runUnlockReportForTest`·`englishSmokeTargets(resultPath?)`)로 컴파일·실행해 assertion 으로 실패시킬 수 있다. 구현 task(TASK-6·8·9)가 쓸 결제 링크 표본·FAQ 대조 페이지·대역 자리가 PR 본문 한 곳에 적힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 `apps/web/server/seo/faq-items.ts`(원문 넷).
  - 더하기만 하는 기존 파일: `apps/web/server/seo/site-origin.ts`(`siteRootUrl`), `apps/web/server/seo/public-pages.ts`(`publicPageSlugs`·`countPublicPages`), `apps/web/server/paid-sale/paid-entry.ts`(`CHECKOUT_LINK_PATTERNS`, 옛 `CHECKOUT_PAGE_PATTERNS`·`checkoutPagePath` 에 `@deprecated` 주석), `apps/web/test-support/locale-flows.ts`(`UnlockReportObservation`·`runUnlockReportForTest`).
  - 시그니처를 원문으로 맞추는 스텁(몸체 task 가 아직 todo): `apps/web/scripts/ops/seo-english-smoke.ts` 의 `englishSmokeTargets`, `apps/web/server/seo-ops/records.ts` 의 타입(`EnglishCheckRow`·`SeoRecords` 등 `context/TASK-0a.md` 2.3).
  - 스텁 규칙은 `context/TASK-0a.md` 4절이다. 새 함수는 타입 기본값, `FAQ_DOM_ATTRS` 는 원문 값, `publicPageSlugs` 만 기존 slug 목록을 기존 순서로 내는 실제 몸체, `countPublicPages` 는 일부러 0 이다.
  - Source 대응 기록: `context/TASK-0a.md` 5절 목록을 PR 본문 대응표와 `.planning/epics/seo-geo-aeo/impl/TASK-0a.md` 에 적는다. 웨이브 1 기록은 지우지 않고 그 뒤에 「웨이브 2」 절로 덧붙인다.
- 명시적 제외 (non-goals): 몸체가 이미 있는 함수(`websiteJsonLd`·`listPublicPages`·`isPrivatePath`·`organizationRef` 등)와 페이지·레이아웃·컴포넌트·`actions.ts`·`next.config.ts` 수정, 옛 결제 페이지 심볼 지우기(TASK-6), 테스트 파일과 `test/`·`integration_test/` 아래, `.github/workflows/`, `package.json` 의존성, Product 저장소와 `context/` 쓰기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 웨이브 1 에서 done 이 된 task 의 동작 전부(등록표·대체 주소·JSON-LD·해설 글·이동 규칙·켜진 언어), 기존 vitest 단위 테스트, CIC-0002 에서 지금 green 인 인수 TC(웨이브 1 의 TC-006·007·013~015·017·020·023~030·032·044·052·054 등).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 심볼 이름·인자·반환 꼴을 원문대로 둘 수 없으면 스텁은 시그니처대로 두고 그 사실을 대응표에 "ADR 와 다름" 으로 적는다.

## 4. 검증 기준

- [ ] V1 [static]: `context/TASK-0a.md` 2절 원문의 심볼마다 그 파일에 있다. PR 본문에 파일별 `rg -n "^export (const|function|class|type|interface) [A-Za-z_]+" <파일>` 출력과 2절 목록 대조표가 있고 빠진 이름이 0개다. `records.ts` 의 `SeoRecords`·`EnglishCheckRow` 칸 이름이 2.3 원문과 같다.
- [ ] V2 [static]: `publicPageSlugs('type')`·`('system')`·`('compare')` 의 길이·차례가 각각 `typeNames('ko')`+`toSlug`, `SYSTEM_SLUGS`, `getMessages('ko').compares` 의 slug 목록과 같다는 단위 테스트 출력이나 `node` 한 줄 실행 결과가 PR 본문에 있다(유형 32·체계 4·비교 6 으로 웨이브 1 확인 S4 와 같은지). 그 밖의 새 함수는 타입 기본값이다(`countPublicPages` 0, `faqItemsFor` `null`, `listFaqPages` `[]`, `normalizeFaqText` `''`, `siteRootUrl` `''`, `CHECKOUT_LINK_PATTERNS` `[]`, `englishSmokeTargets` `[]`).
- [ ] V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다.
- [ ] V4 [integration·widget·golden]: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 를 이 PR 의 base 와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고 base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다.
- [ ] V5 [static]: `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 파일과 `.planning/epics/seo-geo-aeo/impl/TASK-0a.md` 밖을 내지 않는다. `git diff origin/epic/seo-geo-aeo...HEAD -- apps/web/server/seo/public-pages.ts apps/web/server/seo/site-origin.ts apps/web/server/paid-sale/paid-entry.ts apps/web/test-support/locale-flows.ts` 의 지운 줄이 0줄이다(더하기와 주석만). PR 본문 대응표에 `context/TASK-0a.md` 5절 항목마다 값·검색 명령·출력이 있다.

## N. Notes

- 웨이브 2 재계획(2026-10-28): S3 재승인으로 이 task 를 다시 열었다. 웨이브 1 의 V(새 모듈 전체 스텁)는 PR #164 로 머지됐고 그 기록은 아래 blocked 사유 소절과 `impl/TASK-0a.md` 에 남는다.
- `countPublicPages` 를 스텁으로 두는 까닭과 `publicPageSlugs` 만 실제 몸체인 까닭은 `context/TASK-0a.md` 4절이다.

### blocked 사유 (2026-10-28)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: PR 생성 불가: `gh pr create --draft --assignee @me --base epic/seo-geo-aeo` 가 두 번 거부됐고 PR 게이트 마커 `.claude/.pr-skill-active` 도 없습니다. · 세션 0630baf7-1cb0-4de4-b74e-e98192613c75 · 기록: ultra_run_one (2026-10-28)

### blocked 사유 (2026-10-28)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #164 · head cbe4b46 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "a6c31c56fcc5adc52c8c39b286e072c0d02b97bf5bc53ea5c750819e9d560f2f", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1", "refute/build/75b3f9fa523f", "refute/build/75b3f9fa523f"], "survivors": ["TASK-s… · 검증: sdlc_task_verify (2026-10-28)

### blocked 사유 (2026-10-28)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #164 · head cbe4b46 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "d9e0354c28ef569911e1489c8a479f256cdfbc93af5e978c2b1e9406f143e80f", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1", "refute/build/75b3f9fa523f"], "survivors": ["TASK-seo-geo-aeo-0a|build-engineer-… · 검증: sdlc_task_verify (2026-10-28)
