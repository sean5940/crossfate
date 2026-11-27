<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261116-i4
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i4-001, REQ-epic-20261116-i4-002, REQ-epic-20261116-i4-006, UX-epic-20261116-i4-01, UX-epic-20261116-i4-02]
tested-by: [TC-epic-20261116-i4-002, TC-epic-20261116-i4-006, TC-epic-20261116-i4-008, TC-epic-20261116-i4-009]
decided-by: [ADR-0053, UXDR-0049]
input-docs:
  - .planning/epics/epic-20261116-i4/brief.md
  - .planning/epics/epic-20261116-i4/context/TASK-2.md
  - .planning/epics/epic-20261116-i4/context/TASK-0a.md
  - .planning/epics/epic-20261116-i4/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 나눌 수 없는 대유형 결과가 다섯 절 유형 페이지 문장을 따르고 shared_sentences 묶음으로 감싸게 하며, 한국어 유형 페이지 다섯 절의 겹친 문장을 TYPE_PAGE_FIXES 에 새로 쓴다

## 1. 목적

두 가지 일이다. (가) 결과 화면: 나눌 수 없는 대유형 결과의 공용 문장이 대응 절의 `typePageSentences` 를 따르고(`followTypePageSentences`) 그 줄을 모양 없는 묶음 `ux.epic_20261116_i4.02.shared_sentences` 로 감싼다(ADR-0053 2.2, UXDR-0049). (나) 한국어 문장: TASK-0a 가 기록한 한국어 고칠 위치(`impl/type-page-fix-targets.json` 의 `ko`)마다 새 문장을 `TYPE_PAGE_FIXES` 한국어 기록에 쓴다(ADR-0053 2.1). 영어 문장은 TASK-3 이 쓴다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i4-001(한국어 쪽), REQ-epic-20261116-i4-002(결과·Key·메타 유지), REQ-epic-20261116-i4-006(이벤트 유지). UX-epic-20261116-i4-01(한국어 유형 페이지 다섯 절), UX-epic-20261116-i4-02(결과 묶음).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 유형 페이지 32장에서 다른 유형·다른 절과 같은 문장이 사라진다. 「구름을 딛는 매」·「새벽의 제비」 의 성격·애정·직업·재물 절이 서로 다른 글이다. 나눌 수 없는 대유형 결과는 같은 유형 페이지와 같은 글을 보인다. 화면 모양·Key·메타·이벤트는 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 자리는 `context/TASK-2.md` 2절과 TASK-0a 확인 2·10 이다.
  - (가) 결과 화면:
    - `apps/web/server/result-view/follow-type-page.ts`: `followTypePageSentences` 실제(TASK-0a 스텁을 바꾼다). `RESULT_SECTION_TYPE_PAGE_SECTION` 은 TASK-0a 값 그대로다.
    - 결과 조립: `apps/web/server/result-view/subtype-reading.ts` 의 나눌 수 없는 대유형 두 절 따름(26~41행)을 `followTypePageSentences` 호출로 바꾼다.
    - `apps/web/components/result-layout/shared-sentences.tsx`: `sharedSentenceRuns` 실제(스텁을 바꾼다). 결과 구획 본문 컴포넌트 `apps/web/components/result-layout/SectionSentences.tsx` 가 구간마다 `<div data-ux-key={SHARED_SENTENCES_UX_KEY} className="contents">` 로 감싼다. 안 줄은 `section_sentence` Key 그대로다.
    - 스텁을 무는 `apps/web/test-support/__tests__/adr-0053-exports.test.ts` 의 두 스텁 시험(「followTypePageSentences 스텁은 받은 읽기를 그대로 돌려준다」·「sharedSentenceRuns 스텁은 빈 목록이다」)을 실제 동작 시험으로 바꾼다.
    - 회귀 견줌 넓히기: `apps/web/test-support/subtype-regression.ts` 의 `diffUndivided`(필요하면 `diffOutsideSubtype`)가 `RESULT_SECTION_TYPE_PAGE_SECTION` 구획 다섯에서 `TYPE_PAGE_FIXES` 위치만 새 글로 보게 넓힌다(ADR-0053 2.3·6절 주석, `impl/TASK-0a.md` 미결 사안 1). 그 단위 시험(`apps/web/test-support/__tests__/subtype-regression.test.ts`)에 거짓 통과 시험을 더한다.
  - (나) 한국어 문장: `packages/narrate/src/subtypes/type-page-fixes-ko.ts`(파일이 너무 커지면 같은 폴더에 절별 파일 `type-page-fixes-ko-<절>.ts` 를 두고 이 파일이 합친다). 한국어 문체 검사 입력 `apps/web/server/results/korean-sentences.ts` 에 `TYPE_PAGE_FIXES.ko` 를 넣는다.
  - 비인수 단위 시험(CIC-0001 에서 돈다): `type page fixes match overlaps (ko)`, `type page sentences do not overlap (ko)`(그 로캘의 `page`·`subtype` 겹침 0), `undivided results follow type page sentences`, `shared sentence runs wrap only type sentences`, 한국어 새 문장 문체 시험(`findStyleViolations` 위반 0, 해요체, 「반드시」·「틀림없이」·「확실히」 0개). 앞 증분 i2 의 로캘별 게이트 이름 선례를 따른다.
  - 렌더 스냅숏: 결과 화면에 묶음 요소가 들어 앞 에픽 렌더 스냅숏이 깨지면 Product `pipeline.yaml` `owns.qa.snapshots` 에 드는 스냅숏만 이 PR 에서 다시 뽑는다(ADR-0054). 스냅숏이 아닌 시험 코드가 옛 문장·옛 HTML 을 글자로 단언해 깨지면 고치지 않고 `BLOCK_REASON=needs_test_fix` 로 멈춘다.
