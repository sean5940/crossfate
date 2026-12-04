<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-14
last-reviewed: 2026-11-14
status: done
epic-key: epic-20261104
task-id: TASK-23
deps: [TASK-0m, TASK-21]
kind: impl
owner_function: engineer
risk: low
implements: [NFR-epic-20261104-01, UX-epic-20261104-03]
tested-by: [TC-epic-20261104-008, TC-epic-20261104-034]
decided-by: [ADR-0029, UXDR-0022]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-23.md
  - .planning/epics/epic-20261104/context/TASK-21.md
  - .planning/epics/epic-20261104/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-23-d6687c97c46c-r1
---

# TASK-23: 결과 공유 상자의 보조 버튼 「공유」 글자를 gold 에서 gold-soft 로 바꾼다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.1 「결과 공유 상자 보조 버튼 글자색」 문장(2026-11-14 판), UX-epic-20261104-03 default 절 96·97줄, UXDR-0022 N절(원문 사본 `context/TASK-23.md` 2·3절). S5 서명 SGN-epic-20261104-08(TC-epic-20261104-047 fail)이 공유 단추 글자색을 대비 미달로 짚은 것을 고친다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 화면 다음 행동 덩어리의 결과 공유 상자에서 「공유」 버튼 글자가 보조 버튼 면(gold 15% + card) 위에서 6.08:1 로 읽힌다. 초대 링크 상자·궁합 보내기 상자의 보조 버튼과 같은 색이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/components/ShareBar.tsx` 의 `ShareBar`(결과 공유 상자) 「공유」 버튼 클래스 `text-[var(--color-gold)]` 를 `text-[var(--color-gold-soft)]` 로. 면 클래스(`bg-[var(--color-gold)]/15`)·크기·모양은 그대로다. 같은 상자의 다른 글자가 DESIGN.md 합격 짝 밖이면(옅은 면 위 gold 글자, 글자 불투명도) 같은 규칙으로 바꾸고 PR 본문에 적는다. `MatchShareBox` 는 이미 gold-soft 라 고치지 않는다.
- 렌더 스냅숏: 이 변경으로 앞 에픽 렌더 스냅숏(`test/acceptance/**/__golden__/*.html` 등)이 깨지고 그 파일이 Product `pipeline.yaml` 의 `owns.qa.snapshots` glob 에 들면 이 PR 에서 다시 뽑는다(ADR-0054). 그 키에 들지 않는 파일이면 고치지 않고 깨진 파일 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다. 스냅숏이 아닌 인수 시험 본문은 고치지 않는다.
- 명시적 제외 (non-goals): 다음 행동 덩어리 순서·Key·주 버튼 꼴, 공유 동작·이벤트, 궁합 보내기 상자, 결제 미리보기 카드(TASK-22), `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-008(주 버튼 꼴은 「궁합 보러 가기」 하나, 공유 자리는 주 버튼 토큰을 갖지 않는다), TC-029·042(궁합 보내기 상자), 결과 공유 상자의 링크 복사·기본 공유 동작.

## 3. 의존성

- 선행 task: TASK-0m, TASK-21(TC-034 시험 파일)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result -t "TC-epic-20261104-008"` 에서 TC-epic-20261104-008 이 통과한다.
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/prior-acceptance` 에서 TC-epic-20261104-034 가 통과한다(앞 에픽 시험 묶음 실패 0).
- [ ] V4 [static]: `rg -n "bg-\[var\(--color-gold\)\]/15 text-\[var\(--color-gold\)\]" apps/web/components/ShareBar.tsx` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 `apps/web/components/ShareBar.tsx` 줄이 없다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`, `owns.qa.snapshots` 에 드는 스냅숏 파일, 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 버튼 글자색을 클래스 값으로 단언하는 시험은 두지 않는다(디자인 상수 단언). 실제 대비는 S5 의 TC-epic-20261104-047 이 「측정 범위 확인」 ① 로 잰다. 화면 batch 를 끝낼 때 결과 화면을 375·1280 폭으로 찍어 PR 본문에 붙이고, 개발 서버에서 `apps/web/scripts/qa/contrast-audit.ts` 를 돌릴 수 있으면 결과 화면 결과를 함께 적는다.
- 남은 위험: TASK-1 PR #520 이 같은 파일을 고쳤다면 base 충돌이 난다. 하네스 base 충돌 되돌림 경로가 다룬다.

### S5 되돌림 3회차 (2026-11-15)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-047 (SGN-epic-20261104-09)
고칠 것: 실패 TC TC-epic-20261104-047 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 778ca245cd21
