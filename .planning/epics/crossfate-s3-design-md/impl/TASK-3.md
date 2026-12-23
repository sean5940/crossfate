<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: crossfate-s3-design-md
task-id: TASK-3
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 산통 장면과 뽑기·결과 화면

## 판정 요약

- **만드는 것**
  - 산통 3D 장면과 막대 물리 `apps/web/components/omikuji/box-3d/santong-physics.ts`
  - 조각보 배치의 뽑기 화면, 결과 화면, 공유 화면
  - 등급 그림 열 장 `apps/web/public/omikuji/grade/`
- **지금 판정할 것**
  - 결과 라우트에 `loading.tsx` 를 두어 없는 결과 기록의 응답 코드가 404 대신 200 이다. 본문이 먼저 흘러 나가기 때문이다. 색인은 404 화면의 robots 메타가 막는다.
- **기본 갈래로 진행한 것**
  - 산통의 전체 높이를 옛 상자와 같게 두고 배율 하나로 맞췄다.
  - Rapier wasm 이 실패하면 새로 만든 용수철 판으로 돈다.
  - 막대 번호는 캔버스 텍스처로 쓰고 화면 글은 「산가지 N번」 이다.
  - 받을 수 없는 기기도 `omikuji_render` 에 `fallback` 을 보낸다. 허용 값 셋과 `omikuji_fallback` 조건은 그대로다.
  - 결과 차례는 번호 줄, 등급 그림, 등급 이름, 시조, 항목, 본편 길이다.
  - 등급 SVG 열 장을 직접 그렸고 로띠는 대길에만 쓴다. 대체 텍스트는 등급마다 다르다.
  - 지난 날짜 결과의 문구와 이벤트는 그대로 뒀다.
- **남은 위험**
  - 휴대폰 실기에서 장면 속도와 흔들기 손맛을 보지 못했다.
  - 저장 이미지의 붓글씨와 초점 이동은 단위 시험으로만 봤다.
