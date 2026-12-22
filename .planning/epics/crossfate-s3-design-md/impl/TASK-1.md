<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: crossfate-s3-design-md
task-id: TASK-1
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 두 판 토큰과 공통 부품, 산통 소재, 첫 화면

## 판정 요약

- **만드는 것**
  - 두 판 색 정본 `apps/web/lib/design/kr-tokens.ts` 와 조각보 부품 한 벌 `apps/web/components/ui/`
  - 산통 소재 반입 스크립트 `scripts/import-santong-kit.mjs` 와 소재 여섯
  - 한국어·영어 첫 화면의 조각보 배치
- **지금 판정할 것**
  - 영어 신년 입구 이름은 `Tojeong Bigyeol · Samjae` 다. ADR-0078 2.6 이 `featureExpressions('en')` 를 쓰라고 정했다. 연도와 신년이라는 말이 없어 뜻이 덜 드러난다.
  - 영어 첫 화면의 그룹 조각은 눌러도 개인 입력 화면으로만 간다. `lib/start-intent.ts` 와 결과 화면이 그룹을 한국어에서만 연다. ADR-0078 2.5 와 TC-003 이 두 언어에 조각 셋을 요구해 조각은 그렸다. 영어 조각을 둘로 줄일지 영어 그룹 기능을 만들지 정해야 한다. 그룹 단계가 닫혀 있으면 이 조각은 안 보인다.
- **남은 위험**
  - 영어 390 화면에서 궁합 조각 이름이 `Compatibilit` 와 `y` 두 줄로 쪼개진다. 조각 안쪽 폭 136px 에 20px 글자 이름이 다 들어가지 않아서다. 검토 지적 밖이라 이번 재작업에서 고치지 않았다. 그룹 조각이 열려 두 조각이 한 줄을 나눌 때 생긴다.
  - 입력칸 초점 외곽선은 실제 화면으로 보지 못했다. 생성된 CSS 만 봤다.
- **미결 사안**: 영어 그룹 조각의 처리(위 「지금 판정할 것」)

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 토큰 | V1·V7 | 신년 토큰을 쓰는 곳은 재수출로 이름을 그대로 남겼다 | 따로 되돌려 본 기록 없음. TC-002 는 지금 통과 | `apps/web/lib/design/__tests__/kr-tokens.test.ts`, `apps/web/test-support/__tests__/adr-0055-exports.test.ts`, `apps/web/test-support/__tests__/adr-0029-exports.test.ts`, `apps/web/test-support/__tests__/newyear-screens-dom.test.ts`. 이름은 지키는 규칙을 적었다. 케이스는 두 판 키·값과 대비다 |
| 2 언어 주소·말 길이·기능 입구 | V3·V4·V11 | 새 모듈이라 해당 없음 | 따로 되돌려 본 기록 없음 | `apps/web/lib/i18n/__tests__/language-alternate.test.ts`, `apps/web/lib/i18n/__tests__/stretch.test.ts`, `apps/web/lib/home/__tests__/feature-entries.test.ts`. 케이스는 명세의 갈래를 그대로 따른다 |
| 3 산통 소재 | V6 | 새 스크립트라 해당 없음 | 따로 되돌려 본 기록 없음 | `scripts/import-santong-kit.test.mjs`. 해시와 모델 노드를 본다 |
| 4 옛 색 이름과 글꼴 | V5 | 옛 `--color-*` 이름을 남겨 쓰는 화면이 그대로 돈다 | `outline-none` 과 옛 lilac 값으로 되돌리면 3건 실패 | `apps/web/lib/design/__tests__/legacy-color-map.test.ts`, `apps/web/lib/design/__tests__/theme-css.test.ts`, `apps/web/app/__tests__/locale-layout-theme.test.tsx`, `apps/web/lib/__tests__/uiTokens.test.ts`, `apps/web/components/open-step/__tests__/notice-contrast.test.ts`, `apps/web/scripts/qa/__tests__/contrast-audit.test.ts`, `apps/web/scripts/qa/__tests__/contrast-audit-spots.test.ts`, `apps/web/scripts/qa/__tests__/type-art-view-rules.test.ts`, `apps/web/scripts/qa/__tests__/type-art-view-check.test.ts`, `apps/web/app/__tests__/omikuji-result-route.test.ts`. 주석은 옛 이름을 남긴 이유만 적었다 |
| 5 부품과 틀 | V2 | 신년 내비와 공통 틀이 같은 항목 목록을 쓴다 | 따로 되돌려 본 기록 없음 | `apps/web/components/ui/__tests__/parts.test.tsx`, `apps/web/components/ui/__tests__/screen-frame.test.tsx`, `apps/web/components/newyear/__tests__/newyear-ddi-page.test.tsx`. 케이스는 부품 계약 항목이다 |
| 6 첫 화면 | V8·V9·V10·V12 | 지운 부품을 부르는 곳이 남으면 타입 검사가 실패한다 | 따로 되돌려 본 기록 없음. TC-003·004·011 은 지금 통과 | `apps/web/components/home/__tests__/home-first-screen.test.tsx`, `apps/web/components/home/__tests__/home-dashboard.test.tsx`, `apps/web/components/home/__tests__/home-omikuji-entry.test.tsx`, `apps/web/app/__tests__/home-hub-link.test.tsx`, `apps/web/lib/__tests__/homeDynamic.test.ts`, `apps/web/lib/__tests__/freeOpenTerms.test.ts`. 바뀐 배치에 맞춰 이름을 고쳤다 |

