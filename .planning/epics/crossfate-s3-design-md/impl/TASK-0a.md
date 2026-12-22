<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: crossfate-s3-design-md
task-id: TASK-0a
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0078 진입점 스텁과 확인표

## 판정 요약

- 만드는 것: ADR-0078 6절 이름의 스텁, 빈 문구 파일 여섯, `home_view` 의 `jogakbo` 허용 값, 시험 빌드 `build:stretch`, 아래 확인표.
- 지금 판정할 것: 없음.
- 테스트 계획의 예와 다른 값: 영어 첫 화면의 언어 고르기 대상을 `/ko` 가 아니라 `/` 로 적었다. ADR-0078 이 쓰라고 한 `publicPath` 의 값이다.
- 남은 위험: 확인표 6번의 결과·그룹·궁합·상세 리포트 줄은 코드로만 골랐다. 브라우저 확인은 그 표를 쓰는 task 가 한다.
- 미결 사안: 없음.

## 확인표

### 1. 배포 전 커밋

- epic root: `ded7a42a`. 이 가지를 자른 base 는 그 위의 `c0358743` 이다.

### 2. 6절 경로와 실제 경로

| 6절 | 실제 |
|---|---|
| `messages/` | `apps/web/i18n/<언어>/*.json` |
| `src/lib/**` | `apps/web/lib/**` |
| `apps/web/scripts/import-korean-kit.ts` | 루트 `scripts/import-newyear-kit.mjs`·`scripts/import-newyear-motion.mjs`. 새 반입은 TASK-1 의 `scripts/import-santong-kit.mjs` |
| `SceneFrame.tsx`·`lib/home/layout.ts` 는 기존 | 없던 파일이라 새로 만들었다 |
| `GradeFigure` 는 `OmikujiSlipResult.tsx` 안 | task 2절대로 `components/omikuji/GradeFigure.tsx` 로 나눴다 |
| 토큰 | 신년 `lib/newyear/kr-tokens.ts`(`day`·`night`)는 그대로 두고 `lib/design/kr-tokens.ts`(`light`·`dark`)를 더했다 |
| `languageLinksFor` | `lib/i18n/language-links.ts` 에 그대로 두고 세 이름을 더했다 |
| `publicPath(locale, '/')` | 실제 함수는 첫 화면을 빈 문자열로 받는다(`i18n/public-path.ts`) |

- 타입 자리: `AppLocale` 은 `@/i18n/config`, `OperatorLocale` 은 `@/i18n/locale-route`, `FeatureExpressionKey` 는 `@/content/expressions/types`, `OmikujiSlipGrade` 는 `@/content/omikuji/slips.ko`.

### 3. 배포 전 `home_view`

- 보내는 값은 `dashboard` 하나다(`components/home/HomeDashboard.tsx:84`).
- `design_v3` 는 운영에 나간 적이 없다. `git log --all -S design_v3 -- apps packages scripts` 가 0건이라 어느 가지의 코드에도 들어간 적이 없다. `.planning` 문서에만 있다.

### 4. 배포 전 첫 화면 링크

`homePageElement` 와 `SiteFooter` 를 렌더해 `<a href>` 를 뽑았다. 스위치는 `GLOBAL_LAUNCH=on`·`ENABLED_LOCALES=ko,en`·`SEO_GEO_AEO_INDEXING=on` 이다.

| 자리 | 한국어 | 영어 |
|---|---|---|
| 신년 띠 | `/newyear` | `/en/newyear` |
| 개인 카드 | `/birth` | `/en/birth` |
| 궁합 카드 | `/birth?start=match` | `/en/birth?start=match` |
| 뽑기 | `/omikuji` | 없음 |
| 해설 글 | `/guides` | `/en/guides` |
| 유형 목록 | `/type` | 없음 |
| 체계 | `/system/{saju,thai,western,numerology}` | `/en/system/{saju,thai,western,numerology}` |
| 끝 버튼 | `/birth` | `/en/birth` |
| 바닥 | `/`·`/birth`·`/legal/{terms,privacy,refund}` | `/en`·`/en/birth`·`/en/legal/{terms,privacy,refund}` |
| 바닥(밖으로) | `mailto:` 하나, 공정위 사업자 조회 하나 | 같다 |

