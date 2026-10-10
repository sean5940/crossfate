<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: repo-hygiene
task-id: TASK-3
input-docs:
  - .planning/epics/repo-hygiene/brief.md
  - .planning/epics/repo-hygiene/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 핵심 결정을 docs/adr 로 옮기고 supabase 잔재를 지운다

## 판정 요약

- 만드는 것: `docs/adr/` 에 아키텍처 결정 기록(ADR) 다섯 편(0001~0005)을 새로 쓴다. `supabase/.temp/` 두 파일을 지운다. `docs/architecture.md` 5절을 ADR 링크 목록으로 바꾸고 AGENTS.md 「핵심 결정」의 TBD 줄과 architecture.md 의 supabase 줄·설계 스펙 줄을 실제 내용으로 닫는다. 설계 스펙은 맨 위에 frontmatter 를 새로 달아 시점 박제를 표시하고 기존 줄은 한 줄도 안 고친다. 코드는 바꾸지 않는다.
- 지금 판정할 것:
  1. 옮길 결정 범위는 brief Q2(brief.md 90행) 권고 다섯 그대로다. 무인 실행이라 사용자에게 되묻지 않고 권고 범위를 택했다. task 「3. 의존성」은 "권고 범위와 다르게 하려면 묻는다"고 했으므로 같게 가는 이 문서는 묻지 않는다.
  2. 근거 해시 출처가 task 문구와 다르다. brief Q2 는 다섯 결정을 "architecture.md 5절의 결정 중"이라 했지만 5절(212~228행 14항목)에는 (4) 약관 나라 × 언어 판과 (5) 영역 순서가 없다. 5절은 `badbfcd` 까지의 커밋으로 쓰였고 두 결정은 그 뒤 커밋에 있다. 해시를 5절에서 못 가져와 `git log` 와 `git show` 로 찾아 실재를 확인했다. (4)는 `33b2e83`·`ba495b0` 이고 (5)는 `d51bdaf`·`5a55c3d` 다. 새 결정이 아니라 커밋 본문과 `docs/conventions.md` 160행과 `apps/web/lib/legal.ts` 주석에 이미 있는 결정이다. 이 둘도 ADR 로 옮기는 것이 Q2 의 뜻이라고 읽었다.
  3. 설계 스펙에는 frontmatter 가 아예 없다(1행이 `# crossfate (교차운세) 설계 문서`). task 「2. 범위」의 "frontmatter 에 표시한다"를 맨 위에 새 블록을 더하는 일로 읽었다. `status: superseded` 와 `superseded-by: docs/architecture.md` 를 달고 박제 사실은 frontmatter 안 YAML 주석에 적는다. 대안인 `status: active` 에 주석만 다는 방식은 10.1·10.4·18·19 절이 지금 코드와 다르다는 사실과 맞지 않아 고르지 않았다.
  4. ADR 템플릿이 둘이다. 저장소의 `docs/adr/0000-template.md` 는 adr/v1.0(1~5절)이고 글로벌 `adr.md.tmpl` 은 adr/v1.1(6·7절 추가)이다. task 가 둘을 같이 따르라고 했으므로 상위인 v1.1 을 쓰고 6·7절은 `_N/A_` 로 둔다. V1 의 다섯 칸은 이렇게 짝지었다. 상태는 frontmatter `status` / 맥락은 1절 / 결정은 2절 / 결과는 3절 / 근거 커밋은 5절의 `- 근거 커밋:` 줄이다. `status` 는 `active` 로 둔다. `proposed`(제안 단계)로 두지 않는 것은 이미 코드에 들어간 결정을 적기 때문이다.
  5. task 「2. 범위」 문구에 없는 인접 수정 두 가지를 넣었다. (a) 5절에서 ADR 로 안 옮긴 결정 10개는 지우지 않고 5절에 남긴다. 지우면 커밋 해시 색인이 사라진다. (b) architecture.md 2절 40행 "ADR 문서가 없어"와 2절 표 두 행의 "없음. 커밋 …"은 ADR-0001 이 생기면 거짓이 되므로 같이 고친다. 둘 다 같은 파일 안이고 TBD 를 닫는 일과 한 묶음이다.
- 남은 위험: ADR 은 본문이 불변이라(AGENTS.md 「산출물 처리 규칙」) 한번 들어가면 고치지 못한다. 근거는 커밋 본문을 읽고 요약한 것이어서 오독이 있을 수 있다. 기계 검증(V1~V3)은 구조와 해시 실재와 grep 까지만 본다. ADR 이 결정을 정확히 옮겼는지는 못 본다. 이 부분은 PR 리뷰에서 사람이 원문 커밋과 대조해야 한다. 영역 순서처럼 이유가 기록에 없는 결정은 "사용자 결정이고 사유 기록 없음"으로 적게 했다. 문서만 바꾸는 batch 에도 게이트 래퍼는 install·test·typecheck·lint·build 를 전부 돌려서 batch 7개 모두에 시간이 든다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| AGENTS.md 64행 "소축 19개 … 바꾸면 설계 문서와 테스트를 함께 고친다"의 '설계 문서'가 시점 박제가 된 설계 스펙을 뜻하는지 | 사용자 | 스펙을 뜻하면 이 줄과 시점 박제가 충돌한다. 줄을 `docs/architecture.md` 등으로 고칠지 정한다. `packages/axes/src/definitions.ts` 4행 주석("설계 문서 5.3절과 같아야 한다")도 같은 질문이다. 이번 task 는 두 곳 다 안 건드린다 |

## 1. 가정·전제

