<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
epic-key: local-expressions
input-docs:
  - .planning/epics/local-expressions/brief.md
related: []
supersedes: null
superseded-by: null
---

# local-expressions — Task Index

## 1. 개요

ADR-0074 를 구현한다. 첫째는 Worker 진입 판정이다. 뿌리 요청을 「고른 언어 쿠키 > 열린 언어 안의 브라우저 언어 > 영어」 로 307 보내고, 언어 경로 문서 요청에서 고른 언어 쿠키 `cf_locale` 를 쓴다. 둘째는 측정 신호(이동 주소 조각·HTML meta)와 그것을 GA4 이벤트 셋으로 보내는 비콘이다. 셋째는 영어·일본어 표현 자료다. 이용자 화면은 바꾸지 않는다(PRD 3절).

진입 웨이브는 둘이다. 스텁과 확인 기록(TASK-0a), 인수 시험과 기준 값 고정 파일(TASK-0d)이다. 머지 게이트(TASK-0m) 뒤 구현 task 둘이 동시에 돈다. TASK-1 은 판정·쿠키·신호·비콘, TASK-2 는 표현 자료다. 재계획(2026-12-22)으로 QA task TASK-3 이 TC-006 의 세는 법을 고치고 TASK-2 가 그 뒤에 온다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync local-expressions     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify local-expressions   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 언어 고르기 규칙·비콘·표현 자료 인터페이스 스텁과 확인 기록 | done | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001~014 작성, 기준 값 고정 파일, 앞 에픽 진입 이동 시험 고침 | done | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 뿌리 요청 언어 판정, 고른 언어 쿠키, 측정 신호와 비콘 | done | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 흔들어 뽑는 운세와 새 기능 다섯의 영어·일본어 표현 자료 | todo | TASK-0m, TASK-3 | 5 |
| [TASK-3](./TASK-3.md) | TC-006 의 카이제곱을 서로 다른 요청 키 1,000개의 한국어 결과로 세게 고친다 | todo | TASK-0m | 5 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1  ‖  TASK-3
              ↓
            TASK-2