- 링크를 그리는 자리: 신년 띠 `components/newyear/NewyearEntryBand.tsx:22`, 카드 `components/home/HomeDashboard.tsx:66`, 뽑기 `components/home/HomeOmikujiEntryLink.tsx:52`, 체계 `app/[locale]/page.tsx:132`, 끝 버튼 `page.tsx:170`, 바닥 `components/SiteFooter.tsx:27~64`.
- 가격 절 안 링크: 없다. 결제 경로(`/checkout`) 링크: 없다. FAQ 안 링크도 없다.
- 조건부: 그룹 카드 `/birth?start=group` 은 `isPhaseReleased("group")` 가 참일 때만 나온다. 위 렌더에서는 꺼져 있었다. 약관 개정 공지 링크는 공지 기간에만 나온다(`components/NoticeBanner.tsx:15`).

### 5. `LOCALE_ROUTE_TABLE` 값

| 라우트 | ko | en | 근거 |
|---|---|---|---|
| `/`, `/birth`, `/compare/[slug]`, `/deleted`, `/system/[slug]` | 있음 | 있음 | 언어로 막는 줄이 없다. `compare/[slug]/page.tsx:48`·`system/[slug]/page.tsx:48` 은 없는 slug 만 404 |
| `/result/[id]`, `/match/[id]`, `/invite/[id]` | 있음 | 있음 | 없는 아이디만 404(`result/[id]/page.tsx:109`, `match/[id]/page.tsx:90`, `invite/[id]/page.tsx:47`) |
| `/result/[id]/checkout`, `/match/[id]/checkout` | 이동 | 이동 | 무료 열기 동안 같은 언어의 결과 주소로 옮긴다(`server/paid-sale/checkout-redirect.ts:65~66`) |
| `/group/[id]`, `/group/[id]/join` | 있음 | 없음 | 한국어가 아니면 한국어 주소로 옮긴다(`group/[id]/page.tsx:51`, `join/page.tsx:32`). `isPhaseReleased("group")` 가 꺼지면 한국어도 404(`:48`, `:30`) |
| `/group/[id]/checkout` | 이동 | 이동 | 무료 열기 동안 `/<언어>` 첫 화면으로 옮긴다(`checkout-redirect.ts:67`) |
| `/guides`, `/guides/[slug]` | 있음 | 있음 | 색인 표지와 `isGuideLang`(`guides/page.tsx:30~32`, `guides/[slug]/page.tsx:33~35`) |
| `/legal/[slug]`, `/legal/[slug]/editions/[date]` | 있음 | 있음 | 옛 판은 ko·en 만(`editions/[date]/page.tsx:29`) |
| `/newyear`, `/newyear/me`, `/newyear/ddi/[slug]`, `/newyear/r/[token]` | 있음 | 있음 | 언어로 막는 줄이 없다. `newyear/ddi/[slug]/page.tsx:27` 은 없는 slug 만 404 |
| `/omikuji` | 있음 | 없음 | `omikuji/page.tsx:39` |
| `/omikuji/result/[day]/[n]` | 있음 | 없음 | `page.tsx:100` |
| `/omikuji/s/[shareId]` | 있음 | 없음 | `page.tsx:80` |
| `/type` | 있음 | 없음 | `type/page.tsx:20` |
| `/type/[slug]` | 있음 | 있음 | slug 가 언어마다 다르다 |

- 영어 목록에는 `/omikuji`·`/type`(목록)·`/group` 을 넣지 않는다. `/group` 을 넣으면 한국어 그룹 화면의 English 링크가 한국어로 되돌아온다.
- `/type` 목록은 영어에 없고 `/type/[slug]` 는 영어에 있다. 라우트 머리만 비교하면 둘을 가르지 못한다.
- `ja`·`zh-hant`·`th`·`vi` 는 문구 폴더만 있고 배포 스위치가 `ko,en` 이라 열리지 않는다.
- `/ko/…` 요청은 접두어 없는 주소로 옮겨 가지 않고 200 으로 그려진다. `resolveLocaleRoute` 가 첫 마디가 지원 언어면 `pass` 를 낸다(`i18n/locale-route.ts`). `next.config.ts` 의 `redirects()` 에도 `/ko` 규칙이 없다.
- 거꾸로 접두어 없는 주소는 쿠키와 `Accept-Language` 에 따라 `/<언어>` 로 307 이동할 수 있다. 시험은 `/ko/…` 를 쓰는 편이 안정적이다.

