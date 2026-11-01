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

- 앞단(Cloudflare) 설정 이름과 확인한 값을 한 줄씩 적는다.

## 크롤러 확인

| user_agent | url | status | title_found | checked_on |
|---|---|---|---|---|

- `seo-crawler-check` 가 내는 줄을 옮긴다. `title_found` 는 `예` 또는 `아니오`.
- user-agent 는 `GPTBot`·`OAI-SearchBot`·`ChatGPT-User`·`ClaudeBot`·`PerplexityBot`·`CCBot` 여섯.

## robots 대조

| matched | checked_on |
|---|---|

- `matched` 는 `예` 또는 `아니오`. 운영과 `cf:preview` 의 `/robots.txt` 바이트가 같으면 `예`.

## 미리보기

| link_kind | app | preview_shown | checked_on |
|---|---|---|---|

- 파서가 읽지 않는 메모용 표다. 결과 링크와 초대 링크 하나씩을 메신저·SNS 에 붙여 본다.
- `link_kind`: 붙여 본 링크 종류(예: `결과`, `초대`). `app`: 붙인 앱 이름. `preview_shown`: 미리보기가 보였으면 `예`, 아니면 `아니오`.

## 영어 확인

| check | url | status | html_lang | heading_matched | paid_entry_count | by | checked_on |
|---|---|---|---|---|---|---|---|

- `check`: `page`·`paid_entry`·`result_flow` 셋 가운데 하나.
- `by`: `script` 또는 `browser`.
- `heading_matched`: `예` 또는 `아니오`. `paid_entry_count`: 0 이상 정수. 해당 없으면 `-`.
