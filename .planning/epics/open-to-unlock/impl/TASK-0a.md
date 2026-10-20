<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-21
last-reviewed: 2026-10-21
status: draft
epic-key: open-to-unlock
task-id: TASK-0a
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0003 6절에 새로 든 지금 판 본문 시험 도우미 둘을 스텁으로 더하고 「이전 판」 접힘·약관 파일의 Source 대응을 적는다

## 판정 요약

- 만드는 것: `apps/web/components/open-step/refund-policy-page.tsx` 끝에 export 둘을 더한다. `PREVIOUS_VERSIONS_UX_KEY`(값 `ux.open_to_unlock.03.previous_versions`)와 빈 문자열을 돌려주는 스텁 `currentVersionBodyText(root: ParentNode): string`. 기존 줄은 지우지 않고 다른 파일은 고치지 않는다. 이 문서의 4절 뒤에 V5 Source 대응표(원격 epic root 끝 `f4fbd22` 에서 다시 확인한 값)를 함께 둔다.
- 지금 판정할 것: 약관 본문 `apps/web/i18n/legal/KR.ko.json` 의 지금 판 본문 두 줄(`:37` 이용약관 「유료 콘텐츠」 안의 "결제가 끝나면 계약 내용 화면이 나옵니다 …", `:630` 환불 정책 「환불 방법」 안의 "거래번호는 결제가 끝나면 나오는 계약 내용 화면에 있습니다")이 "결제가 끝나" 검색에는 걸리지만 다섯 문장이 아니고 열림·제공 시작·청약철회 기준을 말하지도 않는다. 권고는 그대로 둔다. 다만 `:37` 은 고친 네 자리와 같은 조항의 다른 문장이고 `:630` 은 고친 네 자리 밖의 다른 조항이라 ADR-0003 리스크 표 첫 줄이 정한 대로 "디자이너 질문으로 돌림" 처리해 아래 미결 사안 표에 올린다. 이 task 는 두 줄을 고치지 않는다. task V·brief·청사진과 다르게 가기로 한 결정은 없다.
- 남은 위험: (1) 스텁이 빈 문자열이라 TASK-7 이 몸체를 채우기 전에는 `currentVersionBodyText` 를 쓰는 지금 판 본문 TC 가 assertion 으로 실패하는 것이 정상이다(N절 의도). (2) 기존 약관 테스트 `apps/web/lib/__tests__/legalPageRefundSection.test.ts` 가 TASK-7 에서 깨진다(`:54` 옛 문장 기대, `:79` 가 이용약관뿐 아니라 개인정보처리방침에도 `ux.open_to_unlock.03` 부재를 기대하는데 「이전 판」 접힘 Key 가 공용 `PreviousVersions` 에 달리면 개인정보처리방침 HTML 에도 나온다). 이 task 에서는 깨지지 않는다. (3) 기존 조항에 "168시간" 구절이 없어 `refundWindowPhrase` 가 갈 자리가 없다(4절 뒤 대응표 둘째 표). TASK-7 이 처리한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `KR.ko.json:37`(이용약관 지금 판 「유료 콘텐츠」, 고친 네 자리와 같은 조항의 다른 문장)과 `:630`(환불 정책 지금 판 「환불 방법」)의 "결제가 끝나면 … 계약 내용 화면" 문장을 UXDR-0004 의 Hold 대로 그대로 두어도 되는지 | 디자이너(UXDR-0004 소유. 질문 위치는 이 문서 판정 요약과 PR 본문 대응표, 답은 TASK-7 이 따른다) | "두 줄은 결제 완료 뒤 계약 내용 화면을 가리키는 말이라 열어보기 기준 문장이 아니다. 그대로 둔다"는 확인 한 줄. 고치라는 답이면 UXDR-0004 에 문장 자리를 더한 뒤 TASK-7 범위에 반영 |

## 1. 가정·전제

