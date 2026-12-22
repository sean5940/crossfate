<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-screens
task-id: TASK-0a
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 신년 화면 뼈대와 시험 진입점

## 판정 요약

- 만드는 것: ADR-0077 6절의 새 모듈·쪽·부품을 자리값으로 두고 시험 진입점, 이벤트 표, 문구 파일 자리, `lottie-web` 의존을 준비한다.
- 지금 판정할 것: 로띠 재생기 용량 상한을 어느 파일로 잴지(아래 표 첫 줄).
- 남은 위험: 글꼴 파일을 넣는 순간 틀을 그리는 시험이 `next/font/local` 대역을 요구한다. 띠 쪽은 내용이 없어 검색 제외를 달아 두었다.

ADR 과 다르게 간 결정:

- `kitOgDataUri` 는 `Promise<string>`, `newyearOgElement` 는 `Promise<ReactElement>` 다. Workers 에서 그림을 동기로 읽을 길이 없다(task 기본 갈래).
- `tojeong_result_view.year` 는 글자 `"2027"` 이다. 매개변수 거르기가 글자 값만 받는다.
- 띠 쪽(`/newyear/ddi/[slug]`)에 `noindex, nofollow` 를 임시로 달았다. TASK-3 이 내용을 넣을 때 푼다.
- 공유 그림 주소는 ko·en 밖의 언어에 404 로 답한다. 신년 글이 두 언어뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `lottie_light.js` gzip 이 73,373바이트로 상한 61,440을 넘는다. 줄인 판 `lottie_light.min.js` 는 46,831바이트로 상한 안이다 | ADR-0077 2.14 | 재는 파일을 줄인 판으로 바꿀지, 상한을 고칠지 정한다. 지금 진입점은 ADR 대로 `lottie_light.js` 를 잰다 |

## 확인표

| 항목 | 확인한 방법 | 결과 | 구현 task 가 따를 실제 값 |
|---|---|---|---|
| 1. ADR-0072 심볼 | 소스를 읽고 스텁에서 import 해 typecheck 를 돌렸다 | 모두 있다 | `@crossfate/engines`: `SUPPORTED_YEAR_RANGE`(`{min:1940,max:2030}`), `yearGanji`, `ALL_GUA_KEYS`, `computeTojeongGua`, `TojeongError`, `DDI_NAMES`, `samjaeStage`, `computeDdi({birth, birthTime?, targetYear})`, `SamjaeStage`, `DdiError`, `SolarDate`. `@crossfate/narrate`: `tojeongReading`, `ddiYearReading`, `NEWYEAR_DISCLAIMER`, `NewyearTextError`. `calendar/lunar.ts` 의 `solarToLunar`·`lunarToSolar` 는 패키지 진입점이 내보내지 않는다 |
| 2. 절기 표 첫 해 | `solar-term-table.generated.ts` 를 읽었다 | 1920년부터 있다. 1940 입춘은 `1940-02-05T08:08` 이다(285줄) | 입력 아래 끝 1940 을 그대로 쓴다 |
| 3. `sharp` | 루트 `package.json` 25줄 | `^0.35.4` 가 있다 | 더하지 않았다. 반입 스크립트가 그대로 쓴다 |
| 4. 글꼴 출처 | npm 레지스트리, google/fonts `METADATA.pb`, fontTools 문서를 조회했다. 패키지 안 파일 목록은 조회에 실패해 못 봤다 | `@fontsource/hahmlet`·`@fontsource/gothic-a1` 5.3.1 이 있고 둘 다 OFL-1.1 이다. 저장소에는 아직 없다 | Hahmlet ttf 는 google/fonts `ofl/hahmlet/Hahmlet[wght].ttf`(가변, OFL). Noto Serif KR 은 `ofl/notoserifkr/NotoSerifKR[wght].ttf`(가변, OFL)를 fontTools `varLib.instancer wght=700` 으로 고정하고 `subset --text` 로 자른다. 한글 woff2 파일 이름은 설치한 뒤 확인한다. 도구는 이 기계에서 돌려 보지 않았다 |
| 5. OG 그림 읽기 | `type-art-server.ts` 를 읽었다 | `typeArtDataUri` 는 자기 주소를 fetch 하는 비동기 함수다 | `kitOgDataUri` 와 `newyearOgElement` 를 `await` 한다 |
| 6. 공통 틀의 3D | `three`·`@react-three` 를 부르는 곳을 찾고 뿌리 틀 import 를 따라갔다 | `components/omikuji/box-3d/scene.ts` 한 곳뿐이다. 뿌리 틀·`SiteFooter`·`ConsentProvider`·`LocaleSignalBeacon` 은 부르지 않는다 | 신년 쪽에 3D 가 딸려 오지 않는다 |
| 7. `lottie-web` | 설치본의 `package.json` 을 읽고 `node:zlib` 로 쟀다 | 5.13.0, MIT. `lottie_light.js` gzip 73,373바이트(상한 초과), `lottie_light.min.js` gzip 46,831바이트 | `import("lottie-web/build/player/lottie_light")` 는 타입 선언을 더하지 않아도 된다. 상한은 위 미결 사안을 따른다 |
| 8. 두 쪽의 jsdom 렌더 | 기본 내보내기를 그려 봤다 | 비동기 서버 컴포넌트라 바로 못 그린다 | `renderNewyearDdiPageForTest(locale, slug)`·`renderNewyearSharedPageForTest(locale, token)` 가 `Promise<{ element }>` 를 낸다 |
| 9. 서버 액션과 쓰기 지점 | 진입점 시험에서 실제로 불렀다 | 액션은 일반 비동기 함수로 부른다. D1 은 쓰기 SQL `prepare` 수를, 파일은 `node:fs`·`node:fs/promises` 의 쓰기 호출 수를 센다 | 시험 머리의 대역은 `newyear-screens.test.ts` 를 본보기로 삼는다. 글꼴 파일을 넣은 뒤에는 `next/font/local` 대역도 둔다 |
| 10. 카카오 | 코드와 설정을 찾았다 | 키도 SDK script 도 없다. CSP 는 `next.config.ts`·`_headers`·`wrangler.jsonc` 에 없다 | `readBoundEnv()` 다음 `process.env` 순으로 `KAKAO_JS_KEY` 를 읽고 없으면 `null` 이다. SDK 2.7.9 는 script 태그로 부른다. 키 등록은 배포 단계와 운영자 몫이고 앱 키는 무료다 |
| 11. 문구 파일 | `messageKeys.test.ts` 를 읽고 돌렸다 | ko 를 기준으로 en 만 견준다. 빈 객체는 키로 세지 않는다 | `newyear.json`(TASK-2), `newyear-ddi.json`·`home-newyear-entry.json`(TASK-3), `newyear-kit.json`(TASK-1, 키 `newyear.kit.alt.{head,book,ddi,grid}.<KitAsset>`). 다른 언어 판은 만들지 않는다. 그래서 `scripts/i18n/check-locale.mjs` 의 건너뛸 목록에 네 파일을 넣었다. 파일을 더 만들면 그 목록에도 더한다 |

