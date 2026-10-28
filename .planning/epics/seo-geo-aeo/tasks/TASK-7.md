<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: seo-geo-aeo
task-id: TASK-7
deps: [TASK-0m, TASK-1, TASK-2, TASK-3, TASK-5, TASK-9]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-seo-geo-aeo-001, REQ-seo-geo-aeo-002, REQ-seo-geo-aeo-003, REQ-seo-geo-aeo-007, REQ-seo-geo-aeo-013, NFR-seo-geo-aeo-01, NFR-seo-geo-aeo-02]
tested-by: [TC-seo-geo-aeo-001, TC-seo-geo-aeo-002, TC-seo-geo-aeo-003, TC-seo-geo-aeo-004, TC-seo-geo-aeo-005, TC-seo-geo-aeo-008, TC-seo-geo-aeo-009, TC-seo-geo-aeo-016, TC-seo-geo-aeo-018, TC-seo-geo-aeo-031, TC-seo-geo-aeo-033, TC-seo-geo-aeo-040, TC-seo-geo-aeo-043, TC-seo-geo-aeo-045, TC-seo-geo-aeo-049, TC-seo-geo-aeo-050, TC-seo-geo-aeo-051, TC-seo-geo-aeo-053, TC-seo-geo-aeo-055, TC-seo-geo-aeo-056, TC-seo-geo-aeo-057]
decided-by: [ADR-0009, ADR-0011]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-7: 사이트맵·robots.txt·llms.txt 를 등록표에서 만들고 세 라우트가 한국어 rewrite 를 거치지 않게 하며 전체 공개 페이지에 대한 통합 흐름을 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0009 2절 「사이트맵」·「robots.txt」·「비공개 페이지를 막는 조합」·「세 라우트와 rewrite」·「llms.txt」, ADR-0011 2절 「표지」 표(사이트맵·robots·llms.txt 행). REQ-seo-geo-aeo-001·002·003·007·013, NFR-seo-geo-aeo-01·02. task 여럿(TASK-1~6·9)에 걸친 흐름을 보는 마지막 통합 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 표지가 켜진 빌드의 `/sitemap.xml`·`/robots.txt`·`/llms.txt` 가 켜진 언어판의 공개 페이지(체계 해설·비교는 slug 마다)만 운영 주소로 내고 결과·궁합·초대를 모든 user-agent 에 막는다. 표지가 꺼지면 지금 동작 그대로다. 사이트가 내는 어느 주소에도 `/ko` 가 없고 꺼진 언어 주소가 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/seo/sitemap-entries.ts`(lastmod 는 해설 글만)·`robots-rules.ts`(user-agent `*` 한 묶음, `Allow: /`, 켜진 언어 × `result`·`match`·`invite` 의 글자 그대로 `Disallow`, `Sitemap:` 한 줄)·`llms-txt.ts`(ADR-0009 2절 꼴, 켜진 ko·en 절만, 약관 제외) 몸체. `app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts` 가 표지에 따라 빌더나 `LEGACY_*`·404 를 낸다.
  - `isPrivatePath` 가 TC-seo-geo-aeo-009 의 독립 판정(`privateLike`)과 어긋나면 ADR-0009 6절대로 `splitPublicPath` 의 `rest` 로 판정하게 고친다.
  - 한국어 rewrite: 세 라우트가 `/ko/…` 로 옮겨지면 `defaultLocaleRewrites` 의 keep 목록에 `robots\.txt`·`sitemap\.xml`·`llms\.txt` 를 더한다. 파일 시스템 라우트가 `afterFiles` rewrite 보다 먼저 걸려 바꿀 것이 없으면 PR 본문에 그 근거(TC-seo-geo-aeo-002 결과)만 적는다.
  - 로컬 운영 빌드 확인 절차를 `.planning/epics/seo-geo-aeo/impl/TASK-7.md` 에 적는다: `NEXT_PUBLIC_SITE_URL=<운영 주소> SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm build` 와 같은 커밋의 `ko,en,ja` 빌드, 운영과 같은 실행 길(웨이브 1 TASK-0a 대응표의 OpenNext·Worker 미리보기 명령이나 `pnpm --filter @crossfate/web start`), TC-seo-geo-aeo-045·053 의 `curl` 목록. S5 서명자가 그대로 따른다.
- 명시적 제외 (non-goals): 테스트 파일과 `test/`·`integration_test/` 아래 수정(QA 소유다. TC 단언이 ADR 과 어긋난다고 보이면 고치지 말고 그 TC 와 근거를 적어 blocked `spec_gap` 으로 멈춘다), 봇 이름별 robots 묶음, 와일드카드 규칙, 그룹 경로(`/group/…`·`/join`) 막기(ADR-0009 N절 상류 확인 요청 답 전), `worker.ts`·`hostPolicy.ts` 의 `X-Robots-Tag`, CI workflow 환경값(인프라 소유, INDEX N절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 한국어 접두어 없는 주소의 rewrite, 기존 www·workers.dev 이동 규칙, 비공개 페이지 noindex 메타, 표지가 꺼진 빌드의 지금 동작, 해설 글 이동 규칙(TASK-4).

## 3. 의존성

- 선행 task: TASK-0m(웨이브 2 스텁과 고친 인수 테스트), TASK-1(rewrite 규칙이 있는 `i18n/config.ts`), TASK-2(등록표·운영 주소·표지·`LEGACY_*`), TASK-3(JSON-LD), TASK-5(글 20편, 사이트맵·llms.txt 의 기대 집합), TASK-9(`countPublicPages`, TC-001·057 의 개수와 `faqItemsFor`, TC-051 의 `FAQPage` 블록 수)
- 외부 자원·결정: 서명(TC-seo-geo-aeo-045·053)은 S5 시험 대상 커밋으로 사람이 한다.

## 4. 검증 기준

- [ ] V1 [integration]: TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다.
- [ ] V2 [integration]: TC-seo-geo-aeo-049·050·051 이 통과하고 출력 줄 `사이트맵 주소 <n>: 200 아님 0, noindex 0, 대표 주소 다름 0`, `대체 주소 어긋남 0, 사이트맵 밖 0, 검사 <n>`(`ENV_OPS`·`ENV_JA` 두 줄), `JSON-LD 블록 <n>: 파싱 실패 0, context 다름 0, 필수 속성 빠짐 0` 을 PR 본문에 옮긴다.
- [ ] V3 [static]: `NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm build` 와 `ENABLED_LOCALES=ko,en,ja` 판이 종료 코드 0 이다(ADR-0011 7절의 켠 빌드 확인). 값 없는 CIC-0001 다섯 명령도 종료 코드 0 이다. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 에 `test/`·`integration_test/` 아래 경로가 0개다.
- [ ] V4 [device]: TC-seo-geo-aeo-045·053 서명 준비. `impl/TASK-7.md` 에 두 빌드·실행 명령과 `curl` 대상 목록이 테스트 계획 TC 동작 칸과 같은 순서로 있고, 이 PR 의 세션이 로컬에서 그 목록을 한 번 돌린 응답 머리 줄(`/sitemap.xml`·`/robots.txt`·`/llms.txt`·`/`·`/en`·`/guides/no-such-guide`·`/ja` 각 상태)을 PR 본문에 붙인다.

## N. Notes

- 웨이브 2 재계획(2026-10-28): 웨이브 1 PR #172 는 인수 테스트 두 파일을 고쳐 `scope_violation` 으로 막혔다. 그 테스트의 고정 개수·부분 문자열 단언은 S3 재승인 테스트 계획과 웨이브 2 TASK-0b 가 고친다. 이 task 는 그 위에서 다시 돈다. 체계 해설·비교 slug 질문(INDEX N절 옛 1)은 Q-seo-geo-aeo-20 답으로 닫혔다.
- robots.txt 로 막힌 비공개 주소가 밖의 링크로 주소만 색인될 위험과 링크 미리보기 봇 영향은 ADR-0009 3절 리스크에 두고 받아들였다. 미리보기 봇에 열지와 그룹 경로를 막을지는 ADR-0009 N절 상류 확인 요청(제안 표지 `[S2]`)의 답을 기다린다.
- TC-seo-geo-aeo-049 의 HTTP 상태·`X-Robots-Tag` 부분은 TC-seo-geo-aeo-045 가 같은 사이트맵 주소로 사람 확인을 덧붙인다.

### blocked 사유 (2026-10-28)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #172 · head 49084b4 · scope: {"git_only": [], "own": [".planning/epics/seo-geo-aeo/impl/TASK-7.md"], "partial": false, "paths": 20, "role": "engineer", "violations": [{"kind": "foreign_owned", "path": "integration_test/acceptance/seo-geo-aeo/private-release.test.ts", "repo": "source"}, {"kind": "foreign_owned", "path": "integration_test/acceptance/seo-geo-aeo/sitemap.test.ts", "repo": "source"}]} · 검증: sdlc_task_verify (2026-10-28)
