<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: seo-geo-aeo
task-id: TASK-5
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 검색어 조사 기록의 대상 검색어로 한국어·영어 해설 글 각 10편을 글 데이터 파일에 쓰고 문구 테스트를 통과시킨다

## 판정 요약

- 만드는 것: `apps/web/content/guides/articles.ko.ts` 의 `GUIDE_ARTICLES_KO` 10편과 `articles.en.ts` 의 `GUIDE_ARTICLES_EN` 10편. 데이터만 채운다. UI·검사·라우트 코드는 TASK-4 가 끝냈으므로 바꾸지 않는다. 변경 경로는 이 두 파일과 이 문서뿐이다.
- 지금 판정할 것: task V·brief 와 다르게 가는 결정은 없다. 근거 없이 이 세션이 정한 기본값이 둘 있어 올린다. 첫째 `datePublished`·`dateModified` 를 둘 다 `2026-10-28` 로 둔다(task N절이 처음 쓰는 판은 같아도 된다고 했다). 둘째 `compare` 블록은 사주·점성술·수비학의 차이를 말하는 글, 곧 점성술 사주 차이 글(`saju-vs-astrology`)에만 둔다. task 는 개수 상한(많아야 하나)만 정했고 어느 글에 둘지는 정하지 않았다.
- 남은 위험: 글은 모델이 쓰고 사람 검수 없이 문구 테스트만으로 병합한다(PRD Q-07). 문구 검사는 부분 문자열 검사라 통과해도 사실 오류나 어색한 문장은 못 막는다. 1절의 서비스 사실 표로 줄인다. `verify_gate_mapping.py` 는 task 「검증 기준」에서 V 항목을 못 읽어 `GATE_MAPPING=skipped` 로 끝났다(판정 안 함). V1~V4 가 모두 4절에 있고 게이트 칸이 integration·static 뿐임은 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 데이터 꼴은 `GuideArticle`(`apps/web/server/guides/guide-types.ts`)이다. 필드는 `slug` `lang` `title` `summary` `shortAnswer` `targetQuery` `datePublished` `dateModified` `body`. `body` 블록은 `heading` `paragraph` `compare{rows:{system,basedOn,looksAt}[]}` 셋이다. 정확한 필드명과 리터럴 꼴은 워커가 `guide-types.ts` 를 Read 해서 따른다. 필드를 새로 만들지 않는다.
- A2: 컨테이너 대안 판단은 해당 없음. 새 화면이 아니라 TASK-4 가 만든 라우트에 데이터를 공급한다.
- A3: `targetQuery` 는 `query-research.md` 의 `target_query` 와 글자까지 같다. 아래 대조표가 원본이다. 20행 모두 `researched_on` 이 2026-10-28 이다. 조사 기록은 에픽 브랜치 커밋 `fa66277` 로 이미 머지됐다(V2 선행 조건 충족).
- A4: `title` 은 `targetQuery` 를 글자 그대로 포함한다. 가장 단순한 모양은 `title = targetQuery` 이다. 같은 언어 안에서 `title` 과 `summary` 가 겹치면 안 되므로 제목에 짧은 꼬리를 붙여도 된다. 꼬리를 붙여도 `targetQuery` 부분은 끊지 않는다. `guide-validate.ts` 가 포함을 검사하고 TC-023 이 화면 h1 에서 다시 본다.
- A5: `shortAnswer` 는 한두 문장의 짧은 답이다. 화면에서 h1 바로 다음 `p` 로 나온다(TC-023). 본문 첫 문단이 같은 문장을 되풀이하지 않는다. `summary` 는 메타 description 이 되므로 글마다 달라야 한다(TC-027 이 20개 모두 다름을 본다).
- A6: 본문 마지막 블록은 `paragraph` 이다(task 2절). `heading` 은 화면에서 `h2` 가 된다. 글 하나에 `heading` 2~3개와 `paragraph` 4~7개를 기준으로 한다. 길이 상한은 따로 없다.
- A7: 한국어와 영어는 같은 slug 가 같은 글이다. 순서는 조사 기록의 slug 순서이고 목록 순서가 된다. 두 파일이 같은 순서를 쓴다. 영어 글은 한국어 글의 번역이 아니라 영어 검색어에 답하는 글이다. 같은 사실을 쓰되 문장을 옮기지 않는다.
- A8: 글 20편이 지킬 선이다. 표는 `docs/conventions.md` 7절이고 검사는 `apps/web/server/guides/guide-copy.ts` 이다.
  - 한국어 금지 부분 문자열은 `체계` `갈림` `일치` `축 가운데` 이다. `사주는` 과 `수비학` 은 면제다. 고정 문구 `체계별 비교` 는 검사 전에 지워지지만 글 본문에 쓰지 않는다. "체계" 대신 "방식"이나 "사주 점성술 수비학" 같은 이름을 쓴다. `compare` 의 `system` 칸도 이름만 쓴다(사주 서양 점성술 등). `일치` 는 "같다"나 "맞아떨어진다"로 풀고 `갈림` 은 "다르다"나 "나뉜다"로 푼다.
  - 한국어 AI 투 부분 문자열은 `뜻입니다` `로 봅니다` `형태예요` `형태입니다` `타고났습니다` `유일한` `드문 유형` `이 유형` `최대의 적` `관건` `커리어` `번아웃` `능력치` `협상력` `다만` 이다. 걸리지 않는 변형(`뜻이에요` 등)도 같은 투이므로 피한다. "X란 Y라는 뜻입니다" 꼴 정의를 쓰지 않고 "X는 Y다" 평서로 쓴다.
  - 영어 AI 투 10구절(대소문자 무시)은 `unlock your potential` `embark on a journey` `delve into` `in today's fast-paced world` `it's important to note` `navigate the complexities` `harness the power` `rich tapestry` `elevate your` `the stars align` 이다.
  - 연결어미 뒤 쉼표 규칙은 결과 겉면 전용이라 글에 적용되지 않는다(TASK-4 판정 2). 그래도 문장은 짧게 쓴다.
