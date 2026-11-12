# context TASK-3 — 파스텔 2단계(유형 그림·공유 이미지·홈 카드)의 ADR 절과 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 원문 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 2절, 공통 시험 규칙은 `context/TASK-0d.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 2절(2.10 토큰·유형 그림·공유 이미지), 3절(3절 Risks 그림 줄) |
| decisions/adr/0030-deployment.md | b86b43e33b64b9013115ae9d4d6d4a44ae14bb65 | 4절(2절 배포 전 확인 7, 7절 PR 묶음 그림 줄) |
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | 5절(TC 원문) |

## 2. ADR-0029 2.10 파스텔 2단계 (원문, 토큰·그림·공유 이미지)

- 토큰. `PASTEL_TOKENS` 가 DESIGN.md 의 파스텔 역할 열(ink·ink-soft·card·line·gold·gold-soft·text·muted·lilac·peach, UXDR-0022 부연)을 이름과 hex 로 담는다. 시험이 이 상수와 전역 CSS 테마 변수(파스텔 토큰 PR #363)가 같은지 본다. 그래서 그림·공유 이미지·홈 카드가 쓰는 색의 정본이 한 곳이다. 견줌은 `PASTEL_TOKENS` 의 열 이름마다 같은 이름의 테마 변수 값이 같은지다. DESIGN.md 에 있는 나머지 토큰(컨트롤 경계 `border`, 상태 색 `split`·`consensus`·`majority`)은 그림·공유 이미지에 쓰지 않는 역할이라 `PASTEL_TOKENS` 에 넣지 않는다. 홈 카드가 입력칸 같은 컨트롤 경계를 그리면 테마 변수 `border` 를 부르고 `ui_lint` 가 리터럴이 없는지 본다(AC-epic-20261104-036).
- 유형 그림. 32 유형마다 SVG 한 장(`typeEmblemPath(typeKey)`)이다. 채움·선·그라데이션 정지 색(`fill`·`stroke`·`stop-color` 속성과 `style` 안 같은 속성)은 모두 `PASTEL_TOKENS` 값이고 `none`·`currentColor` 밖의 다른 값·`opacity` 로 섞은 색을 쓰지 않는다. `svgPaintColors(svg)` 가 쓰인 색을 모아 시험이 토큰 목록 안인지 본다(AC-epic-20261104-034). 시각 회귀 기준은 SVG 파일 sha256 표 `type-emblems.sha256.json` 이다. 그림 반입 스크립트(`scripts/import-type-art.mjs`)와 지금 해시 파일을 SVG 에 맞춘다. 결과 화면·궁합 카드·유형 해설·공유 이미지가 같은 파일을 쓴다. 32장이 다 준비되기 전에는 그림 부분을 배포하지 않는다(UXDR-0022 Negative).
- 공유 이미지. 결과·궁합의 `opengraph-image.tsx`(Next.js `ImageResponse`)는 색을 `PASTEL_TOKENS` 에서만 가져오고 유형 그림 SVG 를 data URI `img` 로 넣는다. 크기 1200×630 그대로다. 두 파일과 홈 카드 컴포넌트 파일은 `ui_lint` 의 `raw_color`·`ai_tell_hex` 위반 0 이어야 한다(AC-epic-20261104-035·036).

## 3. ADR-0029 3절 Risks 그림 줄 (원문)

| 유형 그림 SVG 를 `ImageResponse`(satori)가 그리지 못하는 요소를 씀 | 공유 이미지에 그림이 빠지거나 오류 | 그림 규칙에 필터·마스크·외부 참조를 쓰지 않는다고 적고, 공유 이미지 TC 가 32 유형 가운데 픽스처 유형의 이미지 응답을 본다 |

## 4. ADR-0030 발췌 (원문)

- 배포 전 확인 7 「유형 그림 32장: `type-emblems.sha256.json` 에 32 유형이 다 있고 SVG 가 파스텔 토큰 색만 쓴다(AC-epic-20261104-034 TC 결과). 32장이 다 준비되지 않았으면 그림 부분을 이 배포에서 빼지 않고 배포 전체를 기다린다(UXDR-0022 Negative).」
- 7절 PR 묶음: 「유형 그림 SVG 를 바꾸는 PR 은 같은 PR 에서 `type-emblems.sha256.json` 과 반입 스크립트의 해시 파일을 맞춘다.」

## 5. 테스트 계획 TC 원문

### TC-epic-20261104-036 유형 그림 32개가 파스텔 토큰 색만 쓰고 기준 해시와 같다
verifies: AC-epic-20261104-034; oracle: integration

- 전제: ADR-0026 `TYPE_KEYS`, `PASTEL_TOKENS`, `TYPE_EMBLEM_MANIFEST_PATH`, Source 전역 CSS(파스텔 토큰 PR #363 의 테마 변수 파일).
- 동작: 견본을 먼저 본다: `svgPaintColors('<svg><rect fill="#B4475F"/><path stroke="none" style="fill:#000080"/><stop stop-color="rgb(0,0,0)"/><g fill="currentColor"/></svg>')` 가 `['#b4475f', '#000080', 'rgb(0,0,0)']`(순서 무관)을 낸다. `cssThemeTokens(전역 CSS)` 를 `PASTEL_TOKENS` 와 견준다. 유형 키마다 `typeEmblemPath(key)` 의 SVG 파일을 읽어 `svgPaintColors` 와 sha256 을 구한다.
- 관측 결과: 견본 결과가 위와 같다. `PASTEL_TOKENS` 의 열 이름(ink·inkSoft·card·line·gold·goldSoft·text·muted·lilac·peach)마다 같은 이름의 전역 CSS 테마 변수가 있고 값이 같다(소문자 hex 로 견준다). 견줌은 `PASTEL_TOKENS` 의 열만 대상으로 하고 그림·공유 이미지에 쓰지 않는 테마 변수(컨트롤 경계 `border`, 상태 색 `split`·`consensus`·`majority`)는 견주지 않는다(ADR-0029 2.10). `TYPE_KEYS` 가 32개이고 매니페스트 키 집합이 `TYPE_KEYS` 와 같다. 32개 파일마다 쓰인 색이 1개 이상이고 모두 `pastelTokenValues()` 안이며, 파일 sha256 이 매니페스트 값과 같다. 32개 경로가 서로 다르다.

### TC-epic-20261104-037 결과·궁합 공유 이미지가 1200×630 으로 오고 그리는 코드의 색이 파스텔 토큰에서만 온다
verifies: AC-epic-20261104-035; oracle: integration

- 전제: P1 결과와 잠긴 궁합. Source 의 `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`·`apps/web/app/[locale]/match/[id]/opengraph-image.tsx`.
- 동작: `fetchOgImageForTest('result', 결과 id)`·`('match', 궁합 id)` 를 부른다. 두 파일 글에서 색 리터럴(`#` 다음 3·4·6·8 자리 16진, `rgb(`·`rgba(`·`hsl(`·`hsla(`, CSS 이름 색 `white`·`black`·`navy` 등 색 낱말을 값으로 쓴 문자열)을 찾고 `PASTEL_TOKENS`·`typeEmblemPath` import 를 찾는다.
- 관측 결과: 두 응답이 상태 200, `image/png`, 1200×630 이다. 두 파일의 색 리터럴이 0개이고 둘 다 `PASTEL_TOKENS` 와 `typeEmblemPath` 를 import 한다. 거짓 통과를 막으려고 같은 리터럴 검사가 견본 `color: '#ffffff'` 와 `background: 'rgb(1,2,3)'` 를 잡는지 먼저 단언한다. 이미지 안 그림은 TC-epic-20261104-038 이 본다.

### TC-epic-20261104-038 공유 이미지에 파스텔 유형 그림이 보인다
verifies: AC-epic-20261104-035; oracle: device_manual

- 전제: S5 시험 대상 커밋의 개발 서버와 P1 결과·잠긴 궁합 픽스처.
- 동작: `/result/<id>/opengraph-image` 와 `/match/<id>/opengraph-image` 를 브라우저로 열어 저장하고, 같은 유형의 `typeEmblemPath` SVG 를 나란히 연다.
- 관측 결과: 결과 이미지에 그 결과 유형의 새 파스텔 그림 하나가, 궁합 이미지에 두 사람 유형의 그림 둘이 보인다. 남색 원·별·달 장식이 없고 바탕이 ink 면에 peach·lilac 빛이다(UXDR-0022 부연). 두 이미지를 서명에 붙인다.

### TC-epic-20261104-039 ui_lint 로 홈 카드 컴포넌트 파일의 raw_color·ai_tell_hex 위반이 0 이다
verifies: AC-epic-20261104-036; oracle: device_manual

- 전제: S5 시험 대상 커밋의 Source 체크아웃. 홈 기능 카드 컴포넌트 파일 경로(ADR-0029 N절에 TASK-0a 가 적은 것).
- 동작: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 를 돌려 출력에서 그 파일 경로의 줄을 고른다.
- 관측 결과: 그 파일 경로로 시작하는 `raw_color`·`ai_tell_hex` 줄이 0개다. 그 파일이 `ui_lint` 검사 대상(테마 파일·시험 디렉터리가 아님)인지 함께 적는다. 출력 전체와 커밋 sha 를 서명에 붙인다.