- A1: 새 export 둘의 이름·인자·반환 꼴은 `context/TASK-0a.md` 3.3 의 `PREVIOUS_VERSIONS_UX_KEY = 'ux.open_to_unlock.03.previous_versions'`, `currentVersionBodyText(root: ParentNode): string` 그대로다. 상수에 `: string` 타입 주석을 붙이지 않는다(시그니처가 리터럴 값 상수다. 같은 파일의 `REFUND_POLICY_SLUG: string` 꼴과 다르다). 따옴표는 파일의 기존 꼴(큰따옴표)을 따른다. 값 글자는 같다.
- A2: `ParentNode` 는 DOM 라이브러리 타입이다. `apps/web/tsconfig.json` 4행 `"lib": ["dom", "dom.iterable", "esnext"]` 에 `dom` 이 있어 `import` 없이 받는다. 이 파일을 포함하는 tsc 프로젝트는 루트 `tsconfig.json` references 중 `./apps/web` 하나뿐이다(`packages/*` 는 이 파일을 가져오지 않는다). 따라서 task 3절의 blocked 사유(앱 tsconfig 가 `ParentNode` 를 못 받음)에 해당하지 않는다.
- A3: 스텁 몸체는 `return ""` 한 줄이다. 인자 `root` 를 읽지 않으므로 `@typescript-eslint/no-unused-vars` 경고가 새로 생긴다. 린트 통과에는 지장이 없지만(`--max-warnings` 없음. 기존 경고 2 유지가 기준이다) 새 경고를 더하지 않으려고 함수 바로 위에 `eslint-disable-next-line @typescript-eslint/no-unused-vars -- 사유` 한 줄을 둔다. 같은 방식이 `legal-clause-messages.ts` 1행에 이미 있다. 이 줄은 주석이라 V4 의 "더한 줄은 두 export 와 그 주석·import 뿐"에 든다.
- A4: 이 파일 머리 주석(7행)이 "열어보기 모듈(`./ux-key`·`./messages` 등)을 가져오지 않는다"고 약속한다(약관 배포 가지에 따로 옮겨질 수 있어서). 새 export 둘은 import 를 더하지 않으므로 이 약속을 지킨다.
- A5: 컨테이너 대안 검토는 해당 없음이다. 이 task 는 새 화면·뷰를 띄우지 않고 렌더를 바꾸지 않는다(task 2절 명시적 제외).
- A6: 이 문서의 대조 기준은 원격 epic root 끝이다. 이 worktree HEAD `f4fbd22ebc92` 와 `origin/epic/open-to-unlock` 이 같은 커밋이다(`.git/refs/heads/feat/open-to-unlock-TASK-0a-r3` 와 `.git/refs/remotes/origin/epic/open-to-unlock` 파일을 읽어 확인). 이 세션의 Bash 는 git 명령이 막혀 `git rev-parse` 대신 refs 파일을 읽었다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/open-step/refund-policy-page.tsx` | 수정 | 파일 끝에 `PREVIOUS_VERSIONS_UX_KEY` 와 `currentVersionBodyText` 스텁을 더한다. 기존 47줄은 그대로 둔다. 파일이 실재함은 Read 로 확인했다(`REFUND_POLICY_SLUG`·`TERMS_SLUG`·`withI18nProvider`·`refundPolicyPageElement`·`termsPageElement` 5개 export, 새 심볼은 없음). qmd codebase lex 질의는 0건이어서(인덱스가 이 worktree 경로를 못 보는 것으로 보인다) Grep 과 Read 로 찾았다 | read |

**손대지 말 것**(실재를 Read 나 Grep 으로 확인한 경로):

- `apps/web/components/PreviousVersions.tsx`: 「이전 판」 접힘을 그리는 기존 파일. `<details>` 10행, `<summary>` 11행. Key 달기는 TASK-7.
- `apps/web/app/[locale]/legal/[slug]/page.tsx`: 약관 라우트. 91행에서 `PreviousVersions` 를 쓴다. 고치지 않는다.
- `apps/web/i18n/legal/*.json`(`KR.ko.json` 외 11개 본문과 `open-step-terms.json`), `apps/web/lib/legal.ts`: 지난 판 글과 문서를 읽는 곳. 고치지 않는다.
- `apps/web/components/open-step/{legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`: 약관 파일. 이 task 에서 고치지 않는다.
- `apps/web/lib/__tests__/legalPageRefundSection.test.ts` 와 인수 테스트(`test/acceptance/**`, `integration_test/acceptance/**`): 테스트 파일은 더하지도 고치지도 않는다.
- `apps/web/messages/`, `package.json` 의존성, 마이그레이션: 건드리지 않는다.
- 기존 export 다섯과 그 몸체. 호출하는 곳은 `test/acceptance/open-to-unlock/{terms-page,refund-policy-page}.test.tsx`, `apps/web/components/open-step/__tests__/premium-screens.test.ts`·`premium-screens.tsx`, `apps/web/components/premium/__tests__/checkout-initial-phase.test.ts` 다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 지금 판 본문 시험 도우미 둘을 스텁으로 더함 | `apps/web/components/open-step/refund-policy-page.tsx`(더한 줄 약 15, 지운 줄 0) | V1 의 `rg` 두 줄과 값·꼴 표, V2 의 다섯 명령, V3 의 인수 TC 표(base 대 이 PR), V4 의 diff 검사, V5 대응표. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 가 아니다(상수 하나와 상수 반환 스텁이다). 그래서 새 테스트 파일은 없다 |

batch 가 하나인 까닭: 책임이 "새 심볼 둘의 자리 고정" 하나이고 파일 1개에 더한 줄이 약 15라 5개·200줄 상한 안이다. 위젯 신설과 화면 배치를 나누는 경우도 아니다(렌더 변화 0).

추가할 코드(권고 꼴. 파일 끝 47행 뒤에 빈 줄 하나를 두고 이어 붙인다):

```tsx
/** 두 페이지 아래 기존 「이전 판」 접힘 컨테이너의 data-ux-key 값이다 (ADR-0003 6절). 접힘에 이 Key 를 다는 일은 약관 task 가 한다. */
export const PREVIOUS_VERSIONS_UX_KEY = "ux.open_to_unlock.03.previous_versions";

