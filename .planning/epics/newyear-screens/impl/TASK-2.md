<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-screens
task-id: TASK-2
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 신년 입력·결과·공유 화면

## 판정 요약

- 만드는 것: 입력 화면, 내 결과, 공유로 연 결과, 공유 버튼과 카카오 도우미, 미리보기 그림, 기다림 로띠, 지표 이벤트 배선이다.
- 지금 판정할 것: 로띠 재생기 용량 상한. `lottie_light.js` 는 gzip 73,373바이트로 ADR-0077 2.14 의 상한 61,440 을 넘는다. 재생기는 바꾸지 않았다.
- 남은 위험: 실제 카카오 공유, 브라우저에서 입력부터 결과까지의 흐름, workerd 프리뷰를 확인하지 못했다.

ADR 과 다르거나 ADR 이 정하지 않아 고른 것:

- `next.config.ts` 에 ttf 를 바이트로 싣는 규칙을 더했다. Turbopack 라우트 핸들러에서 글꼴 자산 주소를 밖에서 받을 수 없었다.
- 미리보기 그림의 제목에만 언어 표식을 단다. 표식이 없으면 Satori 가 제목 글꼴을 본문 글자에 섞는다.
- 분석 주소 가리기(`ID_FOLLOWS`)에 `r` 을 더했다. 공유 토큰의 괘와 띠가 GA4 로 나갔다. 여러 화면이 쓰는 공용 파일이다.
- 생년월일 칸에 `name` 을 두지 않는다. 스크립트가 붙기 전에 누르면 폼이 GET 으로 가 생년월일이 주소에 실린다.
- 내 결과는 `TypeError` 나 오프라인이면 연결 안내를, 그 밖의 실패면 오류 화면을 보인다.
- 내비는 시안대로 「처음으로」 를 고른 모양으로 둔다. 처음 화면이 아니라서 `aria-current` 는 달지 않는다.
- 「공유 창을 준비했어요」 는 카카오로 보낼 때만 보인다.
- 공유로 연 결과와 태어난 해 결과에서는 「입춘·설 기준」 과 띠 같음 줄을 뺀다. 그 값을 셈할 월일이 없다.
- 영어 내비에서 `/omikuji`·`/type` 을 뺀다. 영어판이 404 다.
- 중단점은 840·1100 이다. 옆 단은 화면 높이 900 이상에서만 붙어 있는다. 띠 동물은 72 다.
- 책은 1280 에서 152, 지원 해의 아래 끝은 1940, 영어 한 줄 총평은 60자다. task 의 기본 갈래를 따랐다.
- 카카오 SDK 는 2.7.9 공개 CDN 주소를 쓴다. 공식 문서에서 무결성 값을 찾지 못해 `integrity` 를 달지 않았다.
- `KAKAO_JS_KEY` 가 없으면 웹 공유나 주소 복사로 간다. 키 등록은 S6 와 운영자 몫이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 로띠 재생기 용량이 상한을 넘는다 | 엔지니어(ADR-0077 2.14) | 상한을 고치거나 재생기를 바꾼다. 정하지 않으면 TC-newyear-screens-026 도 red 다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 카카오 도우미 | V1·V2 | 새 모듈이다 | 스텁이 던지는 상태에서 시작했다 | `apps/web/lib/share/__tests__/kakao.test.tsx`, `apps/web/test-support/__tests__/adr-0077-exports.test.ts` |
| 미리보기 그림 | V1·V2 | 새 모듈이다 | 스텁이 던지는 상태에서 시작했다 | `apps/web/server/newyear/__tests__/newyear-og.test.tsx` |
| 입력·결과·공유 화면 | V1~V6 | 신년 라우트만 부른다 | 포커스·AbortError·띠 기준 조건 7건을 봤다. 움직임 시험은 보지 않았다 | `apps/web/components/newyear/__tests__/newyear-form.test.tsx`, `apps/web/components/newyear/__tests__/newyear-result.test.tsx`, `apps/web/components/newyear/__tests__/newyear-share.test.tsx`, `apps/web/test-support/__tests__/newyear-motion.test.tsx` |
| 리뷰 수정 | V1·V2 | `sanitizePageUrl` 은 분석 모듈이 부른다 | 옛 코드에서 5건 실패를 봤다 | `apps/web/lib/analytics/__tests__/events.test.ts`, `apps/web/components/newyear/__tests__/newyear-form.test.tsx`, `apps/web/components/newyear/__tests__/newyear-share.test.tsx` |

