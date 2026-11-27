<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: active
epic-key: epic-20261116-i4
input-docs:
  - .planning/epics/epic-20261116-i4/brief.md
related:
  - .planning/epics/epic-20261116-i4/context/TASK-0a.md
  - .planning/epics/epic-20261116-i4/context/TASK-0d.md
  - .planning/epics/epic-20261116-i4/context/TASK-1.md
  - .planning/epics/epic-20261116-i4/context/TASK-2.md
  - .planning/epics/epic-20261116-i4/context/TASK-3.md
supersedes: null
superseded-by: null
---

# epic-20261116-i4 — Task Index

## 1. 개요

교차운세 세부형 증분 4 다(lite 경로, ADR-0053·UXDR-0049). i2·i3 두 증분이 미룬 수용 기준 넷을 닫고 처음으로 운영에 낸다. 넷은 유형 페이지 겹침 0, 화면·키·결정성·메타 유지, 고정 Linux 환경의 공유 그림 해시, 기존 인수 시험의 새 실패 0 이다. 겹침 범위가 성격·재물운에서 본문 다섯 절(성격·애정·직업·재물·흐름)로 넓어졌다. 일은 넷이다. (1) 유형 페이지 다섯 절이 `typePageSentences` 한 길로 읽고 겹친 위치를 `TYPE_PAGE_FIXES` 에 새 문장으로 채운다. (2) 나눌 수 없는 대유형 결과가 그 문장을 따르고 `shared_sentences` 묶음으로 감싼다. (3) 공유 그림 기준을 digest 고정 이미지에서 뽑고 CIC-0002 가 같은 이미지에서 돈다. (4) B 실패 목록과 기대값 변경 목록으로 기존 인수 시험을 견준다. 배포는 S6 가 `cloudflare-workers` 로 한다(release.json).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0053 2.1~2.5·6절·확인 항목), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 TC 원문·공통 규칙·실행 환경), [context/TASK-1.md](../context/TASK-1.md)(7절 CIC-0002, TC-003), [context/TASK-2.md](../context/TASK-2.md)(2.1 문장 규칙·2.2, UXDR-0049, TC-002·006·008·009), [context/TASK-3.md](../context/TASK-3.md)(2.5·2.6, TC-001·004·007)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261116-i4     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261116-i4   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0053 확인 항목을 답하고, 기준 파일 둘(회귀·공유 그림)을 B 에서 뽑으며, 유형 페이지 문장 원천을 다섯 절로 넓히고 나머지 6절 심볼은 스텁으로 둔다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 여덟을 인수 테스트로 쓰고, B 실패 목록과 기대값 변경 목록 파일을 두며, TASK-0a 가 기준 파일을 바꿔 깨진 기존 인수 시험을 고친다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(확인 항목 답·기준 파일 둘·다섯 절 원천·스텁·인수 테스트·목록 파일)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | CIC-0002 인수 테스트 job 을 공유 그림 기준과 같은 digest 고정 컨테이너에서 돌게 하고 전체 이력을 받게 한다 | todo | TASK-0m | 3 |
| [TASK-2](./TASK-2.md) | 나눌 수 없는 대유형 결과가 다섯 절 유형 페이지 문장을 따르고 shared_sentences 묶음으로 감싸게 하며, 한국어 유형 페이지 다섯 절의 겹친 문장을 TYPE_PAGE_FIXES 에 새로 쓴다 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 영어 유형 페이지 다섯 절의 겹친 문장을 새로 쓰고, 두 로캘을 합친 겹침 0·CI 이미지 일치·목록 검사 게이트를 켜며, 배포 전 확인을 마친다 | todo | TASK-0m, TASK-1, TASK-2 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (확인 1~12·기준 파일 둘·다섯 절 원천·스텁)
  ↓
TASK-0d (자동 TC 여덟·baseline-red.json·acceptance-diff.md·기존 시험 고치기)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (infra: CIC-0002 컨테이너·fetch-depth)  ‖  TASK-2 (결과 묶음·한국어 문장)
  ↓
