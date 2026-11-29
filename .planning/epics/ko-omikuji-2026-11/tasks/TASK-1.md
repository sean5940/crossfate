<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: todo
epic-key: ko-omikuji-2026-11
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-ko-omikuji-2026-11-001, REQ-ko-omikuji-2026-11-002, REQ-ko-omikuji-2026-11-003, UX-ko-omikuji-2026-11-01, UX-ko-omikuji-2026-11-02]
tested-by: [TC-ko-omikuji-2026-11-001, TC-ko-omikuji-2026-11-002, TC-ko-omikuji-2026-11-003, TC-ko-omikuji-2026-11-004, TC-ko-omikuji-2026-11-005, TC-ko-omikuji-2026-11-006, TC-ko-omikuji-2026-11-008, TC-ko-omikuji-2026-11-009]
decided-by: [ADR-0055, UXDR-0051]
input-docs:
  - .planning/epics/ko-omikuji-2026-11/brief.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-1.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0a.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0d.md
  - .planning/epics/ko-omikuji-2026-11/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 한국어 첫 화면에 뽑기 입구와 입구 클릭 이벤트를 두고 운영 빌드가 측정 ID 없이 나가지 못하게 한다

## 1. 목적

이번 증분의 구현 task 하나다(ADR-0067). REQ 셋과 화면 둘을 모두 맡는다. 첫 화면 기능 줄 묶음 아래에 입구 안내와 입구 링크를 두고, 링크 누름에 `omikuji_entry_click` 을 동의한 방문자에게만 보내며, `release:build` 가 측정 ID 가 없거나 산출물에 들지 않으면 「빌드」 단계에서 멈추게 한다.