### QA 가 고친 앞 에픽 시험

앞 에픽 인수 시험 셋은 옛 배치를 기대해 실패했다. QA 시험 수정 task 가 PR #1086 으로 고쳐 이 가지에 머지했다. 2026-12-23 커밋 `15202049` 에서 셋 다 통과했다(`GATE_PARTIAL_RESULT=green checks=1 files=3`). 같은 커밋에서 게이트와 배정 TC 4건도 통과했다.

| 파일 | 옛 기대 | 새 기대 |
|---|---|---|
| `integration_test/acceptance/ko-omikuji-2026-11/tc-001-entry.test.tsx` | 문서 전체에 `/omikuji` 링크 1개 | 본문 뽑기 입구에 1개. 새 틀의 내비도 뽑기로 잇는다 |
| `integration_test/acceptance/seo-geo-aeo/guide-links.test.ts` | Key `03.guide_index_link` | Key `ux.crossfate_s3_design_md.01.guides_link` |
| `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts`, 같은 에픽 `support/constants.ts` | Key `03.hub_link` 와 옛 파일 해시 넷 | Key `ux.crossfate_s3_design_md.01.types_link` 와 새 해시 |

### 화면 배치 대조

2026-12-23 에 커밋 `a27883a7` 의 운영 빌드를 그룹과 영어를 켠 채 띄워 찍었다. 한국어 첫 화면 넷(390x844 와 1280x800 의 밝은 판·어두운 판)과 영어 390, `/birth` 390 이다. 에픽 시작 전 커밋의 같은 화면도 찍어 PR #1085 본문 「화면 변화」 표에 나란히 붙였다. 검토 지적 F-01(V13 의 빠진 세 장)을 이것으로 푼다.

brief 4.1 과 같은 점:

- 조각 순서: 네 장 모두 개인, 그룹, 궁합 차례다. 개인이 한 줄을 다 쓰고 그룹과 궁합이 아랫줄을 반씩 나눈다.
- 폭 1280 두 판: 본문 왼쪽 기준선 304, 왼쪽 단 560(304~864), 오른쪽 단 336(888~1224)이다.
- 두 판은 배치·문구가 같고 색만 다르다.
- 여섯 장 모두 가로 넘침과 브라우저 오류가 0건이다.

brief 4.1 과 다른 점:

- 그룹 공개 단계가 닫힌 빌드에서는 그룹 조각이 없고 궁합이 한 줄을 다 쓴다. TASK-1 N절의 기본 갈래다.
- 약관 공지가 있는 동안 본문 맨 위에 띠가 하나 더 있다. 폭 390 에서는 글이 두 줄이다.
- 바닥글은 아직 옛 가운데 정렬이라 기준선 304 를 따르지 않는다.
- 영어 390 에서 `Compatibility` 가 낱말 중간에서 줄을 바꾼다(위 「남은 위험」).

- 결정 기록 (2026-12-23, 하네스): `integration_test/acceptance/ko-omikuji-2026-11/tc-001-entry.test.tsx`, `integration_test/acceptance/seo-geo-aeo/guide-links.test.ts`, `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-5(PR #1086)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-5 -->

## N. Notes

- 어두운 판의 유형 그림 고리(`#26303d`)는 바탕과 가까워 거의 안 보인다. 뜻을 전하지 않는 장식이라 그대로 뒀다.
- `NewyearEntryBand.tsx` 와 `server/type-pages/ux-key.ts` 의 `homeHubLink` 는 이제 쓰지 않는다. 옛 부품 삭제는 TASK-4 의 몫이라 남겼다.
- `components/guides/GuideIndexLink.tsx` 와 `server/home/reading-count.ts` 도 화면에서 안 쓴다. 앞 에픽 인수 시험이 아직 불러와 남겼다.
- 영어 화면 글자 점검 도우미 `components/global-launch/__tests__/locale-screens.tsx` 는 `data-language-links` 요소를 건너뛴다. 「한국어」 는 번역이 빠진 글이 아니다.
- `vitest.config.ts` 는 `next/font/local` 을 빈 글꼴 객체로 바꾼다. vitest 에서는 Next 의 글꼴 변환이 돌지 않는다.
- 인수 시험에는 base `46ba4668` 부터 실패하던 것이 있다. 근거는 같은 코드의 CI run 51107900327 이다(42개 파일, 78건 실패).
