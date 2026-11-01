<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: draft
epic-key: result-expectation-gap
task-id: TASK-7
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 개인정보처리방침 지금 판 본문에 결과 반응 기록 항목을 별도 문구 파일에서 끼워 그리고 개정일과 지난 판을 처리한다

## 판정 요약

- 만드는 것: 처리방침 화면에 결과 반응 기록 항목(제목 하나와 문단 셋)을 문구 파일(`result-reaction-privacy.json`)에서 읽어 지금 판 본문의 보관·파기 조항 앞에 끼웁니다. 판마다 끼울 자리는 판별 순번 표로 정합니다. 개정일은 배포 전에 운영자가 넣는 상수(기본 null)로 둡니다. 상수가 채워지면 바꾸기 전 지금 판 글을 「이전 판」에 더합니다. 약관 판 JSON 은 건드리지 않습니다.
- 지금 판정할 것:
  1. en 판 TC-029 미충족. `apps/web/lib/legal.ts` 의 `editionFor` 는 live 판만 고릅니다. en 판(MY·SG·PH)은 모두 draft 라 en 로캘 처리방침은 지금 notFound 입니다. 인수 테스트의 en 경우는 이 base 에서 통과할 수 없습니다(INDEX 상류 확인 요청 2, global-launch 의 GLOBAL.en 미머지). 판 고르기는 이 task 의 회귀 금지 목록이라 바꾸지 않습니다. 이 task 의 완료 기준은 ko 경우 통과까지입니다.
  2. 개정일 상수 `PRIVACY_REACTION_REVISED_AT` 는 null 이 기본입니다. 배포 전에 운영자가 배포 예정일(KST)을 넣습니다(체크리스트 2.2). null 인 동안은 개정일과 지난 판이 지금과 같습니다. task 에 없던 결정입니다.
  3. 조항 번호 머리(`clauseNumberPrefix`)를 붙입니다. TASK-0a 대응표는 "clauseNumberPrefix 없음"이라 했습니다. 그러나 화면이 조항 제목 앞에 `{i + 1}. ` 순번을 직접 붙이므로(`page.tsx` 85행) 항목에도 순번을 붙여야 번호가 이어집니다.
  4. 문구 값의 출처. 이 worktree 의 `tasks/TASK-7.md` 에는 N절 「처리방침 항목 문구」 표가 없습니다. 오케스트레이터가 가진 표를 근거로 합니다. 워커는 그 표의 ko·en 각 4값을 글자 그대로 옮깁니다. 표를 받지 못하면 값을 지어내지 말고 blocked 로 보고합니다.
- 남은 위험: KR.ko 외 열한 판은 draft 라 화면에서 확인할 수 없습니다. 이 판들의 자리 표는 조항 수 대조 테스트로만 지킵니다. 법무 검토는 TASK-9 체크리스트 몫입니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| en 판 처리방침이 live 가 아니라 TC-029 의 en 경우가 통과할 수 없다 | 상류(global-launch 의 GLOBAL.en 머지, INDEX 상류 확인 요청 2) | en 판이 live 로 올라온 뒤 같은 인수 테스트를 다시 돌린다. 이 task 는 ko 통과까지만 책임진다 |
| 개정일(`PRIVACY_REACTION_REVISED_AT`) 값 | 운영자 | 배포 전에 배포 예정일 KST `YYYY-MM-DD` 를 넣는다(체크리스트 2.2) |

## 1. 가정·전제