- A1: 옮길 결정과 번호는 Q2 나열 순서 그대로 고정한다. 0001 Cloudflare Workers + D1 / 0002 결과 주소에 생년월일을 넣지 않음 / 0003 교차 비교는 접힘 안 / 0004 약관은 나라 × 언어 판 / 0005 영역 순서. 이 다섯 외에는 만들지 않는다. `docs/adr/0000-template.md` 는 건드리지 않는다.
- A2: 이 task 는 새 결정을 만들지 않는다. ADR 의 맥락과 이유와 대안은 커밋 본문 / 설계 스펙 / `docs/conventions.md` / `docs/architecture.md` / 코드 주석에 적힌 것만 쓴다. 기록에 이유가 없으면 "기록 없음"이라 적고 지어 쓰지 않는다. 대안 칸의 항목도 같은 기록에서 뽑은 것만 쓰며 뽑은 곳은 3절 batch 명세에 적었다.
- A3: 새 ADR 의 frontmatter 는 adr/v1.1 을 따르고 값은 이렇게 둔다. `created`·`last-reviewed` 는 2026-10-09 / `status: active` / `project: crossfate` / `stack: nextjs` / `adr-id` 는 따옴표를 붙인 문자열(`'0001'`). 따옴표가 없으면 YAML 이 숫자로 읽는다. 템플릿 0000 도 따옴표를 쓴다. 결정이 내려진 날짜는 1절 Context 본문에 적는다. frontmatter 에는 두지 않는다.
- A4: 파일 이름은 `NNNN-<영문 kebab slug>.md` 다(`_conventions.md` 5b). 이름은 3절 표에 고정했다. architecture.md 링크와 V1 확인이 이 이름을 쓴다.
- A5: ADR 6절(공개 API 시그니처)과 7절(CI 체크)은 `_N/A_` 로 두고 사유를 한 줄씩 적는다. 다섯 결정 모두 새로 생기는 공개 심볼이 없다(이미 코드에 있는 결정을 적을 뿐이다). CI 는 아직 없다(architecture.md 209행 "CI: 없다").
- A6: `supabase/.temp/` 는 `git rm -r supabase` 로 지운다. 무인 워커 allowlist 에 `rm` 은 없고 `git rm` 은 있다. `linked-project.json` 에 Supabase 프로젝트 ref 가 들어 있지만 비밀값은 아니다. 이력 다시 쓰기는 이 task 범위 밖이라 이력은 그대로 둔다. 두 파일은 `671af31` 에서 들어왔고 `28c9258` 이 나머지를 걷어낼 때 남았다. 이 폴더를 읽는 곳이 없음을 확인했다. 루트와 `apps/web` 의 `package.json` 과 AGENTS.md 와 `docs/conventions.md` 와 `docs/legal-launch-checklist.md` 에 `supabase` 는 0건이다. architecture.md 에는 6줄(45·87·180·224·241·253행)이 있다. 87·180행은 이번에 고친다. 45·224행은 이력 서술이고 241행은 설계 스펙 설명이고 253행은 근거 목록이라 그대로 둔다.
- A7: architecture.md 에서 바꾸는 곳은 아래뿐이다(줄 번호는 base 67ff001 기준).
  - 3절 폴더 구조: 87행 `supabase/.temp/` 줄을 지운다(batch 1). `docs/` 아래에 `adr/` 줄을 더한다(batch 7).
  - 4.3절 180행 Supabase 줄: TBD 문장을 "두 파일도 repo-hygiene TASK-3 에서 지웠다"로 바꾼다(batch 1).
  - 2절 40행 문장과 44·45행 「근거 ADR」 칸: ADR-0001 링크를 단다(batch 7).
  - 5절 212~230행: ADR 링크 목록과 남은 결정 목록으로 바꾼다(batch 7). 제목 `## 5. 핵심 ADR 인덱스` 와 번호는 그대로 둔다. AGENTS.md 가 "5번 섹션"으로 가리킨다.
  - Notes 241행 설계 스펙 줄: TBD 문장을 시점 박제 사실로 바꾼다(batch 7).
  - 새로 쓰는 문장에 `TBD` 라는 글자를 넣지 않는다. V3 grep 이 글자를 센다.
- A8: AGENTS.md 는 27행 한 줄만 바꾼다. 28행 "핵심 결정 요약: `docs/architecture.md` 5번 섹션"은 그대로 둔다. AGENTS.md 에 스펙 시점 박제 문장은 넣지 않는다. 64행과의 충돌을 키우기 때문이다. 박제 표시는 스펙 frontmatter 와 architecture.md Notes 가 맡는다.
- A9: 게이트 칸은 전부 `static` 이다. 이 task 는 코드를 안 바꾸고 파일과 문서 상태를 명령으로 읽어 세는 검증뿐이다(TASK-1 의 V2 와 같은 해석). 게이트 이름은 Flutter 기준 용어라 "문서·저장소 상태를 읽어 센다"의 뜻으로 읽는다. 검사 스크립트를 저장소에 새로 두지 않는다. 명령은 3절 「공통 확인 세트 S」에 적었다.
- A10: 새 화면·뷰가 없고 결함 수정도 아니다. 컨테이너 대안 표와 근본 원인 표는 두지 않는다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 가 없어 테스트 파일도 새로 쓰지 않는다.
- A11: 무인 워커 allowlist(`ultra.config.json`)에 `git ls-files`·`git cat-file`·셸 `grep`·`ls` 가 없다. 그래서 워커의 확인 수단은 `Grep`·`Glob`·`Read` 도구와 `git status`·`git diff`·`git log` 로 잡았다. V2 원문 명령 `git ls-files supabase` 는 오케스트레이터가 batch 1 커밋 뒤에 한 번 더 돌린다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `supabase/.temp/cli-latest` | 삭제 | 추적 파일이다(내용 `v2.116.0`). 쓰는 곳이 없다(V2) | read, qmd |
| `supabase/.temp/linked-project.json` | 삭제 | 추적 파일이다(Supabase 프로젝트 ref). 쓰는 곳이 없다(V2) | read, qmd |
| `docs/adr/0001-cloudflare-workers-d1.md` | 신규 | ADR-0001. `docs/adr/` 는 실재하고 지금은 `0000-template.md` 하나뿐이다(V1) | read |
| `docs/adr/0002-result-url-without-birthdate.md` | 신규 | ADR-0002(V1) | read |
| `docs/adr/0003-cross-comparison-in-fold.md` | 신규 | ADR-0003(V1) | read |
| `docs/adr/0004-legal-by-country-and-language.md` | 신규 | ADR-0004(V1) | read |
| `docs/adr/0005-domain-order.md` | 신규 | ADR-0005(V1) | read |
| `docs/architecture.md` | 수정 | 2절 40·44·45행 / 3절 87행과 `docs/` 트리 / 4.3절 180행 / 5절 212~230행 / Notes 241행(V1 V3) | read, qmd |
| `AGENTS.md` | 수정 | 「핵심 결정 (ADR)」 27행의 ADR TBD(V3) | read, qmd |
| `docs/superpowers/specs/2026-09-06-crossfate-design.md` | 수정(맨 위에 frontmatter 추가 / 기존 줄 변경 0) | 시점 박제 표시. 지금 파일에 frontmatter 가 없다(task 2절) | read, qmd |

ADR 이 인용하는 파일이다. 모두 이 worktree 에서 실재를 확인했고 이번에는 읽기만 한다.

- 0001: `apps/web/wrangler.jsonc` / `apps/web/worker.ts` / `apps/web/open-next.config.ts` / `apps/web/lib/db/index.ts` / `apps/web/lib/db/types.ts` / `apps/web/lib/db/d1.ts` / `apps/web/lib/db/file.ts` / `apps/web/lib/__tests__/db.test.ts` / `apps/web/migrations/0001_init.sql`
- 0002: `apps/web/app/[locale]/result/[id]/page.tsx` / `apps/web/app/[locale]/match/[id]/page.tsx` / `apps/web/app/[locale]/invite/[id]/page.tsx` (세 파일 모두 `robots: { index: false, follow: false }` 를 확인함)
- 0003: `apps/web/components/DomainSection.tsx` / `apps/web/components/FortunePanels.tsx` / `apps/web/components/MatchPanels.tsx` / `apps/web/components/MatchCard.tsx` / `packages/narrate/src/__tests__/narrate.test.ts`
- 0004: `apps/web/lib/legal.ts` (`EDITIONS` `editionFor`) / `apps/web/lib/__tests__/legal.test.ts` / `apps/web/i18n/legal/` (KR.ko 외 11개 판) / `apps/web/app/[locale]/legal/[slug]/page.tsx` / `apps/web/lib/geo/blocked.ts` / `docs/legal-launch-checklist.md` / `docs/research/legal/`
- 0005: `packages/axes/src/definitions.ts` (`DOMAINS`) / `docs/conventions.md` 160행

