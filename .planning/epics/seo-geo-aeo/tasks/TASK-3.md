<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: seo-geo-aeo
task-id: TASK-3
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-seo-geo-aeo-008, REQ-seo-geo-aeo-009, REQ-seo-geo-aeo-011, REQ-seo-geo-aeo-012, NFR-seo-geo-aeo-03]
tested-by: [TC-seo-geo-aeo-011, TC-seo-geo-aeo-012, TC-seo-geo-aeo-014, TC-seo-geo-aeo-015]
decided-by: [ADR-0009]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-seo-geo-aeo-TASK-3-6c422a70a5dd
---

# TASK-3: JSON-LD 빌더와 서버 컴포넌트를 두고 홈·FAQ 페이지·유형·체계 해설·비교에 화면과 같은 값으로 단다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0009 2절 「JSON-LD 형식과 필수 속성」 표·「같은 문장 보장」·「결정적 직렬화」. REQ-seo-geo-aeo-008·009·011·012, NFR-seo-geo-aeo-03.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 표지가 켜지면 홈은 `WebSite`·`Organization`, FAQ 를 보이는 페이지는 `FAQPage`, 유형·체계 해설·비교는 `WebPage` 블록을 서버 렌더 HTML 에 낸다. 같은 페이지·언어면 시각·호스트와 상관없이 같은 문자열이다. 해설 글 `Article`(TASK-4)이 같은 빌더를 쓴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/seo/json-ld.ts`(`JSONLD_REQUIRED` 는 ADR-0009 2절 표 그대로, 빌더는 표의 키 순서, `serializeJsonLd` 는 들여쓰기 없는 `JSON.stringify` 뒤 `<` → `<`, `missingJsonLdProperties`)와 `apps/web/components/seo/JsonLdScript.tsx`.
  - 고치는 기존 파일: 홈·`type/[slug]`·`system/[slug]`·`compare/[slug]` 페이지 본문에 `JsonLdScript`, FAQ 를 보이는 공개 페이지(TASK-0a 대응표)에 `faqPageJsonLd`. `h1` 문자열·설명 메타·`FaqItem[]` 은 화면이 쓰는 같은 변수로 넘긴다. FAQ 답의 마크업은 화면 텍스트(태그를 뗀 것)로 넘긴다. `lib/faq.ts` 꼴이 다르면 어댑터를 둔다. 표지가 꺼지면 블록을 내지 않는다.
- 명시적 제외 (non-goals): `Article` 블록을 해설 글 페이지에 다는 일(TASK-4, 빌더 `articleJsonLd` 는 이 task 가 만든다), 약관·해설 글 목록(JSON-LD 없음), 비공개 페이지, 화면 문구.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 페이지 본문 텍스트(TC-seo-geo-aeo-015 골든), 표지가 꺼진 기본 환경의 기존 렌더 시험, 하이드레이션 경고 없음.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`absoluteUrl`·`hreflangOf`·`homeDescription`·`publicPageHeading`·등록표, 홈 페이지 파일을 함께 고친다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: TC-seo-geo-aeo-011·012·014 가 CIC-0002 명령에서 통과한다.
- [ ] V2 [golden]: TC-seo-geo-aeo-015 와 TC-seo-geo-aeo-010 이 이 PR 에서도 통과한다(base·PR 결과 표를 PR 본문에 둔다).
- [ ] V3 [static]: `rg -n "new Date|Date\.now|Math\.random|headers\(|process\.env\.(?!NEXT_PUBLIC_SITE_URL)" -P apps/web/server/seo/json-ld.ts` 결과가 0건이다. `JsonLdScript.tsx` 에 `"use client"` 와 훅이 없다(`rg -n "use client|use[A-Z]" apps/web/components/seo/JsonLdScript.tsx` 0건).
- [ ] V4 [static]: CIC-0001 다섯 명령이 종료 코드 0 이다.

## N. Notes

- TC-seo-geo-aeo-016(시각·호스트 네 조합 바이트 같음)은 해설 글 첫 ko·en 글을 함께 보므로 글 20편이 들어온 뒤 TASK-7 이 맡는다. 이 task 의 빌더가 그 TC 의 직접 호출 부분을 이미 만족해야 한다.
