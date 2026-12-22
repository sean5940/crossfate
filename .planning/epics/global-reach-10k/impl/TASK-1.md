<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: global-reach-10k
task-id: TASK-1
input-docs:
  - .planning/epics/global-reach-10k/brief.md
  - .planning/epics/global-reach-10k/tasks/TASK-1.md
  - .planning/epics/global-reach-10k/context/TASK-1.md
  - .planning/epics/global-reach-10k/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 사이트맵·hreflang 언어, 색인 점검, 비교표 겹침 고침, 이어 읽기

## 판정 요약

- 만드는 것: 사이트맵과 hreflang 에 색인되는 언어만 싣는다. 해설 글·체계 해설·비교 페이지마다 이어 읽을 글 셋과 결과 안내를 둔다. 비교 페이지끼리 겹친 표 칸을 새로 쓴다. 운영 색인 점검 명령을 둔다.
- 지금 판정할 것: 새로 쓴 비교표 칸의 문구가 괜찮은지 정한다. 표 칸은 한국어 21개, 영어 21개다. 짝별 수는 N절에 있다.
- 남은 위험: 겹침 판정은 화면 표지 `data-cf-template` 에 기댄다. 새 틀 문구에 표지를 빠뜨리면 거짓 겹침이 난다. 미색인 주소가 이 변경으로 색인된다는 보장은 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 측정 ID 가 있어야 도는 배포용 빌드(`release:build`)를 이 환경에서 돌리지 못했다 | S6 | 배포 빌드에서 확인한다. 같은 묶음 단계인 `cf:build` 는 성공했다 |
| `aic-seo-static` 은 정적 `index.html` 을 찾는데 이 앱의 페이지는 요청 때 그린다. 10건은 모두 파일 없음 계열이다 | 하네스 | 이 앱에 맞는 검사로 바꾸거나 기준에서 뺀다 |
| `aic-ui-lint` 의 색 표류 5건이 남았다. 이 변경이 건드리지 않은 `globals.css`·`pastel-tokens.ts` 에 있다 | 디자인 토큰 담당 | 토큰 문서와 코드 값을 맞춘다 |
| 해설 글과 영어판 화면을 눈으로 보지 못했다. 개발 서버에서 색인·영어 스위치가 꺼져 404 다 | PR 리뷰 | 스위치를 켠 미리보기에서 본다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 색인·언어(커밋 7e23a5eb) | V2 충족 · integration 사이트맵·hreflang·언어 링크 인수 시험<br>V5 충족 · unit 가짜 fetcher 로 종료 코드 0 과 1 을 본다. 운영 주소에는 돌리지 않았다 | 묻지 않았다. 등록표를 읽는 곳은 앞 기록의 확인 1 을 따랐다 | 인수 시험은 구현 전 스텁에서 red 로 쓰였다. 단위 시험의 red 는 따로 보지 않았다 | 테스트: `apps/web/server/seo/__tests__/indexability.test.ts`, `apps/web/server/seo/__tests__/page-kind-locales.test.ts`, `apps/web/lib/i18n/__tests__/language-links.test.ts`, `apps/web/scripts/ops/__tests__/seo-index-check.test.ts`, `apps/web/test-support/__tests__/adr-0076-exports.test.ts`<br>테스트 이름: 점검함<br>케이스 판단: 문제 종류별 한 줄과 문제 없음을 함께 본다<br>주석 문체: 점검함 |
| 이어 읽기·겹침·화면(커밋 5323c551) | V3 충족 · integration 본문 겹침·이어 읽기 인수 시험<br>V4 부분 충족 · integration `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts` 의 TC-006 이 red. 원인은 아래 「V4 재실행」에 있다<br>V6 부분 충족 · static 위 미결 사안 | 묻지 않았다 | 표 칸을 고치기 전 겹침 단위 시험이 두 언어에서 red 였다. 화면 표지를 달기 전에도 red 였다 | 테스트: `apps/web/server/guides/__tests__/cluster-related.test.ts`, `apps/web/server/seo/__tests__/body-overlap.test.tsx`<br>테스트 이름: 점검함<br>케이스 판단: 표의 잘못 다섯 가지와 두 언어 20쪽 전부를 돈다<br>주석 문체: 점검함 |
| 앞 에픽 골든 20개(커밋 5323c551) | V4 충족 · integration `test/acceptance/seo-geo-aeo/golden-body-text.test.ts` green<br>V7 부분 충족 · static 골든 20개만 `test/acceptance/` 아래에 있다. 시험 코드는 0줄 | 해당 없음 | 골든을 고치기 전 시험이 이어 읽기 삽입 자리에서 red 였다 | 테스트: 없음(골든 자료) |

골든은 `test/acceptance/seo-geo-aeo/__golden__/body-text/{ko,en}/` 의 `system-*` 네 개와 `compare-*` 여섯 개다. 달라진 까닭은 둘이다.

- 끝 버튼 앞에 이어 읽기와 결과 안내가 들어갔다.
- 비교표 칸 글이 바뀌었다.

커밋 5323c551 때는 `vitest -u` 가 권한에서 막혀 기대 글을 손으로 옮겨 적었다. 재작업에서 갱신 명령으로 다시 뽑아 이 흠을 없앴다.

- 명령: `corepack pnpm test test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u`. 1 passed 다.
- 다시 뽑은 뒤 골든의 `git diff` 가 0줄이다. 커밋된 골든 20개는 갱신 명령의 산출물과 같다.
- `-u` 없이 한 번 더 돌려도 1 passed 다.
- 골든 20개의 diff 를 모두 읽었다. 바뀐 곳은 위 두 가지뿐이다.