- A9: 글에 가격 구매 결제 이야기를 쓰지 않는다(영어 화면은 구매 진입점이 빠지는 중이고 TC-024 가 글 화면에서 결제 진입점 0 을 본다). 건강 의료 투자 조언으로 읽힐 표현과 운세를 보증하는 표현("반드시 ~된다")을 쓰지 않는다. 오락 목적 안내는 레이아웃 하단에 이미 있다.
- A10: 이 worktree 에 `apps/web/node_modules` 가 없을 수 있다. 워커는 batch 1 전에 `corepack pnpm install --frozen-lockfile --prefer-offline` 을 한 번 돈다. 새 Next API 를 쓰지 않아 Next 안내 문서는 읽지 않는다.

### 대조표 (V2 용)

`query-research.md` 20행 그대로다. 워커는 글 데이터에서 뽑은 값으로 이 표를 다시 만들어 PR 본문에 넣고 다른 행이 0개임을 적는다.

| slug | lang | targetQuery |
|---|---|---|
| birth-time-unknown | ko | 사주 볼때 태어난 시간 모르면 |
| what-is-saju | ko | 사주란 무엇인가 |
| saju-vs-astrology | ko | 점성술 사주 차이 |
| lunar-or-solar-birthday | ko | 사주 음력으로 보나요 |
| zodiac-year-cutoff | ko | 띠 기준 입춘 |
| five-elements | ko | 사주 오행이란 |
| day-master | ko | 사주에서 일간이란 |
| rising-sign | ko | 상승궁 뜻 |
| life-path-number | ko | 수비학 계산법 |
| compatibility | ko | 사주 궁합 보는 법 |
| birth-time-unknown | en | Can I get my birth chart without birth time |
| what-is-saju | en | What is saju |
| saju-vs-astrology | en | Is saju astrology |
| lunar-or-solar-birthday | en | Is my birthday lunar or solar calendar |
| zodiac-year-cutoff | en | Does Chinese zodiac start in February |
| five-elements | en | What are the five elements in the Chinese zodiac |
| day-master | en | What is my day master |
| rising-sign | en | What is a rising sign |
| life-path-number | en | How to calculate life path number |
| compatibility | en | What is saju compatibility |

### 글마다 쓸 방향과 서비스 사실

글이 서비스 사실과 어긋나면 안 된다. 서비스 엔진은 사주 태국 점성술 서양 점성술 수비학 넷이다. 문장은 워커가 쓴다.

