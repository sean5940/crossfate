<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: epic-20261122
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: REQ-epic-20261122-002, REQ-epic-20261122-003
tested-by: TC-epic-20261122-002, TC-epic-20261122-003, TC-epic-20261122-004
input-docs:
  - .planning/epics/epic-20261122/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 예전 일러스트 64장 되살리기·그림 판 값·공유 이미지

## 1. 목적

옛 커밋 `e7968547^` 의 webp·jpg 64장을 바이트 그대로 되살리고 평면 그림 32장을 걷는다. 반입 스크립트를 래스터 판으로 되돌려 매니페스트와 `ART_VERSION` 을 다시 내고, 그림 주소·파일 이름 함수를 채우고, 결과·궁합 공유 이미지가 그 유형의 jpg 를 띠 16px 원 자리에 싣게 한다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261122-002(64장을 옛 커밋의 파일 그대로 싣고 그림 판 값을 맞춘다), REQ-epic-20261122-003(공유 이미지에 예전 일러스트)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과·궁합 링크를 보냈을 때 미리보기 이미지에 예전 일러스트가 보인다. 그림 폴더에는 예전 일러스트 64장만 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 자산: `apps/web/public/types/`(webp 32·jpg 32 를 되살리고 평면 그림 32장을 걷는다), `apps/web/public/types/README.md`.
  - 반입: `scripts/import-type-art.mjs`(래스터 판, `buildTypeArtOutputs`, `--check`), 스크립트가 쓴 `apps/web/lib/artVersion.ts` 와 `TYPE_ART_MANIFEST_PATH` 의 매니페스트.
  - 주소·이름: `apps/web/lib/design/type-art.ts`·`type-art-path.ts`(스텁을 구현으로), `apps/web/lib/design/type-art-server.ts`(`typeArtDataUri`).
  - 공유 이미지: `apps/web/components/og/og-type-art.tsx`, `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`, `apps/web/app/[locale]/match/[id]/opengraph-image.tsx`, `apps/web/lib/typeArt.ts`(`shareArtSrc` 정리).
  - 걷기: `apps/web/lib/design/type-emblems.ts`, `apps/web/lib/design/type-emblems.sha256.json`, 그 비인수 시험 둘(`apps/web/lib/design/__tests__/type-emblems.test.ts`·`type-emblems-render.test.ts`), `apps/web/test-support/__tests__/adr-0029-exports.test.ts` 의 옛 모듈 줄. `apps/web/server/result-view/result-reading.ts` 의 import 한 줄을 `emblem-path` 로 옮긴다.
  - 필수 게이트 시험 다섯: `apps/web/lib/design/__tests__/type-art.test.ts`(이름과 단언은 `context/TASK-0a.md` 1절 끝). 같은 일을 하던 `apps/web/lib/__tests__/typeArt.test.ts` 는 이 다섯으로 합친다.
- 명시적 제외 (non-goals): 화면 코드(`TypeArt.tsx`·`ResultBody.tsx`·`LockedMatchBody.tsx`·유형 해설·궁합 페이지)와 `emblem-path.ts` 걷기, 새 Key 를 요소에 다는 일, 앞 에픽 골든 HTML(TASK-2 몫). 그림 파일을 다시 인코딩·압축·크기 변형하는 일(PRD 6절 다음 증분). `PASTEL_TOKENS`·전역 CSS 값. 이벤트 코드. 공유 이미지의 배치·글자·바탕 빛·크기 1200×630. QA 소유 인수 시험 디렉터리. CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 공유 이미지의 점수 가림 갈래(`matchOgReveal`)와 칩·이름 배치. 그림을 못 얻었을 때 응답이 500 이 되지 않는 것. `apps/web/public/_headers` 의 그림 캐시 규칙(그림이 바뀌면 `v` 가 바뀌어야 한다). `hasTypeArt` 를 쓰는 유형 해설 페이지.

## 3. 의존성

