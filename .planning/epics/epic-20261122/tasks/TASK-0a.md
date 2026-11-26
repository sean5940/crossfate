<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: epic-20261122
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/epic-20261122/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 인터페이스 스텁과 시험 진입점

## 1. 목적

ADR-0051 6절의 새 심볼을 스텁으로 세우고 인수 시험이 쓸 시험 진입점(`apps/web/test-support/type-art.ts`)을 실제로 도는 꼴로 채운다. 인수 테스트는 이 task 가 쓰지 않는다. 이 저장소는 `test/acceptance/`·`integration_test/acceptance/` 가 QA 소유라 엔지니어 PR 이 쓰면 `foreign_owned` 로 막힌다. 그래서 lite 경로의 「TASK-0a 가 인수 테스트를 함께 쓴다」 를 TASK-0d(QA)로 갈랐다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261122-001~007 의 시험이 import 할 심볼과 진입점
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 새 심볼이 컴파일되고 기존 화면·공유 이미지·기존 시험이 그대로다. TASK-0d 의 인수 테스트가 이 심볼을 import 해 컴파일되고 assertion 으로 실패한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 스텁(타입 기본값을 돌려준다): `apps/web/lib/design/type-art.ts` 의 `typeArtFileName`·`typeArtSrc`(빈 글), `apps/web/lib/design/type-art-path.ts` 의 `typeArtFileNameForArt`·`typeArtSrcForArt`(빈 글), `apps/web/lib/design/type-art-server.ts` 의 `typeArtDataUri`(빈 글로 풀리는 Promise), `apps/web/components/og/og-type-art.tsx` 의 `OgTypeArt`(색 리터럴 없는 빈 `div`).
  - 실제 값으로 쓰는 상수: `type-art.ts` 의 `LEGACY_TYPE_ART_REV`·`TYPE_ART_PUBLIC_DIR`·`TypeArtFormat`·`TYPE_ART_MANIFEST_PATH`·`TYPE_ART_BAND_PX`·`OG_TYPE_ART`(지름은 지금 코드 값 380·220, 띠 16), `apps/web/components/type-art-ux-key.ts` 의 `TYPE_ART_UX_KEYS`(새 Key 셋). 값과 자리는 `context/TASK-0a.md` 3절이다.
  - 반입 스크립트 `scripts/import-type-art.mjs`: 실행 진입 판정을 넣어 import 만으로는 아무것도 실행하지 않게 한다. `buildTypeArtOutputs(dir)` 를 스텁으로 내보낸다(`{ manifest: {}, artVersion: '', files: [] }`). `--check` 인자가 오면 아무것도 쓰지 않고 종료 1 로 끝낸다(구현은 TASK-1). 인자 하나로 부르는 지금 동작은 그대로다.
  - 시험 진입점(실제로 돈다): `apps/web/test-support/type-art.ts` 의 `SVG_ERA_ART_VERSION`(epic root 의 `ART_VERSION` 글자 그대로, 주석에 그 main 커밋 sha 40자), `TYPE_ART_SCREEN_FILES`, `legacyTypeArtSha256`, `workingTypeArtSha256`, `renderTypeArtScreensForTest`, `fetchPublicAssetForTest`, `ogImageElementForTest`. 앞 에픽 진입점(`apps/web/test-support/epic-20261104/`)을 불러 쓴다.
  - 게이트 시험 하나: `apps/web/lib/design/__tests__/type-art.test.ts` 에 `type art script import has no side effects`(스크립트를 import 해도 `apps/web/lib/artVersion.ts` 와 매니페스트 글이 앞뒤로 같고 `buildTypeArtOutputs` 가 함수다).
  - 확인 기록: `context/TASK-0a.md` 6·7절의 확인 항목 가운데 「워커가 본다」 로 남은 것의 답을 구현 문서(`.planning/epics/epic-20261122/impl/TASK-0a.md`) N절과 PR 본문 발견 목록에 적는다.
