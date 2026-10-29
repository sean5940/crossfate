<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: seo-geo-aeo
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0b.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-seo-geo-aeo-TASK-0d-94f9a1323b60
---

# TASK-0d: 새 TC 가 함께 쓸 주소·렌더·robots 판정 도우미와 글·운영 기록·비공개 페이지 픽스처를 QA 경로 지원 모듈에 두고 환경을 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙과 4절 실행 환경(`context/TASK-0b.md` 1·3절). 테스트 계획이 integration 층을 배정해 두는 테스트 실행 환경 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0b 가 56개 TC 에서 도우미와 픽스처를 다시 만들지 않고 가져다 쓴다. 그 도우미가 이 저장소의 Next 16·vitest·jsdom 에서 실제로 서는지 TC 를 쓰기 전에 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/seo-geo-aeo/support/`·`fixtures/` 와 `test/acceptance/seo-geo-aeo/support/`(파일 이름에 `.test.` 가 없는 모듈).
  - 상수와 도우미: `PROD_ORIGIN`·`OTHER_ORIGIN`·`ENV_OPS`·`ENV_JA`·`ENV_KO`·`OFF_LOCALES`·`OFF_LOCALES_JA`·`ROBOTS_UAS`, `pp(l, rest)`, `expectedPublicUrls(locales)`(유형 slug·약관 경로·체계 해설·비교 경로는 TASK-0a 대응표에서 옮긴 테스트 상수 `TYPE_SLUGS`·`LEGAL_PATHS`·`SYSTEM_PATHS`·`COMPARE_PATHS`), `pageCall(url)`, 페이지·레이아웃 렌더(`renderToStaticMarkup` + `JSDOM`)와 not-found 판정, `next/headers` 호스트 대체, 사이트맵·robots 직렬화(`resolveSitemap`·`resolveRobots`, 경로는 TASK-0a 대응표), RFC 9309 `robotsAllows(text, userAgent, path)`, JSON-LD 모으기, `EN_HEADING_KEYS`.
  - 픽스처: `G_PAIR`(ko·en)·`G_KO_ONLY`·`G_EN_ONLY`, `RECORDS_OK`·`RECORDS_BASELINE`(`context/TASK-0b.md` 1절 값), `firstCommitOf`, 비공개 페이지 `r-seo`·`m-seo`·`i-seo`·`r-paid` 시드(기존 시험 대역 저장소, TASK-0a 대응표), 구매 기록 수·결제 요청 값 생성 횟수를 세는 결제 대역, 문구 픽스처 실행 설정 `fixtures/copy-fixture.config.ts`·`copy-fixture.setup.ts`(실제 글 뒤에 두 시험 글을 더하는 `vi.mock`).
  - 환경 확인 테스트 `integration_test/acceptance/seo-geo-aeo/env.test.ts`(node)와 `test/acceptance/seo-geo-aeo/env.test.tsx`(jsdom). 이름이 `env:` 로 시작하고 TC-ID 를 쓰지 않는다.
- 명시적 제외 (non-goals): TC 본문(TASK-0b), `vitest.config.ts` 등 공유 설정, `package.json` 의존성, `apps/web/**`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, 이전 에픽의 지원 모듈과 `env:` 테스트.

## 3. 의존성

- 선행 task: TASK-0a(지원 모듈이 스텁 타입을 import 하고, 유형 slug·약관 경로·대역 이름·직렬화 함수 경로를 TASK-0a 대응표에서 읽는다)
- 외부 자원·결정: Product `pipeline.yaml` 의 `owns.qa.source` 가 `dart_test.yaml`·`flutter_test_config.dart` 를 담아 nextjs 와 맞지 않는다. 이 task 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다. 테스트 계획 원문을 받지 못하면 blocked 다(INDEX N절 5).

## 4. 검증 기준

- [ ] V1 [integration·widget]: CIC-0002 명령에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) node 파일에서 `pageCall(PROD_ORIGIN + '/')` 가 홈 모듈과 `{ locale: 'ko' }` 를, `'/en/type/x'` 가 유형 모듈과 `{ locale: 'en', slug: 'x' }` 를 낸다, (b) 렌더 도우미가 기존 유형 페이지 하나를 `ko` 로 렌더해 `h1` 을 찾고 `[...rest]` 페이지를 not-found 로 판정한다, (c) `resolveSitemap([{ url: 'https://a.example/' }])` 결과가 `<urlset` 을 담는다, (d) `vi.mock` 으로 `guide-source` 를 대체하면 `getGuideArticles()` 가 픽스처 넷을 낸다, (e) jsdom 파일에서 `hydrateRoot` 가 선다.
- [ ] V2 [integration]: 도우미 자체 확인 `env:` 테스트가 통과한다. `robotsAllows` 가 RFC 9309 예시 표(이름 묶음 우선, 가장 긴 접두, 같은 길이 Allow)에서 기대값과 같고, `pp('ko', '')` 가 `/`·`pp('en', '/type/x')` 가 `/en/type/x` 이며, `expectedPublicUrls(['ko'])` 의 유형 항목이 32 개이고, `RECORDS_OK` 의 기준·배포 뒤 주 시작이 모두 월요일이며 AI 인용 행이 여덟 주 × 40 이다.
- [ ] V3 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다.
- [ ] V4 [static]: `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `test/acceptance/seo-geo-aeo/**`·`integration_test/acceptance/seo-geo-aeo/**`·`.planning/epics/seo-geo-aeo/impl/TASK-0d.md` 밖의 경로를 담지 않는다.

## N. Notes

- nextjs 스택에는 `dart_test.yaml`·`flutter_test_config.dart` 에 해당하는 공유 설정 파일을 두지 않는다. 테스트 계획이 환경을 파일 머리 주석·`vi.mock`·`vi.stubEnv` 로 정했기 때문이다. 대신 그 환경이 이 저장소에서 실제로 서는지와 공통 픽스처를 이 task 가 맡는다.
- `RECORDS_OK` 의 칸 이름은 ADR-0011 6절 인터페이스(TASK-0a 스텁 타입)를 따른다. 테스트 계획 원문과 스텁 타입이 다르면 원문 칸 뜻을 지키고 PR 본문에 대응을 적는다.

### blocked 사유 (2026-10-28)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #165 · head 7a17c4d · scope: {"git_only": [], "own": [".planning/epics/seo-geo-aeo/impl/TASK-0d.md"], "partial": false, "paths": 61, "role": "qa", "violations": [{"kind": "outside_owned", "path": ".planning/epics/seo-geo-aeo/impl/TASK-0a.md", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/app/[locale]/guides/[slug]/page.tsx", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/app/[locale]/guides/pa… · 검증: sdlc_task_verify (2026-10-28)