TASK-3 (영어 문장·합친 게이트·배포 전 확인)
```

- TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1·2 → TASK-3). TASK-3 은 통합 흐름 task 라 TASK-1·2 에 기댄다.
- TASK-0m 다음 줄에 TASK-1·TASK-2 가 나란히 선다.
- 영향 경로를 나눴다.
  - TASK-1: `.github/workflows/ci.yml` 의 CIC-0002 블록(인프라 소유).
  - TASK-2: `packages/narrate/src/subtypes/follow-type-page.ts`·`type-page-fixes-ko*.ts`, `apps/web/server/result-view/subtype-reading.ts`, `apps/web/components/result/`(묶음과 구획 본문), `apps/web/server/results/korean-sentences.ts`.
  - TASK-3: `packages/narrate/src/subtypes/type-page-fixes-en*.ts`, `apps/web/test-support/acceptance-diff.ts`·`__tests__/`, `.planning/epics/epic-20261116-i4/impl/TASK-3.md`.
  - 셋이 함께 읽는 값(`TypePageSection`·`typePageBaseSentences`·다섯 절 `typePageFixTargets`·`typePageSentences`·유형 페이지 라우트 연결, 스텁, 시험 도움, 기준 파일 둘, 고칠 위치 기록)은 TASK-0a 가 둔다. 그래서 한국어·영어 문장이 결과 묶음 코드와 서로 기대지 않는다.

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 여덟을 모두 쓴다. TC 원문과 공통 규칙은 `context/TASK-0d.md` 2·3절이다.

| task | tested-by TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-1 | 003 | golden | `test/acceptance/epic-20261116-i4/share-image-baseline.test.ts`(0d, 래퍼 `test:share-image:linux` 로 돈다) |
| TASK-2 | 002(baseline green) | golden | `test/acceptance/epic-20261116-i4/regression.test.ts`(0d) |
| TASK-2 | 006(baseline green) | widget | `test/acceptance/epic-20261116-i4/events.test.tsx`(0d) |
| TASK-2 | 008(baseline green) | golden | `test/acceptance/epic-20261116-i4/kept-sentences.test.ts`(0d) |
| TASK-2 | 009 | integration | `integration_test/acceptance/epic-20261116-i4/four-pages.test.ts`(0d) |
| TASK-3 | 001 | integration | `integration_test/acceptance/epic-20261116-i4/type-page-overlap.test.ts`(0d) |
| TASK-3 | 004(baseline green) | integration | `integration_test/acceptance/epic-20261116-i4/acceptance-baseline.test.ts`(0d) |
| TASK-3 | 007 | integration | `integration_test/acceptance/epic-20261116-i4/type-page-ux-key.test.ts`(0d) |
| (S6 뒤 사람) | 005(device_manual, post_deploy) | device_manual | 시험 코드 없음. TASK-3 V5 가 서명 준비물을 둔다 |
| (env) | 없음 | - | `integration_test/acceptance/epic-20261116-i4/env.test.ts`·`test/acceptance/epic-20261116-i4/env.test.tsx`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261116-i4-001, UX-epic-20261116-i4-01 | TASK-2 V2(한국어 겹침 0, TC-009), TASK-3 V2(영어·합친 겹침 0, TC-001). 다섯 절 원천과 라우트 연결은 TASK-0a V4 |
| REQ-epic-20261116-i4-001, UX-epic-20261116-i4-02(결과 따름·묶음) | TASK-2 V3, TASK-3 V2(TC-001 (라)(마)) |
| REQ-epic-20261116-i4-002 | TASK-0a V3(회귀 기준 파일), TASK-2 V4(TC-002·008), TASK-3 V3(TC-007) |
| REQ-epic-20261116-i4-003 | TASK-0a V4(공유 그림 기준 파일), TASK-1 V2·V3(TC-003), TASK-3 V2 게이트 `share image baseline image matches ci` |
| REQ-epic-20261116-i4-004 | TASK-3 V3(TC-004, 목록 꼴 게이트). B 실패 목록과 진입 웨이브가 만든 red 고치기는 TASK-0d V3·V4 |
| REQ-epic-20261116-i4-005 | TASK-2 V2(TC-009, 한국어 네 장), TASK-3 V4(운영 빌드·검색 정적 검사)·V5(TC-005 서명 준비물). 운영 반영은 S6 |
| REQ-epic-20261116-i4-006 | TASK-2 V4(TC-006) |
| AC-epic-20261116-i4-001~006 | TC-001~009 가 `verifies` 로 잇는 위 task V. AC-005 의 운영 주소 확인은 TC-005 서명(S6 뒤) |
| EVT-epic-20261116-i4-01~06(`observes`) | TC-006. 작성은 진입 웨이브 TASK-0d(`plan-qa-06`) |

테스트 계획의 TC 아홉이 모두 어느 task V 에 있다. 자동 TC 여덟은 모두 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-002·004·006·008 이다. device_manual 은 TC-005 하나이고 `phase: post_deploy` 라 S5 에서 서명을 요구하지 않는다. PRD REQ 여섯은 모두 scope in 이고 각각 TASK-0a·1·2·3 의 `implements` 에 있다. must AC 여섯이 모두 task V 에 있다. 화면 명세 둘은 TASK-2·3 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 2026-11-27 S4a 반복 1 생산. 입력은 S3 승인 판이다: ADR-0053 c0499e7, 테스트 계획 033bdda, PRD b084950, UXDR-0049 4915114, keys.md 86a6de1, 화면 명세 9de9a1a·687d8cc, analytics-spec b5b8d13, release.json a1b14c3. 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. 입력 사본에 `settings/local-gates.json` 이 없다. CI 명령은 ADR-0053 7절과 Source `.github/workflows/ci.yml` 에서 읽었다(두 곳이 글자까지 같다).
- 게이트 밖 task 는 다섯(0a·0d·1·2·3)으로 lite 상한에 찼다. TASK-0b 는 두지 않는다(lite). 인수 시험 경로가 QA 소유라 TASK-0d(QA)가 `authors` 로 자동 TC 여덟을 가진다(`plan-qa-03`, 앞 증분 i3 선례). integration 층 TC 가 넷이라 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있다. ADR-0053 7절이 바꾸라고 한 CIC-0002 두 줄은 인프라 소유라 구현 task TASK-1(`owner_function: infra`)이 맡는다.
- `plan-infra-07`: CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. 모든 task V1 이 그 다섯 명령이다.
- S4a 가 Source 를 읽어 계획에 반영한 사실(TASK-0a 가 확정한다):
  1. 유형 페이지 애정·직업·흐름 절은 `domainCopy(영역, 쪽, locale)` 을 그대로 그린다(`apps/web/server/type-pages/type-page-content.ts` 60~75행). 영역마다 쪽이 둘뿐이라 한 쪽 문장을 유형 16개가 함께 쓴다. 성격·재물운과 같은 꼴이다. 그래서 다섯 절 고칠 위치는 로캘마다 약 1050(절마다 210)이다. PRD N절이 「흐름 절은 겹침이 보이지 않았다」 고 짐작한 것과 다르다.
  2. B 에 `applyTypePageSentences`·`typePageSentences`(두 절)·`typePageUxKey`(21 요소)·성격·재물운 묶음 Key 가 이미 있다. `TYPE_PAGE_FIXES_KO`·`_EN` 은 비어 있다. i3 의 문장 task 는 끝나지 않았다.
  3. ADR 6절의 `packages/narrate/src/type-page-sentences.ts` 는 B 에서 `packages/narrate/src/subtypes/type-page-fixes.ts` 다. 그 자리에서 넓힌다.
- 테스트 계획·ADR 과 다르게 정하거나 보충한 것(사람이 S4a 승인 때 볼 것):
  1. 다섯 절 원천 넓히기(ADR N절 구현 순서 (가))를 TASK-0a 에 넣었다. 기록이 비어 있는 동안 글이 B 와 같다(TASK-0a V4 의 `--check-all`). 이렇게 해야 한국어·영어 문장 task 가 결과 묶음 코드와 따로 돈다. lite 상한 안에서 문장을 일찍 여는 길이 이것뿐이다.
  2. ADR 은 「문장 task 를 로캘 × 대유형 묶음으로 나눠 한 task 에 위치 40 안팎」 을 목표로 적었다. lite 상한(게이트 밖 다섯) 때문에 로캘마다 task 하나(TASK-2 한국어, TASK-3 영어)로 묶었다. 한 task 가 약 1050 위치다. N절 「남은 위험」 과 사람 대기 2 를 본다.
  3. B 실패 목록: ADR 2.5 는 TASK-0a 가 `integration_test/acceptance/.../baseline-red.json` 에 쓰게 했다. 그 경로는 QA 소유라 TASK-0a 는 `impl/baseline-red.json` 에 쓰고 TASK-0d 가 같은 바이트로 옮긴다(TASK-0d V3 의 `cmp`).
  4. 목록 행: 목록 파일이 QA 경로라 TASK-0d 와 시험 수정 task(QA)가 행을 쓴다. 엔지니어 task 는 목록을 쓰지 않는다.
  5. 게이트 시험 이름: ADR 6절 이름에 i2 선례대로 로캘 꼬리(`(ko)`·`(en)`)를 붙여 TASK-2·3 이 나눠 켠다. 두 로캘을 합친 원래 이름은 TASK-3 이 켠다. `share image baseline image matches ci` 는 TASK-1 뒤라야 green 이라 TASK-3 이 쓴다. `acceptance diff list rows are valid` 의 경로 옮기기는 목록 파일이 생긴 뒤라 TASK-3 이 한다.
  6. TC-005 서명자용 문장 목록 뽑기 명령은 Product ADR 에 쓸 수 없어 TASK-0a 확인 12 가 `impl/TASK-0a.md` 에 적고 TASK-3 V5 가 출력을 남긴다.
- 상류 결함(이 계획이 덮을 수 없다):
  1. TC-007 에 `baseline: green` 이 없다. B 에 `typePageUxKey` 가 있고 유형 페이지 소스의 Key 문자열이 `apps/web/server/type-pages/ux-key.ts` 에만 있다(S4a 가 `apps/web` 를 훑은 값. 나머지는 `__tests__` 안). 그래서 TC-007 은 쓰자마자 green 일 것이고 TASK-0d 의 red-first 가 실패한다. 테스트 계획 N절은 그때 CR 을 열라고 했다. 이 계획은 task 글로 예외를 풀지 않는다.
  2. release.json 의 `adr` 칸이 `ADR-9001` 이다. ADR 파일은 `adr-id: 0053` 이다. ADR-0053 N절은 다음 반복이 고친다고 적었다. S6 전에 맞춘다.
  3. PRD N절의 흐름 절 짐작(위 사실 1). 범위는 그대로이고 문장 양만 늘어난다.
- 사람 대기:
  1. S4b 전에 S3 테스트 계획 CR: TC-007 링크 줄에 `; baseline: green` 을 단다. 열지 않으면 TASK-0d 가 다른 TC 를 커밋한 뒤 `needs_human` 으로 멈춘다(TASK-0d N절).
  2. 문장 양 판단: 로캘마다 약 1050 위치를 task 하나가 쓴다. 앞 두 증분이 이 일로 시간 상자에 닿았다. ADR-0053 2.1 은 상자에 들지 않으면 범위를 줄이는 CR 을 열라고 했다. 이 계획은 CR 없이 나아가는 판이다. 사람이 줄이기로 정하면(예: venture-brief D4, 유형 페이지 이름·장면을 섞어 문장을 만드는 규칙으로 바꾸는 ADR 수정) CR 뒤 이 계획을 다시 쓴다.
  3. 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크다. 이 세션은 `--restricted` 라 읽지 못했고 고치지 않았다(sdlc-plan 처리 절차 3). 사람이 정본에 아래를 더한다. 없으면 `ultra_config_check` WARNING 이나 S4b 막힘으로 보인다.
     - `tc_runners`: TC-003 을 `corepack pnpm --filter @crossfate/web test:share-image:linux` 로 감싸는 `wrap`(ADR-0053 2.4 가 S4a 에 맡겼다).
     - `allowlist`: docker 를 부르는 두 스크립트(`share-image:baseline`·`test:share-image:linux`)를 받는 `corepack pnpm --filter @crossfate/web` 꼴, `Bash(cmp:*)`, `Bash(git grep:*)`, `Bash(git worktree:*)`(B worktree), `Bash(python3 ~/.ai-config/scripts/sdlc/seo_static.py:*)`, `Bash(python3 ~/.ai-config/scripts/sdlc/ui_lint.py:*)`.
     - `gates` 마지막 줄에 `release.json` 의 `build.command` 를 두는 규칙(sdlc-plan 처리 절차 4 웹 venture)은 `release:build` 가 S6 의 필수 환경 값을 요구해 게이트로 두면 늘 red 일 수 있다. 사람이 정한다. 이 계획은 TASK-3 V4 로 대신 확인한다.
  4. 운영자 몫(ADR-0053 2.6): 배포 전 미리보기에서 바뀐 유형 페이지 한두 장 읽기, 지인에게 보낸 인원·날짜, GA4 `trait_feedback` 주요 이벤트·`variant` 측정기준 확인.
  5. ADR-0053 N절 상류 확인 요청 셋(반응 항목 글, 원천이 화면과 다를 때, crossfate.app 이 이 Worker 가 아닐 때)은 TASK-0a 확인 3·2·7 이 걸릴 때만 열린다. 걸리면 TASK-0a 가 멈춘다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`): 이 앱에는 앞 에픽(epic-20261102 ADR-0024 등)이 두었고 이 증분은 바꾸지 않는다(PRD 5절, ADR-0053 2.6). lite 상한 때문에 따로 task 를 두지 않았다. 검색 정적 검사와 법적 링크는 TASK-3 V4(`seo_static.py`), 이벤트와 동의는 TASK-2 V4(TC-006)가 본다.