- **미결 사안**: 없음. 낡은 앞 에픽 시험 5파일은 QA 가 TASK-6(PR #1092)에서 고쳤다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 산통 장면과 물리 | V1·V2·V3·V4·V6·V7·V8 | 그래프 파일이 없어 `git grep` 으로 봤다. 옛 상자 모델 참조 0줄 | 물리 시작을 캔버스 뒤로 두면 `box-scene-start` 가 실패한다 | `apps/web/components/omikuji/__tests__/santong-scene.test.ts`, `apps/web/components/omikuji/__tests__/box-scene-start.test.ts`, `apps/web/components/omikuji/__tests__/render-variant.test.ts`, `apps/web/components/omikuji/__tests__/bucket-slot-visibility.test.tsx`, `apps/web/server/omikuji/__tests__/omikuji-three-js-bucket.test.ts`, `apps/web/test-support/__tests__/adr-0069-exports.test.ts`. 육각 벽 시험 `apps/web/components/omikuji/__tests__/box-hex-walls.test.ts` 는 대상 파일과 함께 지웠다 |
| 2 뽑기 화면 | V9 | 위와 같다 | 받는 중 잠금과 초점 이동은 고치기 전에 실패했다 | `apps/web/components/omikuji/__tests__/draw-panel-states.test.tsx`, `apps/web/components/omikuji/__tests__/draw-panel-box-flow.test.tsx`, `apps/web/components/omikuji/__tests__/scene-frame.test.tsx`, `apps/web/server/omikuji/__tests__/omikuji-i4-sound.test.ts`, `apps/web/server/omikuji/__tests__/omikuji.test.ts`, `apps/web/test-support/__tests__/omikuji-ko-strings.test.ts` |
| 3 결과 화면 | V5·V9 | 위와 같다 | 이미지 글꼴을 화면 시조 줄에서 읽으면 `share-image-font` 가 실패한다 | `apps/web/components/omikuji/__tests__/grade-figure.test.tsx`, `apps/web/components/omikuji/__tests__/slip-result-screen.test.tsx`, `apps/web/components/omikuji/__tests__/share-image-font.test.tsx`, `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx`, `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx`, `apps/web/app/__tests__/omikuji-result-route.test.ts`, `apps/web/server/omikuji/__tests__/omikuji-svg-css-8-280ms.test.ts` |
| 4 공유 화면 | V9 | 위와 같다 | 따로 되돌려 본 기록 없음 | `apps/web/components/omikuji/__tests__/ink-art-ground.test.tsx`, `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts`, `apps/web/test-support/__tests__/omikuji-site-chrome.test.tsx` |

### 낡은 앞 에픽 시험

2026-12-23 에 인수 시험 전체 2308건을 돌려 base `326b8fbf` 와 견줬다. 이 변경으로 새로 실패한 것은 아래 8건이다. 시험은 QA 소유라 고치지 않았다. 낡은 단언만 잠시 바꾼 탐침에서는 관련 여섯 파일 36건이 모두 통과했다. 탐침은 되돌렸다.

| 파일 | 케이스 | 옛 기대 | 새 근거 |
|---|---|---|---|
| `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx` 255행 | TC-epic-20261119-009 | 뽑는 동안 화면에 「대흉」 이 없다 | brief 4.2 의 소개 문구에 「대흉」 이 늘 있다. 소개를 빼고 본다 |
| `test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx` 182~184행 | TC-omikuji-draw-i3-002 | 위와 같다 | 위와 같다 |
| `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` 188행 | TC-omikuji-draw-i3-001 2건 | 결과 그림이 `/omikuji/art/daikichi-2.svg` 다 | brief 4.3 의 등급 그림 `/omikuji/grade/<등급>.svg` 와 「<등급 이름> 그림: …」 |
| `test/acceptance/omikuji-draw-i3/task2-result.test.tsx` 155~157행 | TC-omikuji-draw-i3-003 3건 | 화면의 링크가 뽑기·생년월일·결과뿐이다 | 공통 틀의 내비 링크가 들어왔다. `data-frame-chrome` 안을 뺀다 |
| `test/acceptance/global-reach-10k/hreflang.test.ts` 94·96행 | TC-global-reach-10k-003 | 한국어 전용 쪽에 `hreflang=en` 이 없다 | ADR-0078 2.3 이 언어 고르기 링크에 hreflang 을 둔다. `data-language-links` 안을 뺀다 |

QA 가 TASK-6(PR #1092)에서 다섯 파일을 고쳐 이 가지에 머지했다. 머지된 끝 `13ffb4c8` 에서 다섯 파일 35건이 모두 통과했다. 같은 끝에서 게이트 래퍼와 배정 TC 6건도 green 이다.

base 부터 실패하던 것은 `all-screens.test.ts` 4건(TASK-4 몫)과 `seo-geo-aeo/golden-private.test.ts` 1건이다.

### 화면 배치 대조

뽑기 화면의 기본·받는 중·소진·오류·끊김과 결과 화면의 오늘·지난 날·오류·옛 판을 폭 390 에서 봤다. 기본 화면은 375 와 1280, 375 어두운 판도 봤다. 이 셋은 움직임 줄이기를 켠 사진이라 산통이 그림으로 나온다. 조각 순서와 문구는 brief 4.2·4.3 과 같다.

다른 점:

- 받는 중 「흔들기 시작」 은 brief 의 `aria-disabled` 대신 `disabled` 다. 앞 에픽 시험 TC-epic-20261119-i3-008 이 `disabled` 를 요구한다.
- 「다시 시도」 는 기본 상태로 돌아가지 않고 같은 요청 Key 로 바로 다시 보낸다. 중복 발급을 막는 원래 동작이다.
- 오류와 끊김 화면의 게이지는 가득 찬 채다. 「다시 시도」 를 누르면 비운다.
- 지난 결과의 버튼은 시안의 「다시 뽑기(오늘 3번 남음)」 대신 「오늘의 운세 뽑으러 가기」 다.
- 소리·진동 켜기 버튼은 brief 문구표에 없지만 남겼다.
- 산통 대체 텍스트는 산가지가 나와 있다고 말하지만 3D 기본 장면에는 나와 있지 않다.
- 바닥글은 옛 가운데 정렬이다.

- 결정 기록 (2026-12-23, 하네스): `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx`, `test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx`, `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts`, `test/acceptance/omikuji-draw-i3/task2-result.test.tsx`, `test/acceptance/global-reach-10k/hreflang.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-6(PR #1092)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-6 -->

## N. Notes

- 옛 판 화면을 밝은 판과 1280 에서 보지 않았다. 공유 화면은 어두운 판과 1280 을 보지 않았다.
- `aic-ui-lint` 는 10건을 냈다. 모두 이 task 가 건드리지 않은 파일이다.
- calm 부품 파일은 TASK-4 가 지운다.
- 결과를 기다리는 화면은 본문과 한 HTML 에 함께 실린다. 그래서 `ScreenFrame` 에 빈 `open` 을 넘겨 언어 고르기를 뺐다. ADR-0078 6절의 props 는 그대로다.