### 6. `PUBLIC_SCREENS`

| 화면 | 주소 | 주 행동 Key | 링크로 그린 버튼 | 언어 고르기 대상 |
|---|---|---|---|---|
| 한국어 첫 화면 | `/ko` | `ux.epic_20261102.01.card_personal` | 같은 Key, 끝 버튼은 Key 없음 | `/en` |
| 영어 첫 화면 | `/en` | 같다 | 같다 | `/`(아래 설명) |
| 생년월일 입력 | `/ko/birth` | `formUxKey("02","submit_button")`(`birth/page.tsx:69`) | 없음 | `/en/birth` |
| 개인 결과 | `/ko/result/<id>` | `epicUxKey("03","match_button")`(`result-layout/NextActions.tsx:29`) | 같은 Key | `/en/result/<id>` |
| 그룹 결과 | `/ko/group/<id>` | `shareUxKey("03","share_button")`(`fortune-calendar/LinkActions.tsx:68`) | 없음 | `/en`. 영어 그룹 화면이 없어 영어 첫 화면으로 보낸다 |
| 궁합 결과 | `/ko/match/<id>` | `epicUxKey("07","share_copy")`(`ShareBar.tsx:248`). 카카오 버튼이 나오면 `share_kakao` 가 앞에 온다 | 두 사람 결과 링크. Key 없음(`match/[id]/page.tsx:221`·`:227`) | `/en/match/<id>` |
| 상세 리포트 | 개인·궁합 결과 화면 안 `ux.open_to_unlock.01.report_area` | 없음. 본문을 모두 펼친다 | `ux.epic_20261220.03.omikuji_link`(한국어만), `reload_button`(본문이 없을 때만) | 결과 화면과 같다 |
| 유형 하나 | `/ko/type/<slug>` | `ux.type_intro_pages_32.01.cta_top` | 같은 Key | `/en/type/<영어 slug>` |
| 체계 허브 하나 | `/ko/system/saju` | 끝 버튼에 Key 없음(`system/[slug]/page.tsx:243`). 해설 글이 있는 언어는 `ux.seo_geo_aeo.01.start_link` | `start_link` | `/en/system/saju` |
| 해설 글 하나 | `/ko/guides/<slug>` | `ux.seo_geo_aeo.01.start_link` | 같은 Key | `/en/guides/<slug>`. 글 10개 모두 같은 slug 의 영어 글이 있다(`content/guides/articles.{ko,en}.ts`) |
| 뽑기 | `/ko/omikuji` | `ux.epic_20261119_i2.01.shake_start`, 대체 조작 `hold_draw` | `last_result_link`(소진 때) | `/en` |
| 뽑기 결과 | `/ko/omikuji/result/<day>/<n>` | `ux.epic_20261119_i2.02.main_path` | 같은 Key, `redraw` | `/en` |
| 공유 페이지 | `/ko/omikuji/s/<shareId>` | `ux.epic_20261119_i2.03.join_draw` | 같은 Key | `/en` |