- 연결되는 brief 능력 (Capability): ADR-0055 2.1~2.4(사본 `context/TASK-1.md` 2~5절), 6절 시그니처(사본 `context/TASK-0a.md` 3절), UXDR-0051, 화면 명세 UX-ko-omikuji-2026-11-01 1·3절(사본 `context/TASK-1.md` 8절과 brief 4.1절), 분석 명세 EVT-01(사본 `context/TASK-1.md` 9절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 첫 화면(`/`·`/ko`)에서 「흔들어 오늘의 운세 뽑기」 를 눌러 뽑기 화면 `/omikuji` 로 간다. 동의한 방문자의 누름은 분석 이벤트 한 건으로 남는다. 영어 첫 화면은 그대로다. 운영 배포는 측정 ID 가 든 판만 나간다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 첫 화면 입구: `apps/web/components/home/omikuji-entry.ts`(`homeOmikujiEntryHref` 실제), `HomeOmikujiEntry.tsx`·`HomeOmikujiEntryLink.tsx`(실제), `HomeDashboard.tsx`(`card_list` 다음 형제 한 줄). TASK-0a 확인 1·2 가 다른 자리를 적었으면 그 자리다.
  - 문구: `apps/web/i18n/ko/` 의 `homeOmikujiEntry.*` 두 키, `apps/web/lib/copy/haeyo.ts` 의 `listKoreanScreenSentences` 출처.
  - 이벤트: `apps/web/lib/analytics/events.ts` 세 표에 `omikuji_entry_click` 한 줄씩. 그 표를 통째로 견주는 엔지니어 소유 시험(`apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts:113` 과 TASK-0a 확인 7 의 `apps/` 목록)에 `omikuji_entry_click` 한 줄을 더한다.
  - 운영 빌드: `apps/web/scripts/release/measurement-id-check.ts`(실제), `apps/web/scripts/release/build.mjs`(설치 전 측정 ID 검사, 빌드 뒤 산출물 검사), `apps/web/scripts/release/run.ts` 의 `REQUIRED_BUILD_ENV` 에 `'GA4_MEASUREMENT_ID'`. TASK-0a 확인 5 가 CSP 파일을 적었으면 그 파일의 GA4 도메인.
  - 필수 게이트 시험 셋(ADR-0055 6절 이름 그대로): `omikuji entry event params are allowlisted`(`apps/web/lib/analytics/__tests__/`), `omikuji entry only on korean home`(`apps/web/components/home/__tests__/`), `release build requires measurement id`(`apps/web/scripts/release/__tests__/` 나 같은 자리의 기존 시험 폴더).
- 명시적 제외 (non-goals): 뽑기·결과·공유 화면과 뽑기 이벤트 다섯의 화면 동작(PRD 3절). 기능 줄 셋·결과 수 줄·`HomeMessages`·`HOME_MESSAGES_KO`·`HOME_MESSAGES_EN`. 영어 문구. 사이트맵·색인. `cf:build`·`pnpm build` 에 측정 ID 검사 걸기. 인수 시험 경로 `test/acceptance/`·`integration_test/acceptance/`(QA 소유). `.github/`(인프라 소유). `ultra.config.json`. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기능 줄 셋의 글자·`href`·순서·Key, `home_view`·`home_card_click` 의 값 셋, 동의 배너와 `trackEvent` 길, 앞 에픽 첫 화면 인수 시험(epic-20261102·epic-20261104), 뽑기 계보 인수 시험, `release:run`·`release:dev`·`release:promote`, CIC-0001 다섯 명령(`pnpm build` 는 측정 ID 없이 green).

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: TASK-0a 확인 기록 `impl/TASK-0a.md`(확인 1~7 과 고른 갈래). TASK-0d 가 쓴 인수 시험 `integration_test/acceptance/ko-omikuji-2026-11/`. S6 배포 환경의 `GA4_MEASUREMENT_ID` 값은 운영자 몫이다(INDEX N절).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 다섯째 명령은 측정 ID 없이 통과한다.
- [ ] V2: `corepack pnpm test integration_test/acceptance/ko-omikuji-2026-11` 에서 TC-ko-omikuji-2026-11-001·002·003·004·005·006·008·009 와 env 시험이 모두 통과하고 실패 0, 건너뜀 0 이다. `corepack pnpm test integration_test/acceptance/epic-20261102 integration_test/acceptance/epic-20261104` 의 실패 이름이 `impl/TASK-0d.md` 에 적힌 epic root 실패 이름 집합 안에 있다(새로 red 인 앞 에픽 시험 0개).
- [ ] V3: 필수 게이트 시험 셋이 있다. `git grep -c "omikuji entry event params are allowlisted" -- apps/web`, `git grep -c "omikuji entry only on korean home" -- apps/web`, `git grep -c "release build requires measurement id" -- apps/web` 가 각각 한 파일에서 1 이다. 세 시험은 V1 둘째 명령 안에서 돈다(PR 본문에 그 출력의 해당 줄을 싣는다).
- [ ] V4: 기존 이벤트를 바꾸지 않았다. `git diff epic/ko-omikuji-2026-11 -- apps/web/lib/analytics/events.ts apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts` 에 지운 줄(`-` 로 시작하는 내용 줄)이 0개다. `HomeCardLink.tsx`·`apps/web/components/home/messages.ts` 는 diff 에 없다(`git diff --stat epic/ko-omikuji-2026-11 -- apps/web/components/home/HomeCardLink.tsx apps/web/components/home/messages.ts` 출력이 비어 있다).
- [ ] V5: 운영 빌드가 측정 ID 없이 멈춘다. `GA4_MEASUREMENT_ID` 가 없는 워커 환경에서 `corepack pnpm --filter @crossfate/web release:build` 가 0 이 아닌 코드로 끝나고, 실패 줄에 변수 이름 `GA4_MEASUREMENT_ID` 가 있으며, 설치(`install`) 출력이 그 줄보다 앞에 없다. 그 출력 첫 다섯 줄을 PR 본문에 싣는다. `REQUIRED_BUILD_ENV` 에 `'GA4_MEASUREMENT_ID'` 가 있다(TC-008 이 본다).
- [ ] V6: 문구 검사에 입구 문구가 든다. `git grep -n "HOME_OMIKUJI_ENTRY_COPY_KO" -- apps/web/lib/copy/haeyo.ts` 가 1줄 이상이고 `git grep -n "homeOmikujiEntry" -- apps/web/i18n/ko` 가 1줄 이상이다. ADR-0019 문체 검사 시험이 V1 둘째 명령 안에서 통과한다.
- [ ] V7: S6 가 배포 전에 도는 검사를 먼저 돈다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 task 가 만들거나 고친 파일의 줄이 0개이고 전체 개수가 이 task 를 시작할 때 epic root 에서 얻은 개수보다 늘지 않는다. `corepack pnpm --filter @crossfate/web cf:build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/.open-next --base-url https://crossfate.app` 의 찾은 것에 `legal_link_missing`·`page_title_duplicate`·`page_description_duplicate` 가 없고 개수가 시작 때 epic root 의 같은 두 명령 결과보다 늘지 않는다. 네 결과를 `impl/TASK-1.md` 에 적는다. `cf:build` 가 필수 환경 값이 없어 멈추면 그 출력 첫 줄을 적고 이 검사는 S6 가 본다.
- [ ] V8: 범위와 서명 준비물. `git diff --stat epic/ko-omikuji-2026-11 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다. PR 본문에 TC-ko-omikuji-2026-11-007(device_manual, `phase: post_deploy`)의 서명 절차를 `context/TASK-0d.md` 3절 원문 그대로 싣는다. 폭 375·1280 에서 `/` 를 찍은 화면(`web_shot.py`)을 PR 에 싣고 두 폭 모두 입구 묶음이 기능 줄 아래에 있으며 가로 스크롤이 없음을 적는다(`references/ui-quality.md` 5절).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`): 앞 에픽들(ADR-0009·ADR-0024)이 이미 두었고 이 증분은 바꾸지 않는다(ADR-0055 2.5, PRD 5절). lite 묶음이라 따로 task 를 두지 않고 V7(검색 정적 검사·법적 링크)과 TC-005·006(이벤트·동의)으로 확인한다.
- 기본 갈래(멈추지 않고 「판정 요약」 에 근거와 함께 적는다):
  - TASK-0a 확인 1 이 채운 주 버튼을 찾았으면 입구를 그 버튼 묶음 다음에 둔다(UXDR-0051 2절, ADR-0055 N절 확인 1).
  - 확인 2 가 `/` 와 `/ko` 가 다른 페이지를 그린다고 적었으면 두 곳에 하나씩 둔다(ADR-0055 N절 확인 2).
  - 확인 5 가 CSP 를 찾고 GA4 도메인이 빠졌으면 `script-src`·`connect-src` 에 ADR-0024 2.1 의 도메인을 더한다(ADR-0055 2.3).
  - 측정 ID 검사를 `build.mjs` 안에 둘지 strip-types 자식 프로세스로 부를지는 워커가 정한다(`context/TASK-1.md` 10절). 검사 자리는 하나다.
  - 워커 환경에 `GA4_MEASUREMENT_ID` 가 이미 있어 V5 를 그대로 볼 수 없으면 그 사실을 적고 `assertReleaseMeasurementId`·`bundleHasMeasurementId` 를 부르는 자리를 PR 본문에 파일·줄로 적는다(ADR-0055 2.3).
  - V5 의 실패 줄에 다른 필수 빌드 값(`NEXT_PUBLIC_SITE_URL` 등) 이름이 함께 있어도 `GA4_MEASUREMENT_ID` 가 있으면 V5 는 선다. 출력을 PR 본문에 그대로 싣는다(ADR-0055 2.3).
  - `ultra.config.json` 에 `web_preview` 가 없어 V8 의 `web_shot.py` 를 돌릴 수 없으면 그 사실을 「판정 요약」 에 적고 화면 대조는 S5 화면 검토에 넘긴다(ADR-0055 2.4).
  - 앞 에픽 QA 소유 인수 시험이 입구 때문에 red 가 되면 고치지 않는다. 실패 이름과 단언을 「판정 요약」 에 적는다. 엔지니어 PR 이 QA 경로를 고치면 `scope_violation` 이다.
- 이 task 는 `release:build` 를 바꾸므로 S6 배포 환경에 측정 ID 가 없으면 운영 반영이 「빌드」 에서 멈춘다. 의도된 동작이다(ADR-0055 3절 Risks 첫 줄).
- 남은 위험: 화면의 시각 품질(여백·글자 크기·포커스 고리)은 인수 시험이 보지 않는다. S5 화면 검토가 시안 PNG 와 나란히 본다.