**손대지 말 것**:
- `docs/conventions.md` 의 TBD 셋(파일 크기 67행 / 커버리지 96행 / 머지 정책 109행). task non-goal 이다. V3 는 AGENTS.md 와 architecture.md 만 본다.
- 설계 스펙의 기존 본문 전부(1행부터 끝까지). 위에 frontmatter 를 더할 뿐이다.
- AGENTS.md 의 64행("설계 문서와 테스트를 함께 고친다") / 28행(`docs/architecture.md` 5번 섹션 포인터) / 「산출물 처리 규칙」 절.
- architecture.md `## 5.` 제목의 번호와 이름 / 2절 표의 다른 세 행(서술 문장·워크스페이스 패키지 빌드·스타일) / 4.5절 209행 `CI: 없다`.
- `docs/adr/0000-template.md` / README.md(설계 스펙 링크 그대로) / 코드와 `wrangler.jsonc`.
- `.planning/` 의 다른 파일.

## 3. Commit 로드맵

각 batch 는 파일 5개 이하 변경 200줄 이하로 맞췄고 책임 하나가 커밋 하나다. 문서 task 라 테스트 코드를 새로 쓰는 batch 는 없다. 게이트와 테스트는 래퍼로만 돌린다. 테스트 러너(vitest 등)를 직접 부르지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | supabase 잔재를 지우고 architecture.md 의 흔적을 맞춤 | `supabase/.temp/cli-latest` `supabase/.temp/linked-project.json` `docs/architecture.md` | V2: `git rm -r supabase` 뒤 `git status --short supabase` 가 삭제 두 줄이다. V3 중간 확인: architecture.md 의 TBD 줄에서 Supabase 줄이 빠지고 설계 스펙 줄만 남는다. 게이트 래퍼 green |
| 2 | ADR-0001 Cloudflare Workers + D1 | `docs/adr/0001-cloudflare-workers-d1.md` | 공통 확인 세트 S. 게이트 래퍼 green |
| 3 | ADR-0002 결과 주소에 생년월일을 넣지 않음 | `docs/adr/0002-result-url-without-birthdate.md` | S. 게이트 래퍼 green |
| 4 | ADR-0003 교차 비교는 접힘 안 | `docs/adr/0003-cross-comparison-in-fold.md` | S. 게이트 래퍼 green |
| 5 | ADR-0004 약관은 나라 × 언어 판 | `docs/adr/0004-legal-by-country-and-language.md` | S. 게이트 래퍼 green |
| 6 | ADR-0005 영역 순서 | `docs/adr/0005-domain-order.md` | S. 게이트 래퍼 green |
| 7 | 5절을 ADR 링크로 바꾸고 설계 스펙을 시점 박제로 표시 | `docs/architecture.md` `AGENTS.md` `docs/superpowers/specs/2026-09-06-crossfate-design.md` | V1 연결 확인과 V3 최종 grep. 스펙 diff 삭제 0줄. 5번 섹션 포인터 회귀 확인. 게이트 래퍼 green |

게이트 래퍼는 batch 마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/chore/repo-hygiene-task-1` 한 줄이다. 마지막 줄이 `GATE_VERIFY_RESULT=green` 이어야 한다. 코드를 안 바꾸는 task 라 이 게이트는 회귀가 없다는 확인이다. 삭제한 파일을 빌드가 읽지 않는지도 batch 1 에서 이 게이트가 본다.

batch 순서는 1 → 2~6 → 7 이다. 7이 ADR 파일을 링크하므로 2~6 뒤에 와야 한다. 2~6 은 서로 독립이다. 승인자가 batch 를 줄이고 싶으면 ADR 두 편씩 묶어도 된다. 한 편을 90줄 안쪽으로 쓰면 두 편이 200줄 안에 든다. 합쳐서 200줄을 넘으면 뒤 편을 따로 나눈다.

커밋 메시지는 `docs/conventions.md` 6절을 따른다. `<type>: <한국어 요약>` 형식이고 scope 괄호는 없다. 본문은 `- ` 목록이고 끝에 검증 결과를 적는다. 워커는 커밋하지 않고 오케스트레이터가 한다.

- batch 1: `chore: 쓰지 않는 supabase/.temp 잔재를 지움`
- batch 2: `docs: Cloudflare Workers 와 D1 을 고른 결정을 ADR-0001 로 옮김`
- batch 3: `docs: 결과 주소에 생년월일을 넣지 않는 결정을 ADR-0002 로 옮김`
- batch 4: `docs: 교차 비교를 접힘 안에 두는 결정을 ADR-0003 으로 옮김`
- batch 5: `docs: 약관을 나라 × 언어 판으로 쓰는 결정을 ADR-0004 로 옮김`
- batch 6: `docs: 영역 순서 결정을 ADR-0005 로 옮김`
- batch 7: `docs: architecture.md 5절을 ADR 링크로 바꾸고 설계 스펙을 시점 박제로 표시함`

**공통 확인 세트 S** (ADR 파일 하나마다 돌린다. 도구는 `Grep` `Read` `Bash(git log)` 만 쓴다)

1. `Grep` 패턴 `^## ` 를 output_mode count 로 돌리면 8 이다. 제목은 순서대로 `## 1. Context` / `## 2. Decision` / `## 3. Consequences` / `## 4. Alternatives Considered` / `## 5. References` / `## 6. 공개 API 시그니처` / `## 7. CI 체크` / `## N. Notes` 다.
2. `Grep` 패턴 `^status: ` 는 `status: active` 한 줄이다. `Grep` 패턴 `^adr-id: ` 는 그 batch 번호의 문자열(예 `'0001'`)이다.
3. `Grep` 패턴 `\{\{|<한 문장>|<대안명>|TBD` 는 출력이 없다. 템플릿 빈칸 문구와 `TBD` 글자가 남지 않았다.
4. `Grep` 패턴 `\p{Han}` 은 출력이 없다. 한자가 섞이지 않았다. 이모지도 없어야 한다(Read 로 눈 확인).
5. `Grep` 패턴 `^- 근거 커밋:` 은 정확히 한 줄이고 해시 목록이 아래 batch 명세와 같다.
6. 파일에 적은 모든 해시(7글자. `근거 커밋` 줄과 본문)에 `git log -1 --format=%h <해시>` 를 돌리면 같은 해시가 그대로 출력된다.
7. `Read` 로 1·2·3·5절 아래에 빈 절이 없고 Risks 표 행이 비어 있지 않음을 본다. `Grep` 패턴 `^\|   \|   \|   \|$` 는 출력이 없다. 파일이 90줄 안쪽이다(`Grep` 패턴 `^` 를 count 로).

**batch 별 작성 명세** (ADR 본문 재료다. 괄호는 근거 위치다. 여기 없는 이유와 대안을 더하지 않는다)

공통 틀: 1절 Context 에 결정일과 문제를 적는다. 2절 Decision 에 `**결정**:` 한 문장과 부연을 둔다. 3절 Consequences 에 Positive·Negative·Risks 표를 둔다. 4절 Alternatives 에 A·B 를 둔다. 5절 References 첫 줄은 `- 근거 커밋: ...` 이고 그 아래에 근거 문서와 코드 경로를 위 2절 목록에서만 고른다. 6·7절은 `_N/A_` 와 한 줄 사유다. N 절은 `_N/A_` 이거나 "대안 B 는 커밋에 명시되지 않아 어디서 뽑았다" 같은 근거 메모다. 문체는 `~/.ai-config/references/korean-writing-style.md` 기준이다.