- A1: `REACTION_PRIVACY_MESSAGES` 는 ko·en 키만 가집니다. `getReactionPrivacyMessages(locale)` 는 그 로캘 값을 돌려줍니다. 값이 없으면 en 값을 돌려줍니다. ko·en 밖 로캘은 live 판이 없어 처리방침이 notFound 이므로 이 폴백은 화면에 나가지 않습니다.
- A2: 항목은 훅 없는 서버 렌더 컴포넌트이고 화면 안 요소입니다. 새 라우트, 모달, 바텀시트를 만들지 않습니다. 별도 페이지나 접힘으로 두면 UX-result-expectation-gap-04 의 "본문에 항목이 보인다"와 어긋납니다. 「이전 판」 접힘 밖이어야 하는 인수 조건에도 맞지 않습니다. 그래서 기존 처리방침 라우트 안에 끼웁니다.
- A3: 끼울 자리는 제목 글이 아니라 판 키(`KR.ko` 꼴)별 `{ clauseCount, insertBefore }` 표로 정합니다. 일본어·중국어 판 제목에 한자가 있어 코드에 제목 글을 박으면 한자 금지 hook 에 걸립니다. `insertBefore` 는 보관·파기 조항의 0 기준 index 입니다(TASK-0a 대응표 순번 - 1). 값은 KR.ko 14/4, JP.ja 17/6, TW.zh-hant 14/8, HK.zh-hant 16/6, TH.th 16/6, VN.vi 16/9, ID.id 15/6, MY.en 18/9, SG.en 17/6, PH.en 16/7, AE.ar 18/8, EG.ar 18/8 입니다(앞이 조항 수). HK.zh-hant 는 보유 기간(7)과 자료 삭제(8)가 따로 있어 보유 기간 조항 앞(index 6)에 둡니다.
- A4: 조항 수가 표와 다르면 본문 끝(`sectionCount`)에 끼웁니다. 판 JSON 이 바뀌어 표가 낡았을 때 엉뚱한 자리보다 끝이 안전합니다. 조항 수 대조 테스트가 표 낡음을 먼저 잡습니다.
- A5: MY.en 18번 Bahasa Malaysia 요약 조항에는 항목을 따로 두지 않습니다. ms 문구가 없습니다.
- A6: 개정 처리는 `previousLabel` 이 있는 문서(KR.ko 처리방침뿐)만 합니다. previousLabel 이 없는 나머지 열한 판은 모두 draft 라 개정 처리를 하지 않습니다. 지난 판 제목은 기존 제목과 같은 ko 꼴 `YYYY년 M월 D일부터 적용한 방침` 입니다. 지난 판 본문에는 반응 항목을 넣지 않습니다. 바꾸기 전 글이기 때문입니다.
- A7: 판 고르기(`editionFor`)와 약관 판 JSON 은 바꾸지 않습니다(V2).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/legal/result-reaction-privacy.json` | 신규 | `{ ko, en }` 각 `heading`·`fields`·`purpose`·`retention`. 인수 테스트가 이 파일 값과 `REACTION_PRIVACY_MESSAGES` 를 toEqual 로 대조한다 | read |
| `apps/web/components/reactions/privacy-messages.ts` | 수정 | 빈 스텁을 JSON import 로 채운다. 타입은 ko·en 만 있음을 드러낸다 | read, qmd |
| `apps/web/components/reactions/ReactionPrivacyItem.tsx` | 수정 | 빈 fragment 스텁에 Key 04 다섯 개와 기존 조항 클래스를 입힌다 | read, qmd |
| `apps/web/components/reactions/privacy-placement.ts` | 신규 | 판별 자리 표, `reactionItemIndex`, 개정일 상수, `withReactionPrivacyRevision`, ko 지난 판 제목 함수. 순수 모듈이라 Next 런타임 없이 시험한다 | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | slug 가 privacy 일 때 개정 적용 doc 으로 그리고 항목을 끼우며 뒤 조항 번호를 민다 | read, qmd |
| `apps/web/components/reactions/__tests__/reaction-privacy-item.test.ts` | 신규 | 컴포넌트 Key 와 번호 머리 시험(batch 1) | read |
| `apps/web/components/reactions/__tests__/privacy-placement.test.ts` | 신규 | 자리 표와 개정 함수 시험(batch 2) | read |
| `apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts` | 신규 | KR.ko 처리방침 렌더 전체 시험(batch 2) | read |
| `.planning/epics/result-expectation-gap/deploy-checklist.md` | 수정 | 2.2절 50·52·54·65행을 이 설계에 맞춘다(15행 규칙) | read |

읽기만 한 파일(변경 없음): `apps/web/components/reactions/privacy-page-element.ts`(몸체 있음), `apps/web/lib/legal.ts`(`editionFor`·`EDITIONS`·`LegalDocument`), `apps/web/components/PreviousVersions.tsx`, `apps/web/components/reactions/__tests__/privacy-page-element.test.ts`, `integration_test/acceptance/result-expectation-gap/privacy-item.test.ts`.

**손대지 말 것**: `apps/web/i18n/legal/<나라>.<언어>.json` 열두 판(V2), `lib/legal.ts` 의 판 고르기, 이용약관·환불 정책 렌더(바이트 그대로), open-to-unlock 약관 인수 TC 의 「이전 판」 Key, `open-step-terms.json`, `open-step-legal.json`, `privacy-page-element.ts`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 문구 파일과 반응 기록 항목 컴포넌트 | `apps/web/i18n/legal/result-reaction-privacy.json`, `apps/web/components/reactions/privacy-messages.ts`, `apps/web/components/reactions/ReactionPrivacyItem.tsx`, `apps/web/components/reactions/__tests__/reaction-privacy-item.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap`. 새 테스트 `reaction-privacy-item.test.ts`(메시지 폴백 판정, 번호 머리 빈값) |
| 2 | 자리 표·개정 함수와 처리방침 라우트 배치 | `apps/web/components/reactions/privacy-placement.ts`, `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/reactions/__tests__/privacy-placement.test.ts`, `apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts` | 같은 gate_verify 한 줄. 새 테스트 `privacy-placement.test.ts`(판정 순서·경계값·null), `reaction-privacy-page.test.ts`. 인수 테스트는 `corepack pnpm test integration_test/acceptance/result-expectation-gap/privacy-item.test.ts` 로도 돌려 ko 통과를 확인한다 |
| 3 | 배포 체크리스트 2.2절 자리·개정일 줄 맞춤 | `.planning/epics/result-expectation-gap/deploy-checklist.md` | 같은 gate_verify 한 줄(문서 batch, 테스트 대상 판정 없음) |

batch 1 은 컴포넌트만 만들고 라우트에 끼우지 않으므로 화면에 나오지 않습니다. 컴포넌트와 배치가 두 commit 이 되지만 배치는 자리와 개정 판정을 새로 쓰는 별개 책임이라 batch 2 로 나눕니다.

### batch 별 구현 메모

batch 1:
- `privacy-messages.ts`: `import messages from "@/i18n/legal/result-reaction-privacy.json"`. `REACTION_PRIVACY_MESSAGES: Readonly<Partial<Record<AppLocale, ReactionPrivacyMessages>>> = { ko: messages.ko, en: messages.en }`. `getReactionPrivacyMessages(locale)` 는 `REACTION_PRIVACY_MESSAGES[locale] ?? messages.en` 입니다. 스텁 머리 주석은 지웁니다.
- `ReactionPrivacyItem.tsx`: `<section data-ux-key="ux.result_expectation_gap.04.reaction_privacy_item">` 안에 `<h2 data-ux-key="..._heading" className="font-display text-xl font-bold text-[var(--color-gold-soft)]">{clauseNumberPrefix ?? ""}{heading}</h2>` 를 둡니다. 그 아래 `<div className="mt-3 space-y-2.5">` 안에 `<p className="text-[14px] leading-relaxed text-[var(--color-text)]/85" data-ux-key="..._fields|_purpose|_retention">` 셋을 둡니다. 클래스는 `page.tsx` 의 기존 조항과 글자까지 같습니다.
- 시험: `react-dom/server` 의 `renderToStaticMarkup` 으로 Key 다섯이 1개씩 있는지 봅니다. prefix 가 없을 때와 `"5. "` 일 때 heading 텍스트가 각각 제목과 `5. 제목` 인지 봅니다. `getReactionPrivacyMessages` 가 ko·en 은 각자 값을 주고 그 밖 로캘(예: `"ja"`)은 en 값을 주는지 봅니다.

batch 2:
- `privacy-placement.ts`: `REACTION_PLACEMENT: Readonly<Record<string, { clauseCount: number; insertBefore: number }>>` 에 A3 의 열두 값을 둡니다. `reactionItemIndex(country, locale, sectionCount)` 는 `${country}.${locale}` 키를 찾습니다. `clauseCount === sectionCount` 이면 `insertBefore` 를 돌려주고 아니면 `sectionCount` 를 돌려줍니다. `PRIVACY_REACTION_REVISED_AT: string | null = null`. `koPreviousTitle(updatedAt)` 는 `YYYY-MM-DD` 를 `YYYY년 M월 D일부터 적용한 방침` 으로 바꿉니다(월·일 앞 0 제거). `withReactionPrivacyRevision(doc, revisedAt, previousTitle)`: revisedAt 이 null 이거나 `doc.previousLabel` 이 없으면 doc 을 그대로 돌려줍니다. 그 밖에는 `{...doc, updatedAt: revisedAt, previous: [{title: previousTitle(doc.updatedAt), updatedAt: doc.updatedAt, intro: doc.intro, sections: doc.sections}, ...(doc.previous ?? [])]}` 를 돌려줍니다. revisedAt 이 doc.updatedAt 과 같으면 같은 날 두 번 적용을 막으려 doc 을 그대로 돌려줍니다.
- `page.tsx`: `const isPrivacy = slug === "privacy"`. `const shown = isPrivacy ? withReactionPrivacyRevision(doc, PRIVACY_REACTION_REVISED_AT, koPreviousTitle) : doc` 로 두고 이후 `doc` 대신 `shown` 을 씁니다(제목, updatedAt, intro, sections, previous). `insertIndex` 는 `isPrivacy` 일 때 `reactionItemIndex(edition.country, edition.locale, shown.sections.length)` 이고 아니면 -1 입니다(edition 은 `editionFor(locale, country)` 결과). sections map 안에서 `i === insertIndex` 이면 항목을 먼저 그립니다. 이후 조항 번호는 `i + 1 + (insertIndex >= 0 && i >= insertIndex ? 1 : 0)` 입니다. `insertIndex === sections.length` 이면 map 뒤 `OpenStepTermsSection` 앞에 항목을 그립니다. `generateMetadata` 는 그대로입니다. 다른 slug 는 insertIndex 가 -1 이라 번호와 마크업이 바이트로 같습니다.
- `privacy-placement.test.ts`: 열두 판 모두 표의 `clauseCount` 가 `EDITIONS` 의 privacy 문서 sections 수와 같은지 봅니다. KR.ko 의 `insertBefore` 앞 조항 제목이 "결과 주소와 공개 범위"이고 뒤가 "보유 기간과 파기"인지 봅니다. 조항 수가 다르거나 표에 없는 판이면 `sectionCount` 가 나오는지 봅니다. `withReactionPrivacyRevision` 세 경우를 봅니다(null 은 그대로, 값이 있으면 updatedAt 교체와 previous 맨 앞 추가, previousLabel 없음은 그대로). `koPreviousTitle("2026-11-03")` 은 `2026년 11월 3일부터 적용한 방침`, `("2026-10-09")` 는 `2026년 10월 9일부터 적용한 방침` 입니다.
- `reaction-privacy-page.test.ts`: 기존 `privacy-page-element.test.ts` 와 같은 `next/headers` 대체 방식으로 KR.ko 처리방침을 렌더합니다. 항목 Key 1개, 항목 제목 `5. 결과 반응 기록`, 뒤 조항 `6. 보유 기간과 파기`, 마지막 조항 `15. 처리방침의 변경`, 「이전 판」 접힘(`ux.open_to_unlock.03.previous_versions`) 안에 항목 없음을 단언합니다. terms 렌더에는 `ux.result_expectation_gap.04.` Key 가 0개입니다. 개정일 상수가 null 이라 updatedAt 이 `2026-10-23` 그대로임도 단언합니다.

batch 3: `deploy-checklist.md` 2.2절의 줄 내용을 고칩니다. 자리 줄은 "한국 처리방침 ko 판은 4번 뒤 5번 앞(렌더 번호는 반응 항목이 5번이고 보유 기간과 파기가 6번). 나머지 열한 판은 `privacy-placement.ts` 의 `REACTION_PLACEMENT` 가 정한 조항 앞"으로 바꿉니다. 개정일 줄은 "`privacy-placement.ts` 의 `PRIVACY_REACTION_REVISED_AT`(null 이면 개정 안 함)에 배포 예정일 KST 를 넣으면 `updatedAt` 이 바뀝니다. 지금 판 글이 `previous` 맨 앞에 더해집니다"로 바꿉니다. 54행 개정일 설명과 65행 「TASK-7 자리 대조」 설명도 같은 위치로 맞춥니다. 행 번호는 작성 시점 기준이라 워커는 줄 내용을 보고 고칩니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `corepack pnpm test integration_test/acceptance/result-expectation-gap/privacy-item.test.ts`. ko 판은 JSON·메시지 일치, 항목 Key 1개, 접힘 밖, 네 부분 Key 가 문구로 끝남, terms·refund 에 04 Key 0개를 단언한다. en 경우는 en 판 draft 라 통과할 수 없다(상류 확인 요청 2, 미충족 예상) | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-029 가 TASK-0a 대응표의 개인정보처리방침 판마다 통과한다. |
| V1 | 1, 2 | unit | `reaction-privacy-item.test.ts`(Key 다섯, 번호 머리, 폴백), `privacy-placement.test.ts`(열두 판 조항 수, KR.ko 앞뒤, 끝 폴백), `reaction-privacy-page.test.ts`(KR.ko 번호 5·6·15, 접힘 안 항목 없음) | 위와 같음 |
| V2 | 1, 2 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD -- 'apps/web/i18n/legal/*.*.json'` 이 비어야 한다. 신규 `result-reaction-privacy.json` 은 점이 하나뿐이라 이 glob 에 걸리지 않는다. 워커가 PR 본문에 ko·en 대조표(출처 줄 포함)를 쓴다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD -- 'apps/web/i18n/legal/*.*.json'` 이 비어 있다(약관 판 본문 파일 무변경). `result-reaction-privacy.json` 의 ko·en 값과 UX-result-expectation-gap-04 3절 표의 대조표(출처 줄 포함)가 PR 본문에 있다. |
| V3 | 2 | integration | open-to-unlock 약관 인수 TC 와 기존 `privacy-page-element.test.ts` 등 약관 페이지 시험이 green 이다. 개정일 상수가 null 이라 고칠 기존 시험은 없다. 고치게 되면 개정일·지난 판 줄뿐이라는 diff 요약을 PR 본문에 적는다 | open-to-unlock 약관 인수 TC 와 기존 약관 페이지 시험이 이 PR 에서 green 이다. 고친 기존 시험이 있으면 개인정보처리방침 개정일·지난 판 줄뿐이라는 diff 요약을 PR 본문에 적는다. |
| V4 | 1, 2, 3 | static | 각 batch 끝의 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` (install, test, typecheck, lint, build 포함) | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크: 끼우는 코드가 `page.tsx` 의 조항 번호 계산을 바꿉니다. 다른 slug 와 draft 판 렌더는 바이트로 같아야 합니다. 조건 하나가 어긋나면 이용약관·환불 번호가 밉니다.
  대응: `insertIndex = -1` 일 때 번호식이 `i + 1` 과 같음을 `reaction-privacy-page.test.ts`(terms 렌더의 마지막 조항 번호)와 기존 약관 시험이 지킵니다.