- V1 은 충족이다. 배정 TC 15건이 `255861ff` 에서 모두 통과한다(`TC_PREVIEW=green tcs=15`). 처음에는 TC-newyear-screens-011 이 실패했다. QA 가 TASK-4(PR #1065)에서 시험을 고쳤다.
- V2 는 `255861ff` 에서 `GATE_VERIFY_RESULT=green checks=4` 다. 이 게이트는 빌드를 뺀다. 빌드는 V5 에서 따로 돌렸다.
- V3 은 `LottieWait.tsx` 의 `import(` 한 줄, V4 는 0줄이다.
- V3~V6 은 `9f84e0d8` 에서 확인했다. 그 뒤 커밋은 시험 파일과 문서만 바꿔 다시 돌리지 않았다.
- V5 는 `cf:build` 가 성공했다. 재생기 문자열이 든 청크 셋은 `.next/server/app/[locale]` 에서 `newyear/me` 매니페스트에만 나온다.
- V6 은 이 PR 이 더한 파일에서 위반 0건이다. 명령 자체는 기존 파일 7줄 때문에 종료 코드 1 이다.

- 결정 기록 (2026-12-22, 하네스): `test/acceptance/newyear-screens/result.test.tsx` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-4(PR #1065)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-4 -->

## N. Notes

- TC-newyear-screens-011 탐침 1: QA 가 시험을 고치기 전(`9f84e0d8`)에 돌리면 440줄에서 `ERR_INVALID_URL_SCHEME` 이 난다. `fetchNewyearPageForTest` 는 파일을 읽어 node 환경에서만 돈다.
- 탐침 2: `apps/web/lib/__tests__/sqliteD1.ts` 를 임시로 고치면 011 은 통과한다. 이때 서버 렌더가 React 문맥 표식을 남겨 TC-newyear-screens-020 이 깨진다. 고친 것은 되돌렸다.
- 같은 동작은 `newyear-result.test.tsx` 의 깨진 토큰 시험(node)이 본다. 개발 서버의 `/newyear/r/999-goat` 도 200 과 오류 화면을 냈다.
- 화면 확인: `/newyear`, `/newyear/me`(저장된 입력 없음), `/newyear/r/811-goat`, `/newyear/r/goat`, `/newyear/r/999-goat` 를 375·1280·어두운 375 로 찍었다. 가로 넘침과 콘솔 오류가 없다. 영어 화면은 개발 서버가 404 라 시험으로만 봤다. 영어 미리보기 그림은 시험 환경에서 뽑아 눈으로 봤다.
- 로컬에 `NEXT_PUBLIC_SITE_URL` 이 없으면 개발 서버의 공유 결과가 500 이다. `.env.development.local` 에 넣으면 열린다. 운영 값은 `.env.production` 에 있다.
- 좁은 폭에서 개인 운세 조각은 DOM 에서 열두 달 앞에 있고 화면에서는 뒤에 있다. 키보드 포커스 순서가 보이는 순서와 어긋난다.
- 공유 수단이 없는 기기에서는 「결과 주소 복사하기」 와 「주소 복사하기」 가 함께 보인다. TC-newyear-screens-014 가 둘 다 요구한다.
- 어두운 판에서 책 그림은 밝은 바탕째 보인다. 사이트 공통 바닥글도 밝은 색으로 남는다.
- `apps/web/test-support/newyear-screens.ts` 의 멈춤 대역을 고쳤다. `adr-0077-exports.test.ts` 에서 스텁이 던지는지 보던 시험 1건은 구현이 생겨 지웠다.
- `newyearShareTitle` 의 영어 제목은 fortune 이 소문자다. TASK-1 파일이라 고치지 않았다.
