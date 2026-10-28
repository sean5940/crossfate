<!-- 열 이름은 ADR-0011 6절 원문을 이 워커가 읽지 못해 영어 세 절(영어 유입·영어 판정) 밖은 칸 이름의 snake_case 로 추정했다. 원문과 어긋나면 apps/web/server/seo-ops/records.ts 의 SECTION_COLUMNS 와 이 양식 머리를 함께 고친다. -->

# seo-geo-aeo 측정 기록

기준값 4주와 배포 뒤 9~12주째 값을 적는다. 단계마다 `node apps/web/scripts/ops/seo-records-check.ts --stage <단계>` 로 꼴을 확인한다.

쓰는 법

- 날짜 칸은 KST `YYYY-MM-DD` 로 적는다. 주 시작은 월요일이다.
- 해당 없는 칸은 `-` 로 적는다.
- 숫자는 천 단위 쉼표 없이 적는다(`1234`). 도구 화면의 `1,234` 를 그대로 옮기면 검사기가 숫자가 아니라고 낸다.
- 접근 토큰과 비밀 값은 적지 않는다.

## 주별 값

| phase | metric | instrument | week_start | week_end | value | measured_on |
|---|---|---|---|---|---|---|

- `phase`: `baseline` 또는 `after`.
- `metric`: `indexed_pages`·`ai_cited_queries`·`search_clicks`·`search_visits`.
- `instrument`: `google_search_console`·`naver_search_advisor`·`ai_citation_check`·`cloudflare_web_analytics`.
- 지표와 도구 짝은 여섯이다: `indexed_pages` 는 두 검색 도구, `ai_cited_queries` 는 `ai_citation_check`, `search_clicks` 는 두 검색 도구, `search_visits` 는 `cloudflare_web_analytics`.
- `week_end` 는 `week_start` 에서 6일 뒤. `measured_on` 은 `week_end` 보다 뒤 날짜.
- `value` 는 0 이상 정수.

## 주 평균

| phase | metric | instrument | average |
|---|---|---|---|

- 쌍마다 한 행. `average` 는 같은 단계 주별 값 네 개의 평균.

## AI 인용

| phase | week_start | query | engine | cited | cited_ref | asked_on |
|---|---|---|---|---|---|---|

- `engine`: `chatgpt` 또는 `perplexity`. `cited`: `예` 또는 `아니오`.
- `query` 는 `query-research.md` 의 `target_query` 와 글자까지 같게 적는다.
- `cited` 가 `예` 이면 `cited_ref` 는 `http` 로 시작하는 주소. `아니오` 이면 `-`.
- `asked_on` 은 그 주(`week_start` ~ 6일 뒤) 안의 날짜.

## 이어짐

| week_start | guide_visits | birth_input_from_guide | result_from_birth_input | screens |
|---|---|---|---|---|

- 세 숫자 칸은 0 이상 정수 또는 `볼 수 없음`. 빈 칸은 안 된다.
- `볼 수 없음` 이 하나라도 있으면 `screens` 에 본 화면을 적는다. 아니면 `-`.

## 판정

| metric | instrument | baseline_average | after_average | judgment | judged_on | note |
|---|---|---|---|---|---|---|

- `judgment`: `성공` 또는 `성공 아님`. 배포 뒤 평균이 기준 평균보다 클 때만 `성공`(같으면 `성공 아님`).
- `judged_on` 은 마지막 배포 뒤 주의 끝 날짜보다 뒤.

## 영어 유입

| week_start | week_end | value | measured_on |
|---|---|---|---|

- 영어를 켠 배포 날짜에서 9~12주째 네 주를 적는다.

## 영어 판정

| after_average | judgment | judged_on | note |
|---|---|---|---|

- `after_average` 는 영어 유입 값의 평균. 0 보다 크면 `성공`, 아니면 `성공 아님`.
