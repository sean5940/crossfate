<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-screens
task-id: TASK-3
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 띠별 공개 쪽과 첫 화면 입구

## 판정 요약

- 만드는 것: 띠별 2027 공개 쪽 열둘(한국어·영어), 사이트맵·llms.txt 등록, 첫 화면 입구 한 줄이다.
- 지금 판정할 것: 로띠 재생기 용량 상한. ADR-0077 2.14 의 상한 61,440 을 `lottie_light.js`(gzip 73,373바이트)가 넘는다.
- 남은 위험: 앞 에픽 인수 시험 10건이 새 쪽과 새 링크를 모른다. QA 가 기대 값을 넓혀야 한다.

ADR·명세와 다르거나 정해져 있지 않아 고른 것:

- 출생 해 안내는 brief 문장 「1~2월 초에 태어났다면 입춘·설 기준에 따라 앞 해 띠일 수 있어요.」 를 쓴다. ADR-0077 2.7 문장과 뜻은 같고 글자가 다르다.
- 등록 순서는 유형, 뽑기, 띠, 약관이다. 「유형 뒤 약관 앞」 을 지킨다.
- 뒤로 가기는 첫 화면으로 간다. 폭 1100 이상에서는 빵부스러기를 머리줄 오른쪽에 둔다.
- 넓은 폭의 그림 칸은 공개 쪽에서만 272 대신 220 이다. 첫 화면 안에 열두 띠가 모두 든다.
- 영어 삼재 카드 제목은 「Samjae」 다. 영어 삼재 설명은 카드와 설명 절에 두 번 나온다.
- 메타에 openGraph 제목과 설명도 넣었다.
- 첫 화면 입구 줄은 기기가 어두운 설정이어도 밝은 판 색을 쓴다. 첫 화면은 늘 밝은 판이다. brief 는 바탕을 두고 조각 하나만 바꾸는 것을 금한다.
- 이벤트 매개변수에는 띠를 넣지 않는다. 다만 GA4 가 함께 받는 쪽 주소에는 `/newyear/ddi/rabbit` 이 그대로 남는다. 누구나 보는 공개 주소라 가리지 않았다.

앞 task 파일을 고친 곳:

- `NewyearHead.tsx`: 공개 쪽이 같은 머리 그림을 쓰도록 마크업을 `NewyearHeadPanel` 로 뺐다.
- `NewyearEntryBand.tsx`: 자리표를 구현으로 바꿨다.
- `newyear-ddi.json`·`home-newyear-entry.json`: 화면 문구를 채웠다.
- `adr-0077-exports.test.ts`: 스텁이 던지는지 보던 시험을 구현에 맞췄다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 로띠 재생기 용량이 상한을 넘는다 | 사람(ADR-0077 2.14) | 재는 파일을 줄인 판(46,831바이트)으로 바꾸거나 상한을 고친다. 그 전까지 TC-newyear-screens-026 은 red 다 |
| 앞 에픽 인수 시험 10건이 낡았다 | QA | 6절 결정 기록의 파일을 고친다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 등록표와 제목 | V1·V2 | 등록표는 사이트맵·llms.txt·hreflang 이 읽는다 | 구현 전 9건 실패를 봤다 | `apps/web/server/seo/__tests__/public-pages.test.ts`, `apps/web/server/seo/__tests__/page-seo.test.ts` |
| 공개 쪽과 입구 줄 | V1·V2·V4·V5 | 신년 라우트와 첫 화면만 부른다 | 구현 전 실패는 subagent 보고로만 확인했다 | `apps/web/components/newyear/__tests__/newyear-ddi-page.test.tsx`, `apps/web/test-support/__tests__/adr-0077-exports.test.ts` |
| 리뷰 수정 | V1·V2 | 입구 줄은 첫 화면만 부른다 | 옛 코드에서 1건 실패를 봤다 | `apps/web/components/newyear/__tests__/newyear-ddi-page.test.tsx` |