- 선행 task: TASK-0m(그 아래 TASK-0a 의 스텁·시험 진입점과 TASK-0d 의 인수 테스트·골든)
- 외부 자원·결정: `context/TASK-1.md`(ADR 2.1·2.3 사본과 S4a 결정), `context/TASK-0a.md` 1~3절, TC 원문 `context/TASK-0d.md` 2절(TC-002·003·004). git 기록의 `e7968547^`. Cloudflare Workers + OpenNext 는 기존 설정 그대로이고 새 도구·계정·시크릿이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261122` 에서 TC-epic-20261122-002·003·004 가 green 이다(게이트 층: integration). 64장의 sha256 이 `e7968547^` 의 같은 파일과 같고, 스크립트가 낼 파일 내용이 디스크와 같고, 두 공유 이미지 요소의 `img` 가 결과 1개·궁합 2개이며 푼 바이트가 그 유형 jpg 와 같다.
- [ ] V2: `corepack pnpm test apps/web/lib/design/__tests__/type-art.test.ts` 에서 필수 게이트 시험 다섯(`type art files are legacy raster only`·`type art outputs match import script`·`type art src is versioned webp`·`type art data uri is the jpg bytes`·`type emblem module leaves no strings`)과 TASK-0a 의 `type art script import has no side effects` 가 green 이다(게이트 층: unit).
- [ ] V3: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static·unit). CIC-0001 의 명령과 같다.
- [ ] V4: `git diff --name-status epic/epic-20261122 -- apps/web/public/types` 가 webp 32줄·jpg 32줄 추가(A)와 평면 그림 32줄 삭제(D)이고 README 밖의 다른 줄이 없다.
- [ ] V5: `grep -rlE "typeEmblemPath|svgPaintColors|TYPE_EMBLEM_MANIFEST_PATH|type-emblems" apps/web/app apps/web/components apps/web/lib apps/web/server scripts/import-type-art.mjs` 가 0건이다(옛 모듈 이름이 이 에픽 범위의 소스에 남지 않는다. 게이트 시험 파일은 그 이름을 조각 이어 붙이기로 만든다).
- [ ] V6: `grep -cE "#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|oklch\(" apps/web/components/og/og-type-art.tsx` 가 0 이고 같은 파일에 `PASTEL_TOKENS` 가 있다. 두 `opengraph-image.tsx` 에 `OgTypeArt` 와 `typeArtDataUri` 가 있고 `/types/` 글이 없다(`grep -c "/types/"` 가 둘 다 0).
- [ ] V7: `git diff epic/epic-20261122 -- apps/web/lib/artVersion.ts` 에서 바뀐 줄이 `ART_VERSION` 값 한 줄과 머리 주석뿐이고 새 값이 `bd99a8e23e` 가 아니다. 그 값은 스크립트가 낸 값이다(V2 의 `type art outputs match import script` 가 같은 값을 본다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 파일 되살리기는 git 으로만 한다(`git checkout e7968547^ -- …`, `git rm …`). 그 명령이 워커 허용 목록에서 거부되면 파일을 내려받거나 다른 길로 다시 만들지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다(INDEX N절 열린 점).
- `node` 를 직접 돌릴 수 없으면 매니페스트와 `artVersion.ts` 는 `buildTypeArtOutputs` 가 낸 `files` 내용 그대로 쓴다. 손으로 값을 지어 넣지 않는다. V2 의 게이트 시험이 디스크와 함수 출력이 같은지 본다.
- `typeArtDataUri` 가 바이트를 얻는 길은 `context/TASK-1.md` 3절이다. 운영(Workers)에는 파일 읽기가 없고 시험은 서버 없이 직접 부른다. 어느 길을 골랐는지와 `e7968547^` 의 옛 길을 구현 문서 N절에 적는다.
- 공유 이미지 지름은 지금 코드 값(결과 380, 궁합 220)이고 띠만 16 이다. 원 꼴이고 line 테두리는 걷는다.
- 남은 위험: 이 task 가 머지된 뒤 TASK-2 전까지 에픽 브랜치의 화면은 걷어 낸 평면 그림 주소를 가리킨다(에픽 브랜치 안 중간 상태). 앞 에픽 인수 시험 가운데 화면 그림 파일을 읽는 것이 있으면 그 사이 red 일 수 있다. 이 task 의 `tested-by` 셋은 화면을 렌더하지 않아 영향이 없다. Workers 에서 공유 이미지가 jpg 를 얻는 길은 자동 시험이 보지 못한다. 배포 직후 점검 ⑤(ADR-0051 2.7)가 본다.
