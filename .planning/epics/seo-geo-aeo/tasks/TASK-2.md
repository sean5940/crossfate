<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: seo-geo-aeo
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-seo-geo-aeo-004, REQ-seo-geo-aeo-005, REQ-seo-geo-aeo-006, REQ-seo-geo-aeo-024, UX-seo-geo-aeo-04]
tested-by: [TC-seo-geo-aeo-006, TC-seo-geo-aeo-032]
decided-by: [ADR-0009, ADR-0011]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-seo-geo-aeo-TASK-2-63bc31160feb
---

# TASK-2: 운영 주소·표지·지금 동작 값·공개 페이지 등록표를 두고 공개 페이지에 대표 주소·대체 주소와 홈 소유 확인 메타를 단다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0009 2절 「운영 주소」·「언어와 hreflang」·「x-default」·「공개 경로」·「등록표」·「비공개 경로」·「대표 주소와 대체 주소」·「소유 확인 메타」, ADR-0011 2절 「표지」 표(대표 주소·대체 주소·소유 확인 메타 행). REQ-seo-geo-aeo-004·005·006·024, UX-seo-geo-aeo-04(head 만 바뀜).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 표지가 켜지면 홈·유형·체계 해설·비교·약관이 자기 언어판의 운영 주소를 대표 주소로, 켜진 언어판과 x-default 를 대체 주소로 낸다. 홈은 표지와 상관없이 환경값이 있으면 구글·네이버 소유 확인 메타를 낸다. 사이트맵·llms.txt·JSON-LD(TASK-3·7)가 같은 등록표를 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/seo/site-origin.ts`·`locales.ts`(`hreflangOf` 는 `LOCALE_SETTINGS[l].lang` 대응)·`release.ts`·`legacy.ts`(TASK-0a 가 채운 값 유지)·`public-pages.ts`·`alternates.ts`·`verification.ts`·`page-seo.ts`(`homeDescription`·`publicPageTitle`·`publicPageHeading` 은 기존 메시지 값을 함수로 꺼낸다) 몸체.
  - 등록표 순서: 홈 → 체계 해설 → 비교 → 유형 32개 → 약관 → 해설 글 목록 → 해설 글. 체계 해설·비교가 slug 여럿이면(TASK-0a 대응표) 키는 `system:<slug>`·`compare:<slug>` 로 두고 `kind` 는 그대로 둔다(INDEX N절 1 의 답이 다르면 그것을 따른다). 해설 글·목록은 `getGuideArticles()` 와 `isIndexingReleased()` 를 따른다(글은 TASK-5 전까지 0편).
  - 고치는 기존 파일: `app/[locale]/page.tsx`(alternates·verification·description), `type/[slug]`·`system/[slug]`·`compare/[slug]`·`legal/[slug]` 의 `generateMetadata`(alternates). 표지가 꺼지면 `legacyAlternates(pathname)` 를 낸다. 화면 문구와 본문 렌더는 바꾸지 않는다.
- 명시적 제외 (non-goals): JSON-LD(TASK-3), 해설 글 페이지(TASK-4), 사이트맵·robots·llms.txt(TASK-7), 비공개 페이지 메타, `hostPolicy.ts` 의 `X-Robots-Tag`(그대로 둔다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 표지가 꺼진 기본 환경의 지금 메타(기존 렌더·문구 시험), 골든 TC-seo-geo-aeo-010·015, `corepack pnpm build`(CI 환경에 `NEXT_PUBLIC_SITE_URL` 이 없어도 표지가 꺼지면 `getSiteOrigin()` 을 부르지 않는다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`enabledLocales`·`publicPath`)
- 외부 자원·결정: INDEX N절 1(체계 해설·비교 slug 여럿)의 답

## 4. 검증 기준

- [ ] V1 [integration]: TC-seo-geo-aeo-006·032 가 CIC-0002 명령에서 통과한다.
- [ ] V2 [static]: `rg -n "next/headers|headers\(\)|x-forwarded-host" apps/web/server/seo` 결과가 0건이다(요청 호스트를 읽지 않는다). `rg -n "'/ko|\"/ko|\`/ko" apps/web/server/seo` 결과가 0건이다.
- [ ] V3 [golden]: TC-seo-geo-aeo-010·015 가 이 PR 에서도 통과한다(base·PR 결과 표를 PR 본문에 둔다).
- [ ] V4 [static]: CIC-0001 다섯 명령이 종료 코드 0 이다. PR 본문에 `listPublicPages({ ENABLED_LOCALES: 'ko,en' })` 의 kind 별 항목 수와 `paths` 크기 합을 출력한 한 줄을 적는다(유형 32, 해설 글·목록 0).

## N. Notes

- 표지가 꺼진 동작의 정본은 ADR-0011 2절 표다. TC-seo-geo-aeo-033 은 사이트맵·llms.txt 까지 보므로 TASK-7 에서 green 이 된다.
- 등록표 항목은 해설 글 20편이 들어온 뒤(TASK-5) 수가 바뀐다. 그 수를 보는 TC 는 TASK-5·7 이 맡는다.
