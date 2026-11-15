<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-3
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261104-033, REQ-epic-20261104-034, REQ-epic-20261104-035, UX-epic-20261104-01, UX-epic-20261104-08]
tested-by: [TC-epic-20261104-036, TC-epic-20261104-037]
decided-by: [ADR-0029, UXDR-0022]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-3.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-3-820ef37def1b-r1
---

# TASK-3: 유형 그림 32장을 파스텔 토큰 색만 쓰는 SVG 로 바꿔 해시 표와 반입 스크립트를 맞추고 결과·궁합 공유 이미지와 홈 카드가 파스텔 토큰에서만 색을 가져오게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.10(토큰·유형 그림·공유 이미지), UXDR-0022, 화면 명세 UX-epic-20261104-01(홈 카드)·08(유형 해설 그림)(원문 사본 `context/TASK-3.md` 2~4절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 화면·궁합 카드·유형 해설·공유 이미지가 같은 파스텔 유형 그림 SVG 를 쓴다. 공유 이미지와 홈 카드의 색이 `PASTEL_TOKENS` 한 곳에서 온다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/design/{pastel-tokens,type-emblems}.ts`(`pastelTokenValues`·`cssThemeTokens`·`typeEmblemPath`·`svgPaintColors`·`TYPE_EMBLEM_MANIFEST_PATH` 몸체), 그림 SVG 32장(지금 그림 자리 `apps/web/public/types/` 아래, 이름은 지금 유형 그림 이름 대응을 따른다), `type-emblems.sha256.json`, `scripts/import-type-art.mjs` 와 그 해시 파일.
  - 그림을 그리는 공용 자리: `apps/web/components/TypeArt.tsx`, `apps/web/lib/typeArt.ts`, `apps/web/server/result-view/result-reading.ts` 의 유형 그림 주소 한 줄(`imageSrc`). 결과·궁합 페이지 파일(`result/[id]/page.tsx`·`match/[id]/page.tsx`)은 고치지 않는다(TASK-5 와 같은 파일을 고치지 않게 공용 자리에서만 바꾼다).
  - 공유 이미지 `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`·`apps/web/app/[locale]/match/[id]/opengraph-image.tsx`, 시험 도움 `apps/web/test-support/epic-20261104/screens.ts` 의 `fetchOgImageForTest`.
  - 홈 카드 `apps/web/components/home/{HomeCardLink,HomeDashboard}.tsx` 의 색과 홈 페이지 `apps/web/app/[locale]/page.tsx` 의 영문 대문자 라벨 `CROSSFATE`(copy-review H2 행, 「교차운세」 로고 글자로 바꾸거나 뺀다).
  - 같은 PR 에서 고칠 비인수 시험: 그림 경로·확장자·공유 이미지를 단언하는 `apps/web/**/__tests__` 의 시험.
