<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: seo-geo-aeo
task-id: TASK-5
deps: [TASK-0m, TASK-4]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-seo-geo-aeo-015]
tested-by: [TC-seo-geo-aeo-013, TC-seo-geo-aeo-020, TC-seo-geo-aeo-023, TC-seo-geo-aeo-027, TC-seo-geo-aeo-028, TC-seo-geo-aeo-030, TC-seo-geo-aeo-052]
decided-by: [ADR-0010]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-seo-geo-aeo-TASK-5-a5d74288d1b4
---

# TASK-5: 검색어 조사 기록의 대상 검색어로 한국어·영어 해설 글 각 10편을 글 데이터 파일에 쓰고 문구 테스트를 통과시킨다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-seo-geo-aeo-015(한국어·영어 각 10편), ADR-0010 2절 「글 데이터 꼴」·「글 출처 순서」, ADR-0011 2절 배포 순서 0(검색어 조사 기록이 글 커밋보다 먼저). 문구 기준은 REQ-seo-geo-aeo-019·NFR-seo-geo-aeo-04.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 표지가 켜진 빌드에서 해설 글 20편이 각자의 공개 경로에서 보이고 목록·사이트맵·llms.txt 에 들어간다. 글마다 제목이 조사 기록의 대상 검색어를 담고 첫 문단이 짧은 답이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/content/guides/articles.ko.ts`(`GUIDE_ARTICLES_KO` 10편)·`articles.en.ts`(`GUIDE_ARTICLES_EN` 10편). 글마다 `slug`(ko·en 같은 글은 같은 slug)·`title`(`targetQuery` 를 글자 그대로 담음)·`summary`(같은 언어 안에서 겹치지 않음)·`shortAnswer`·`targetQuery`(조사 기록의 그 행과 같은 문장)·`datePublished`·`dateModified`(`YYYY-MM-DD`, 손으로 적음)·`body`(마지막 블록은 `paragraph`, `compare` 는 많아야 하나). 배열 순서가 목록 순서다.
- 명시적 제외 (non-goals): 검색어 조사 기록 `.planning/epics/seo-geo-aeo/query-research.md` 를 쓰는 일(REQ-seo-geo-aeo-016 은 운영자 몫, 3절), 문구 검사 규칙 바꾸기, 글 페이지·컴포넌트 코드(TASK-4), 한국어·영어 밖 해설 글.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `guide-validate.test.ts`·`guide-copy.test.ts`(CIC-0001), TASK-4 의 widget·integration TC.

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(글 데이터 꼴·검사·문구 테스트·글 페이지)
- 외부 자원·결정: 운영자가 쓴 검색어 조사 기록 `query-research.md`(20행, 열 `slug | lang | target_query | source | researched_on`)가 epic root 에 이 task 의 첫 글 커밋보다 먼저 머지돼 있어야 한다(ADR-0011 2절 배포 순서 0, AC-seo-geo-aeo-016·027). 없으면 이 task 는 blocked 다(INDEX N절 7).

## 4. 검증 기준

- [ ] V1 [integration]: TC-seo-geo-aeo-013·020·023·027·028·030·052 가 CIC-0002 명령에서 통과한다.
- [ ] V2 [static]: `git log --reverse --format='%H %cs' origin/epic/seo-geo-aeo -- .planning/epics/seo-geo-aeo/query-research.md | head -1` 의 커밋이 이 PR 의 첫 커밋보다 먼저이고(`git merge-base --is-ancestor <그 커밋> <이 PR 첫 커밋>` 참), 조사 기록의 `researched_on` 이 모두 이 PR 첫 커밋 날짜 이하다. 조사 기록 20행의 `(slug, lang, target_query)` 와 글 데이터의 `(slug, lang, targetQuery)` 대조표가 PR 본문에 있고 다른 행이 0개다.
- [ ] V3 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 출력에서 `guide copy ko/`·`guide copy en/` 로 시작하는 통과 테스트가 20개이고 `guide copy target count`·`guide articles are valid` 가 통과하며 종료 코드 0 이다.
- [ ] V4 [static]: `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `apps/web/content/guides/articles.ko.ts`·`articles.en.ts`·`.planning/epics/seo-geo-aeo/impl/TASK-5.md` 밖의 경로를 내지 않는다. CIC-0001 다섯 명령이 종료 코드 0 이다.

## N. Notes

- 글은 모델이 쓰고 사람 검수 없이 문구 테스트만으로 병합한다(PRD Q-seo-geo-aeo-07). 문구 테스트가 영어 AI 투를 보지 못하면(INDEX N절 4) 영어 글 품질은 기계로 막히지 않는다.
- 글을 고치는 뒤의 커밋은 `dateModified` 를 손으로 바꾼다(ADR-0010 3절 리스크). 이 task 는 처음 쓰는 판이라 두 날짜가 같아도 된다.

### blocked 사유 (2026-10-28)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 운영자가 쓰는 검색어 조사 기록 query-research.md 가 origin/epic/seo-geo-aeo 에 없어 첫 글 커밋보다 먼저 머지돼야 한다는 명세 조건을 못 맞춤(git log 출력 없음). · 세션 f73cf76d-db3e-4061-9034-2a5b6185b4a6 · 기록: ultra_run_one (2026-10-28)
