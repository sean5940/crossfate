---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-3
created: 2026-11-13
status: done
---

# Impl: TASK-3 유형 그림 32장을 파스텔 토큰 SVG 로 바꾸고 공유 이미지·홈 카드 색을 PASTEL_TOKENS 에 묶는다

## 판정 요약

- 앞 판이 멈춘 이유(전역 CSS 테마 값이 `PASTEL_TOKENS` 와 다름)는 PR #482 가 epic root 에 #363 값을 들여 풀렸다. 이 판은 epic root `5cde7402` 에서 새로 잘랐고 `globals.css` 의 `--color-*` 열 개가 `PASTEL_TOKENS` 와 같다(TC-036 둘째 `it` 통과).
- 앞 판 브랜치 `feat/epic-20261104-TASK-3` 은 커밋 없이 옛 base(`f95eac4d`)에 머물러 있고 그 worktree 경로가 남아 있어 새 브랜치 `feat/epic-20261104-TASK-3-r2` 로 잘랐다. 옛 브랜치에는 원격·PR 이 없다.
- 32장 그림은 워커가 그린 파라메트릭 문양이다. 같은 틀(ink 바탕에 peach→ink→lilac 대각 그라데이션, card 원판)에 유형마다 동물 실루엣과 앞말 무늬(계절·때·재질)를 얹는다. 몸 색은 첫 축이 발산이면 gold, 축적이면 goldSoft 다. 남색 원·별·달 장식은 없다. 사람 눈 확인은 TC-038(S5 device_manual)이 한다.
- 홈 카드(`HomeCardLink`·`HomeDashboard`)는 이미 테마 변수(`var(--color-*)`)만 쓰고 `ui_lint` 위반이 0줄이라 고치지 않았다. 테마 변수 값이 `PASTEL_TOKENS` 와 같은지는 TC-036 이 지킨다.
- 홈의 영문 라벨 `CROSSFATE` 는 `ui.meta.brand`(한국어 「교차운세」)로 바꿨다. 공유 이미지 두 장의 같은 라벨도 `ui.meta.brand` 로 바꿨다.
- 지금 판정할 것: 그림 32장의 모양이 UXDR-0022 의 의도(파스텔 유형 그림)에 맞는지. 워커는 satori 가 32장을 모두 그리는 것까지만 기계로 확인했다.

### S5 되돌림 1회차 (2026-11-14, 브랜치 `feat/epic-20261104-TASK-3-r3`)

- S5 기기 서명이 TC-003·034·038 을 fail 로 적고 TASK-1~5 를 같은 세 TC 로 함께 다시 열었다. 서명 사유 글은 워커가 읽을 수 있는 곳(`S5.back-edge.json`·task Notes)에 없어 이 task 몫인 TC-038 을 서명한 커밋(`8fce5d86`, 지금 epic root 와 같다)에서 직접 재현했다.
- 재현: 개발 서버에서 `/result/<id>/opengraph-image`·`/match/<id>/opengraph-image` 를 찍으니 그림은 나오지만 바탕이 ink 면(`#fbf7f2`)이 아니라 탁한 회색이었다. TC-038 관측 결과 「바탕이 ink 면에 peach·lilac 빛」에 어긋난다.
- 원인: 두 공유 이미지의 배경 빛 `radial-gradient` 가 `transparent` 로 끝났다. `transparent` 는 투명한 검정이라 satori·resvg 가 그 사이를 검정 쪽으로 섞는다.
- 고침: `pastelFade(token)`(같은 색의 알파 0 판 `#rrggbb00`)을 `pastel-tokens.ts` 에 두고 두 파일의 끝 색을 그것으로 바꿨다. 파일에 색 리터럴이 늘지 않아 TC-037 리터럴 검사도 그대로 통과한다.
- TC-003(첫 화면 측정)·TC-034(앞 에픽 인수 시험 묶음)는 결과·초대 화면 배치와 시험 묶음 전체 몫이라 이 task 의 공용 그림·공유 이미지 범위 밖이다. 이 판에서 고치지 않았다.
- 지금 판정할 것: 고친 공유 이미지 두 장이 TC-038 에 맞는지(사람 눈 확인).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 그림 32장 모양의 사람 확인 | S5 TC-038 서명 | 공유 이미지와 SVG 를 나란히 열어 본다 |
| `AGENTS.md` 「공유 이미지에는 `public/types/*.jpg` 를 쓴다」 줄과 `docs/illustration-brief.md` 가 옛 jpg·웹피 기준이다 | 다음 문서 갱신 | 이 task 의 변경 범위(V4)가 `apps/web/**`·반입 스크립트뿐이라 고치지 않았다 |

## 1. 가정·전제