- 리스크: 자리 표가 판 JSON 의 조항 수에 묶여 있어 약관 판이 바뀌면 표가 낡습니다.
  대응: 조항 수 대조 테스트가 먼저 깨집니다. 조항 수가 다르면 본문 끝에 끼워 잘못된 자리가 아니라 끝에 나갑니다.
- 리스크: en 판이 live 로 올라오면(GLOBAL.en 머지) 새 판 키가 표에 없을 수 있습니다. 표에 없으면 본문 끝에 끼워집니다.
  대응: 그 판이 live 가 된 뒤 인수 테스트를 다시 돌려 확인하고 표에 키를 더합니다.
- 리스크: 개정일 상수를 비운 채 배포하면 개정일과 지난 판이 바뀌지 않습니다.
  대응: 체크리스트 2.2 가 배포 전에 넣게 합니다. 잘못된 날짜를 박는 쪽이 법적으로 더 나빠 null 을 기본으로 둡니다.
- 공용 심볼 fan-in: export 를 바꾸는 것은 `REACTION_PRIVACY_MESSAGES` 의 타입(Record 에서 Partial Record)과 `getReactionPrivacyMessages` 몸체뿐이고 둘 다 TASK-0a 스텁입니다. graphify skip 사유: 호출처가 인수 테스트와 `page.tsx`(신규 호출)뿐이고 변경이 신규 파일과 스텁 채움입니다. `LegalPage` default export 시그니처는 그대로이고 호출처는 `privacy-page-element.ts` 와 약관 페이지 시험입니다.
- 트레이드오프: 판 키 표를 두고 제목 글을 안 쓰는 대신 조항 순서가 바뀌면 표가 모르는 채 틀릴 수 있습니다. 조항 수 대조와 KR.ko 앞뒤 제목 시험으로 막습니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(unit 부분) 충족 · unit reaction-privacy-item.test.ts (Key 다섯, 번호 머리, 폴백) / V2 충족 · static 판 JSON 무변경, 신규 JSON 만 추가 / V4 충족 · gate_verify green 5 | skip: 호출처가 스텁 채움과 신규 파일뿐, export 시그니처 변경은 TASK-0a 스텁의 타입 좁힘(Partial) 하나 | 안 돌림: 화면에 아직 안 끼우는 컴포넌트라 batch 2 인수 테스트에서 확인 | 테스트: apps/web/components/reactions/__tests__/reaction-privacy-item.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 2<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 integration 부분 충족 · ko 판은 통과, en MY 는 404 로 실패(en 판이 모두 draft) / V1 unit 충족 · privacy-placement.test.ts, reaction-privacy-page.test.ts / V3 충족 · 메인이 기존 apps/web/lib/__tests__/legalPageEdition.test.ts 의 처리방침 전체 문자열 비교를 「반응 기록 항목과 조항 번호를 빼면 판 조건이 꺼진 렌더와 문자열 전체가 같다」로 고침(가짜 판 XX 는 자리 표에 없어 항목이 본문 끝에 붙으므로 전체 비교가 원리상 깨진다) / V4 충족 · gate_verify green 5 | skip: LegalPage default export 시그니처 그대로, 신규 모듈만 추가 | 안 돌림: 무인 워커는 dev 서버를 띄우지 않는다 | 테스트: apps/web/components/reactions/__tests__/privacy-placement.test.ts ← V1 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 4, apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts ← V1, V3 — 케이스 4개 / 화면 동작 4, apps/web/lib/__tests__/legalPageEdition.test.ts 「개인정보처리방침 화면은 반응 기록 항목과 조항 번호를 빼면 판 조건이 꺼진 렌더와 문자열 전체가 같다」 ← V3 (기존 시험 고침)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 문서만 · 배포 체크리스트 2.2절 자리·개정일 줄을 `privacy-placement.ts` 의 `REACTION_PLACEMENT`·`PRIVACY_REACTION_REVISED_AT` 에 맞춤 / V4 충족 · gate_verify green 5 | skip: 문서만 바꿈 | 해당 없음(문서) | 테스트: 미작성. 문서만 바꿔 판정 로직이 없다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 문구 값(ko·en 각 4값)은 TASK-7.md N절 「처리방침 항목 문구」 표 그대로 `result-reaction-privacy.json` 에 옮깁니다. 대조표(출처 줄 포함)는 그 소절을 가리켜 PR 본문에 씁니다. 이 worktree 사본에는 그 소절이 없어 값을 이 문서에 적지 않았습니다. 인수 테스트(`support/copy.ts` 의 `PRIVACY_KO`)가 정하는 것은 ko 제목 `결과 반응 기록` 과 머리말 `모으는 항목:`·`쓰는 목적:`·`보관 기간:` 뿐입니다.
- 인수 테스트 실행: `corepack pnpm test integration_test/acceptance/result-expectation-gap/privacy-item.test.ts`. ko 경우는 통과하고 en 경우는 en 판이 draft 라 판 없음 렌더 실패가 예상됩니다.
- 사전 조사 근거: TASK-0a 대응표(판별 조항 수와 보관·파기 순번), `lib/legal.ts` 의 `editionFor`, KR.ko 처리방침의 `updatedAt 2026-10-23`, `previousLabel`, `previous` 두 건.