- batch 2: ADR-0001 `0001-cloudflare-workers-d1.md`. 제목은 "배포는 Cloudflare Workers(OpenNext)로 하고 저장은 D1 로 한다". input-docs 는 설계 스펙과 `docs/architecture.md` 다. 근거 커밋은 `446a2b0` `28c9258` `c28a345` `a3364b0` 이다.
  - Context: 스펙 10.1 원안은 Vercel + Supabase(Postgres)였다. 2026-09-07 `c28a345` 가 저장소를 인터페이스로 두고 파일과 Supabase 구현을 붙였다(파일 쪽은 계정 없이 바로 돌려 보게 남김). 2026-09-25 `446a2b0` 이 배포를 Cloudflare Workers 로 옮겼다(Vercel Pro 월 20달러 대신 무료로 상업적 이용이 되고 동아시아 접근이 빠르다). 같은 날 `28c9258` 이 DB 를 D1 로 옮겼다. Supabase 무료 플랜은 방치되면 잠들어 서비스가 멈췄고 이번에 겪었다. D1 은 잠들지 않고 Workers 에 내장이라 더 빠르며 무료 한도로 상업적 이용이 된다.
  - Decision: 배포는 Cloudflare Workers(OpenNext)로 하고 운영 저장은 D1 로 한다. `lib/db/index.ts` 는 D1 바인딩이 있으면 `d1Store` 를 쓰고 없으면(로컬 `next dev`) `fileStore` 를 쓴다. 표 변경은 `apps/web/migrations/` 이관 파일로 한다(architecture.md 4.3 4.5).
  - Consequences: Positive 는 잠들지 않음 / Workers 에 내장 / workerd 프리뷰에서 Turbopack 빌드와 OG 이미지와 결과 생성~삭제 cascade 가 도는 것을 확인함(`446a2b0` `28c9258`)이다. Negative 는 Workers 런타임 제약(`node:fs` 없음 / 아이디는 Web Crypto / Satori 가 웹피를 못 읽음. AGENTS.md)과 서버 중개(브라우저가 D1 에 닿을 길이 없어 모든 읽기와 쓰기를 서버가 맡고 공개 열쇠와 행 수준 보안이 없다. architecture.md 4.3)와 저장소 두 구현을 함께 지켜야 함(AGENTS.md)이다. 무료 요금제의 요청당 CPU 10ms 로는 페이지와 공유 이미지가 503 이라 Workers Paid 와 `limits.cpu_ms: 30000` 이 전제다(`a3364b0`). 처음 근거였던 "무료로 상업적 이용"은 CPU 한도에서 일부 뒤집혔다고 사실대로 적는다. Risks 표 후보는 무료 계정 배포 거절(`a3364b0` 본문)과 두 저장소 구현이 갈라짐(`apps/web/lib/db/types.ts` 와 `db.test.ts` 로 확인)이다.
  - Alternatives: A 는 Vercel + Supabase(스펙 10.1 원안)이고 거절 이유는 위 두 커밋 본문(월 20달러 / 잠듦)이다. B 는 파일 저장소를 운영에도 쓰는 것이고 거절 이유는 architecture.md 4.3 의 "동시 쓰기에 맞지 않는다"이다. B 는 커밋에 대안으로 명시되지 않아 4.3 서술에서 뽑았다고 N 절에 적는다.
  - 쓰지 말 것: 비용 숫자 추정 / 성능 수치 / 향후 계획.
- batch 3: ADR-0002 `0002-result-url-without-birthdate.md`. 제목은 "결과와 궁합 주소에 생년월일을 넣지 않는다". input-docs 는 설계 스펙이다. 근거 커밋은 `0650c87` `473086a` 이다.
  - Context: 2026-09-06 `0650c87`. 경쟁 서비스는 입력을 주소 슬러그에 인코딩한다. 그러면 링크만으로 남의 생일을 복원할 수 있고 궁합은 두 사람 생일이 한 주소에 들어간다(스펙 8절도 같은 말이다).
  - Decision: 결과는 무작위 아이디로 저장하고 주소에 생년월일을 넣지 않는다. 개인 결과와 궁합과 초대 화면은 검색에서 뺀다(`robots: { index: false, follow: false }`. 세 page.tsx 에서 확인함).
  - Consequences: Positive 는 링크만으로 생일을 복원하지 못함 / 삭제 요청 시 실제로 지울 수 있음(스펙 8) / 결과 지우기 버튼은 결과를 만든 브라우저(HMAC 서명 쿠키)에만 보이고 지우면 궁합도 지워짐(`473086a`)이다. Negative 는 서버 저장이 필요하고 보관 기간이 생김(결과 3년 / 구매 기록 5년. `473086a`)과 개인 결과에는 검색 유입이 없어 검색 자산을 유형·체계·비교 페이지로 따로 만든다(스펙 9)이다. `473086a` 가 "링크로는 생일을 알 수 없다" 고지를 바로잡았다. 결과 화면에는 태어난 해가 나오므로 주소에 생일이 없다는 것과 화면에 생일 정보가 없다는 것은 다르다고 쓴다. Risks 표 후보는 무작위 아이디가 사실상의 자물쇠라 링크를 아는 사람은 연다(`c28a345` 본문)와 noindex 가 빠지면 남의 궁합이 색인된다(`0650c87` "사고다")이다.
  - Alternatives: A 는 입력을 주소에 인코딩하는 경쟁 서비스 방식이고 거절 이유는 Context 에 있다. B 는 개인 결과도 색인에 허용하는 것이고 거절 이유는 `0650c87` 의 "남의 궁합이 색인되는 건 사고다"이다.
- batch 4: ADR-0003 `0003-cross-comparison-in-fold.md`. 제목은 "교차 비교는 화면의 접힘 안에만 둔다". input-docs 는 설계 스펙이다. 근거 커밋은 `8c3b7fe` `f2d789f` 이다.
  - Context: 스펙 1·2·3절은 체계들이 엇갈리는 지점을 숨기지 않는 것을 차별점으로 삼았다. `0650c87` 구현은 갈림이 나온 축을 맨 위에 세웠다. 2026-09-07 `8c3b7fe` 가 이를 잘못이라 했다. 일치와 갈림은 결과를 만드는 내부 방법이고 운세를 보러 온 사람은 그것을 알고 싶어 하지 않는다는 이유다.
  - Decision: 몇 개 축이 엇갈렸는지와 어느 체계가 뭐라 했는지는 접힘 안에만 둔다. 영역마다 결론 한 줄과 문단과 짚어줄 점을 앞에 세우고 축별 판단은 접는다(`8c3b7fe`). 궁합도 점수와 총평 중심으로 짜고 체계 이야기는 접힘 안으로 내린다(`f2d789f`). AGENTS.md 「사용자 노출 문구」 첫 항목과 `docs/conventions.md` 7절이 이 결정을 규칙으로 적고 있다.
  - Consequences: Positive 는 사용자가 알고 싶은 것이 먼저 보임과 화면 문장에 체계 이야기가 새는지를 테스트로 막음이다(`8c3b7fe` 본문. 갈림 설명 두 개에서 "체계마다"가 새던 것을 이 테스트로 찾아냈다. `narrate.test.ts` 금지어). Negative 는 스펙이 차별점으로 든 "엇갈림을 보여준다"가 첫 화면에서 안 보인다는 점이다. Risks 표 후보는 새 문구가 체계 이야기를 접힘 밖으로 흘림(금지어 테스트로 확인)이다.
  - Alternatives: A 는 일치와 갈림을 화면 주인공으로 두는 것(스펙 원안 / `0650c87`)이다. B 는 궁합 카드마다 "체계 합의" 배지를 다는 것이고 `f2d789f` 가 걷었다. 섹션이 이미 잘 맞는 부분과 부딪히는 부분으로 나뉘어 같은 말을 두 번 하는 셈이어서다.