- 그림 공개 경로는 `/types/<유형 이름 대응의 그림 이름>.svg` 다. 유형 이름 대응(`packages/narrate` 의 `art`)은 `.webp` 확장자를 단 채 두고 `apps/web` 이 확장자만 `.svg` 로 바꾼다(`emblemPathForArt`). narrate 를 고치면 V4 범위 밖이다.
- 옛 웹피·jpeg 64장은 지웠다. 화면·공유 이미지 모두 SVG 를 쓰고 반입 스크립트가 더는 만들지 않는다.
- 이 워커 세션에서는 `node <스크립트>`·`shasum` 이 권한으로 막혀 반입 스크립트를 돌리지 못했다. 매니페스트 sha256 32개와 `ART_VERSION` 은 같은 계산을 하는 시험(TC-036 sha256 `it`·`typeArt.test.ts`)이 낸 실제 값을 옮겼다. 반입 스크립트는 같은 계산 방식으로 다시 썼다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/lib/design/pastel-tokens.ts` | 수정 | `pastelTokenValues`·`cssThemeTokens` 몸체 |
| `apps/web/lib/design/type-emblems.ts` | 수정 | `typeEmblemPath`·`emblemPathForArt`·`svgPaintColors` 몸체 |
| `apps/web/lib/design/type-emblems.sha256.json` | 신규 | 유형 키 32개의 SVG sha256 |
| `apps/web/public/types/*.svg` | 신규 32 | 유형 그림 |
| `apps/web/public/types/*.webp`·`*.jpg` | 삭제 64 | 옛 그림 |
| `apps/web/public/types/README.md` | 수정 | SVG 규칙 |
| `scripts/import-type-art.mjs` | 수정 | SVG 반입·규칙 검사·두 해시 쓰기 |
| `apps/web/lib/artVersion.ts` | 수정 | SVG 묶음 해시 |
| `apps/web/lib/typeArt.ts` | 수정 | `shareArtSrc` 가 SVG 경로를 받아 `data:image/svg+xml` 로 낸다 |
| `apps/web/components/TypeArt.tsx` | 수정 | 화면 그림 주소를 SVG 로 |
| `apps/web/server/result-view/result-reading.ts` | 수정 | `imageSrc` 한 줄 |
| `apps/web/app/[locale]/result/[id]/opengraph-image.tsx` | 수정 | 색을 `PASTEL_TOKENS` 로, 그림을 `typeEmblemPath` 로 |
| `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` | 수정 | 같은 변경 |
| `apps/web/app/[locale]/page.tsx` | 수정 | `CROSSFATE` → `ui.meta.brand` |
| `apps/web/test-support/epic-20261104/screens.ts` | 수정 | `fetchOgImageForTest` 몸체 |
| `apps/web/lib/__tests__/typeArt.test.ts` | 수정 | SVG 기준 |
| `apps/web/lib/design/__tests__/type-emblems.test.ts` | 신규 | 토큰·경로·칠 색 단위 시험 |
| `apps/web/lib/design/__tests__/type-emblems-render.test.ts` | 신규 | satori 가 32장을 그리는지 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 유형 그림 SVG 와 파스텔 공유 이미지 | 2절 전부 | V1~V4 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` 가 green |
| V2 | 1 | integration | `corepack pnpm test integration_test/acceptance/epic-20261104/task3-pastel` 8건 통과 |
| V3 | 1 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 세 경로 줄 0개 |
| V4 | 1 | static | SVG 금지 요소 Grep 0건, 홈 `CROSSFATE` 0줄, `git diff --name-only` 범위 |

## 5. 리스크·트레이드오프

- satori 는 못 읽는 SVG 를 오류 없이 빼고 그린다. 그래서 응답 200 만으로는 그림이 들어갔는지 모른다. `type-emblems-render.test.ts` 가 그림 자리를 비운 판과 PNG 바이트를 견줘 32장 모두 다르게 나오는지 본다(빈 SVG 견본은 같게 나온다).
- 공유 이미지는 그림을 자기 주소 fetch 로 가져온다. 시험 환경에는 서버가 없어 fetch 가 실패하고 문양으로 물러선다. TC-037 은 응답 모양만 본다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static(게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=e42fc7db`. 앞 두 회차는 `payment-window`·`leak`·`sale-checkout-form` 이 병렬 부하에서 한 번씩 실패했고 단독 실행에서는 모두 통과했다. 셋 다 이번에 바꾼 파일을 import 하지 않는다). V2 충족 · integration: task3-pastel 8건 통과. V3 충족 · static: 세 경로 줄 0개. V4 충족 · static | skip: worktree 에서 graphify MCP 가 막힌다. 영향 심볼(`shareArtSrc`·`TypeArt`·`imageSrc`)의 부르는 곳은 Grep 으로 모두 확인했다(`type/[slug]/page.tsx`·`FortunePanels.tsx` 는 `TypeArt` 를 통해 따라온다) | 매니페스트를 쓰기 전 TC-036 sha256·키 집합 `it` 2건과 `typeArt.test.ts` 해시 `it` 이 실패했고 쓴 뒤 통과했다. `type-emblems-render.test.ts` 는 처음 꼴(오류 없이 PNG 가 오는지)이 SVG 를 일부러 깨도 통과해 증거가 못 됨을 확인하고 빈 판 비교로 바꿨다 | 테스트: apps/web/lib/design/__tests__/type-emblems.test.ts·apps/web/lib/design/__tests__/type-emblems-render.test.ts·apps/web/lib/__tests__/typeArt.test.ts ← V1·V2 — 케이스 12개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(그림 이름에 확장자 없음)·화면 동작 1(satori 렌더)<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개<br>모킹: 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 (S5 되돌림) | V1 충족 · static: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`(설치·단위 시험·타입·린트·빌드). V2 충족 · integration: task3-pastel 부분 게이트 green. V3 충족 · static: `ui_lint` 출력에 `components/home/`·결과·궁합 `opengraph-image.tsx` 줄 0개(남은 줄은 그룹 공유 이미지·`globals.css`·`CheckoutForm`·`pastel-tokens.ts`·`geo/blocked.ts` 로 base 에도 있다). V4 충족 · static: SVG 금지 요소 0건, `CROSSFATE` 0줄. TC-038 화면: `web_shot.py` 로 결과·궁합 공유 이미지를 고치기 전후로 찍어 바탕이 회색에서 ink 면에 peach·lilac 빛으로 바뀐 것을 눈으로 봤다 | skip: 바꾼 심볼 `pastelFade` 는 새 함수이고 부르는 곳은 공유 이미지 두 파일뿐이다 | 결과 공유 이미지 한 줄을 Edit 로 `transparent` 로 되돌리자 새 시험 하나가 실패했고 되돌린 뒤 통과했다 | 테스트: apps/web/lib/design/__tests__/pastel-tokens.test.ts ← TC-038 회귀 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(공유 이미지 두 파일의 배경 빛)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개<br>모킹: 없음<br>주석 문체: 직역·의인화·자리 0건 |

### 결정 기록: 앞 에픽 골든 넷은 낡은 기대값이라 시험 수정을 요청한다

- 인수 시험 전체(`test/acceptance`·`integration_test/acceptance`)를 base(`5cde7402`, `-base` worktree)와 이 판에서 돌려 견줬다. base 실패 92건, 이 판 88건이다. 이 판에서 TC-036·037 8건이 통과로 바뀌었고 base 에서 통과하던 넷이 실패로 바뀌었다. 나머지 84건은 둘 다 실패(이 에픽의 다른 task 몫 TC)다.
- 새로 실패한 넷: `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010), `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-fortune-calendar-025), `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`(TC-fortune-calendar-050), `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(TC-fortune-calendar-051).
- 까닭: 네 시험이 견주는 골든 HTML 열 개(`test/acceptance/fortune-calendar/__golden__/{ar,en,id,ja,th,vi,zh-hans,zh-hant}.result.html`·`result-r-x.closed.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`)가 결과 화면 유형 그림 주소 `/types/stone-bee.webp?v=1f5307ed7f` 를 담고 있다. 이 task 는 ADR-0029 2.10(「결과 화면·궁합 카드·유형 해설·공유 이미지가 같은 파일을 쓴다」, context/TASK-3.md 2절)대로 그 주소를 `/types/stone-bee.svg?v=bd99a8e23e` 로 바꿨다. 앞 에픽 골든이 이 task 가 의도해 바꾼 동작의 옛 기대값이다(워커 프롬프트 4단계 (가)).
- 탐침: 세 스냅샷 시험을 `-u` 로 다시 쓰자 바뀐 낱말은 파일마다 `href`·`src` 두 곳의 그 주소뿐이었다(`git diff --word-diff=porcelain` 집계 40줄, 모두 위 두 주소). 그 상태에서 TC-051 도 통과했다. 탐침은 커밋하지 않았고 옛 값으로 다시 써서 작업 트리를 HEAD 와 같게 되돌렸다(`git status` 깨끗).
- 고칠 것: 골든 열 개의 그림 주소 두 곳을 새 주소로 다시 뽑는다. QA 소유 경로라 이 PR 에서 고치지 않는다.

- 결정 기록 (2026-11-13, 하네스): `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`, `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html`, `test/acceptance/fortune-calendar/__golden__`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-9(PR #486)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-9 -->
