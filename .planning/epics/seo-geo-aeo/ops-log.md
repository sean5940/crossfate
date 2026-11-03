<!-- 절 제목과 표 머리 행은 ADR-0011 6절 원문(2026-10-28 판)과 대조해 글자까지 맞췄다(2026-10-29). 고칠 때는 apps/web/server/seo-ops/records.ts 의 SECTION_COLUMNS 와 이 양식 머리를 함께 고친다. -->

# seo-geo-aeo 운영 기록

운영자가 배포 체크리스트(`deploy-checklist.md`)를 따라가며 표 행을 더한다. 단계마다 `node apps/web/scripts/ops/seo-records-check.ts --stage <단계>` 로 꼴을 확인한다.

쓰는 법

- 날짜 칸은 KST `YYYY-MM-DD` 로 적는다.
- 해당 없는 칸은 `-` 로 적는다.
- 접근 토큰과 비밀 값은 적지 않는다.
- 표 행의 `|` 앞뒤 칸 수는 머리 행과 같게 맞춘다.

## 배포

| name | commit | finished_at | indexing | locales |
|---|---|---|---|---|
| A | ffd1857 | 2026-10-29T08:27:11+09:00 | off | ko |
| B | f8a2b4f | 2026-11-01T21:52:49+09:00 | on | ko,en |