- batch 5: ADR-0004 `0004-legal-by-country-and-language.md`. 제목은 "약관은 나라 × 언어 판으로 따로 쓴다". input-docs 는 `docs/legal-launch-checklist.md` 다. 근거 커밋은 `33b2e83` `ba495b0` `473086a` 이고 관련 커밋 줄에 `daf491d` 를 적는다.
  - Context: 2026-09-25 `ba495b0`. 약관을 나라마다 그 나라 법(소비자보호 / 개인정보 / 디지털 콘텐츠 판매 / 점술 규제)을 분석해 따로 쓰기로 하고 15개 나라를 조사했다. 조사는 공개 자료 기반이고 법률 자문은 아니어서 나라마다 현지 검토가 필요하다. 한 언어를 여러 나라가 쓴다(영어는 말레이시아·싱가포르·필리핀 / 아랍어는 UAE·이집트 / 중국어 번체는 대만·홍콩. `legal.ts` 의 `EDITIONS`).
  - Decision: 약관을 번역으로 옮기지 않고 `apps/web/i18n/legal/<나라>.<언어>.json` 의 '나라 × 언어' 판으로 둔다. 한 언어를 여러 나라가 쓰면 약관 화면이 접속 나라(`cf-ipcountry`)로 판을 고른다. 현지 검토를 마치기 전의 판은 `draft` 로 두고 화면에 내보내지 않는다. 지금 `live` 는 `KR.ko` 뿐이다(`legal.ts` 148행. 한국 법에 맞춘 판은 `473086a`). `33b2e83` 이 draft 열한 판을 넣었다.
  - Consequences: Positive 는 나라 법에 맞는 약관을 나라별로 연다는 점과 열기 전에 할 일과 현지 검토 질문이 `docs/legal-launch-checklist.md` 에 있다는 점이다. Negative 는 판이 열두 개라 법이 바뀌면 판마다 손봐야 한다는 점과 draft 열한 판이 현지 검토 전이라는 점이다. Risks 표 후보는 검토 안 된 draft 가 live 로 바뀜(`status` 필드와 `legal.test.ts`)과 접속 나라 판정이 어긋나면 엉뚱한 판이 보임이다. 점술 자체가 금지인 사우디·카타르·중국 본토는 약관 대신 접속을 막는다(`daf491d` / `worker.ts`). 이 ADR 의 결정에 넣지 않고 관련 사항으로만 적는다.
  - Alternatives: A 는 한국어 약관을 번역해 모든 언어에 쓰는 것이다(`legal.ts` 주석 "약관은 번역으로 옮기지 않는다"). B 는 언어마다 판 하나를 두고 나라는 가리지 않는 것이다. 한 언어를 여러 나라가 쓰므로 나라마다 법이 갈린다(`legal.ts` 주석).
  - 쓰지 말 것: 나라별 법 조문 내용(조사 문서가 따로 있다). 어느 나라를 언제 연다는 계획.
- batch 6: ADR-0005 `0005-domain-order.md`. 제목은 "영역은 성격 → 애정 → 직업 → 재물 → 시기 순서로 늘어놓는다". input-docs 는 `docs/conventions.md` 다. 근거 커밋은 `d51bdaf` `5a55c3d` `8c3b7fe` 이다.
  - Context: `8c3b7fe`(2026-09-07)가 화면을 성격·재물운·애정운·직업운·운의 흐름 순서로 짰다. 2026-09-26 사용자 결정으로 재물을 직업 뒤로 옮겼다(`d51bdaf`). `DOMAINS` 배열 순서가 곧 화면 순서라 영역별 막대와 풀이가 함께 바뀐다.
  - Decision: 영역은 성격 → 애정 → 직업 → 재물 → 시기 순서다. 순서의 원천은 `packages/axes/src/definitions.ts` 의 `DOMAINS` 배열 하나다. 영역 아이디 글자(A~E)는 설계 문서의 이름이라 순서와 맞지 않아도 바꾸지 않는다(같은 파일 주석). 코드 라벨은 성향·관계·일·재물·시기이고 결정 문장은 `docs/conventions.md` 160행 표현(성격·애정·직업)을 따른다. 라벨을 맞추는 작업은 이 ADR 이 하지 않는다. `5a55c3d` 가 이 규칙을 conventions.md 에 적었다.
  - Consequences: Positive 는 순서가 `DOMAINS` 한 곳에서 정해진다는 점이다. Negative 는 `d51bdaf` 가 결과 화면과 유형 페이지가 따로 들던 순서 목록과 유료 인생 흐름 카드의 줄과 여덟 언어의 첫 화면 목록·검색 설명·로딩 문구·상품 설명의 낱말 순서도 같이 고쳤다는 점이다. 순서를 또 바꾸면 이 곳들을 함께 봐야 한다. Risks 표 후보는 `DOMAINS` 만 바꾸고 따로 든 곳을 빠뜨리면 화면 순서가 어긋남(`d51bdaf` 변경 파일 목록과 대조)이다.
  - Alternatives: A 는 성격 → 재물 → 애정 → 직업 → 시기(`8c3b7fe` 첫 순서)이다. 거절 이유는 "2026-09-26 사용자 결정"이고 그 이상의 사유는 커밋과 conventions.md 에 없다. "사유 기록 없음"이라고 적고 지어 쓰지 않는다.
- batch 7: 연결이다. 아래 내용을 그대로 옮긴다.
  - architecture.md 5절 새 본문: 첫 항목은 "ADR 다섯 편이 `docs/adr/` 에 있다. 뒤집으면 큰 비용이 드는 결정만 옮겼다(범위는 repo-hygiene 에픽 brief 의 Q2 권고)."이다. 그 아래에 다섯 줄을 `- [ADR-000N 제목](adr/파일명.md) — 근거 커밋 해시` 모양으로 둔다. 상대 경로는 `adr/…` 이다(architecture.md 가 `docs/` 에 있다). 둘째 항목은 "아래는 ADR 로 옮기지 않은 결정이다. 커밋 본문과 설계 스펙에 기록돼 있다."이다. 그 아래에 기존 14항목 중 옮긴 넷(결과 주소 `0650c87` / 교차 비교 접힘 `8c3b7fe` `f2d789f` / 배포 Vercel → Workers `446a2b0` / DB Supabase → D1 `28c9258`)을 뺀 열 항목을 해시와 함께 그대로 둔다. 끝의 "전체 ADR 목록: `docs/adr/`" 줄도 둔다.
  - 2절 40행: "ADR 문서가 없어 근거 칸에 커밋을 적는다."를 "ADR 이 있는 결정은 근거 칸에 ADR 을 적고 없는 결정은 커밋을 적는다."로 바꾼다. 44행 칸은 `[ADR-0001](adr/0001-cloudflare-workers-d1.md). 커밋 ` 뒤에 `446a2b0` 를 붙이고 45행 칸은 같은 링크 뒤에 `c28a345` 와 `28c9258` 을 붙인다.
  - 3절 트리: `docs/` 아래에 `adr/                  결정 기록(ADR)` 한 줄을 더한다(기존 칸 간격을 맞춘다).
  - Notes 241행: 스펙 10.1·10.4·18·19 가 지금 코드와 다르다는 앞 문장은 그대로 두고 TBD 문장만 "스펙은 시점 박제다(frontmatter `status: superseded` / `superseded-by: docs/architecture.md`). 본문을 고치지 않고 지금 동작은 이 문서가 맞다."로 바꾼다.
  - AGENTS.md 27행: "결정 인덱스: `docs/adr/`. ADR 다섯 편이 있다(0001 Cloudflare Workers + D1 / 0002 결과 주소에 생년월일을 넣지 않음 / 0003 교차 비교는 접힘 안 / 0004 약관은 나라 × 언어 판 / 0005 영역 순서). 옮기지 않은 나머지 결정은 `docs/architecture.md` 5번 섹션에 커밋 해시와 함께 있다."
  - 스펙 맨 위(기존 1행 앞)에 아래 블록과 빈 줄 하나를 넣는다. `#` 로 시작하는 두 줄은 YAML 주석이다.