#### 독립 검토 지적 F1(인수 골든 변경)에 대한 답

- 받아들인 것: 손으로 옮겨 적은 골든은 독립 확인이 아니었다. 위처럼 다시 뽑아 확인했다.
- 받아들이지 않은 것: 골든을 QA 만 갱신할 수 있다는 부분이다. 그래서 골든을 되돌리지 않았다.
- 근거: 하네스 `references/sdlc/pipeline-loop.md` 166행(하네스 ADR-0054)이 앞 에픽 렌더 스냅숏을 엔지니어 task 의 PR 에서 다시 뽑게 한다. 이 골든은 앞 에픽 `seo-geo-aeo` 의 렌더 결과다.
- 시험 코드와 이 에픽의 스냅숏은 고치지 않았다.
- 남는 차이: task V7 의 글자 그대로는 `test/acceptance` 변경 0줄이다. V7 은 부분 충족으로 둔다.
- 미확정: 이 규칙은 Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 경로가 등록돼 있어야 선다. 이 세션은 그 파일을 읽지 못해 등록 여부를 확인하지 못했다.

#### V4 재실행

V4 묶음 네 경로를 다시 돌려 190건 가운데 188건이 통과했다. red 두 건은 다음과 같다.

- TC-type-intro-pages-32-006: 단독으로 돌려도 red 다. 자식으로 도는 `epic-20261102` 의 동의 배너 시험 4건(TC 032·035·036·038)이 결제 화면 요소를 찾지 못한다. 이 PR 은 결제 화면과 그 시험을 고치지 않았다. `impl/TASK-0d.md` 51행의 base red 목록에 두 묶음이 모두 있다. base 재실행은 의존성 설치가 권한에서 막혀 하지 못했다.
- TC-local-expressions-013: 묶음 실행에서 시험용 앱 서버가 시작하다 종료 코드 1 로 끝났다. 단독으로 돌리면 통과한다. 서버가 끝난 까닭은 확인하지 못했다.

화면은 `/system/saju` 와 `/compare/saju-vs-western` 을 375·1280·375 다크로 찍어 봤다. 넘침과 콘솔 오류가 없다. 색인 스위치가 꺼진 화면이라 이어 읽기 항목은 셋이 아니라 하나로 보였다.

## N. Notes

### 비교표에서 다시 쓴 칸

| 짝 | 한국어 | 영어 |
|---|---|---|
| 사주·서양 점성술 | 3 | 2 |
| 태국 점성술·서양 점성술 | 4 | 4 |
| 사주·수비학 | 2 | 3 |
| 태국 점성술·수비학 | 8 | 8 |
| 서양 점성술·수비학 | 4 | 4 |

체계 해설은 본문 글을 고치지 않았다. 유래 이름표 한 줄은 서양 점성술과 수비학에서 글자가 같다. 이 줄은 문단이 아니라 이름표라 `p` 를 `div` 로 바꿨고 겹침 판정에서 빠진다. 보이는 글과 모양은 그대로다.

### 감사 결과

- 앞 감사에서 사이트맵 주소 116개의 문제가 0건이다. ADR-0076 2.2 표에 짝지을 고침이 없다.
- 영어 판이 없는 종류는 `omikuji`·`type_index` 둘이라 `['ko']` 로 뒀다.
- 언어 고르기 줄 컴포넌트는 Source 에 없어 `languageLinksFor` 함수만 채웠다.

### 리뷰에서 고친 것과 두는 것

- 색인 점검 명령은 사이트맵에 다른 사이트 주소가 있으면 실패한다. `none` 과 googlebot 메타도 색인 막힘으로 본다.
- 영어 태국 점성술 비교표의 결과 가짓수 칸을 요일 기준 여덟 갈래로 바로잡았다.
- 메타데이터 단위 시험은 등록표로 만든 값을 등록표와 견준다. 실제 라우트의 메타데이터는 인수 시험 TC-global-reach-10k-004 가 모든 공개 페이지에서 부르므로 그대로 뒀다.
- 태국 점성술과 수비학 비교 글로 가는 이어 읽기는 없다. 비교 페이지 아래의 다른 비교 목록으로 간다.

### 정한 것과 다르게 간 곳

- 이어 읽기의 비교 글 제목은 `publicPageHeading` 값에서 쉼표나 쌍점 뒤를 한 칸 띄운다. ADR 은 그 함수 값을 그대로 쓰라고 한다. 그 값은 두 줄 제목을 붙인 글이라 한 줄 링크에서 「점성술,무엇이」 로 보인다. JSON-LD 와 메타는 그대로다.
- 명세의 kr 토큰이 코드에 없다. 연치자는 `--color-peach`, 쪽 링크는 `--color-gold-soft`, 솔기는 `--color-border` 로 대신했다. 주 버튼은 기존 `buttonPrimary` 다.
- 연쑥 조각, 모서리 4, 어두운 판, Hahmlet·Gothic A1 서체, 왼쪽 서랍은 넣지 않았다. 이 화면에 새 토큰을 짓지 않으려는 것이다.
- 체계·비교 페이지는 결과 안내를 주 버튼으로 두고 원래 버튼을 테두리 버튼으로 낮췄다. task 의 기본 갈래다.
- 이어 읽기 설명은 각 글의 기존 요약이라 한국어에서 「설명한다」 와 「적었어요」 가 섞여 보인다. ADR 이 요약의 출처를 정해 새 문구를 짓지 않았다.