- 명시적 제외 (non-goals): 그림 파일(`apps/web/public/types/`), `artVersion.ts` 값, 화면 코드(`TypeArt.tsx`·`ResultBody.tsx`·`LockedMatchBody.tsx`·유형 해설·궁합 페이지), 두 `opengraph-image.tsx`, 옛 모듈(`type-emblems.ts`·`emblem-path.ts`) 걷기, Key 를 요소에 다는 일, 인수 테스트와 골든(`test/`·`integration_test/` 아래 어떤 파일도 쓰지 않는다), CI workflow, `ultra.config.json`. 앞 에픽 골든 HTML(TASK-3 몫).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 반입 스크립트의 지금 실행 동작과 `apps/web/lib/__tests__/typeArt.test.ts` 가 지키는 그림 판 값. 스텁이 기존 export 이름과 겹치면 import 가 흔들린다. 새 이름만 더한다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: `context/TASK-0a.md`(6절 시그니처 사본, Source 확인 기록, S4a 결정, Key 레지스트리). git 기록에서 `e7968547^` 에 닿아야 `legacyTypeArtSha256` 이 선다. 새 외부 도구·계정·의존성이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm typecheck` 가 오류 0건이다. 6절의 새 심볼(`typeArtFileName`·`typeArtSrc`·`typeArtDataUri`·`OgTypeArt`·`OG_TYPE_ART`·`TYPE_ART_UX_KEYS`)과 시험 진입점 일곱이 `context/TASK-0a.md` 1·3절 시그니처대로 import 된다(게이트 층: static).
- [ ] V2: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 인수 테스트를 뺀 CI 필수 체크(CIC-0001 2번)와 같은 명령이고 기존 시험이 모두 그대로 선다(게이트 층: unit).
- [ ] V3: `corepack pnpm test apps/web/lib/design/__tests__/type-art.test.ts` 에서 `type art script import has no side effects` 가 green 이다. 스크립트를 import 한 앞뒤로 `apps/web/lib/artVersion.ts` 글이 같다(게이트 층: unit).
- [ ] V4: `git diff --name-only epic/epic-20261122` 의 경로가 `apps/web/lib/design/`, `apps/web/components/og/`, `apps/web/components/type-art-ux-key.ts`, `apps/web/test-support/`, `scripts/import-type-art.mjs`, `.planning/epics/epic-20261122/impl/` 아래에만 있다. `test/`·`integration_test/`·`apps/web/public/`·`apps/web/app/` 변경이 없다.
- [ ] V5: `git diff epic/epic-20261122 -- apps/web/lib/artVersion.ts apps/web/components/TypeArt.tsx apps/web/lib/design/type-emblems.ts apps/web/lib/design/emblem-path.ts` 가 빈 출력이다(값과 화면을 바꾸지 않았다).
- [ ] V6: `grep -nE "ux\.epic_20261122\.0[23]\.type_(art|name)" apps/web/components/type-art-ux-key.ts` 의 출력에 `02.type_art`·`03.type_art`·`03.type_name` 세 Key 가 `context/TASK-0a.md` 4절 글자 그대로 한 번씩 있다. `grep -c "e7968547" apps/web/lib/design/type-art.ts` 가 1 이상이다.
- [ ] V7: `grep -cE "#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|oklch\(" apps/web/components/og/og-type-art.tsx` 가 0 이다(스텁에도 색 리터럴이 없다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- `TYPE_ART_SCREEN_FILES` 는 TC-008 이 색 리터럴 0건을 보는 목록이다. 이 task 는 `apps/web/components/TypeArt.tsx`, `apps/web/components/og/og-type-art.tsx`, 두 `opengraph-image.tsx` 와 TASK-2 가 고칠 호출 자리(`components/result-layout/ResultBody.tsx`, `components/match/LockedMatchBody.tsx`, `app/[locale]/type/[slug]/page.tsx`)를 적는다. TASK-2 가 실제로 고친 파일에 맞춰 마지막에 고친다.
- `ogImageElementForTest` 는 두 `opengraph-image.tsx` 를 고치지 않고 요소를 얻는다(예: `next/og` 의 `ImageResponse` 를 대역으로 바꿔 첫 인자를 붙잡는다. 라우트를 부르는 꼴은 `test-support/epic-20261104/screens.ts` 의 `fetchOgImageForTest` 와 같다). 이 길이 서지 않으면 라우트 파일을 고치지 말고 그 까닭을 PR 발견 목록에 적는다. TASK-1 이 공유 이미지를 고칠 때 맞춘다.
- `renderTypeArtScreensForTest` 는 유형 32개마다 그 유형이 나오는 생년월일을 결정적으로 찾는다. 찾은 값을 모듈 안에 기억해 두어 TC-001 의 96번 렌더가 되풀이해 찾지 않게 한다.
- 남은 위험: `e7968547^` 에 닿지 못하면 `legacyTypeArtSha256` 이 `Error('legacy type art commit unreachable')` 을 던진다. 그때는 값을 지어 넣지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다(ADR-0051 2.1: 같은 폴더 트리 id 의 main 조상 커밋을 찾는 일은 사람이 확인한다).