```text
<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-09-06
last-reviewed: 2026-10-09
status: superseded
project: crossfate
stack: nextjs
# 시점 박제. 2026-09-06 에 쓴 설계 스펙이고 본문은 고치지 않는다.
# 10.1 스택 10.4 데이터 모델 18 가격 19 미해결은 지금 코드와 다르다. 지금 동작은 docs/architecture.md 가 맞다.
input-docs: []
related:
  - docs/architecture.md
  - docs/conventions.md
supersedes: null
superseded-by: docs/architecture.md
---
```

## 4. 검증 매핑

task 파일 「4. 검증 기준」의 V1~V3 을 전부 옮겼다. 게이트 값은 전부 `static` 이다(1절 A9). 확인 명령은 3절 「공통 확인 세트 S」와 아래 시나리오 칸에 있다. 게이트 래퍼 green 은 모든 batch 의 공통 조건이며 V 행에는 따로 두지 않았다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2~6 | static | ADR 한 편마다 세트 S 를 돌린다. 파일 다섯(`0001`~`0005`)이 `docs/adr/` 에 있다(`Glob` `docs/adr/000[1-5]-*.md` 가 5건). 각 파일이 frontmatter `status`(상태)와 1절 Context(맥락)와 2절 Decision(결정)과 3절 Consequences(결과)와 `- 근거 커밋:` 줄(근거 커밋)을 비어 있지 않게 갖는다. 근거 커밋 해시가 모두 `git log -1` 로 실재한다 | `docs/adr/` 에 권고 범위의 결정 수만큼 ADR 파일이 있고 각 파일이 상태·맥락·결정·결과·근거 커밋 칸을 채웠다. architecture.md 5절이 그 파일들로 연결된다. |
| V1 | 7 | static | architecture.md 5절이 다섯 파일을 링크한다. `Grep` 패턴 `adr/000[1-5]-` 를 `docs/architecture.md` 에 돌려 5절 범위 안에서 다섯 파일명이 각각 한 줄 이상 나온다. 링크 대상이 모두 실재한다(`Glob` 5건). 5절 제목 `## 5. 핵심 ADR 인덱스` 가 그대로다 | `docs/adr/` 에 권고 범위의 결정 수만큼 ADR 파일이 있고 각 파일이 상태·맥락·결정·결과·근거 커밋 칸을 채웠다. architecture.md 5절이 그 파일들로 연결된다. |
| V2 | 1 | static | `git rm -r supabase` 를 한 뒤 `git status --short supabase` 가 `D  supabase/.temp/cli-latest` 와 `D  supabase/.temp/linked-project.json` 두 줄이다. 원문 명령 `git ls-files supabase` 는 스테이징된 삭제 뒤 출력이 비어야 한다. allowlist 에 막히면 위 `git status` 로 갈음하고 오케스트레이터가 batch 1 커밋 뒤에 원문을 돌린다. `Glob` `supabase/**` 는 파일이 없다 | `git ls-files supabase` 출력이 비어 있다. |
| V3 | 1 | static | `Grep` 패턴 `TBD` 를 `docs/architecture.md` 에 돌린다. Supabase 줄(180행)이 사라지고 설계 스펙 줄(241행) 하나만 남는다. 중간 확인이다 | AGENTS.md 와 architecture.md 에서 `grep -n "TBD"` 로 ADR·설계 스펙·supabase 관련 줄이 더는 나오지 않는다. |
| V3 | 7 | static | `Grep` 패턴 `TBD` 를 `AGENTS.md` 와 `docs/architecture.md` 에 돌린다. 출력이 없다. AGENTS.md 27행 ADR 줄과 architecture.md 241행 스펙 줄이 닫혔고 새로 쓴 문장에 `TBD` 글자가 없다. 회귀 확인은 `Grep` `5번 섹션` 을 AGENTS.md 에 돌려 27·28행 두 줄이 그대로이고 architecture.md 에 `## 5.` 제목이 하나 있는 것이다 | AGENTS.md 와 architecture.md 에서 `grep -n "TBD"` 로 ADR·설계 스펙·supabase 관련 줄이 더는 나오지 않는다. |

batch 7 에는 V 와 별개로 스펙 본문 불변 확인이 하나 더 있다. `git diff --numstat -- docs/superpowers/specs/2026-09-06-crossfate-design.md` 의 삭제 열이 `0` 이어야 한다. task 「2. 범위」의 "본문은 고치지 않는다"를 지키는 확인이다. V 에 해당하지 않아 위 표에 행을 두지 않았다.

## 5. 리스크·트레이드오프