- `name`: `A`·`B`·`indexing_off`·`indexing_on`·`locales_change` 가운데 하나.
- `finished_at`: 배포가 성공으로 끝난 시각. `2026-11-02T15:00:00+09:00` 꼴(초까지, 오프셋 `+09:00`).
- `indexing`: `off` 또는 `on`.
- `locales`: 쉼표로 나눈 켜진 언어(예: `ko` 또는 `ko,en`).
- 2026-11-01 메모: 배포 B 는 체크리스트 3단계 기준값 4주를 건너뛰고 냈다(사용자 결정). 기준값 행이 없어 `seo-records-check` 의 baseline 검사와 7단계 판정이 앞뒤 비교를 하지 못한다. 처음 표지를 켠 배포는 21:15 의 `d44b356` 이고 해설 404(#269)와 한국어 첫 진입 307(#273)을 고친 마지막 배포를 행에 적었다.

## 검색 도구

| tool | origin | verification | verified_on | sitemap_url | sitemap_status | submitted_on |
|---|---|---|---|---|---|---|
| google_search_console | https://crossfate.app | 확인됨 | 2026-11-01 | - | - | - |
| naver_search_advisor | https://crossfate.app | 확인됨 | 2026-11-01 | - | - | - |

- `tool`: `google_search_console` 또는 `naver_search_advisor`. 각 정확히 한 행.
- `verification`: `확인됨` 또는 `미확인`.
- `sitemap_url`: `<origin>/sitemap.xml`. 제출 전에는 `-`.
- `sitemap_status`: 제출 결과 `성공`. 제출 전에는 `-`.
- `submitted_on`: 사이트맵 제출 날짜. 제출 전에는 `-`.

## 앞단 설정

| setting | value | checked_on |
|---|---|---|
| 봇 차단(Bot Fight 모드) | 끔 | 2026-11-02 |
| AI 크롤러 차단(AI 봇 정책 구성: 검색·학습·에이전트) | 셋 모두 허용(차단 안 함) | 2026-11-02 |
| 관리형 robots.txt(봇 기본 설정 동기화 활성화) | 끔 | 2026-11-02 |
| AI Labyrinth | 끔 | 2026-11-02 |

- 2026-11-02 메모: API 토큰 두 개가 `bot_management`·WAF ruleset API 에서 `Authentication error` 를 받아, 17시께 사용자가 로그인한 Chrome 대시보드(crossfate.app → 보안 → 설정 → 봇 트래픽)에서 화면 이름 그대로 읽었다. 값은 바꾸지 않았다. Cloudflare 관리 규칙 집합은 무료 요금제에서 항상 켜져 있다.
- 앞단(Cloudflare) 설정 이름과 확인한 값을 한 줄씩 적는다.

## 크롤러 확인

| user_agent | url | status | title_found | checked_on |
|---|---|---|---|---|
| GPTBot | https://crossfate.app/ | 200 | 예 | 2026-11-02 |
| OAI-SearchBot | https://crossfate.app/ | 200 | 예 | 2026-11-02 |
| ChatGPT-User | https://crossfate.app/ | 200 | 예 | 2026-11-02 |
| ClaudeBot | https://crossfate.app/ | 200 | 예 | 2026-11-02 |
| PerplexityBot | https://crossfate.app/ | 200 | 예 | 2026-11-02 |
| CCBot | https://crossfate.app/ | 200 | 예 | 2026-11-02 |
| GPTBot | https://crossfate.app/en | 200 | 예 | 2026-11-02 |
| OAI-SearchBot | https://crossfate.app/en | 200 | 예 | 2026-11-02 |
| ChatGPT-User | https://crossfate.app/en | 200 | 예 | 2026-11-02 |
| ClaudeBot | https://crossfate.app/en | 200 | 예 | 2026-11-02 |
| PerplexityBot | https://crossfate.app/en | 200 | 예 | 2026-11-02 |
| CCBot | https://crossfate.app/en | 200 | 예 | 2026-11-02 |
| GPTBot | https://crossfate.app/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4 | 200 | 예 | 2026-11-02 |
| OAI-SearchBot | https://crossfate.app/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4 | 200 | 예 | 2026-11-02 |
| ChatGPT-User | https://crossfate.app/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4 | 200 | 예 | 2026-11-02 |
| ClaudeBot | https://crossfate.app/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4 | 200 | 예 | 2026-11-02 |
| PerplexityBot | https://crossfate.app/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4 | 200 | 예 | 2026-11-02 |
| CCBot | https://crossfate.app/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4 | 200 | 예 | 2026-11-02 |
| GPTBot | https://crossfate.app/guides/birth-time-unknown | 200 | 예 | 2026-11-02 |
| OAI-SearchBot | https://crossfate.app/guides/birth-time-unknown | 200 | 예 | 2026-11-02 |
| ChatGPT-User | https://crossfate.app/guides/birth-time-unknown | 200 | 예 | 2026-11-02 |
| ClaudeBot | https://crossfate.app/guides/birth-time-unknown | 200 | 예 | 2026-11-02 |
| PerplexityBot | https://crossfate.app/guides/birth-time-unknown | 200 | 예 | 2026-11-02 |
| CCBot | https://crossfate.app/guides/birth-time-unknown | 200 | 예 | 2026-11-02 |

- 2026-11-02 10:20 KST 다시 확인: #297(유형 페이지가 다른 언어 이름으로 들어온 주소를 그 언어 주소로 308 이동)을 운영에 낸 뒤(main `ce67abf5`, 버전 dabfb70f) 같은 명령을 다시 돌려 종료 코드 0, 24줄 모두 200·제목 있음이다. 위 표는 이 실행 결과다. 아래는 첫 실행(09:13 KST, 종료 코드 1)의 기록이다.
- 첫 실행 메모: 유형 페이지 6줄 404 의 원인은 크롤러 차단이 아니다. 스크립트의 Node fetch 가 `accept-language: *` 를 보내고, 운영 Worker 의 첫 진입 이동이 `*` 를 영어로 보아 한국어 유형 주소를 `/en/type/<한국어 slug>` 로 307 이동시킨다. 유형 slug 는 언어마다 달라 그 주소가 404 다. 홈과 해설 글 줄도 같은 이동으로 영어판을 받고 200 이 났다. `accept-language` 없이 curl 로 같은 6 × 4 를 받으면 24건 모두 200 이고 제목이 있다. 영어 브라우저로 한국어 유형 링크를 열어도 같은 404 가 나므로 따로 고칠 결함이다.
- `seo-crawler-check` 가 내는 줄을 옮긴다. `title_found` 는 `예` 또는 `아니오`.
- user-agent 는 `GPTBot`·`OAI-SearchBot`·`ChatGPT-User`·`ClaudeBot`·`PerplexityBot`·`CCBot` 여섯.

## robots 대조

| matched | checked_on |
|---|---|
| 예 | 2026-11-02 |

- 2026-11-02 메모: 비교 주소는 `cf:preview` 대신 TC-seo-geo-aeo-045 의 로컬 운영 빌드(`next start`, `NEXT_PUBLIC_SITE_URL=https://crossfate.app`·`SEO_GEO_AEO_INDEXING=on`·`ENABLED_LOCALES=ko,en`, `http://localhost:3100`)다.

- `matched` 는 `예` 또는 `아니오`. 운영과 `cf:preview` 의 `/robots.txt` 바이트가 같으면 `예`.

## 미리보기

| link_kind | app | preview_shown | checked_on |
|---|---|---|---|

- 파서가 읽지 않는 메모용 표다. 결과 링크와 초대 링크 하나씩을 메신저·SNS 에 붙여 본다.
- `link_kind`: 붙여 본 링크 종류(예: `결과`, `초대`). `app`: 붙인 앱 이름. `preview_shown`: 미리보기가 보였으면 `예`, 아니면 `아니오`.

## 영어 확인

| check | url | status | html_lang | heading_matched | paid_entry_count | by | checked_on |
|---|---|---|---|---|---|---|---|
| page | https://crossfate.app/en | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/system/saju | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/system/thai | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/system/western | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/system/numerology | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/compare/saju-vs-thai | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/compare/saju-vs-western | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/compare/thai-vs-western | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/compare/saju-vs-numerology | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/compare/thai-vs-numerology | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/compare/western-vs-numerology | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Cloudstride-Hawk | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Dawn-Swallow | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Dusk-Leopard | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Flame-Rooster | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Evening-Crane | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Spring-Breeze-Butterfly | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Frostwing-Crane | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Morning-Deer | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Golden-Lion | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Early-Sun-Horse | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Jade-Peacock | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/First-Spring-Tiger | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Late-Autumn-Goose | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Morning-River-Carp | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Winter-Pine-Magpie | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Golden-Stone-Bee | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Mist-Fox | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Dewdrop-Otter | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Midnight-Owl | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Bamboo-Shade-Cat | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Cloudshadow-Marten | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Spring-Brook-Squirrel | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Deep-Pool-Serpent | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Dawn-Garden-Toad | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Iron-Badger | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Early-Frost-Lynx | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Old-Rock-Turtle | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/First-Snow-Squirrel | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Mountain-Shade-Bear | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Early-Field-Ox | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Ancient-Pond-Clam | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/type/Old-Garden-Firefly | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/birth-time-unknown | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/what-is-saju | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/saju-vs-astrology | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/lunar-or-solar-birthday | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/zodiac-year-cutoff | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/five-elements | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/day-master | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/rising-sign | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/life-path-number | 200 | en | 예 | 0 | script | 2026-11-02 |
| page | https://crossfate.app/en/guides/compatibility | 200 | en | 예 | 0 | script | 2026-11-02 |
| paid_entry | https://crossfate.app/en | 200 | en | - | 0 | script | 2026-11-02 |
| paid_entry | https://crossfate.app/en/birth | 200 | en | - | 0 | script | 2026-11-02 |
| paid_entry | https://crossfate.app/en/result/1riD6Wuz | 200 | en | - | 0 | script | 2026-11-02 |
| result_flow | https://crossfate.app/en/birth | 200 | en | - | - | browser | 2026-11-02 |
| result_flow | https://crossfate.app/en/result/1riD6Wuz | 200 | en | - | - | browser | 2026-11-02 |

- 2026-11-02 메모: `page`·`paid_entry` 줄은 `--result-path /en/result/1riD6Wuz` 를 준 둘째 실행(09:19 KST) 그대로다. 결과 경로 없는 첫 실행(09:17)은 `page` 54줄과 `paid_entry` 두 줄(`/en`·`/en/birth`)이 둘째 실행과 글자까지 같아 다시 옮기지 않았다.
- 2026-11-02 메모: 체크리스트 명령 그대로(`node apps/web/scripts/ops/seo-english-smoke.ts ...`)는 두 실행 모두 종료 코드 1 로 돌지 못했다(`Cannot find package '@/i18n' imported from .../server/seo/public-pages.ts`). 스크립트가 동적으로 가져오는 모듈이 `@/` 별칭·확장자 없는 import·속성 없는 JSON import 를 써서 순수 node 로 풀리지 않는다. 위 줄은 이 셋만 푸는 resolve/load hook 을 `node --import` 로 끼워 같은 스크립트를 돌린 결과다(두 실행 모두 종료 코드 0). 스크립트 실행 결함은 따로 고친다.
- 2026-11-02 메모: `result_flow` 는 Chrome(Playwright 로 몬 headless)으로 영어 생년월일 입력에 시험 생년월일 1990-01-01 을 넣어 만든 결과다. 같은 브라우저에서 결과 지우기로 지웠고 지운 뒤 그 주소는 없는 결과 화면을 낸다.
- `check`: `page`·`paid_entry`·`result_flow` 셋 가운데 하나.
- `by`: `script` 또는 `browser`.
- `heading_matched`: `예` 또는 `아니오`. `paid_entry_count`: 0 이상 정수. 해당 없으면 `-`.
