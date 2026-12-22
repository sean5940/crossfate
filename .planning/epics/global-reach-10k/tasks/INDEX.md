<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
epic-key: global-reach-10k
input-docs:
  - .planning/epics/global-reach-10k/brief.md
related: []
supersedes: null
superseded-by: null
---

# global-reach-10k — Task Index

## 1. 개요

이 에픽은 승인된 PRD(REQ-global-reach-10k-001~007, AC-001~008)와 ADR-0076·UXDR-0067·UXDR-0072 를 구현한다. 새 화면·새 주소는 없다. 묶음은 둘이다. 하나는 색인 쪽이다. 사이트맵·hreflang·llms.txt 의 언어 집합을 등록표 하나로 좁히고, 체계·비교 본문 겹침을 없애고, 해설 묶음 이어 읽기를 넣는다. 다른 하나는 측정 쪽이다. 공유 표지 `share=<surface>` 와 `entry_view`·`share_view`·`share_click` 세 이벤트를 넣는다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync global-reach-10k     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify global-reach-10k   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 색인·이어 읽기·공유 표지·유입 비콘 인터페이스 스텁과 확인 기록 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC 열아홉 작성, 고정 파일 넷, 앞 에픽 기대값 고침 | todo | TASK-0a | 8 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 사이트맵·hreflang 언어 집합, 색인 판정, 체계·비교 본문 겹침 고침, 해설 묶음 이어 읽기 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 공유 표지, 세션 첫 화면 유입 비콘, 공유 노출·누름 이벤트 | todo | TASK-0m | 8 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1  ‖  TASK-2
```

### 3.1 AC·TC 덮기 표

| AC | TC | 인수 시험 작성 task(authors) | green 으로 만드는 task(tested-by) |
|---|---|---|---|
| AC-global-reach-10k-001 | TC-001·002, TC-007(배포 뒤) | TASK-0d | TASK-1 |
| AC-global-reach-10k-002 | TC-003·004·021, TC-007(배포 뒤) | TASK-0d | TASK-1 |
| AC-global-reach-10k-003 | TC-005·006 | TASK-0d | TASK-1 |
| AC-global-reach-10k-004 | TC-008·009·010 | TASK-0d | TASK-1 |
| AC-global-reach-10k-005 | TC-011·012·013 | TASK-0d | TASK-2 |
| AC-global-reach-10k-006 | TC-014·015·016, TC-020(배포 뒤) | TASK-0d | TASK-2 |
| AC-global-reach-10k-007 | TC-017, TC-020(배포 뒤) | TASK-0d | TASK-2 |
| AC-global-reach-10k-008 | TC-018·019, TC-020(배포 뒤) | TASK-0d | TASK-2 |

- TC 번호는 `TC-global-reach-10k-NNN` 을 줄였다.
- TC-007·020 은 `phase: post_deploy` 인 사람 서명 TC 라 어느 task 의 `authors`·`tested-by` 에도 넣지 않는다. TASK-1 V5 가 TC-007 이 쓰는 운영 CLI `seo-index-check` 를 만들고 TASK-2 V6 가 TC-020 이 보는 비콘 배선을 확인한다.
- TC-013 은 승인된 테스트 계획이 `baseline: green` 을 단 유일한 TC 라 TASK-0d 에서 처음부터 통과한다(TASK-0d V3).
- EVT 를 `observes` 로 잇는 TC(TC-015·017)는 TASK-0d 가 쓰는 인수 시험에 들어 있다(plan-qa-06).

## N. Notes

- 2026-12-22 S4a 엔지니어 반복 1. 직전 findings 가 없다(입력 사본에 findings 디렉터리가 없다).
- 2026-12-22 S4a 실행 202612221613508096a001a8 엔지니어 반복 1. 직전 findings 가 없다. 작업 트리에 앞선 실행이 쓴 task 다섯과 context 넷이 있어 입력과 다시 대조했다. 입력 매니페스트의 ADR-0076 blob(4d0de1d)과 테스트 계획 blob(bcb3d48)이 context 사본에 적힌 blob(c946e0a·1d86e99)과 달랐다. 사본에 옮긴 절(ADR 2.1~2.10·6·7·N절 확인 1~10, 테스트 계획 머리말·1·2·4·5절)을 새 입력과 견주니 글이 같았다. 새 blob 은 S3 마지막 반복의 N절 메모만 더했다. 그래서 context 넷의 blob 만 새 값으로 고쳤고 task 분해·V·deps 는 그대로다.
- TASK-0b 를 두지 않는다(ADR-0069). 이 저장소에서는 인수 시험 경로 `test/acceptance/`·`integration_test/acceptance/` 가 QA 소유(`owns.qa.source`)라 엔지니어 TASK-0a 가 그 경로에 쓰면 `scope_violation foreign_owned` 다. 그래서 앞 에픽(local-expressions)과 같이 TASK-0a 는 스텁과 확인 기록만 맡는다. 인수 시험은 QA task TASK-0d 가 TASK-0a 뒤에서 `authors` 로 쓴다. TASK-0a V1 의 게이트가 `--exclude '**/acceptance/**'` 로 인수 시험을 CI 필수 체크에서 뺀다(plan-infra-07).
- TASK-0c 를 두지 않는다. 대상 저장소에 CI 정의(`.github/workflows/ci.yml` 의 CIC-0001·CIC-0002)가 이미 있다. ADR-0076 7절이 새 CI 체크를 두지 않는다고 정했다.
- TASK-0d 는 integration 층 TC 가 있어 만든 테스트 실행 환경 task 를 겸한다(plan-qa-05). 새 vitest 설정 파일은 만들지 않는다. 기존 인수 시험 설정(node 와 jsdom 파일 이름 갈래)을 그대로 쓴다.
- 웹 venture 의 SEO 파일·지표 동의 배너·바닥 법적 링크 task 를 따로 두지 않는다. 운영 중인 crossfate 에 메타·JSON-LD·sitemap·robots·llms.txt(ADR-0009), 동의 배너와 `trackEvent`(ADR-0024), `/privacy`·`/operator` 바닥 링크가 이미 있다. 이 에픽은 그중 sitemap·hreflang·llms.txt 의 언어 집합(TASK-1)과 이벤트 셋(TASK-2)만 바꾼다. 대신 두 구현 task 의 V 에 S6 사전 검사를 둔다. 운영 빌드 `release:build` 다음 `aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 0건과 `aic-ui-lint apps/web` 0건이다(TASK-1 V6, TASK-2 V7, plan-infra-08). 두 task 가 따로 돌아 둘 다 마지막 task 이므로 양쪽에 같은 확인을 둔다.
- 구현 task 를 둘로 나눈 까닭: 맡는 모듈 묶음이 다르고 영향 경로가 겹치지 않는다. TASK-1 은 `server/seo/`·`server/guides/`·`content/guides/`·해설 페이지·체계 비교 콘텐츠를 맡는다. TASK-2 는 `lib/share/`·`lib/analytics/`·공유 컴포넌트·결과 화면·루트 레이아웃 한 줄을 맡는다. 서로의 심볼을 import 하지 않아 deps 없이 함께 돈다. 한 task 로 묶으면 본문 겹침 다시 쓰기(수를 모름)와 공유 화면 다섯 곳 배선이 한 워커 세션에 넘칠 수 있다고 보았다(어림 1,200줄 넘음). 각 task V 의 변경 범위 줄이 상대 경로를 0줄로 막는다.
- 경로 맞춤: ADR-0076·테스트 계획은 인수 시험을 `apps/web/test/acceptance/` 에 두었으나 Source 에는 그 디렉터리가 없다. 저장소 관례대로 루트 `test/acceptance/global-reach-10k/` 로 옮겼다(TASK-0d 2절). ADR 6절의 `components/share/ShareBar.tsx`·`SendLinkBox.tsx` 는 실제로 `apps/web/components/ShareBar.tsx`·`apps/web/components/invite/SendLinkBox.tsx` 다. 실제 자리를 쓴다(`context/TASK-2.md` 1절 메모).
- ADR-0064·0065 의 심볼(`indexability.ts`·`checkSitemapUrl`·`runIndexCheck`·`UrlIndexProblem`·`ResponseView`, `guidePageElement`·`systemGuidePageElement`, 운영 CLI `seo-index-check`)이 Source 에 없다. ADR-0076 은 이것들을 「기존」 으로 적었다. TASK-0a 가 새 파일로 스텁을 만들고(`context/TASK-0a.md` 1.2절) TASK-1 이 몸체를 채운다. 시험 진입점은 엔지니어 시험 도우미 자리 `apps/web/test-support/page-elements.tsx` 에 둔다. 체계 해설·비교 페이지에 없는 `start_lead`·`start_link`·`compare_block` 은 TASK-1 범위다.
- 거짓 green 막기: 지금 앱은 이미 TC-001·002 의 일부 판정을 지날 수 있다. 그래서 TASK-0a 스텁은 빈 값 대신 문제 줄 하나를 내고(`checkSitemapUrl`·`checkHreflangSet`·`runIndexCheck`), `PAGE_KIND_LOCALES` 는 모든 종류를 `'enabled'` 로 둔다(TASK-0a V3). TC-002 의 `['ko']` 단언과 TC-001 의 문제 줄 0 단언이 진입 웨이브 동안 assertion 으로 red 다.
- 앞 에픽 시험 고침 순서: ADR-0076 2.7 은 나가는 공유 주소·사이트맵 목록을 글자로 견주는 앞 에픽 시험을 구현 task 가 같은 커밋에서 고치라고 했다. 그 시험 가운데 QA 소유 인수 시험은 TASK-0d 가 진입 웨이브에서 먼저 새 기대값으로 고친다. 엔지니어 task PR 이 QA 경로를 고치면 막히기 때문이다(sdlc-plan 처리 절차 4). 고칠 목록은 TASK-0a 확인 8 이 정한다. 고친 TC 는 TASK-1·2 가 끝날 때 green 이 된다(TASK-1 V4, TASK-2 V5).
- TC-local-expressions-004 는 이미 `/ko/omikuji`·`/ko/type` 을 영어 없는 화면으로 다룬다. TASK-0a 감사가 다른 종류를 `['ko']` 로 바꾸지 않으면 고칠 것이 없다.
- `ultra.config.json` 은 작업 디렉터리 루트에 Source 루트 정본으로 이어진 심볼릭 링크로 있어 고치지 않았다. 이 세션은 링크 대상을 읽지 못했다.
- 열린 점 1: ADR-0076 N절은 게이트(CIC-0001)의 마지막 줄이 `corepack pnpm build` 라고 적었다. 처리 절차는 웹 venture 의 게이트 마지막 줄을 `release.json` `build.command`(`corepack pnpm --filter @crossfate/web release:build`)로 두라고 한다. 이 세션은 설정을 고치지 않는다. 그래서 구현 task V 에 `release:build` 를 따로 둔다. 게이트에 같은 줄을 둘지는 사람이 `ultra.config.json` 에서 정한다.
- 열린 점 2: 이 세션은 `ultra.config.json` 의 `allowlist` 를 읽지 못했다. task V 의 명령은 `corepack pnpm test <경로>`·`corepack pnpm --filter @crossfate/web release:build`·`git diff`·`git grep`·`~/.ai-config/rust-bin/aic-*` 꼴이다. 단계 루프 게이트 `ultra_config_check` 가 받지 않는 명령을 WARNING 으로 알린다. 그러면 사람이 allowlist 에 더한다.
- 상류 확인 요청 1(ADR-0076 N절, `page_type` 일곱 값 밖의 첫 화면): 답이 오기 전 기본 갈래는 (가)다. `page_type` 칸 없이 보낸다. 테스트 계획 1.2 E13 이 이 갈래를 본다. 답이 바뀌면 E13 행과 `entryPageType` 만 고친다.
- 상류 확인 요청 2(ADR-0076 N절, 겹친 문단이 많을 때): 계획 시점에는 겹침 수를 모른다(TASK-0a 확인 9 가 센다). 기본 갈래는 제안 (가)다. TASK-1 이 모든 겹침을 다시 써 AC-003 을 그대로 지킨다(TASK-1 N절). 다시 쓸 문단이 한 워커 세션에 넘치면 TASK-1 워커가 구현 문서 「판정 요약」 에 수를 적는다. 그 뒤 재계획에서 언어별 task 로 나눈다.
