<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-screens
task-id: TASK-5
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/tasks/TASK-5.md
related:
  - .planning/epics/newyear-screens/impl/TASK-3.md
supersedes: null
superseded-by: null
---

# Impl: TASK-5 띠별 공개 쪽과 첫 화면 입구를 모르는 앞 에픽 시험 수정

## 판정 요약

- 만드는 것: 앞 에픽 인수 시험 8개 파일이 띠별 공개 쪽 24개와 첫 화면 신년 운세 입구를 알게 한다. 시험 수는 바꾸지 않았다.
- 지금 판정할 것: 앞 에픽 계획의 첫 화면 기대값보다 이 에픽의 새 요구를 따른 선택을 받을지.
- 남은 위험: 앞 에픽 계획 문장은 그대로라 TC-ko-omikuji-2026-11-002·004 의 시험과 글자가 다르다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 앞 에픽 계획은 첫 화면에 늘어난 링크가 `/omikuji` 하나(ko)이고 0개(en)라고 적는다 | QA | 이 에픽의 TC-newyear-screens-001 과 task 2절을 따라 입구 링크 하나만 더 허용했다. 앞 에픽 계획 원문에도 이 예외를 적을지 정한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 띠별 공개 쪽을 아는 검색 노출 시험 | V1~V3 | 그래프 파일이 없어 import 를 검색했다. 지원 모듈은 seo-geo-aeo 두 디렉터리, type-intro-pages-32, `epic-20261115-2/private-pages-utm.test.ts` 가 부른다 | 고치기 전 실패는 `impl/TASK-3.md` 6절 기록을 따랐다. 이 task 에서 다시 돌리지 않았다 | `integration_test/acceptance/seo-geo-aeo/env.test.ts`, `integration_test/acceptance/seo-geo-aeo/english-public.test.ts`, `integration_test/acceptance/seo-geo-aeo/robots-llms.test.ts`, `integration_test/acceptance/seo-geo-aeo/json-ld-quality.test.ts` |
| 입구 링크를 아는 첫 화면 시험 | V1~V3 | 시험 파일만 바꿔 호출자가 없다 | 위와 같다 | `integration_test/acceptance/ko-omikuji-2026-11/tc-002-baseline.test.tsx`, `integration_test/acceptance/ko-omikuji-2026-11/tc-004-english.test.tsx` |

V1. 바꾼 줄과 따르는 계획 원문. 줄 번호는 `context/TASK-3.md` 기준이다.

| 바꾼 줄 | 계획 원문 |
|---|---|
| `support/public-urls.ts` 띠 slug 12개와 `newyearDdiCount`, 두 언어 주소표의 띠 주소 | 65줄(TC-newyear-screens-018) 「사이트맵에 `https://crossfate.test/newyear/ddi/<slug>` 와 `https://crossfate.test/en/newyear/ddi/<slug>` 24개가 모두 있다」. slug 글자와 순서는 `context/TASK-0a.md` 16~17줄 |
| `support/page-call.ts` 띠 주소를 페이지 파일로 잇는 규칙 | 96줄 「`app/[locale]/newyear/ddi/[slug]/page.tsx`」, 37줄(TC-newyear-screens-006) 「24개 모두 200 이다」 |
| `json-ld-quality.test.ts` 띠 쪽 WebPage 1건, FAQPage 0건 고정 | 109줄 「JSON-LD 는 ADR-0009 `webPageJsonLd` 하나(`WebPage`)를 단다」와 「`FAQPage` 를 달지 않는다」 |
| `robots-llms.test.ts` `rankOf` 의 띠 쪽 등급 4, 목록 5, 글 6 | `context/TASK-0a.md` 258줄 「llms.txt 는 유형 뒤에 같은 순서로 담는다」와 `context/TASK-3.md` 107줄 「순서는 유형 32개 뒤, 약관 앞에 `DDI_SLUGS` 순서다」 |
| `english-public.test.ts` 렌더 수와 경로에 띠 12쪽 | 42줄(TC-newyear-screens-007) 「영어 공개 쪽 12개(`/en/newyear/ddi/<slug>`)」 |
| `env.test.ts` 고정 개수 60·58 과 `expectedCount` 식의 12 | 35줄(TC-newyear-screens-006) 「slug 12개(`rat … pig`) × 경로 둘」. 48+12, 46+12 다 |
| `tc-002-baseline.test.tsx` 늘어난 링크 `/newyear`, 시험 이름과 머리 주석 | 30줄(TC-newyear-screens-001) 「두 첫 화면이 200 이고 `[data-newyear-entry]` 가 하나씩 있다」, 「`href` 는 ko `/newyear`, en `/en/newyear` 다」 |
| `tc-004-english.test.tsx` 입구 링크 1건 확인과 그것을 뺀 비교, 시험 이름과 머리 주석 | 위와 같은 30줄 |

V2. 명령과 결과.

- 마지막 수정까지 담은 작업 트리에서 아래 명령이 `GATE_PARTIAL_RESULT=green checks=1 sha=91c9ceed files=4` 를 냈다. TC-seo-geo-aeo-001·003·018·049·051·055·057·062 와 TC-ko-omikuji-2026-11-002·004 가 모두 이 범위에 있다.
  - `aic-gate-verify run --base origin/feat/newyear-screens-TASK-3 --only integration_test/acceptance/seo-geo-aeo --only integration_test/acceptance/ko-omikuji-2026-11 --only test/acceptance/seo-geo-aeo --only integration_test/acceptance/epic-20261115-2/private-pages-utm.test.ts`
- 그 앞에 `type-intro-pages-32` 를 더해 돌렸을 때는 158건 가운데 157건이 통과했다.
- 실패한 1건은 TC-type-intro-pages-32-006 이다. 이 시험은 `epic-20261102` 시험 여섯 파일을 자식으로 돌린다. 여섯 파일을 바로 돌려도 24건 가운데 4건이 실패한다. 실패 글은 결제 확인 칸과 제한 문장 요소를 못 찾았다는 것이다.
- 그 여섯 파일은 이 task 가 고친 파일을 부르지 않는다. 기준 커밋에서 직접 돌려 대조하지는 못했다. 비교용 worktree 의 설치 명령이 권한에서 막혔다.
- 이 8개 파일에는 골든이 없어 다시 뽑지 않았다.

V3. PR 변경 파일은 시험 8개와 이 문서뿐이다.

## N. Notes

- 시험이 Next 를 띄우면 `apps/web/tsconfig.json` 이 다시 쓰인다. 원래 내용으로 되돌렸고 커밋에 넣지 않았다.
- 띠 slug 목록은 구현의 `DDI_SLUGS` 를 부르지 않고 손으로 적었다. 이 지원 모듈은 구현과 독립한 기대값을 두는 자리다.
