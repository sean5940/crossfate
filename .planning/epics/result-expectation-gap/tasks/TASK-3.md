<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-3
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-result-expectation-gap-004, REQ-result-expectation-gap-005, REQ-result-expectation-gap-016, UX-result-expectation-gap-02]
tested-by: [TC-result-expectation-gap-004, TC-result-expectation-gap-005, TC-result-expectation-gap-023]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-3-621dfbb160a8
---

# TASK-3: 접힌 구획 목록과 불러오는 중 표시를 클라이언트 컴포넌트로 짓고 결과 화면 새 문구를 문구 파일에 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0016 2절 접힘 구현·불러오는 중·문구, UXDR-0015, brief.md 5.1 loading·5.2(UX-result-expectation-gap-02). REQ-result-expectation-gap-004(고른 구획만 펼침), 005(오프라인 펼침), 016(불러오는 중에 유형 이름 없음).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구획 제목을 누르면 그 구획만 서버 요청 없이 펼치고 다시 누르면 접힌다. 결과를 기다리는 동안 유형 이름·그림 없이 불러오는 중 표시만 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/result-layout/FoldedSectionList.tsx`: 구획마다 `button[aria-expanded][aria-controls]`(높이 48px 이상, 오른쪽 장식 화살표)과 `div[id][hidden]` 본문. 펼침은 `useState` 만이고 `fetch`·라우터·서버 액션을 부르지 않는다. 처음은 모두 접힘이고 기억하지 않는다. 초점은 누른 제목 버튼에 둔다. 구획 사이는 가는 줄.
  - `ResultLoadingIndicator.tsx` 와 `apps/web/app/[locale]/result/[id]/loading.tsx`: 진행 표시와 `loading` 문구가 `role="status"`, 그 아래 회색 자리표시(운세 요약 칸·유료 안내 칸·구획 줄 셋)뿐이다. `loading.tsx` 는 인자 없이 `<ResultLoadingIndicator />` 만 그리고 로캘은 `useParams()` 로 읽는다. 지금 `loading.tsx` 가 유형 이름·그림을 담으면 걷는다.
  - `messages.ts` 의 `RESULT_LAYOUT_MESSAGES_KO`·`_EN` 값(`context/TASK-0a.md` 2.1 6절 주석)과 `getResultLayoutMessages`. 문구는 기존 문구 파일(`apps/web/i18n/<locale>/ui.json` 이나 TASK-0a 대응표가 정한 파일)에 키 `resultLayout.*` 로 두고 getter 가 읽는다. ko·en 은 값이 있고 한쪽 값으로 대신 채우지 않는다. 켠 다른 로캘의 값은 INDEX N절 상류 확인 요청 2 의 답을 따른다.
  - 모든 요소에 `resultUxKey` 로 만든 `data-ux-key` 를 단다. 디자인 값은 UXDR-0015 와 `~/.ai-config/references/ui-quality.md` 1절(포커스 표시, 대상 크기, 동작 줄이기)을 따른다.
- 명시적 제외 (non-goals): 결과 페이지 조립과 접힌 구획에 넣을 본문 만들기(TASK-5), 반응 항목(TASK-4).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 페이지 지금 렌더(이 task 는 페이지에 끼우지 않는다), 다른 페이지가 쓰는 `ui.json` 키.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(TC-023 이 TASK-1 의 결과 읽기 픽스처를 쓴다. N절 2026-11-01 대화 세션 줄)
- 외부 자원·결정: 켠 로캘이 ko·en 밖에도 있으면 그 로캘 문구 값을 어떻게 둘지(INDEX N절 상류 확인 요청 2). 답 전에는 ko·en 값만 두고 다른 로캘은 기존 로캘 대체 규칙 그대로 두며 PR 본문에 적는다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-004·005·023 이 통과한다.
- [ ] V2 [static]: `rg -n "fetch\(|useRouter|router\.|'use server'" apps/web/components/result-layout/FoldedSectionList.tsx` 결과가 0줄이다. `loading.tsx` 의 import 가 `ResultLoadingIndicator` 하나다.
- [ ] V3 [static]: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 더하거나 고친 파일의 위반이 0이다. 375px·1280px 폭, 키보드만(Tab·Enter·Space), 동작 줄이기에서 접힘 목록과 불러오는 중 표시를 띄워 본 결과(가로 넘침 없음, 포커스 늘 보임)를 PR 본문에 적는다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 선행에 TASK-1 을 더했다(2026-11-01 대화 세션). TC-023 이 TASK-1 의 결과 읽기 픽스처를 쓰므로 TASK-1 이 epic root 에 머지된 뒤 draft PR #275 브랜치를 epic root 위로 다시 올리고 TC-023 을 다시 돌린다. 사람에게 물을 판단은 없다. 화면 확인(375·1280 폭, 키보드, 동작 줄이기)과 `ui_lint.py` 는 V3 대로 워커가 직접 하고 결과를 PR 본문에 적은 뒤 draft 를 푼다.

### V3 화면 확인 길 (2026-11-02 대화 세션)

- 두 번째 막힘(`review_block`)은 V3 의 `ui_lint.py` 와 화면 확인이 미실행이라서였다. 워커 권한이 그 둘을 막았었다. 이제 crossfate `ultra.config.json` allowlist 에 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py` 와 `python3 ~/.ai-config/scripts/ultra/web_shot.py`(개발 서버를 띄워 375·1280·다크를 찍고 넘침·스크롤·콘솔을 잰다)가 열려 있다.
- `ui_lint.py apps/web` 은 반드시 돌리고 결과 줄을 PR 확인 표에 옮긴다.
- 접힘 목록은 TASK-5 가 결과 페이지에 끼우기 전에는 그려지는 경로가 없다. 그래서 이 task 의 실화면 확인은 `loading.tsx` 경로만 한다: `web_shot.py --out .shots/TASK-3 /ko/result/<아무 아이디>` 로 찍고 그 줄을 적는다(불러오는 중 표시가 지나가 404 화면이 찍혀도 가로 넘침·콘솔 값은 적는다).
- 접힘 목록의 375·1280·키보드·동작 줄이기 실화면 확인은 TASK-5 PR 로 옮긴다(TASK-5 N절에 같은 줄을 적었다). 이 task PR 에는 그 사실과 클래스로 본 정적 확인(`min-h-12`·`focus-visible`·`motion-reduce`)을 함께 적는다. 이것이 V3 를 이 task 와 TASK-5 로 나눈 결정이다.
- PR #281 브랜치를 epic root(`bad3fa8` 이후) 위로 올린 뒤 위를 하고 draft 를 푼다.

### blocked 사유 (2026-11-01)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-023 이 TASK-3 선행에 없는 TASK-1 의 결과 읽기 픽스처에 걸려 red 다. 화면 확인과 `ui_lint.py` 도 미확인이라 draft PR(#275)로 두고 사람 판단을 기다린다. · 세션 8b3efe4f-5dc6-4bc1-bace-5c1787202109 · 기록: ultra_run_one (2026-11-01)

### blocked 사유 (2026-11-01)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #281 · head c7146c8 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "fa24d027cb70d0f6a5837cbebd62c021940c87ae300dab41da77d85a8344ac06", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "low", "runtime": "claude", "slots": ["review/build/s1", "refute/build/31c9d8fcc21b"], "survivors": ["TASK-result-expectation-gap-3|build-en… · 검증: sdlc_task_verify (2026-11-01)