- 리스크 1: ADR 본문이 커밋 본문을 잘못 읽은 결과일 수 있다. ADR 은 본문이 불변이라 한번 틀리면 새 ADR 로 대체하는 수밖에 없다. 대응: 1절 A2 로 근거 없는 이유와 대안을 금지했다. 이유가 기록에 없는 곳은 "기록 없음"으로 적게 했다. PR 리뷰에서 사람이 원문 커밋(`git show <해시>`)과 대조한다. 기계 검증은 구조만 본다.
- 리스크 2: 스펙을 시점 박제로 표시하면 AGENTS.md 64행("설계 문서와 테스트를 함께 고친다")과 `definitions.ts` 4행 주석("설계 문서 5.3절과 같아야 한다")이 스펙을 고칠 대상으로 읽힐 수 있다. 대응: 미결 사안으로 올렸다. 이번 task 는 두 곳을 안 고친다. 스펙 frontmatter 주석이 "지금 동작은 architecture.md 가 맞다"고 적어 에이전트가 스펙 본문을 고치려 들지 않게 한다.
- 리스크 3: 스펙에 frontmatter 를 더하면 파일 첫 줄이 바뀐다. `docs/` 를 읽는 도구(qmd 제목 추출 등)나 포매터가 영향을 받을 수 있다. 대응: `ultra.config.json` 의 `format` 이 비어 있어 게이트에 포매터가 없다. 코드와 테스트가 이 파일을 읽지 않음을 확인했다. 참조는 architecture.md·conventions.md 의 input-docs 와 README 링크뿐이고 경로는 안 바뀐다. 포매터를 나중에 걸면 `_frontmatter.md` 의 "산출물 경로를 포매터에서 뺀다" 주의가 적용된다.
- 리스크 4: V3 grep 은 일회성이라 TBD 가 되살아나는 것을 막지 못한다. 대응: 이 task 범위 밖이다. TASK-1 리스크 5 와 같다.
- 리스크 5: 워커가 `git rm -r supabase` 를 못 쓰면(권한 거부) 삭제가 안 되거나 `rm` 으로 가서 커밋 전까지 `git ls-files supabase` 가 비지 않는다. 대응: allowlist 에 `git rm:*` 가 있다. 거부되면 `git status --short supabase` 의 삭제 두 줄로 갈음하고 오케스트레이터의 커밋 뒤 원문 확인에 맡긴다.
- 리스크 6: batch 7개가 많다는 판단이 갈릴 수 있다. 대응: 3절에 ADR 두 편씩 묶는 길을 적었다. 그 경우 한 편을 90줄 안쪽으로 쓴다.
- 리스크 7: 이 worktree 는 TASK-1(PR #1 미머지) 위에서 잘렸다. TASK-1 은 AGENTS.md 의 환경 설정·검증 절과 architecture.md 1절을 고쳤고 이 task 의 수정 행(AGENTS.md 27 / architecture.md 40·44·45·87·180·212~230·241)과 안 겹친다. 대응: 병합 충돌 가능성이 낮다. 줄 번호는 base 67ff001 기준이라 TASK-1 이 바뀌면 다시 센다.
- 트레이드오프: 대안 칸을 기록에서 뽑은 것으로 제한해 ADR 이 얇아질 수 있다. 얇은 ADR 이 지어낸 ADR 보다 낫다고 봤다. 이유가 없는 곳은 "기록 없음"이 정보다.
- graphify skip 사유: 영향 파일이 문서와 삭제할 설정 흔적뿐이고 export 된 hook·util·component·공용 type 수정이 없다. 이 worktree 에서 graphify MCP 가 hook 으로 막혀 있기도 하다. 후보 단일성은 해당 없다. 영향 파일이 task 2절에 이름으로 박혀 있어 후보가 갈리지 않았다. 온톨로지 시드는 brief frontmatter 에 `ontology_domains` 가 없어 건너뛰었다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · static `git ls-files supabase` 출력 없음(`git rm -r supabase` 뒤. A11 은 allowlist 밖이라 했으나 실행됐다). `git status --short supabase` 는 `D  supabase/.temp/cli-latest` 와 `D  supabase/.temp/linked-project.json` 두 줄이고 `Glob` `supabase/**` 는 0건. 삭제는 스테이징된 상태라 오케스트레이터가 커밋 뒤 원문을 한 번 더 돌려도 된다.<br>V3 중간 확인 충족 · static `Grep` `TBD` 를 `docs/architecture.md` 에 돌리면 240행 설계 스펙 줄 1건만 남는다(180행 Supabase 줄은 사라짐). 최종 확인은 batch 7 몫.<br>게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=67ff001` | skip: 영향 파일이 문서와 삭제한 설정 흔적뿐이고 export 된 심볼 변경이 없다(5절 graphify skip 사유와 같다) | 해당 없음: 코드 로직이 없는 파일 삭제와 문서 문장 교체라 되돌려서 빨개질 테스트가 없다. 되돌림 판별은 V2 의 `git ls-files supabase` 가 비어 있는 상태 자체다 | - 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고친 코드가 없다. 파일 삭제와 문서 문장 교체뿐이다<br>- 테스트 이름: 제목 0개 대조, 새로 쓴 테스트 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (`docs/architecture.md` 180행 새 문장과 이 행의 문장을 점검함) |
| 2 | V1(batch 2 몫) 충족 · static `Grep`·`Read`·`git log` 세트 S 1~7. `^## ` 8줄, `status: active`, `adr-id: '0001'`, `TBD`·`{{`·`<한 문장>`·`<대안명>`·`\p{Han}` 0건, `- 근거 커밋:` 한 줄(`446a2b0` `28c9258` `c28a345` `a3364b0`)이고 네 해시 모두 `git log -1 --format=%h` 로 실재, 89줄, Risks 표 빈 행 없음. architecture.md 5절 링크는 batch 7 몫이라 이 행에서 판정하지 않음.<br>게이트 래퍼는 batch 2~6 합쳐 오케스트레이터가 한 번 돌림: `GATE_VERIFY_RESULT=green checks=5 sha=98978db` (다섯 워커가 같은 worktree 에서 동시에 써서 빌드 산출물 충돌을 피하려고 묶음) | skip: 영향 파일이 신규 문서 한 편뿐이고 export 된 심볼 변경이 없다(5절 graphify skip 사유와 같다) | 해당 없음: 코드 로직이 없는 신규 문서라 되돌려서 빨개질 테스트가 없다. 판별은 세트 S 의 구조·해시 확인이고 문서를 지우면 S1~S7 이 모두 실패한다 | - 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고친 코드가 없다. 신규 문서 한 편뿐이다<br>- 테스트 이름: 제목 0개 대조, 새로 쓴 테스트 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (`docs/adr/0001-cloudflare-workers-d1.md` 전체를 점검함. 57행 "`db.test.ts` 가 … 돌린다"는 테스트 파일을 주어로 세워 "에서 … 돌린다"로 고침) |
| 3 | V1(batch 3 몫) 충족 · static `docs/adr/0002-result-url-without-birthdate.md` 세트 S 1~7. `^## ` 8건, `status: active`, `adr-id: '0002'`, 템플릿 빈칸과 `TBD` 0건, `\p{Han}` 0건, `- 근거 커밋:` 한 줄(`0650c87` `473086a`), 본문 해시 `c28a345` 포함 세 해시 모두 `git log -1 --format=%h`로 실재, Risks 빈 행 0건, 86줄.<br>상태·맥락·결정·결과·근거 커밋 칸을 채웠다. 5절 연결은 batch 7 몫.<br>게이트 래퍼는 batch 2~6 합쳐 오케스트레이터가 한 번 돌림: `GATE_VERIFY_RESULT=green checks=5 sha=98978db` | skip: 영향 파일이 문서 한 편이고 export된 심볼 변경이 없다(5절 graphify skip 사유와 같다) | 해당 없음: 코드 로직이 없는 문서 신규라 되돌려서 빨개질 테스트가 없다. 판별자는 세트 S 5(근거 커밋 줄)와 6(해시 실재)이고 파일을 지우면 `Glob docs/adr/000[1-5]-*.md`에서 이 파일이 빠진다 | - 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고친 코드가 없다. 문서 한 편을 만들었을 뿐이다<br>- 테스트 이름: 제목 0개 대조, 새로 쓴 테스트 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (`docs/adr/0002-result-url-without-birthdate.md` 본문과 이 행의 문장을 점검함. 연결어미 뒤 쉼표와 결산 상투구도 0건) |
| 4 | V1 충족(ADR-0003 몫) · static 세트 S 1~7. `^## ` 8개, `status: active`와 `adr-id: '0003'` 각 한 줄, 템플릿 빈칸·`TBD`·한자 0건, `- 근거 커밋:` 한 줄(`8c3b7fe`, `f2d789f`), 본문 해시 3개(`8c3b7fe` `f2d789f` `0650c87`)를 `git log -1 --format=%h`로 확인, 빈 절·빈 표 행 없음, 88줄. architecture.md 5절 연결은 batch 7 몫.<br>게이트 래퍼는 batch 2~6 합쳐 오케스트레이터가 한 번 돌림: `GATE_VERIFY_RESULT=green checks=5 sha=98978db` | skip: 문서 신규 1개이고 export된 심볼 변경이 없다(5절 graphify skip 사유와 같다) | 해당 없음: 코드 로직이 없는 문서 신규라 되돌려서 빨개질 테스트가 없다. 되돌림 판별은 세트 S의 구조·해시 확인이다 | - 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고친 코드가 없다. 문서 신규뿐이다<br>- 테스트 이름: 제목 0개 대조, 새로 쓴 테스트 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (`docs/adr/0003-cross-comparison-in-fold.md` 본문과 이 행의 문장을 점검함) |
| 5 | V1 충족(ADR-0004 몫) · static 공통 확인 세트 S 1~7 통과. 구조 8절, `status: active`, `adr-id: '0004'`, 템플릿 빈칸과 TBD와 한자 0건, `- 근거 커밋:` 한 줄(`33b2e83` `ba495b0` `473086a`), 본문 해시 네 개(`daf491d` 포함) 모두 `git log -1` 로 실재, 빈 절과 빈 Risks 행 없음, 89줄. architecture.md 5절 연결은 batch 7 몫이다.<br>게이트 래퍼는 batch 2~6 합쳐 오케스트레이터가 한 번 돌림: `GATE_VERIFY_RESULT=green checks=5 sha=98978db` | skip: 신규 마크다운 ADR 한 편이고 export 된 심볼 변경이 없다(5절 graphify skip 사유와 같다) | 해당 없음: 코드 로직이 없는 마크다운 신규 파일이라 되돌려서 빨개질 테스트가 없다. 판별은 세트 S 에서 이 파일이 없으면 `Grep` 과 `Glob` 이 0건이 되는 상태 자체다 | - 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고친 코드가 없다. 마크다운 ADR 한 편을 더했을 뿐이다<br>- 테스트 이름: 제목 0개 대조, 새로 쓴 테스트 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (ADR 새 문장 전체를 점검했고 45행 "테스트가 확인한다"를 "테스트에서 확인한다"로 고침) |
| 6 | V1(ADR-0005 몫) 충족 · static 공통 확인 세트 S 1~7. 각 칸이 비어 있지 않다: frontmatter status(상태: active) / 1절 Context(맥락) / 2절 Decision(결정) / 3절 Consequences(결과) / 5절 '- 근거 커밋:' 줄(d51bdaf 5a55c3d 8c3b7fe). 8절 구조, status·adr-id '0005', 템플릿 빈칸·TBD·한자 0건, 82줄, 근거 커밋 세 해시가 git log -1 로 실재하고 날짜도 일치한다. architecture.md 5절 연결은 batch 7 몫.<br>오케스트레이터 보정: 결과 절이 "한국어 첫 화면 목록이 옛 순서로 남았다"를 지금 상태처럼 적어 `e8ab8ab`(2026-09-26, 실재 확인)에서 맞췄다는 사실로 바꾸고 관련 커밋 줄을 더함(83줄).<br>게이트 래퍼는 batch 2~6 합쳐 오케스트레이터가 한 번 돌림: `GATE_VERIFY_RESULT=green checks=5 sha=98978db` | skip: 문서 신규 1개이고 export된 hook·util·component·공용 type 변경이 없다(5절 graphify skip 사유와 같다) | 해당 없음: 코드 로직이 없는 문서 신규 1개라 되돌려서 빨개질 테스트가 없다. 되돌림 판별은 docs/adr/0005-domain-order.md 가 없는 상태에서 V1 의 Glob docs/adr/000[1-5]-*.md 건수가 줄어드는 것 자체다 | - 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고친 코드가 없다. ADR 문서 1개를 새로 쓴 batch 다<br>- 테스트 이름: 제목 0개 대조, 새로 쓴 테스트 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (docs/adr/0005-domain-order.md 전체와 이 행의 문장을 점검함) |
| 7 | V1(연결) 충족 · static `Grep` `adr/000[1-5]-` 를 `docs/architecture.md` 에 돌리면 5절(215~219행)에 다섯 파일명이 한 줄씩 나오고(2절 44·45행에 0001 링크 둘이 더 있다) `Glob` `docs/adr/000[1-5]-*.md` 가 5건이다. `## 5. 핵심 ADR 인덱스` 제목은 212행에 하나로 그대로다. 링크 줄의 제목은 각 ADR 1행 제목과 같고 근거 커밋 해시는 각 ADR 5절 `- 근거 커밋:` 줄의 해시와 같다.<br>V2 회귀 확인 충족 · static `git ls-files supabase` 출력 없음.<br>V3 최종 충족 · static `Grep` `TBD` 를 `AGENTS.md` 와 `docs/architecture.md` 에 돌리면 두 파일 모두 0건이다. 회귀 확인으로 `Grep` `5번 섹션` 을 AGENTS.md 에 돌리면 27·28행 두 줄이 그대로 나온다.<br>스펙 본문 불변 확인 충족 · `git diff --numstat -- docs/superpowers/specs/2026-09-06-crossfate-design.md` 가 `19 0` 이라 삭제 열이 0이다.<br>게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=13212fa tree=8a99cdff2391c23d17bd416fb578f6dd2878ef23 tests=unset` | skip: 영향 파일이 마크다운 문서 셋이고 export 된 심볼 변경이 없다(5절 graphify skip 사유와 같다) | 해당 없음: 코드 로직이 없는 문서 문장 교체라 되돌려서 빨개질 테스트가 없다. 판별은 V3 의 `TBD` grep 이 0건인 상태와 V1 의 다섯 링크가 5절에 있는 상태다. 되돌리면 두 확인이 모두 실패한다 | - 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고친 코드가 없다. 문서 문장 교체와 스펙 맨 위 frontmatter 추가뿐이다<br>- 테스트 이름: 제목 0개 대조, 새로 쓴 테스트 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (`docs/architecture.md` 2절 40행·5절·Notes 새 문장, `AGENTS.md` 27행, 스펙 frontmatter 주석 두 줄과 이 행의 문장을 점검함) |

## N. Notes

- 탐색 기록(base 67ff001 에서 직접 확인한 사실): `docs/adr/` 에는 `0000-template.md`(adr/v1.0) 하나뿐이다. `git ls-files supabase` 는 `supabase/.temp/cli-latest`(내용 `v2.116.0`)와 `linked-project.json` 둘이다. TBD 줄은 AGENTS.md 27행과 architecture.md 180·241행 셋이다. 설계 스펙 1행은 `# crossfate (교차운세) 설계 문서` 이고 4행에 본문 속 "상태: 초안 (사용자 리뷰 대기)"가 있다(이 줄은 안 고친다). architecture.md 5절은 212~230행이고 14항목이다. 이 문서에 쓴 해시는 모두 `git log` 에서 확인했다. `446a2b0` `28c9258` `c28a345` `a3364b0` `671af31` `0650c87` `473086a` `8c3b7fe` `f2d789f` `33b2e83` `ba495b0` `daf491d` `d51bdaf` `5a55c3d`.
- architecture.md 3절 폴더 구조는 `app/birth/` `result/[id]/` 처럼 `[locale]` 이전 경로를 적고 있다. 이번 task 가 고칠 곳이 아니다. ADR 이 인용하는 코드 경로는 `[locale]` 이 들어간 현재 경로로 적었다.
- 무인 모드 가정: 판정 요약 「지금 판정할 것」 다섯 항목은 사용자에게 묻지 않고 기본값과 brief 권고로 정했다. 되돌릴 때 비용이 큰 순서는 (4) 템플릿 v1.1 선택 → (3) 스펙 `status` 값 → (2) 두 결정 추가 순이다.
- 착수 지점: 67ff001