시험 진입점의 한계:

- `fetchNewyearPageForTest` 는 쪽과 신년 틀과 쪽 메타데이터만 그린다. 뿌리 틀과 `_headers` 는 담지 않는다.
- `fetchNewyear…`·OG·용량 진입점은 node 환경에서만 돈다.
- 재생기를 정적으로 import 했는지는 첫 응답 HTML 과 `playerImports` 로 알 수 없다. 소스나 빌드 산출물로 본다.
- 전역을 바꾸는 화면 진입점은 한 번에 한 화면만 그린다. 다음 화면을 만들면 앞 화면의 전역이 돌아간다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 뼈대·진입점·공용 표 | V1~V6 | 새 모듈이라 기존 호출자가 없다 | 스텁이라 구현 없는 상태가 기준이다. 성공을 내지 않는 단언으로 갈음한다 | `apps/web/test-support/__tests__/adr-0077-exports.test.ts`, `apps/web/test-support/__tests__/newyear-screens.test.ts`, `apps/web/test-support/__tests__/newyear-screens-dom.test.ts`, `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts`, `apps/web/server/omikuji/__tests__/omikuji-svg-css-8-280ms.test.ts` |
| CI 시험 단계 수정 | V1 | 번역 점검 함수를 부르는 곳은 `check-locale.test.mjs` 하나다 | 고치기 전 7건 실패(파일 없음), 고친 뒤 통과 | `scripts/i18n/check-locale.test.mjs`, `apps/web/lib/__tests__/messageKeys.test.ts` |

## N. Notes

- 고친 옛 시험은 둘이다. 이벤트 값 표를 통째로 견주는 시험에 신년 이벤트를 더했다. 「뽑기 연출은 애니메이션 의존을 더하지 않는다」 시험은 `lottie-web` 만 허용하고 뽑기 소스가 로띠를 쓰지 않는지 함께 본다.
- CI 시험 단계는 `check-locale.test.mjs` 7건이 실패하는 상태였다. 새 문구 파일 넷이 ko·en 에만 있어서다. 이 시험은 import 로 이어지지 않아 로컬 task 게이트가 고르지 않았다. CI 로그는 열람 권한이 없어 보지 못했고 로컬에서 같은 시험을 돌려 찾았다. 고친 뒤 `apps/web`·`packages`·`scripts` 의 단위 시험을 모두 돌려 통과를 확인했다.
- 번역 점검에서 네 파일을 빼면 en 판에 한글이 남았는지도 보지 않는다. 영어 글을 채우는 task(TASK-1·2·3)가 자기 시험에서 확인한다.
- `lottie-web` 판은 ADR 에 없어 5.13.0 으로 고정했다. 레지스트리의 최신 판인지는 조회하지 않았다.