- 언어 고르기 대상은 ADR-0078 2.3 의 규칙으로 정했다. 등록표에 짝이 있으면 그 주소, 라우트만 있으면 같은 경로, 둘 다 없으면 그 언어 첫 화면이다. 그룹과 뽑기 세 화면이 마지막 갈래다.
- 영어 첫 화면의 대상은 `/` 다. ADR 이 쓰라고 한 `publicPath` 가 한국어 주소에 접두어를 붙이지 않는다(`i18n/public-path.ts:5`). 테스트 계획 TC-014 의 예 `/en` → `/ko` 와 다르니 시험의 기대값은 `/` 로 둔다.
- 결과·그룹·궁합·상세 리포트 네 줄은 코드를 읽어 골랐다. 브라우저로 렌더해 보지는 않았다.
- 지금은 무료 열기가 켜져 있다(`server/paid-sale/free-open.ts` 의 `FREE_OPEN = true`). 구매 안내 카드와 고정 구매 막대는 그려지지 않는다. 그래서 `guide_button` 을 주 행동으로 쓰지 않는다.
- 그룹 결과의 `share_button` 은 다른 멤버가 한 명 이상일 때 `GroupInviteLink` 로 나온다. 멤버가 아닌 브라우저에는 들어오기 폼이 나온다.
- 입력칸 오류를 내는 방법: 생년월일을 비우거나 없는 날짜로 `submit_button` 을 누른다. 오류 문단은 `BirthForm.tsx:292` 다. `/birth` 는 `uxKeys.error` 를 넘기지 않아 오류 문단에 Key 와 `role="alert"` 가 없다.

### 7. calm 부품과 구매 부품

- 모듈: `apps/web/components/omikuji/calm.ts`.
- 이름: `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE`·`CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER`·`CALM_CONTROL_PX`·`CalmControlKind`·`calmControlKind`·`CALM_REMAINING_ROW`·`CALM_SERVICE_NAME_LINE`.
- DOM 표지: `data-calm="true"`. `omikuji/page.tsx:63`, `result/[day]/[n]/page.tsx:103`·`not-found.tsx:11`, `s/[shareId]/page.tsx:84`·`not-found.tsx:13` 에 있고 CSS 는 `app/globals.css:83` 이다.
- paywall 상자 `components/Paywall.tsx:48`: 운영 코드에서 부르는 화면이 없고 시험만 부른다.
- 고정 구매 줄 옛 부품 `components/StickyBuyBar.tsx:22`: `GenderPick.tsx:115`·`Paywall.tsx:174` 가 쓴다.
- 고정 구매 줄 새 부품 `components/premium/StickyBuyBar.tsx:27`: `match/[id]/page.tsx:327`·`result/[id]/page.tsx:557` 이 쓴다.

### 8. Rapier 와 Node

- 돈다. 임시 Vitest(node) 시험에서 `RAPIER.init()` 뒤 60걸음을 돌리니 강체가 1 에서 -3.92 로 떨어졌다. 임시 시험은 지웠다.
- 이탈 검사는 단위 시험에서 `simulateDraw` 를 직접 부르는 길로 간다. `CF_SCENE_PROBE` 빌드와 `window.__omikujiSceneProbe` 는 만들지 않는다.
- 지금 `box-3d/scene.ts` 는 three·WebGL·DOM 과 묶여 있다. 물리 부분을 `santong-scene.ts` 로 떼어야 Node 에서 돈다.
- 처음 놓임이 `Math.random` 이다(`scene.ts:233`). 시드 시험은 난수를 인자로 받아야 한다.

### 9. 머리와 바닥 (AC-008 비교에서 뺄 선택자)

- 바닥: `SiteFooter` 의 `<footer>`. `<main>` 밖이다. 선택자는 `footer` 다.
- 머리: 사이트 공통 머리가 없다. 결과 본문은 `<header>` 를 쓴다(`components/result-layout/ResultHeader.tsx:11`, `components/MatchCard.tsx:29`, `components/NarrativeCard.tsx:38`). `header` 선택자로 빼면 본문이 함께 빠진다. 브랜드 글은 `<main>` 안 첫머리에 `ui.meta.brand` 로 있다.
  - 첫 화면 `page.tsx:93`, `system/[slug]:72`, `compare/[slug]:73`, `type/[slug]:156`, `type:41`, `legal/[slug]:149`, `legal/[slug]/editions/[date]:57`.
  - 표지가 없어 선택자만으로는 못 뺀다. `<main>` 안에서 글이 브랜드 이름과 같은 `.font-display.text-xs` 요소를 뺀다.
- 해설 목록·글에는 브랜드 줄이 없다. 신년은 `NewyearHead.tsx:88` 의 `<header>` 다.
- `data-frame-chrome`·`data-language-links` 는 배포 전 코드에 0건이다.