- 명시적 제외 (non-goals): 영어 문장 `type-page-fixes-en.ts` 와 영어·합친 게이트(TASK-3). 유형 페이지 라우트와 `typePageBaseSentences`(TASK-0a 가 넓혔다). 원천 데이터(`domainCopy` 팩, `sharedTypeSentences`). 나눌 수 있는 대유형 결과·궁합·`{ subtypeSentences: false }` 읽기·유료 열람 스냅숏 경로. 이벤트 코드. `.github/`. 인수 시험(QA 소유)과 목록 파일 `acceptance-diff.md`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 화면 모양·구획 순서·접힘, 반응 항목 키·개수·순서, 나눌 수 있는 대유형 결과의 모든 문장, 유형 페이지 메타·Key, 공유 그림 바이트, 여섯 이벤트, B 에서 겹치지 않던 유형 페이지 문장과 겹침 묶음의 첫 위치.

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 의 다섯 절 원천·고칠 위치 기록·스텁과 TASK-0d 의 인수 테스트가 epic root 에 있다).
- 외부 자원·결정: ADR-0053 2.1·2.2·2.3·6절(S3 재개 판), UXDR-0049(사본 `context/TASK-2.md`, `context/TASK-0a.md` 3절). TASK-0a 확인 1·2·3·10(`impl/TASK-0a.md`: 한국어 고칠 위치 1050, 대응표 값, 반응 항목 0, 구획 본문 컴포넌트 자리).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. `git diff --stat epic/epic-20261116-i4 -- test/acceptance integration_test/acceptance .github packages/narrate/src/subtypes/type-page-fixes-en.ts` 출력이 비어 있다(스냅숏을 다시 뽑았으면 그 경로만 나온다).
- [ ] V2: 한국어 겹침이 없다. `corepack pnpm test packages/narrate/src/subtypes apps/web/server/results` 에서 `type page fixes match overlaps (ko)`·`type page sentences do not overlap (ko)`·한국어 새 문장 문체 시험이 통과한다. TC-epic-20261116-i4-009 가 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i4/four-pages.test.ts`).
- [ ] V3: 결과 묶음이 선다. `corepack pnpm test apps/web/server/result-view apps/web/components/result-layout apps/web/test-support/__tests__ packages/narrate/src/subtypes` 에서 `undivided results follow type page sentences`·`shared sentence runs wrap only type sentences` 와 `diffUndivided` 대응표 구획 시험이 통과한다. `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 가운데 이 task 가 바꾼 파일(`git diff --name-only epic/epic-20261116-i4`)의 줄이 0개다(PR 본문에 대조를 적는다).
- [ ] V4: 지켜야 할 것이 그대로다. TC-epic-20261116-i4-002·006·008 이 통과한다(`corepack pnpm test test/acceptance/epic-20261116-i4/regression.test.ts test/acceptance/epic-20261116-i4/events.test.tsx test/acceptance/epic-20261116-i4/kept-sentences.test.ts`). `corepack pnpm test apps/web/server/results` 가 통과한다. `selection-base.json` 을 다시 뽑았으면 차이가 `TYPE_PAGE_FIXES` 한국어 위치 안뿐임을 PR 본문에 적는다.
- [ ] V5: 새 인수 시험 실패가 없다. `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i4/**'` 의 실패 이름이 모두 `integration_test/acceptance/epic-20261116-i4/baseline-red.json` 의 `failures` 안에 있다. 밖의 실패가 이 task 의 글·묶음 변경으로 옛 문장·옛 HTML 을 단언해서 났으면 `BLOCK_REASON=needs_test_fix` 로 멈추고 그 시험 이름을 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`(결과 화면 모양은 바꾸지 않는다. 묶음은 `contents` 라 상자를 만들지 않는다)
- 순서: (가) 를 먼저 한 batch 로 끝내 커밋한다. 회귀 견줌 넓히기는 결과 따름과 같은 batch 에 둔다. 따로 두면 그 사이 `--check-all` 이 red 다. 이어 한국어 문장을 절 단위 batch(성격 → 애정 → 직업 → 재물 → 흐름)로 쓰고 batch 마다 커밋한다. 마지막에 게이트 시험을 켠다. 세션 안에 못 끝내면 끝난 절까지 커밋하고 남은 절과 위치 수를 PR 본문에 적어 이어받게 둔다.
- 문장 양: 고칠 위치는 영역마다 쪽이 둘뿐이라 많다. TASK-0a 확인 1 이 한국어 1050 위치(절마다 210, 모두 (가) 위치)로 셌다. 위치 목록은 `impl/type-page-fix-targets.json` 의 `ko` 다. 한 쪽 문장 7개를 유형 16개가 함께 쓰므로 유형마다 그 유형 이름·장면(`typeNames('ko')[typeKey]` 의 `name`·`blurb`·`scene`)과 다른 네 축 쪽에서 뜻을 끌어와 같은 절 뜻을 잇는다. 한 묶음 안 새 문장끼리도 정규화가 같으면 안 된다.
- 문장 규칙(ADR-0053 2.1): 해요체, 고치는 자리 문장과 비슷한 길이, 단정 낱말과 건강·돈·관계 결과 약속 금지, 다른 어느 문장(유형 페이지 문장·세부형 문장)과도 정규화가 같지 않음. 값을 지어 맞추려고 게이트를 고치지 않는다.
- 반응 항목: TASK-0a 확인 3 이 0 이었다. 나눌 수 없는 대유형 결과의 반응 항목 글은 바뀌지 않는다.
- 남은 위험: 문장 양이 앞 두 증분을 시간 상자에서 멈추게 했다. 문장의 뜻과 말맛은 시험이 못 본다. 배포 전 운영자가 미리보기에서 읽는다(ADR-0053 2.6 운영자 몫).