/**
 * 시험 도우미다 (ADR-0003 6절). 지금은 스텁이라 root 를 읽지 않고 빈 문자열을 돌려준다. throw 하지 않는다.
 * 약관 task 가 몸체를 채운다: root 를 깊은 복제한 뒤 PREVIOUS_VERSIONS_UX_KEY 요소와 그 안을 떼고 남은 textContent 를 낸다.
 * 그 요소가 없으면 root 의 textContent 전체를 낸다. root 를 바꾸지 않는다.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁이라 root 를 아직 읽지 않는다. 약관 task 가 몸체를 채우며 이 줄을 지운다.
export function currentVersionBodyText(root: ParentNode): string {
  return "";
}
```

제안 커밋 메시지(커밋은 이 문서 작성자가 하지 않는다): `약관 지금 판 본문 시험 도우미 둘을 스텁으로 더함` 한 줄 제목에 본문으로 두 심볼 이름과 "몸체는 TASK-7" 을 적는다.

## 4. 검증 매핑

task 파일 4절 V1~V5 전수다. 마지막 열은 task 원문 그대로 옮겼다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `rg -n "export (const\|function) (PREVIOUS_VERSIONS_UX_KEY\|currentVersionBodyText)\b" apps/web/components/open-step/refund-policy-page.tsx` 가 두 줄을 낸다. 상수 값, 함수 인자 이름 `root`·개수 1·반환 `string` 이 3.3 원문과 같다는 대조 표를 PR 본문에 넣는다. 몸체가 `return ""` 한 줄이라 throw 하지 않음을 소스로 확인한다. `corepack pnpm typecheck` 가 `ParentNode` 를 받는다 | `rg -n "export (const|function) (PREVIOUS_VERSIONS_UX_KEY|currentVersionBodyText)\b" apps/web/components/open-step/refund-policy-page.tsx` 가 두 줄을 내고 상수 값이 `'ux.open_to_unlock.03.previous_versions'` 이며 함수 인자 이름·개수·반환 꼴이 `context/TASK-0a.md` 3.3 원문과 같다는 표가 PR 본문에 있다. 스텁이 throw 하지 않고 빈 문자열을 돌려준다(throw 하면 TASK-0b 의 red-first 가 assertion 실패가 아닌 오류로 잡힌다). |
| V2 | 1 | static | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 돌려 종료 코드를 표에 적는다. vitest 요약 줄(파일 수·통과 수)을 머지 전(base)과 후(이 PR)에서 옮긴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다). |
| V3 | 1 | integration | `corepack pnpm test integration_test/acceptance` 를 base(epic root)와 이 PR 에서 돌려 TC 별 결과 표를 만든다(`integration_test/acceptance/open-to-unlock/**`) | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고, base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다. 이 판에는 회귀 예외가 없다. <!-- style-exempt: task V3 원문 인용 --> |
| V3 | 1 | widget | `corepack pnpm test test/acceptance` 를 base 와 이 PR 에서 돌려 TC 별 결과 표를 만든다(jsdom 렌더 TC. `refund-policy-page.test.tsx`·`terms-page.test.tsx` 포함). 두 진입점이 기존 export 라서 새 export 둘이 렌더를 바꾸지 않음을 TC 결과가 보인다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고, base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다. 이 판에는 회귀 예외가 없다. <!-- style-exempt: task V3 원문 인용 --> |
| V4 | 1 | static | `git diff --name-only origin/epic/open-to-unlock...HEAD` 출력이 두 경로뿐이다. `git diff --numstat origin/epic/open-to-unlock...HEAD -- apps/web/components/open-step/refund-policy-page.tsx` 의 둘째 열(지운 줄)이 0 이다 | `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `apps/web/components/open-step/refund-policy-page.tsx` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0a.md` 밖의 경로를 내지 않고 앞 파일 diff 의 지운 줄이 0 이다(더한 줄은 두 export 와 그 주석·import 뿐). |
| V5 | 1 | static | 이 절 아래 대응표(첫 표 7행, 둘째 표 검색 분류, 셋째 표 약관 파일 import 출력)를 PR 본문에 옮긴다. 값은 `f4fbd22` 에서 다시 확인했다. 권고와 다른 행은 없다(이유를 적을 행 없음). 고친 네 자리와 `previous` 밖에서 나온 줄은 `KR.ko.json:37`·`:630` 둘이고 처리는 디자이너 질문(판정 요약 미결 표)이다 | PR 본문 대응표에 `context/TASK-0a.md` 4.3 표의 행마다 정한 값과 검색 명령·출력이 있다(`rg -n "PreviousVersions" apps/web`, `rg -n "\"previous(Label)?\"" apps/web/i18n/legal`, `ls apps/web/messages`, 약관 파일마다 `rg -n "^import" <파일>`, `rg -ln "결제가 끝나\|결제와 동시에\|ux\.open_to_unlock\.03" apps/web --glob '*.test.*'` 포함). 권고와 다르게 정한 행은 이유를 적는다. 다섯 문장·"결제가 끝나"·"결제와 동시에" 검색에서 고친 네 자리와 `previous` 밖의 지금 판 본문에서 나온 줄이 있으면 그 줄과 처리(디자이너 질문 위치)를 적는다. |

게이트 배정 점검: V1·V2·V4·V5 는 명령과 소스를 읽어 판정하는 `static` 이고 그 명령은 모두 실재한다(`rg`·`git diff`·`corepack pnpm` 다섯 명령은 AGENTS.md 와 CIC-0001 에 있다). V3 은 `integration_test/acceptance`(node 환경)가 `integration`, `test/acceptance`(`// @vitest-environment jsdom` 렌더)가 `widget` 을 받는다. 이 task 는 어떤 V 도 `device` 나 `out-of-scope` 로 두지 않는다.

### V5 Source 대응표 초안

검색 도구 주석: 이 세션은 Bash 의 재귀 `rg`/`grep` 이 hook 으로 막혀 있어 아래 `rg` 명령은 hook 차단으로 같은 패턴을 Grep 도구(ripgrep 기반, path 는 `<worktree>/apps/web`)로 돌렸다. `ls apps/web/messages` 는 Bash 로 직접 돌렸다. 아래 출력의 `파일:행` 은 Grep 결과 원문이다. 기준 커밋은 `f4fbd22`(= 원격 epic root 끝)다. qmd codebase 인덱스는 이 worktree 경로를 못 봐 0건이었고 그래서 Grep 과 Read 로 확인했다.

**첫 표. `context/TASK-0a.md` 4.3 표의 행마다**

| # | ADR 가 TASK-0a·S4a 에 맡긴 것 | `f4fbd22` 에서 다시 확인한 값 | 검색 명령과 출력 | 권고와 비교 |
|---|---|---|---|---|
| 1 | 새 심볼 `PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` 의 자리 | `apps/web/components/open-step/refund-policy-page.tsx`(47행). 지금 export 는 `REFUND_POLICY_SLUG = "refund"`(18행)·`TERMS_SLUG = "terms"`(21행)·`withI18nProvider`(27행)·`refundPolicyPageElement`(41행)·`termsPageElement`(45행). 새 심볼 둘은 없다. Source 어디에도 `previous_versions`·`PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` 문자열이 `.planning` 밖에 없다 | Read 로 `refund-policy-page.tsx` 전체. Grep `ux\.open_to_unlock\.03\|previous_versions\|PREVIOUS_VERSIONS_UX_KEY\|currentVersionBodyText` (worktree 전체에서 `.planning`·`node_modules` 제외)의 출력은 `OpenStepTermsSection.tsx:19-23`(`open_terms`·`open_terms_heading`·`clause_open_start`·`clause_refund_window`·`clause_toc_preview`), `integration_test/acceptance/open-to-unlock/support/ux-registry.ts:59-67`(03 화면 Key 아홉 개), `legalPageRefundSection.test.ts:12`·`:79` 뿐이다. `previous_versions` 는 한 건도 없다 | 같음. 상수는 시그니처 값 그대로, 함수는 빈 문자열 스텁으로 더한다(이 task) |
| 2 | 「이전 판」 접힘을 그리는 기존 파일 | `apps/web/components/PreviousVersions.tsx`. 컨테이너 `<details className="mt-10 …">` 10행, 접힘 제목 `<summary className="cursor-pointer …">{label}</summary>` 11행. 8행 `if (versions.length === 0) return null;` 이라 판이 없으면 아무것도 그리지 않는다. 쓰는 곳은 `apps/web/app/[locale]/legal/[slug]/page.tsx:91` 의 `<PreviousVersions label={doc.previousLabel} versions={doc.previous} />` 한 곳이다(`slug` 를 가리지 않으므로 이용약관·환불 정책뿐 아니라 개인정보처리방침에도 그려진다. 개인정보처리방침 문서도 `previous` 를 갖는다: `KR.ko.json:338`·`:339`). 시험 쪽 사용은 `apps/web/lib/__tests__/previousVersions.test.ts:5`·`:11`·`:32` | `rg -n "PreviousVersions" apps/web` (Grep): `apps/web/app/[locale]/legal/[slug]/page.tsx:8:import { PreviousVersions } from "@/components/PreviousVersions";`, `…/page.tsx:91:        <PreviousVersions label={doc.previousLabel} versions={doc.previous} />`, `apps/web/lib/__tests__/previousVersions.test.ts:5:import { PreviousVersions } from "@/components/PreviousVersions";`, `…previousVersions.test.ts:11:  return renderToStaticMarkup(createElement(PreviousVersions, { label: doc.previousLabel!, versions: doc.previous! }));`, `…previousVersions.test.ts:32:    expect(renderToStaticMarkup(createElement(PreviousVersions, { label: "바뀌기 전 약관 보기", versions: [] }))).toBe("");`, `apps/web/components/PreviousVersions.tsx:7:export function PreviousVersions({ label, versions }: { label: string; versions: LegalVersion[] }) {` | 같음. 추가로 확인한 점: Key 는 공용 컴포넌트에 달리므로 개인정보처리방침 페이지 HTML 에도 나온다(행 7과 판정 요약 남은 위험 2). TASK-7 이 `<details>` 에 `data-ux-key="ux.open_to_unlock.03.previous_versions"`, `<summary>` 에 `.previous_versions_label` 을 더한다. 자리·`className`·안쪽 마크업은 그대로 |
| 3 | 지난 판 글이 있는 곳 | `apps/web/i18n/legal/<국가>.<언어>.json` 의 문서 객체마다 `previousLabel`(문자열)과 `previous`(판 배열). `KR.ko.json` 에는 이용약관 `:103`·`:104`, 개인정보처리방침 `:338`·`:339`, 환불 정책 `:650`·`:651` 이다. `apps/web/lib/legal.ts` 가 JSON 을 읽어 `LegalVersion` 으로 내며(`:135` `previousLabel?: string;`, `:138` `previous?: LegalVersion[];`, `:204-206` 이전 판 본문에도 자리 표시를 채우고 `previous` 가 없으면 만들지 않는다) | `rg -n "\"previous(Label)?\"" apps/web/i18n/legal` (Grep): `apps/web/i18n/legal/KR.ko.json:103:    "previousLabel": "바뀌기 전 약관 보기",`, `:104:    "previous": [`, `:338:    "previousLabel": "바뀌기 전 방침 보기",`, `:339:    "previous": [`, `:650:    "previousLabel": "바뀌기 전 정책 보기",`, `:651:    "previous": [`. 출력이 `KR.ko.json` 하나뿐이다. 나머지 11개 로캘 파일에는 `previous` 가 없다 | 같음(`previous` 의 글은 고치지 않는다. `previous` 에 판을 더하는 일은 범위 밖). 추가: 지난 판이 있는 로캘 파일은 `KR.ko.json` 뿐이라 다른 로캘에서는 접힘이 그려지지 않는다 |
| 4 | 메시지 사전과 jq | `apps/web/messages` 디렉터리가 없다. 약관 글은 `apps/web/i18n/legal/*.json` 에 있고 `openStepTerms` 계열 문구는 `apps/web/i18n/legal/open-step-terms.json` 에 있다. `openStepLegal`·`openStepTerms` 키 이름은 `apps/web` 어디에도 없다(`open-step-terms.json` 은 `heading`·`clauseRefundWindow` 같은 짧은 키를 쓴다). 저장소 안에서 `jq` 를 쓰는 곳은 `.planning` 의 문서 설명뿐이다 | `ls apps/web/messages` (Bash): `ls: …/apps/web/messages: No such file or directory`(종료 코드 1). `Grep openStepLegal\|openStepTerms` (apps/web): No matches found. `Grep \bjq\b` (worktree, `node_modules`·`.worktrees` 제외): 출력 줄이 모두 `.planning/**` 의 문서다. 코드·스크립트 파일 0건 | 같음. 약관 사전은 파일째 경로로 가져오고 jq 로 키를 갈 일이 없다. 확인 (3)·H 확인의 사전 키 비교는 "해당 없음"이고 운영자 터미널에 jq 가 없어도 된다. 조건: TASK-7 이 `openStepLegal.*` 값을 `ui.json`·`open-step.json` 같은 공용 사전에 두지 않고 `apps/web/i18n/legal/` 안에 둔다 |
| 5 | 약관 파일 목록 | `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/PreviousVersions.tsx`, `apps/web/components/open-step/refund-policy-page.tsx`·`legal-clause-messages.ts`·`OpenStepClauseSentence.tsx`·`terms-messages.ts`·`OpenStepTermsSection.tsx`, `apps/web/i18n/legal/*.json`(국가·언어 본문 12개 `AE.ar`·`EG.ar`·`HK.zh-hant`·`ID.id`·`JP.ja`·`KR.ko`·`MY.en`·`PH.en`·`SG.en`·`TH.th`·`TW.zh-hant`·`VN.vi` 와 `open-step-terms.json` 1개 합 13개). TASK-7 이 약관 본문을 읽는 `apps/web/lib/legal.ts` 를 바꾸면 그 파일도 든다. 테스트 파일은 들지 않는다. 이 task 가 고치는 `refund-policy-page.tsx` 도 이 목록에 든다 | Glob `apps/web/components/open-step/*`(15개, 위 5개 모두 있음), Glob `apps/web/i18n/legal/*`(13개), `page.tsx`·`PreviousVersions.tsx`·`lib/legal.ts` 는 Read 로 확인 | 같음. 4.3 이 그린 목록과 일치하고 빠진 파일이 없다. `legal-clause-messages.ts`·`OpenStepClauseSentence.tsx`·`terms-messages.ts`·`OpenStepTermsSection.tsx` 는 첫 판이 만든 스텁이 이미 있다(`legal-clause-messages.ts` 는 다섯 칸이 빈 문자열인 스텁이고 `page.tsx` 는 아직 `OpenStepClauseSentence` 를 쓰지 않는다). TASK-7 이 PR 본문에서 실제 목록을 확정하고 TASK-8 이 체크리스트에 옮긴다 |
| 6 | 약관 파일이 기대는 약관 밖 모듈 | 아래 셋째 표의 `^import` 출력. 약관 밖 모듈은 `@/i18n/config`(`localePath`·`isEnabledLocale`), `@/i18n/format`(`fmt`), `@/i18n/server`(`pageContext`), `@/i18n/client`(`I18nProvider`), `@/i18n/messages`(`getMessages`·`pickClientMessages`), `./notice`(`lib/notice` 의 `buildNotice`·`Notice`·`NoticeText`), `@crossfate/narrate`(`productList`·`Locale`), 열어보기 모듈 `./ux-key`(`UX_KEY_ATTR`, `OpenStepTermsSection.tsx:11`), `next/*`(타입·`headers`·`Link`·`notFound`) | 셋째 표 | 4.3 의 목록과 같고 아래 둘이 더 있다. `lib/legal.ts` 가 `@crossfate/narrate` 와 `./notice` 를 가져온다(4.3 은 `@/lib/legal` 만 적었다). 약관 파일끼리의 가져오기(`page.tsx` → `OpenStepTermsSection`·`terms-messages`·`PreviousVersions`, `terms-messages.ts` → `open-step-terms.json`, `OpenStepClauseSentence.tsx` → `legal-clause-messages` 타입)는 약관 밖이 아니다. 운영 커밋 R 에 이 모듈과 쓰는 export 가 있는지는 R 을 읽어야 안다. TASK-7 V6 의 P2' 시험이 본다. 특히 `./ux-key` 의 `UX_KEY_ATTR` 는 이 에픽이 바꾼 모듈이라 R 에 없을 수 있다 |
| 7 | R 의 기존 약관 테스트 | 인수 테스트 경로 밖의 기존 약관 테스트 파일은 `apps/web/lib/__tests__/legalPageRefundSection.test.ts` 하나다. `:12` 에 `OPEN_TERMS_KEY = 'data-ux-key="ux.open_to_unlock.03.open_terms"'`, `:54` 에 지금 판 옛 문장 `expect(html).toContain("결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다.")`, `:79` 에 `expect(html).not.toContain("ux.open_to_unlock.03")` 가 있다. `:79` 는 `it.each([["이용약관","terms"],["개인정보처리방침","privacy"]])`(`:73-76`) 안이라 두 slug 모두 검사한다. 이 줄 번호는 4.3 이 적은 54·79 와 같다 | `rg -ln "결제가 끝나\|결제와 동시에\|ux\.open_to_unlock\.03" apps/web --glob '*.test.*'` (Grep, files_with_matches): `apps/web/lib/__tests__/legalPageRefundSection.test.ts`, `apps/web/lib/__tests__/receipt.test.ts`. 줄 확인 Grep: `legalPageRefundSection.test.ts:12`, `:54`, `:79`. `receipt.test.ts:66` 은 `it("결제가 끝나지 않은 기록(settled 거짓)이면 …")` 라는 테스트 이름이고 약관 문장 기대가 아니다 | 같음. 추가로 확인한 점: (a) `:79` 는 개인정보처리방침 slug 도 검사하므로 TASK-7 이 접힘 Key 를 공용 `PreviousVersions` 에 달면 `terms` 뿐 아니라 `privacy` 케이스도 깨진다. (b) `:55-58` 의 `expectInOrder(html, refund.sections.flatMap(… s.paragraphs))` 도 문장 자리를 `OpenStepClauseSentence` 로 바꾸면 영향을 받을 수 있다. 모두 TASK-7 이 R 위의 P2' 에서 깨지는 줄을 적는다. 이 task 는 새 export 둘만 더해 이 파일에 영향이 없다. 인수 테스트 `test/acceptance/open-to-unlock/{refund-policy-page,terms-page}.test.tsx` 는 두 진입점을 import 하며 이 task 가 그 export 를 바꾸지 않는다 |

**둘째 표. "결제가 끝나"·"결제와 동시에" 와 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 다섯 문장의 `apps/web/` 검색 분류**

명령: `rg -n "결제가 끝나|결제와 동시에" apps/web` 과 `rg -n "<다섯 문장을 | 로 이은 패턴>" apps/web` (hook 차단으로 같은 패턴을 Grep 도구로 돌림). 다섯 문장은 `legal-clause-messages.ts:34-38` 의 상수 값이다. 판정은 JSON 줄 번호를 `KR.ko.json` 의 구조와 대조해 했다. 이용약관 `previous` 는 `:104` 에서 `:206` 사이이고 환불 정책 `previous` 는 `:651` 에서 `:702` 사이다. 파일 `:1-102` 는 이용약관 지금 판이고 `:597-649` 는 환불 정책 지금 판이다.

| 줄 | 내용 | 분류 | 다섯 문장 | 처리 |
|---|---|---|---|---|
| `KR.ko.json:35` | "리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다. 같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다." | 지금 판 본문, 고친 네 자리(이용약관 「유료 콘텐츠」 `terms_clause_content_kind`) | 4번째 | TASK-7 이 첫 문장 자리만 `OpenStepClauseSentence` 로 갈고 뒤 문장은 둔다 |
| `KR.ko.json:38` | "리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다. 결제 전에 미리보기로 … 취소·환불 정책에 있습니다." | 지금 판 본문, 고친 네 자리(`terms_clause_withdrawal_limit`) | 5번째 | TASK-7 |
| `KR.ko.json:601` | "리포트는 결제가 끝나는 즉시 열립니다. 결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다." | 지금 판 본문, 고친 네 자리(환불 정책 「리포트가 열리는 때」 `refund_clause_open_timing`) | 1·2번째(한 문단에 두 문장) | TASK-7 |
| `KR.ko.json:607` | "결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." | 지금 판 본문, 고친 네 자리(환불 정책 「청약철회가 제한되는 경우」 `refund_clause_withdrawal_limit`) | 3번째(뒤 법 조문 괄호는 상수에 없다) | TASK-7. 법 조문 괄호의 처리는 N절 관찰 3 |
| `KR.ko.json:37` | "결제가 끝나면 계약 내용 화면이 나옵니다. 상호, 상품, … 이 화면은 결과를 만든 브라우저에서만 보이고 결과 링크를 받은 사람에게는 보이지 않습니다." | 지금 판 본문, 고친 네 자리 밖. 이용약관 「유료 콘텐츠」 안의 같은 조항 다른 문장 | 아님 | 디자이너 질문으로 돌림(판정 요약 미결 표). 이 task 는 고치지 않는다 |
| `KR.ko.json:630` | "… 거래번호는 결제가 끝나면 나오는 계약 내용 화면에 있습니다. …" | 지금 판 본문, 고친 네 자리 밖. 환불 정책 「환불 방법」 (다른 조항) | 아님 | 디자이너 질문으로 돌림(같은 행). 이 task 는 고치지 않는다 |
| `KR.ko.json:136`·`:137` | `:35`·`:38` 과 같은 두 문장 | `previous` 안(이용약관 `previous[0]` "2026년 9월 25일부터 적용한 약관", 104-206) | 4·5번째 | 고치지 않는다(Q-open-to-unlock-31). `currentVersionBodyText` 가 접힘째 뗀다 |
| `KR.ko.json:660`·`:666` | `:601`·`:607` 과 같은 문장 | `previous` 안(환불 정책 `previous[0]` "2026년 9월 25일부터 적용한 정책", 651-702) | 1·2·3번째 | 고치지 않는다 |
| `apps/web/components/open-step/legal-clause-messages.ts:30`·`:34`-`:38` | 주석 한 줄과 상수 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 다섯 값 | 테스트·코드 상수 | 다섯 문장 원본 | 그대로 둔다 |
| `apps/web/lib/__tests__/legalPageRefundSection.test.ts:54` | `expect(html).toContain("결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다.")` | 테스트(옛 문장 기대) | 2번째 | 이 task 는 고치지 않는다. TASK-7 이 약관을 고칠 때 이 기대도 함께 바꾼다(행 7) |
| `apps/web/lib/__tests__/receipt.test.ts:66` | 테스트 이름 "결제가 끝나지 않은 기록(settled 거짓)이면 …" | 테스트(약관과 무관) | 아님 | 해당 없음 |
| `apps/web/components/premium/CheckoutForm.tsx:56` | 주석 "모바일 결제창을 거쳐 … 결제가 끝나지 않은 것이다." | 코드 주석(약관 아님) | 아님 | 해당 없음 |
| `apps/web/i18n/ko/ui.json:269` | `payFailedNote` "결제가 끝나지 않았어요. …" | 약관 본문 아님(결제 실패 안내 문구) | 아님 | 이 task 범위 밖 |
| `apps/web/i18n/ko/ui.json:280` | `deliveryValue` "결제가 끝나면 바로 이 화면에 열려요. 결과 주소에서 언제든 다시 볼 수 있어요." | 약관 본문 아님(결제 화면 쪽 문구) | 아님 | 이 task 범위 밖. 결제·계약 내용 화면 문구 task 의 몫이다(이 문서는 그 task 를 읽지 않아 어느 task 인지 적지 않는다) |

요약: 다섯 문장이 든 `KR.ko.json` 지금 판 본문 4줄(`:35`·`:38`·`:601`·`:607`)은 모두 고친 네 자리다. `previous` 4줄(`:136`·`:137`·`:660`·`:666`)은 건드리지 않는다. 고친 네 자리와 `previous` 밖의 지금 판 본문에서 나온 줄은 `:37`·`:630` 둘이고 다섯 문장이 아니다. 한국어 패턴 검색은 다른 11개 로캘 파일의 번역 문장을 찾지 못한다. 그 파일들의 같은 조항 번역은 이 검색으로 확인되지 않았다(미확인. TASK-7 이 번역 값을 정할 때 로캘별로 확인한다).

추가 확인("168시간", 같은 방식):

| 줄 | 내용 | 분류 | 비고 |
|---|---|---|---|
| `apps/web/i18n/legal/open-step-terms.json:5` | `clauseRefundWindow` "열어보기를 누르지 않은 리포트는 결제 확인 시각부터 168시간(7일) 이내에 문의하시면 …" | 지금 판 본문의 새 절 문장 2(첫 판이 둔 값) | UXDR-0002 약관 문장 2(날 단위 구절)로 TASK-7 이 갈아야 한다 |
| `apps/web/server/metrics/unopened-rate.ts:14`·`:35`·`:36`, `apps/web/scripts/ops/unopened-rate.ts:17`·`:18`, 같은 이름의 두 `__tests__/unopened-rate.test.ts` | 운영 지표 상수·주석·시험 | 약관 본문 아님 | 해당 없음 |
| `apps/web/i18n/**` 전체의 숫자 `168` 검색 | 일치는 `open-step-terms.json:5` 하나뿐 | | 12개 약관 본문 파일의 기존 조항에는 "168시간" 구절이 없다. 그래서 `refundWindowPhrase` 가 갈 기존 조항 자리가 현재 Source 에 없다. 이 값을 어디에 쓸지는 TASK-7 이 정한다(N절 관찰 2) |

**셋째 표. 약관 파일마다 `^import` 출력** (`rg -n "^import" <파일>` 의 Grep 결과. `legal-clause-messages.ts` 는 import 가 없다)

| 파일 | 출력 |
|---|---|
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | `1:import type { Metadata } from "next";` `2:import { headers } from "next/headers";` `3:import Link from "next/link";` `4:import { notFound } from "next/navigation";` `6:import { OpenStepTermsSection } from "@/components/open-step/OpenStepTermsSection";` `7:import { getOpenStepTermsMessages } from "@/components/open-step/terms-messages";` `8:import { PreviousVersions } from "@/components/PreviousVersions";` `9:import { localePath } from "@/i18n/config";` `10:import { fmt } from "@/i18n/format";` `11:import { pageContext } from "@/i18n/server";` `12:import {` (`:21` `} from "@/lib/legal";` 로 닫힘. `BUSINESS`·`CONTACT_EMAIL`·`businessFooterFields`·`businessReady`·`findLegal`·`ftcBusinessLookupUrl`·`ftcLookupReady`·`legalDocs`) |
| `apps/web/components/PreviousVersions.tsx` | `1:import type { LegalVersion } from "@/lib/legal";` |
| `apps/web/components/open-step/refund-policy-page.tsx` | `10:import type { JSX } from "react";` `12:import LegalPage from "@/app/[locale]/legal/[slug]/page";` `13:import { I18nProvider } from "@/i18n/client";` `14:import { isEnabledLocale } from "@/i18n/config";` `15:import { getMessages, pickClientMessages } from "@/i18n/messages";` |
| `apps/web/components/open-step/legal-clause-messages.ts` | 출력 없음(import 0건) |
| `apps/web/components/open-step/OpenStepClauseSentence.tsx` | `9:import type { JSX } from "react";` `11:import type { OpenStepLegalClauseMessages } from "./legal-clause-messages";` |
| `apps/web/components/open-step/terms-messages.ts` | `8:import termsDictionary from "@/i18n/legal/open-step-terms.json";` |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | `8:import type { JSX } from "react";` `10:import type { OpenStepTermsMessages } from "./terms-messages";` `11:import { UX_KEY_ATTR } from "./ux-key";` |
| `apps/web/lib/legal.ts` (TASK-7 이 바꾸면 약관 파일에 든다) | `15:import { productList, type Locale } from "@crossfate/narrate";` `17:import { localePath } from "@/i18n/config";` `18:import { fmt } from "@/i18n/format";` `19`-`30`: `@/i18n/legal/{AE.ar,EG.ar,HK.zh-hant,ID.id,JP.ja,KR.ko,MY.en,PH.en,SG.en,TH.th,TW.zh-hant,VN.vi}.json` 열두 개 `32:import { buildNotice, type Notice, type NoticeText } from "./notice";` |

**ParentNode 확인**: `apps/web/tsconfig.json:4` `"lib": ["dom", "dom.iterable", "esnext"]` 이고 같은 파일 26-33행 `include` 가 `**/*.ts`·`**/*.tsx` 라 `refund-policy-page.tsx` 가 들어간다. `dom` 라이브러리가 `ParentNode` 를 전역 타입으로 준다. 루트 `tsconfig.json` 은 `files: []` 에 references 다섯(`packages/{engines,axes,match,narrate}`, `apps/web`)이고 `packages/*` 는 이 파일을 가져오지 않는다. 결론: `ParentNode` 를 받는다. task 3절의 blocked 사유에 해당하지 않는다. 실제 컴파일 통과는 구현 때 `corepack pnpm typecheck`(V2)로 확인한다. 이 세션은 코드를 고치지 않아 돌리지 않았다.

## 5. 리스크·트레이드오프

- 리스크 1(스텁이 일부러 틀린 값을 낸다): 빈 문자열 스텁이라 TASK-0b 의 지금 판 본문 TC 는 assertion 으로 실패한다. 이 task 의 인수 TC(V3)는 `currentVersionBodyText` 를 아직 쓰지 않는 기존 TC 라 영향 없다. 확인은 V3 의 base 대 PR 표로 한다. 대응: throw 하지 않는 `return ""` 이라 오류가 아닌 assertion 실패로 잡힌다(V1).
- 리스크 2(린트 경고 증가): 인자 미사용 경고. 대응: A3 의 `eslint-disable-next-line` 한 줄. 그래도 경고가 늘면 V2 의 lint 결과 경고 수(기준 2)를 PR 본문에 적고 그 줄을 조정한다.
- 리스크 3(공용 심볼 fan-in): 수정하는 파일은 export 가 있는 모듈이지만 변경은 새 export 추가뿐이고 기존 5개 export 의 시그니처·몸체는 그대로다. 기존 export 의 호출처는 Grep 으로 확인했다. `test/acceptance/open-to-unlock/terms-page.test.tsx:18`, `test/acceptance/open-to-unlock/refund-policy-page.test.tsx:18`, `apps/web/components/open-step/__tests__/premium-screens.test.ts:14`, `apps/web/components/open-step/__tests__/premium-screens.tsx:15`, `apps/web/components/premium/__tests__/checkout-initial-phase.test.ts:14` 로 모두 테스트 파일 5곳이다. 새 export 를 아직 쓰는 곳은 0이다. graphify skip 사유: 지시로 graphify MCP 를 쓰지 않았고 변경이 기존 심볼을 바꾸지 않는 새 export 추가뿐이다. caller 수는 위 Grep 목록으로 갈음했다.
- 리스크 4(약관 배포 가지 오염): 이 파일은 P2 에 옮겨질 수 있어 약관 밖 모듈에 기대면 안 된다. 대응: A4, 새 코드는 import 가 없다.
- 리스크 5(디자이너 질문 지연): `:37`·`:630` 은 이 task 를 막지 않는다. 답이 "고쳐라" 이면 TASK-7 범위가 늘 뿐이다. 대응: 미결 표에 올리고 TASK-7 이 답을 받은 뒤 착수하도록 PR 본문 대응표에 적는다.
- 트레이드오프: 상수에 `: string` 을 붙이지 않아 리터럴 타입이 된다. ADR-0003 6절 시그니처가 값을 정한 상수이므로 맞다. TASK-7 이 값을 바꿀 일은 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 게이트 `gate_verify.sh --base origin/epic/open-to-unlock` 5개(install·test(acceptance 제외)·typecheck·lint·build) 모두 ok, 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=f4fbd22 tree=e23203cdfa3c7fb8ffe3b9a50a26538fa0fd6cc6 tests=unset`. 래퍼가 vitest 요약 줄을 내지 않아 파일 수·통과 수는 옮기지 못했다.<br>V1 충족 · static (두 export 가 파일 끝에 있고 상수 값 `ux.open_to_unlock.03.previous_versions`, 인자 `root: ParentNode` 하나, 반환 `string`, 몸체 `return ""` 라 throw 하지 않는다. typecheck 가 `ParentNode` 를 받았다).<br>V2 충족 · static (래퍼의 install·test·typecheck·lint·build 다섯 게이트 ok). 통과 수는 메인 세션이 `corepack pnpm test --exclude '**/acceptance/**' --reporter=json` 을 base 판(새 export 를 잠시 뗀 상태, `git diff --stat origin/epic/open-to-unlock -- <파일>` 빈 출력으로 확인)과 이 PR 에서 각각 돌려 쟀다. 둘 다 327 묶음 1176건 중 1176 통과, 실패 0.<br>V3 충족 · integration/widget (메인 세션이 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 같은 방식으로 base 판과 이 PR 에서 돌렸다. 둘 다 201건 중 180 통과·21 실패이고 실패 21건은 이름까지 같다. base 에서 통과하던 TC 가 이 PR 에서 실패한 것은 0건이다. 실패 21건은 아직 머지되지 않은 다른 구현 task 몫의 red-first 판정이다).<br>V4 충족 · static (커밋 뒤 `git diff --numstat origin/epic/open-to-unlock...HEAD` 출력은 최종 보고에 옮겼다. 앞 파일 지운 줄 0).<br>V5 충족 · static (4절 뒤 대응표는 계획 단계에서 작성, 이 batch 가 바꾸지 않았다) | skip: 새 export 두 개만 더했고 기존 심볼의 시그니처·이름은 그대로다. 기존 export 다섯의 호출처는 테스트 파일 5곳(계획 5절 리스크 3의 Grep 목록) | 안 돌림: 새 테스트가 없다(판정 로직 없는 상수 반환 스텁) | 테스트: 미작성 — 새 테스트 없음(스텁 task, 판정 테스트는 TASK-0b)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 문서는 2026-10-21 판 TASK-0a 의 구현 문서다. 2026-10-13 판(done, PR #71)의 범위(새 모듈 스텁, 기존 모듈의 새 칸, 시험 진입점 몸체, `payWithConsentChecked` 등, Source 대응표 4.2)는 다시 하지 않는다. 첫 판 스텁은 epic root 에 이미 있다(`legal-clause-messages.ts` 등).
- 입력과 현재 Source 의 차이: `context/TASK-0a.md` 4.2 는 "`refund-policy-page.tsx`·`legal-clause-messages.ts`·`OpenStepClauseSentence.tsx` 는 2026-10-13 main 에 없고 TASK-0a 가 만든다"고 적는다. 지금 epic root(`f4fbd22`)에는 모두 있다. 또 `context/TASK-0a.md` 155행("다른 로캘 기존 조항의 결제 기준 문장을 고칠 번역 값은 TASK-0a 가 정해 사전에 둔다")은 task 파일 2절의 명시적 제외(`apps/web/i18n/**` 를 고치지 않는다. 약관 문장·사전 값은 TASK-7)와 맞서므로 task 파일을 따랐다. 이 task 는 번역 값을 정하지 않는다.
- TASK-7 에 넘길 관찰:
  1. 「이전 판」 Key 는 공용 `PreviousVersions` 에 달리므로 개인정보처리방침 페이지에도 나온다. 개인정보처리방침이 `ux.open_to_unlock.03` 을 갖지 않기를 바란다면 `legalPageRefundSection.test.ts:79` 의 기대를 접힘 Key 만 허용하게 고치거나 접힘 Key 를 slug 로 제한하는 방법 중 고른다. 시험 진입점은 두 slug 만 그리므로 시험 쪽에는 영향이 없다.
  2. 기존 조항에 "168시간" 구절이 없다(위 추가 확인). `refundWindowPhrase` 는 갈 기존 자리가 없고 있는 것은 새 절 문장 2(`open-step-terms.json:5`)다.
  3. `KR.ko.json:607` 은 문장 끝에 법 조문 괄호 "(전자상거래법 제17조 제2항 제5호)" 를 갖는다. UXDR-0004 의 고친 문장에는 괄호가 없다. 문장 자리를 `OpenStepClauseSentence` 로 바꿀 때 이 괄호를 살릴지 지울지는 TASK-7 이 정한다(법 조문 표기라 지우는 쪽이면 디자이너에게 확인).
  4. `KR.ko.json:35`·`:601` 은 한 문단에 문장이 둘 이상이다. 고친 문장만 `span` 으로 갈고 나머지 문장은 JSON 에 남기는 구조여야 한다.
- 이 세션의 도구 제약: Bash 가 git 명령과 `cd` 복합 명령을 막고 재귀 `rg`/`grep` 도 hook 으로 막혀 있어 검색은 Grep 도구, 존재 확인은 `ls`·Glob, 커밋 sha 확인은 `.git` refs 파일 읽기로 했다. ToolSearch 도구가 이 환경에 없어 qmd schema 를 따로 로드하지 못했고 이미 노출된 `mcp__qmd__query` 를 바로 호출했다(0건). `\bjq\b` 검색이 `.planning` 안의 다른 task·INDEX 파일 줄을 함께 보여 줬지만 이 문서에 쓰지 않았다. `verify_gate_mapping.py open-to-unlock TASK-0a` 는 Bash 권한이 막혀 돌리지 못했다. 게이트 칸 값(`static`·`integration`·`widget`)과 V1~V5 전수 배정은 손으로 확인했고 스크립트 판정(`GATE_MAPPING=`)은 미확인이다.