### 10. 장면 상수 자리

| 값 | 지금 자리 |
|---|---|
| 노드 이름 | `scene.ts:149` `OmikujiBox`, `:150` `Stick`, `:153` `Glyphs`, `:155` `Box_Label` |
| 통 안쪽 치수 | `scene.ts:72` `INNER`(apothem 0.044, floorY -0.104, ceilY 0.098) |
| 입구 | `scene.ts:74` `HOLE`(x 0, z 0.024, innerY 0.092, outerY 0.13, radius 0.012) |
| 물리 배율 | `scene.ts:76` `PHYS` 10 |
| 벽 수 6 | `scene.ts:206` 반복문, `:204` `sideHalf`, `hex-walls.ts:17` |
| 벽 두께 | `scene.ts:203` 0.01 |
| 뚜껑·바닥 | `scene.ts:216~222` 고정체, 입구 마개 `:342~344` |
| 처음 놓는 반지름 | `scene.ts:230` `INNER.apothem * 0.62` |
| 막대 길이 | 상수 없음. `scene.ts:194~198` 이 GLB 범위에서 잰다 |
| 번호 글자 | `scene.ts:102~122` `stickNumberTexture`. 글자 시작·간격 상수 없음 |
| 막대 수·시각 | `proto-constants.ts` `STICK_COUNT` 24, `EXIT_AT_MS` 900, `OPEN_AT_MS` 1500, `GRIP_PITCH_DEG` |
| 침투·이탈 검사 | 코드 없음 |

- README 값과 단위 배율이 달라 숫자만 바꿔 끼울 수 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 통과(26건). V2 통과. V3 는 `.next-stretch` 가 남은 상태에서 task 의 명령 그대로 통과(`cf59dc4c`). V4 는 `build:stretch` 뒤 `pnpm build` 를 돌려 두 폴더가 각자 `BUILD_ID` 를 갖고 함께 남음을 봄. V5 는 리뷰 지적으로 5번 그룹 라우트 칸을 고치고 줄 근거를 채움. V6 은 전체 게이트 다섯 개와 사전 리뷰를 마침(코드 지적 0건, 문서 지적은 고침). V7 은 인수 시험·`.github` 변경 0개 | 갱신하지 않음 | 구현 전 V1 시험이 `Cannot find module '@/components/ui/Button'` 로 실패함을 봤다 | 테스트: `apps/web/test-support/__tests__/adr-0078-exports.test.ts`, `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts`<br>테스트 이름: 한국어 서술형<br>케이스 판단: 이름·타입·상수·이벤트 허용 값만 본다. 스텁 동작은 뒤 task 가 본다<br>주석 문체: 확인함 |

- 검토 지적 재작업(build-engineer-01): 지적이 맞다. 확인표 6번 그룹 결과의 언어 고르기 대상을 `/en` 으로 고쳤다. 같은 열을 다시 대조해 영어 첫 화면(`/ko` → `/`)과 해설 글(조건문 → 실제 주소)도 고쳤다. 코드는 바꾸지 않았다.
- 린트: 오류 0, 경고 30. 경고 난 파일에 이 task 가 고친 파일은 없다.

## N. Notes

- `next start` 로 시험 판을 띄울 때도 `CF_TEXT_STRETCH=1.5` 를 넘겨야 `.next-stretch` 를 읽는다.
- `build:stretch` 는 언어·색인 스위치를 채우지 않는다. 영어 화면을 볼 시험은 `GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`SEO_GEO_AEO_INDEXING` 을 함께 넘긴다.
- 소스를 훑는 시험 여럿이 `.next` 이름만 건너뛴다(`test-support/clock-scan.ts:17` 등). `.next-stretch` 가 남은 상태로 전체 단위 시험을 돌려도 통과한다.
- 인수 시험 도우미 `launchChromium`(`test/acceptance/three-js-bucket/web-server.ts:231`)은 `{webgl}` 만 받아 다른 실행 인자를 넘기지 못한다. QA 경로라 고치지 않았다.