| slug | 방향 | 어긋나면 안 되는 사실 |
|---|---|---|
| birth-time-unknown | 시각을 모르면 어디까지 볼 수 있는지 | 시각을 모르면 사주 시주와 서양 상승궁을 빼고 본다. 나머지(연주 월주 일주 태양궁 수비학)는 본다. 시각을 추측해 채우라고 권하지 않는다. 태국 점성술은 수요일 낮밤 구분이 시각에 걸리는 이야기를 사실대로만 쓴다 |
| what-is-saju | 사주가 무엇을 보는 방식인지 | 태어난 해 달 날 시를 간지로 옮긴 네 기둥을 본다. 서비스의 사주 연주는 입춘 기준이다 |
| saju-vs-astrology | 사주와 점성술이 무엇을 기준으로 다른지 | 서비스는 사주 태국 점성술 서양 점성술 수비학을 모두 쓴다. 우열을 가리지 않는다. 이 글에 `compare` 한 블록을 둘 수 있다 |
| lunar-or-solar-birthday | 음력 생일이면 어떻게 입력하나 | 서비스는 음력 입력을 받고(윤달 표시) 양력으로 바꿔 계산한다 |
| zodiac-year-cutoff | 띠가 설날이 아니라 입춘으로 바뀌는지 | 사주의 해(연주)는 입춘 기준이고 서비스도 같다. 설날 기준 띠와 다를 수 있다 |
| five-elements | 오행이 무엇이고 사주 어디에 쓰이는지 | 목 화 토 금 수. 사주 글자마다 오행이 붙는다. 상생 상극을 단정하는 투를 피한다 |
| day-master | 일간이 무엇이고 왜 기준이 되는지 | 일주의 윗글자다. 사주를 읽는 기준점으로 쓰인다. 열 글자(갑 을 병 정 무 기 경 신 임 계) |
| rising-sign | 상승궁이 무엇이고 왜 시각이 필요한지 | 태어난 시각과 장소에서 동쪽 지평선에 떠 있던 별자리다. 시각이 있어야 계산된다. 시각을 모르면 서비스는 상승궁을 빼고 본다 |
| life-path-number | 생명수 계산 방법 | 생년월일 숫자를 모두 더해 한 자리로 줄이되 11 22 33 에서 멈춘다. 계산 예를 하나 들고 검산한다 |
| compatibility | 사주 궁합이 두 사람의 무엇을 비교하는지 | 두 사람의 사주를 나란히 놓고 본다. 맞다 틀리다로 단정하지 않는다. 가격과 유료 이야기를 쓰지 않는다. 이 글에 `compare` 블록을 두지 않는다 |