- 외부 도구 등록부(`references/infra/integrations.md`): 새 외부 서비스가 없다. 웹은 등록부의 Cloudflare Workers + OpenNext 줄, 지표는 GA4 줄 그대로다. 공유 그림 기준을 뽑는 docker 공식 이미지 고정은 등록부에 없는 새 도구다. 함정(이미지 색인 digest 와 플랫폼 digest, 맥 자체 러너에서 `container` job)이 확인되면 에픽을 닫기 전에 감시·대화 세션이 `/capture-knowledge` 로 등록부에 옮긴다.
- 남은 위험:
  - 문장 양(사람 대기 2). TASK-2·3 에 절 단위 batch·커밋과 이어받기를 적었다.
  - 공유 그림 해시는 이미지·플랫폼·Node 판이 같을 때만 같다. 기준을 뽑은 플랫폼과 CIC-0002 가 도는 플랫폼이 다르면 TC-003 이 「기준 환경 밖」 으로 실패한다(TASK-0a N절, 확인 8).
  - ci.yml 의 `CI_RUNNER` 는 맥 자체 러너다. GitHub Actions 의 `container` job 은 Linux 실행기에서만 돈다. CIC-0002 는 필수 체크가 아니라 머지를 막지 않는다. AC-003 증거는 래퍼 실행이다(TASK-1 N절).
  - TASK-0a 는 확인 12개·기준 뽑기 둘·다섯 절 넓히기를 한 task 에 담았다. batch 순서와 이어받기를 적었다.
  - 문장의 뜻과 말맛, 비슷한 틀의 되풀이는 시험이 보지 못한다. 배포 전 운영자 읽기가 본다.