```

### 덮기 표

| AC | TC | 쓰는 task(authors) | 맞추는 task(tested-by) |
|---|---|---|---|
| AC-local-expressions-001 | TC-001, TC-009, TC-014, TC-global-launch-035 | TASK-0d | TASK-1 |
| AC-local-expressions-002 | TC-002, TC-011, TC-014 | TASK-0d | TASK-1 |
| AC-local-expressions-003 | TC-003, TC-010, TC-012, TC-013, TC-014 | TASK-0d | TASK-1 |
| AC-local-expressions-004 | TC-004 | TASK-0d | TASK-1 |
| AC-local-expressions-005 | TC-005 | TASK-0d | TASK-2 |
| AC-local-expressions-006 | TC-006 | TASK-0d(옛 판), TASK-3(재승인 판) | TASK-2 |
| AC-local-expressions-007 | TC-007 | TASK-0d | TASK-2 |
| AC-local-expressions-008 | TC-008 | TASK-0d | TASK-2 |

TC 번호는 `TC-local-expressions-NNN` 의 줄임이다. TC-global-launch-035 는 앞 에픽 TC 이고 이 에픽에서 기대가 바뀐다(테스트 계획 5절). EVT 셋을 보는 TC(009~012·014)는 모두 TASK-0d 가 쓴다(plan-qa-06).

## N. Notes

- 2026-12-22 S4a 엔지니어 반복 1. 직전 findings 없음(입력 사본에 findings 디렉터리가 없다).
- 인수 시험을 TASK-0a 가 아니라 QA task TASK-0d 가 쓴다. 이 저장소는 `test/acceptance/`·`integration_test/acceptance/` 가 QA 소유(`owns.qa.source`)다. 엔지니어 task 가 쓰면 `scope_violation foreign_owned` 다. 앞 에픽(manse-daily-taekil, ad-mode-global-redo)과 같은 구성이다. TASK-0d 는 integration 층의 실행 환경(공용 도우미·기준 값 고정 파일)도 맡는다(plan-qa-05). TASK-0b 는 만들지 않는다(ADR-0069).
- 앞 에픽 시험 고침: ADR-0074 2.2 로 쿠키 없는 `ko-KR` 뿌리 요청이 307 `/ko` 가 된다. 그래서 TC-global-launch-035 의 기대가 바뀐다. 시험 수정 QA 몫을 TASK-0d 가 진입 웨이브에서 먼저 하고 그 TC 를 TASK-1 의 `tested-by` 에 둔다(sdlc-plan 처리 절차 4, 시험 고침 QA task 를 앞에 둔다). 엔지니어 소유 `apps/web/lib/__tests__/entryGate.test.ts` 기대값은 TASK-1 이 같은 커밋에서 고친다(ADR-0074 2.8).
- TASK-0c 를 만들지 않는다. `.github/workflows/ci.yml` 에 CIC-0001(필수, `--exclude '**/acceptance/**'`)과 CIC-0002(비필수 acceptance)가 이미 있다. ADR-0074 7절이 workflow 를 바꾸지 않는다.
- 구현 task 를 둘로 나눈 까닭: 한 워커 세션에 넘치는 양이고 두 조각의 영향 경로가 겹치지 않는다. 영어·일본어 자료는 등급 10 × 항목 8 × 3줄 이상의 문구와 등급마다 시 3편을 두 언어로 지어 제품 코드 1,200줄을 넘는다. 판정·비콘 쪽(i18n·geo·analytics·layout)과 자료 쪽(content/expressions·server/omikuji)이 서로를 import 하지 않아 deps 없이 동시에 돈다. TASK-0d V4 가 인수 시험 파일도 두 쪽으로 갈라 서로의 몫을 견주지 않게 한다.
- 웹 venture 기본 task(SEO 파일·지표와 동의 배너·바닥 법적 링크)를 따로 두지 않는다(plan-infra-08). release.json 대상은 기존 cloudflare-workers 앱이다. 메타·OG·JSON-LD·sitemap·robots·llms.txt, `/privacy`·`/operator` 바닥 링크, 동의 배너(ADR-0024)가 이미 운영에 있다. 이 에픽은 새 색인 주소·화면이 없다(ADR-0074 N절 「검색 노출」). 지표 이벤트 셋과 동의 처리는 TASK-1 이 맡는다(TC-009~014). 운영 빌드와 `aic-seo-static`·`aic-ui-lint` 0건 확인은 TASK-1 V6 에 둔다. 앞 에픽 epic-20261220 TASK-2 와 같은 꼴이다.
- 경로 맞춤(ADR-0074 6절 첫 문단 「TASK-0a 가 지금 경로로 맞춘다」). 이 계획을 짤 때 Source 에서 본 실제 자리로 task 를 적었다.
  - 인수 시험: `apps/web/test/acceptance/local-expressions/` → 루트 `test/acceptance/local-expressions/`(Source 에 `apps/web/test/` 가 없다).
  - 시험 도우미: `apps/web/test/support/request-key-seed.ts` → `apps/web/test-support/request-key-seed.ts`.
  - 뽑기 모듈: `apps/web/src/omikuji/localized-draw.ts` → `apps/web/server/omikuji/localized-draw.ts`.
  - meta 주입: `worker.ts` 안 → `apps/web/lib/geo/locale-signal-meta.ts`(worker.ts 는 tsconfig 밖이다).
  - 「AnalyticsProvider」 → `app/[locale]/layout.tsx` 의 `ConsentProvider`.
- 드레인 설정: 작업 디렉토리 루트의 `ultra.config.json` 은 Source 정본으로 이어진 심볼릭 링크다. 이 세션은 읽지 못했고(제한 모드) 고치지 않았다(sdlc-plan 처리 절차 3). ADR-0074 N절이 그 `gates` 가 CIC-0001 다섯 줄이라고 적었다.
- 열린 점(사람 확인): sdlc-plan 처리 절차 4 는 `gates` 마지막 줄이 release.json `build.command`(`corepack pnpm --filter @crossfate/web release:build`)이기를 바란다. 지금 `gates` 는 `corepack pnpm build` 로 끝난다고 적혀 있다. 운영 빌드는 TASK-1 V6 이 따로 돌린다. 정본 설정에 그 줄을 둘지는 사람이 정한다. allowlist 가 `Bash(corepack pnpm test:*)`·`Bash(corepack pnpm --filter:*)` 를 받는지도 이 세션은 보지 못했다. `ultra_config_check` 경고를 본다.
- 닫힌 점(상류 확인 1): AC-local-expressions-006 의 카이제곱은 세 언어 3,000건을 모아 통계량이 세 배가 됐다. TASK-2 워커가 그 까닭으로 `spec_gap` 에 멈췄다(3,000건 34.32, 1,000건 11.44). PRD 재승인(c1b729e)과 테스트 계획 TC-006 새 판이 「서로 다른 요청 키 1,000개의 한국어 결과」 로 고쳤다(questions.md 「AC-local-expressions-006 의 세는 법을 고친다」).
- 2026-12-22 S4a 재계획 반복 1. 직전 findings 없음. 위 결정대로 셋을 했다.
  - QA task TASK-3 을 더했다. `test/acceptance/local-expressions/expressions-draw.test.ts` 가 QA 소유라 엔지니어 TASK-2 가 고치면 `scope_violation` 이다. TASK-3 은 `kind: scaffold`·`authors: [TC-local-expressions-006]` 이고 TASK-0m 에만 기댄다(e2-e3-54-23 TASK-15 와 같은 꼴). TASK-0d 는 done 이라 다시 열지 않고 `authors` 도 고치지 않았다. 그래서 TC-006 은 옛 판 작성자 TASK-0d 와 새 판 작성자 TASK-3 의 `authors` 에 함께 든다.
  - TASK-2 를 blocked 에서 todo 로 되돌리고 deps 에 TASK-3 을 더했다. 끝나지 않은 엔지니어 task 의 `tested-by` TC 를 고치는 QA task 가 그 앞에 온다(sdlc-plan 처리 절차 4, `tc_rewritten_after` 를 피하는 순서). 앞 워커 작업 폴더의 커밋하지 않은 자료는 이어 쓴다.
  - `context/TASK-2.md` 의 AC-006·TC-006·ADR 2.7 사본과 git_blob 을 재승인 판으로 바꿨다. `context/TASK-3.md` 를 새로 썼다.
  - 게이트 task 와 dropped 를 뺀 task 는 0a·0d·1·2·3 다섯이다(increment_check 상한). TASK-1·2 를 나눈 까닭은 위 불릿 그대로다. TASK-0m 뒤 사슬은 TASK-3 → TASK-2 로 둘이다.
  - 드레인 설정 `ultra.config.json` 은 Source 정본으로 이어진 심볼릭 링크로 있다. 고치지 않았다.
- 열린 점(상류 확인 2, `[S2]`): AC-004 의 x-default 읽기. ADR-0074 2.6·TC-004 는 (가) 화면마다 접두어 없는 주소로 설계했다. 답이 (나)면 TC-004 단언과 `alternatesMetadata` 를 고치는 CR 로 돈다.
- 열린 점: epic-20261220-i2 의 다툼·이사 항목 키가 아직 Source 에 없다(`OMIKUJI_FORTUNE_ITEMS` 여덟). TASK-2 는 키를 따라가게 썼다. i2 가 이 에픽 뒤에 머지되면 영어·일본어 자료에 두 항목이 빠진다. i2 쪽 task 가 채우거나 CR 로 돈다.
- 열린 점: 테스트 계획 출처 확인 기록의 주소 아홉은 QA 세션도 이 세션도 열어 보지 않았다. 워커도 네트워크가 없다. 출시 전에 사람이 한 번 연다.