- SVG 규칙: 채움·선·그라데이션 정지 색은 `PASTEL_TOKENS` 값만 쓴다. `opacity`·`filter`·`mask`·외부 참조(`href` 로 다른 파일)를 쓰지 않는다(ADR-0029 3절 Risks, satori 가 그린다). 남색 원·별·달 장식을 두지 않고 바탕은 ink 면에 peach·lilac 빛이다(UXDR-0022 부연, TC-038).
- 명시적 제외 (non-goals): 문구(TASK-4), 결과·궁합 화면 순서(TASK-5), 전역 CSS 테마 값 바꾸기(파스텔 토큰 PR #363 값이 정본이고 `PASTEL_TOKENS` 를 그에 맞춘다. 다르면 이 task 를 blocked 로 두고 사유에 두 값을 적는다), `package.json`, 인수 시험 경로.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 공유 이미지 크기 1200×630·응답 꼴, 유형 해설 페이지 렌더, 그림이 없을 때의 지금 대체 문양 동작(`TypeArt`).

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: 32장 그림 자체. 워커가 SVG 를 그린다. 32장이 다 서지 않으면 PR 을 draft 로 두고 needs_human 으로 끝낸다(ADR-0030 배포 전 확인 7, 그림만 따로 내지 않는다).

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task3-pastel` 에서 TC-epic-20261104-036·037 이 통과한다(32장 SVG 색이 토큰 안이고 해시 표와 같다, 공유 이미지 1200×630·색 리터럴 0·토큰과 그림 import).
- [ ] V3 [static]: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 `components/home/`·`app/[locale]/result/[id]/opengraph-image.tsx`·`app/[locale]/match/[id]/opengraph-image.tsx` 로 시작하는 `raw_color`·`ai_tell_hex` 줄이 0개다(TC-epic-20261104-039 를 S5 서명 전에 미리 돌린 것. 출력 해당 줄을 PR 본문에 붙인다).
- [ ] V4 [static]: `rg -c "<filter|<mask|opacity=|xlink:href|href=\"http" apps/web/public/types --glob '*.svg'` 가 0건이고, `rg -n "CROSSFATE" apps/web/app/\[locale\]/page.tsx` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`·`scripts/import-type-art.mjs` 와 그 해시 파일, 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- device_manual TC-epic-20261104-038(공유 이미지 그림 눈 확인)·039(홈 카드 `ui_lint`)는 S5 에서 사람이 서명한다. V3 은 039 와 같은 명령을 이 PR 에서 먼저 돌린다.
- `PASTEL_TOKENS` 값은 TASK-0a 가 ADR 값으로 둔다. 전역 CSS 의 같은 이름 테마 변수가 다르면 ADR(DESIGN.md) 과 Source 가 어긋난 것이라 이 task 가 한쪽을 고르지 않는다.
- 남은 위험: SVG 를 satori 가 그리지 못하는 요소가 남으면 공유 이미지에 그림이 빠진다. TC-037 은 응답 크기만 보고 그림은 TC-038 사람 확인이 본다.

### blocked 사유 (2026-11-13)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 전역 CSS 테마 변수가 PASTEL_TOKENS 와 다름(epic root f95eac4d 의 globals.css 는 옛 어두운 값 ink #0d0f16·gold #d8b26a 등, PR #363 design/pastel-tokens 는 열린 채 미머지라 ink #fbf7f2·gold #b4475f 가 epic root 에 없음). task 2절 지시대 · 세션 416aabe2-06ae-49b3-88d4-ec18c72f8b41 · 기록: ultra_run_one (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 멈춘 이유: 구현은 끝났고 앞 에픽 골든 HTML 열 개(QA 소유)의 그림 주소만 새로 뽑으면 되는 정지다 · 세션 5f017d99-9810-4a18-b439-7110385ddc81 · 기록: ultra_run_one (2026-11-13)

### 시험 수정 요청 (2026-11-13)

QA 시험 수정 task TASK-9 를 만들었다. 대상: `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`, `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html`, `test/acceptance/fortune-calendar/__golden__`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`. 그 PR 은 이 task PR 가지 `feat/epic-20261104-TASK-3-r2` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### 시험 수정 머지 (2026-11-13, TASK-9)

QA 시험 수정 task TASK-9 PR #486 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### S5 되돌림 1회차 (2026-11-14)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-003 (SGN-epic-20261104-01), S5 기기 서명 fail: TC-epic-20261104-034 (SGN-epic-20261104-02), S5 기기 서명 fail: TC-epic-20261104-038 (SGN-epic-20261104-03)
고칠 것: 실패 TC TC-epic-20261104-003, TC-epic-20261104-034, TC-epic-20261104-038 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 c3ec5421f1c2

### blocked 사유 (2026-11-14)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #510 · head 2f835c0 · tests: {"red": ["TC-epic-20261104-036"]} · {"assigned": ["TC-epic-20261104-036", "TC-epic-20261104-037"], "counts": {"TC-epic-20261104-030": {"run": 4, "skipped": 0}, "TC-epic-20261104-031": {"run": 1, "skipped": 0}, "TC-epic-20261104-036": {"run": 6, "skipped": 0}, "TC-epic-20261104-037": {"run": 2, "skipped": 0}, "TC-epic-20261104-043": {"run": 3, "skipped": 0}, "TC-epic-20261104-044": {"run": 3, "skipped": 0}, "TC-epic-20261104-045": {"… · 검증: sdlc_task_verify (2026-11-14)