생명수 예(life-path-number)는 1990-05-14 이다. 1+9+9+0+0+5+1+4 는 29 이고 2+9 는 11 이므로 11 에서 멈춘다. 다른 예를 쓰면 손으로 한 번 더 더해 확인한다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/content/guides/articles.ko.ts` | 수정 | `GUIDE_ARTICLES_KO` 를 빈 배열에서 10편으로 채운다. 머리 주석은 스텁 설명에서 글 데이터 설명으로 고치고 상대 import 한 줄은 유지한다 | read |
| `apps/web/content/guides/articles.en.ts` | 수정 | `GUIDE_ARTICLES_EN` 을 빈 배열에서 10편으로 채운다. 같은 이유로 상대 import 를 유지한다 | read |
| `.planning/epics/seo-geo-aeo/impl/TASK-5.md` | 신규 | 이 문서. 6절은 워커가 채운다 | read |

실재 확인: 두 코드 파일은 이 worktree 에서 Read 로 열었고 둘 다 TASK-0a 스텁(상대 import `../../server/guides/guide-types` 와 빈 배열)이다. 읽기만 하는 의존으로 `apps/web/server/guides/{guide-source,guide-validate,guide-copy}.ts` 와 `__tests__/` 다섯 파일, 인수 테스트 `integration_test/acceptance/seo-geo-aeo/{guide-pages,guide-links,json-ld-pages,copy-check}.test.ts` 는 `ls` 로 실재를 확인했다. 조사 기록 `.planning/epics/seo-geo-aeo/query-research.md` 도 읽기만 한다.

**손대지 말 것**: `apps/web/server/guides/*`(검사 문구 라우팅 출처) `apps/web/components/guides/*` `apps/web/app/[locale]/guides/**` `apps/web/next.config.ts` `docs/conventions.md` `query-research.md` 인수 테스트와 픽스처 그리고 TASK-4 의 `guide-copy.test.ts` `guide-validate.test.ts` 등 단위 시험. 문구 검사 규칙 바꾸기는 명시적 제외다. 글이 검사에 걸리면 검사가 아니라 글을 고친다.

fan-in: 이 task 는 export 시그니처를 바꾸지 않고 배열 내용만 채운다. `GUIDE_ARTICLES_KO`·`GUIDE_ARTICLES_EN` 을 읽는 곳은 `guide-source.ts` 의 `getGuideArticles` 하나이고 그 아래 사이트맵 llms.txt JSON-LD 라우트가 읽는다. 배열이 차면 해설 글 20개가 공개 페이지 등록표에 생기는데 이것이 의도한 효과다. graphify skip 사유는 이 worktree 에서 graphify MCP 가 막혀 있어서다. 읽는 곳은 `guide-source.ts` 단일 파일 Read 로 확인했고 대조군은 돌리지 못했다.

## 3. Commit 로드맵

게이트와 전체 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 래퍼로만 돌린다. 각 batch 는 독립으로 typecheck 와 lint 가 통과한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 한국어 해설 글 10편 | `apps/web/content/guides/articles.ko.ts` | `gate_verify.sh` 와 맨 명령 verbose 출력으로 `guide copy ko/<slug>` 10개 통과 `guide articles are valid` 통과 `guide copy target count` 통과를 확인한다. 인수 테스트는 20편이 모여야 닫혀 batch 2 에서 돈다 |
| 2 | 영어 해설 글 10편 | `apps/web/content/guides/articles.en.ts` | `gate_verify.sh` 후 인수 테스트를 파일 하나씩 `corepack pnpm exec vitest run <파일>` 로 돌린다. `guide-pages.test.ts`(TC-020 023 027) `guide-links.test.ts`(TC-028 030) `json-ld-pages.test.ts`(TC-013) `copy-check.test.ts`(TC-052). V2 대조표와 V3 집계도 여기서 닫는다 |
| 3 | 구현 문서 자가검증 기록 | `.planning/epics/seo-geo-aeo/impl/TASK-5.md` | 6절을 채우고 `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 로 V4 를 확인한다 |

batch 크기: 글 10편은 파일당 약 250줄이 될 수 있다. 1 책임은 한 언어의 글 데이터이지만 200줄 초과 규칙에 걸리면 5편씩 나눠 1a 1b(영어는 2a 2b)로 커밋한다. 같은 파일을 두 번 고쳐도 된다. 나눠도 각 커밋 끝에서 typecheck 와 lint 가 통과해야 한다. 5편 상태에서는 TC-020 이 붉은 것이 정상이다. TC-020 은 `getGuideArticles()` 가 정확히 20편이고 앞 10편이 ko 이며 뒤 10편이 en 이어야 한다. `guide-source.ts` 가 `[...KO, ...EN]` 순서를 이미 보장한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `guide-pages.test.ts` TC-020(20편 앞 10 ko 뒤 10 en 각 주소 렌더 첫 h1 이 title) TC-023(h1 이 targetQuery 를 담고 바로 다음 형제가 짧은 답 `p`) TC-027(제목과 설명 메타가 글 것이고 20쌍 서로 다름). `guide-links.test.ts` TC-028(목록이 그 언어 글 전부 홈 링크) TC-030(글 아래 생년월일 입력 링크). `json-ld-pages.test.ts` TC-013(Article JSON-LD). `copy-check.test.ts` TC-052(대상 20 위반 0). 파일 하나씩 `corepack pnpm exec vitest run` | TC-seo-geo-aeo-013·020·023·027·028·030·052 가 CIC-0002 명령에서 통과한다. |
| V2 | 2 | static | `git log --reverse --format='%H %cs' origin/epic/seo-geo-aeo -- .planning/epics/seo-geo-aeo/query-research.md` 첫 줄의 커밋에 `git merge-base --is-ancestor` 를 적용해 이 PR 첫 커밋보다 먼저임을 확인한다. `researched_on` 열이 모두 PR 첫 커밋 날짜 이하임을 본다. 글 데이터에서 뽑은 `(slug, lang, targetQuery)` 20행을 1절 대조표와 비교해 PR 본문에 싣는다 | `git log --reverse --format='%H %cs' origin/epic/seo-geo-aeo -- .planning/epics/seo-geo-aeo/query-research.md \| head -1` 의 커밋이 이 PR 의 첫 커밋보다 먼저이고(`git merge-base --is-ancestor <그 커밋> <이 PR 첫 커밋>` 참) 조사 기록의 `researched_on` 이 모두 이 PR 첫 커밋 날짜 이하다. 조사 기록 20행의 `(slug, lang, target_query)` 와 글 데이터의 `(slug, lang, targetQuery)` 대조표가 PR 본문에 있고 다른 행이 0개다. |
| V3 | 1 | static | 한국어만 찬 상태에서 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 `guide copy ko/` 통과가 10개이고 `guide articles are valid` 와 `guide copy target count` 가 통과하는지 먼저 본다(중간 확인) | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 출력에서 `guide copy ko/`·`guide copy en/` 로 시작하는 통과 테스트가 20개이고 `guide copy target count`·`guide articles are valid` 가 통과하며 종료 코드 0 이다. |
| V3 | 2 | static | 같은 명령에서 `guide copy ko/` 10개와 `guide copy en/` 10개 통과를 세고 두 이름 통과와 종료 코드 0 을 확인한다. 래퍼의 test 단계와 별개로 verbose 출력은 맨 명령으로 받는다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 출력에서 `guide copy ko/`·`guide copy en/` 로 시작하는 통과 테스트가 20개이고 `guide copy target count`·`guide articles are valid` 가 통과하며 종료 코드 0 이다. |
| V4 | 3 | static | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 출력이 정확히 세 줄(두 글 파일과 이 문서)이다. CIC-0001 다섯 명령(install `--frozen-lockfile` test typecheck lint build)을 돈다. 앞 넷은 `gate_verify.sh` 가 돌리고 build 는 맨 명령 `corepack pnpm build` 로 한 번 돈다 | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `apps/web/content/guides/articles.ko.ts`·`articles.en.ts`·`.planning/epics/seo-geo-aeo/impl/TASK-5.md` 밖의 경로를 내지 않는다. CIC-0001 다섯 명령이 종료 코드 0 이다. |

TASK-5 소유 TC 는 013 020 023 027 028 030 052 일곱이다. 같은 인수 테스트 파일의 다른 TC(031 040 043 등)는 TASK-7 몫이므로 이 task 에서 붉어도 막지 않는다. TASK-4 때 글 0편 사유로 붉던 것이 이 task 로 초록이 되면 6절 V 대조에 적는다.

판정 로직이 새로 생기지 않는 데이터 task 라 새 단위 테스트를 두지 않는다. 결함 종류 다섯(경계값 단위 변환 판정 순서 null 빈값 화면 동작 판정)을 새로 쓰거나 고치는 batch 가 없다. 판별자는 TASK-4 가 둔 `guide-copy.test.ts`(글마다 하나씩 생긴다)와 `guide-validate.test.ts` 그리고 인수 테스트다.

## 5. 리스크·트레이드오프

- 리스크 1: 문구 검사는 부분 문자열이라 걸러지는 것만 안다. 대응: A8 의 서술 규칙(평서 사람과 장면)을 지키고 영어는 한국어를 옮기지 않고 새로 쓴다. 사람 검수가 없다는 조건은 PRD Q-07 이 정했으므로 이 문서가 바꾸지 않는다.
- 리스크 2: 서비스에 없는 기능을 쓰는 글. 대응: 1절 사실 표와 어긋나는 문장을 쓰지 않는다. 확신이 없는 서비스 동작은 쓰지 않는다. 글은 일반 해설로 두고 서비스 연결은 화면의 시작 안내가 맡는다.
- 리스크 3: 영어 대상 검색어가 문장형이라 제목이 길어진다. 대응: 제목은 대상 검색어에 물음표 하나를 붙이는 정도로 둔다(포함이 성립한다). 한국어는 그대로 쓰거나 짧은 꼬리를 붙인다. `title` 과 `summary` 는 같은 언어 안에서 겹치지 않게 쓴다.
- 리스크 4: 20편을 한꺼번에 렌더하는 인수 테스트가 느리다(TC-020 023 027 타임아웃 300초). 대응: 파일 하나씩 돌린다. 타임아웃이면 코드 문제인지 환경 문제인지 가려 멈춰 보고한다.
- 리스크 5: 표지가 꺼진 운영 빌드에서는 글이 404 이고 사이트맵에 오르지 않는다. 인수 테스트는 표지를 켜는 설정을 이미 쓴다. 배열이 차도 표지가 꺼진 빌드의 동작은 바뀌지 않는다.
- 리스크 6: 글을 고치는 뒤의 커밋은 `dateModified` 를 손으로 바꿔야 한다(ADR-0010 3절). 이 task 는 처음 쓰는 판이라 둘이 같다. 같은 파일을 두 번 커밋해도 첫 쓰기이므로 같은 날짜를 유지한다.
- 트레이드오프: 글 20편을 한 task 에 둔 것은 INDEX 가 정했다. batch 를 언어별로 나눈 것은 한국어 문구 검사를 먼저 닫고 영어를 쓰기 위해서다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
`V 대조` 칸에는 그 batch 가 닿은 V 의 충족 여부와 실제로 돌린 명령을 적는다.
`테스트` 칸에는 `guide copy ko/<slug>` `guide copy en/<slug>` `guide copy target count` `guide articles are valid` 와 TC-013 020 023 027 028 030 052 의 통과 여부를 적는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 중간 확인 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` (install, test --exclude acceptance, typecheck, lint, build 5개 모두 ok, GATE_VERIFY_RESULT=green). 문구 검사가 ko 10편에 걸리지 않음. verbose 출력의 `guide copy ko/` 개수 집계는 래퍼가 test 출력을 보여주지 않아 따로 세지 못했고 테스트 통과로 갈음. V1·V2 는 batch 2 | skip: export 시그니처 변경 없이 배열 내용만 채움. worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 판정 로직 변경 없는 데이터 task | 테스트: 새로 쓰지 않음(데이터 task, TASK-4 의 guide-copy.test.ts·guide-validate.test.ts 가 판별자)<br>테스트 이름: 해당 없음, 통과한 기존 테스트는 `guide copy ko/<slug>` 10개 대상과 `guide articles are valid` (래퍼 test 단계 통과로 확인)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration `corepack pnpm exec vitest run` guide-pages·guide-links·json-ld-pages·copy-check 4파일, TC-020·023·027·028·030·013·052 통과(13건 중 12건 통과). 실패 1건은 TC-031(사이트맵 항목 수 0)로 TASK-7 몫이라 막지 않음. V3 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 5개 ok, GATE_VERIFY_RESULT=green(sha=d7c86b5). verbose 개수 집계는 따로 세지 않고 래퍼 test 단계 통과로 갈음. V2 대조표와 V4 는 PR 단계에서 닫음(미실행). 영어는 앞 5편(birth-time-unknown 외 4)과 뒤 5편(five-elements 외 4)으로 나눠 씀 | skip: export 시그니처 변경 없이 배열 내용만 채움. worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 판정 로직 변경 없는 데이터 task | 테스트: 새로 쓰지 않음(데이터 task, TASK-4 의 guide-copy.test.ts·guide-validate.test.ts 가 판별자)<br>테스트 이름: `guide copy en/<slug>` 10개, `guide copy ko/<slug>` 10개, `guide copy target count`, `guide articles are valid` (래퍼 test 단계 통과로 확인), TC-013·020·023·027·028·030·052 통과<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · static `git log --reverse --format='%H %cs' origin/epic/seo-geo-aeo -- .planning/epics/seo-geo-aeo/query-research.md` 첫 줄 `fa66277 2026-10-28`, `git merge-base --is-ancestor fa66277 3c3691c`(이 브랜치 첫 커밋) 종료 코드 0, `researched_on` 20행 모두 2026-10-28 로 첫 커밋 날짜(2026-10-28) 이하, 글 데이터 `(slug, lang, targetQuery)` 20행이 1절 대조표와 다른 행 0. V3 충족 · static `corepack pnpm exec vitest run apps/web/server/guides/__tests__/guide-copy.test.ts apps/web/server/guides/__tests__/guide-validate.test.ts --reporter=verbose` 에서 `guide copy ko/` 10개·`guide copy en/` 10개 통과, `guide copy target count`·`guide articles are valid` 통과, 34건 통과. V4 충족 · static `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 두 글 파일과 이 문서 세 줄만 냄, `gate_verify.sh` 5개(install·test·typecheck·lint·build) ok, GATE_VERIFY_RESULT=green(sha=7965199) | skip: export 시그니처 변경 없음 | 안 돌림: 판정 로직 변경 없는 데이터 task | 테스트: 새로 쓰지 않음<br>테스트 이름: `guide copy ko/<slug>` 10개, `guide copy en/<slug>` 10개, `guide copy target count`, `guide articles are valid` (verbose 출력으로 개수 확인)<br>케이스 판단: 해당 없음<br>주석 문체: 해당 없음 |

## N. Notes

- 데이터 전용 task 이다. UI 코드 컴포넌트 라우트 검사 규칙을 바꾸지 않는다. 시안 대조는 TASK-4 몫이다.
- 인수 테스트가 쓰는 표지와 환경 설정은 테스트 파일이 스스로 만든다. 워커가 환경 변수를 따로 둘 필요는 없다.
- 구현 문서는 task 명세 바이트 수(4450)의 5배 안에서 썼고 영향 파일 표는 줄이지 않았다.