- V1 은 미충족이다. 이 task 의 자동 TC 8건 가운데 7건이 통과하고 TC-newyear-screens-026 만 red 다. 기준 커밋 `dafea2fd` 에서도 red 였다.
- V2 는 `GATE_VERIFY_RESULT=green checks=4` 다. 이 게이트는 빌드를 뺀다. 빌드는 V3 에서 따로 돌렸다.
- V3 은 `cf:build` 가 성공했다. `aic-seo-static` 은 10건을 낸다. 기준 커밋을 빌드해도 같은 10건이다. 이 PR 이 만든 건은 0 이다.
- 그 10건은 `index.html`·`robots.txt`·`llms.txt`·`sitemap.xml` 이 없다는 것과 FAQ 가 없다는 것이다. 이 앱은 화면을 요청 때 렌더해 `.open-next` 에 HTML 파일이 없다. 그래서 중복 제목·설명 검사는 이 도구로 보지 못했다. 제목 중복은 단위 시험이 본다.
- V4 는 7건이다. 기준 커밋도 같은 7건이라 이 PR 이 만든 건은 0 이다(`globals.css` 4, `JagaeHero.tsx` 2, `pastel-tokens.ts` 1).
- V5 는 TC-newyear-screens-001·006 의 렌더 HTML 로 확인했다. 빌드 산출물에는 HTML 파일이 없고 빌드한 서버를 띄우는 명령은 권한에서 막혔다.
- V6 은 절차와 관측 칸을 PR 본문에 옮겼다. 판정하지 않았다.

- 결정 기록 (2026-12-22, 엔지니어): 아래 QA 시험은 공개 쪽 24개와 입구 링크가 생기기 전의 기대 값을 갖고 있다. ADR-0077 2.7·2.8 을 따른 구현 위에서 10건이 red 다. 기대 값만 넓힌 탐침에서 10건이 모두 통과했고 탐침은 걷어냈다. 이때 `env.test.ts` 의 고정 개수 2건이 새로 어긋나 함께 고쳐야 한다. 엔지니어 쓰기 범위 밖이라 고치지 않았다.
  - `integration_test/acceptance/seo-geo-aeo/support/public-urls.ts`: 한국어·영어 주소표에 띠 12개씩을 더한다.
  - `integration_test/acceptance/seo-geo-aeo/support/page-call.ts`: 띠 주소를 `newyear/ddi/[slug]/page.tsx` 로 잇는다.
  - `integration_test/acceptance/seo-geo-aeo/json-ld-quality.test.ts`: 띠 쪽은 WebPage 1건으로 본다.
  - `integration_test/acceptance/seo-geo-aeo/robots-llms.test.ts`: `rankOf` 에 띠 쪽 차례를 더한다.
  - `integration_test/acceptance/seo-geo-aeo/english-public.test.ts`: 렌더 수와 경로에 띠 12쪽을 더한다.
  - `integration_test/acceptance/seo-geo-aeo/env.test.ts`: 고정 개수를 48에서 60, 46에서 58 로 고친다.
  - `integration_test/acceptance/ko-omikuji-2026-11/tc-002-baseline.test.tsx`: 늘어난 링크에 `/newyear` 를 허용한다.
  - `integration_test/acceptance/ko-omikuji-2026-11/tc-004-english.test.tsx`: `/en/newyear` 를 뺀 뒤 기준과 비교한다.

## N. Notes

- 인수 시험 전체: 기준 커밋 76건 실패, 이 구현 79건 실패다. 7건이 새로 통과하고 위 10건이 새로 red 다. 나머지 실패는 양쪽이 같다.
- 화면 확인: `/` 와 `/newyear/ddi/rabbit` 을 375·1280·어두운 375 로 찍었다. 가로 넘침과 콘솔 오류가 없다. 영어 화면은 개발 서버가 404 라 시험으로만 봤다.
- `ddiYearReading` 의 `samjaeText`·`basisText` 는 화면에 쓰지 않는다.
- Next 도구가 `apps/web/tsconfig.json` 을 다시 쓴다. 이 PR 에 넣지 않았다.
