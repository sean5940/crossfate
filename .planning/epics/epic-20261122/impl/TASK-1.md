<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-26
last-reviewed: 2026-11-26
status: active
epic-key: epic-20261122
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261122/brief.md
  - .planning/epics/epic-20261122/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 예전 일러스트 64장 되살리기·그림 판 값·공유 이미지

## 판정 요약

- 만드는 것: `e7968547^` 의 webp·jpg 64장을 git 으로 되살리고 평면 그림 32장을 걷는다. 반입 스크립트를 webp·jpg 판으로 바꾸고 매니페스트와 `ART_VERSION` 을 스크립트 출력대로 쓴다. 주소 함수 셋과 `typeArtDataUri`·`OgTypeArt` 를 채운다. 두 공유 이미지가 jpg 를 라일락 띠 16px 원에 싣는다. 옛 모듈과 옛 시험 넷을 걷는다.
- 지금 판정할 것: 반입 스크립트의 「되돌릴 판」. task·context 는 `e7968547^` 를 래스터 판이라 적었다. 실제로 그 커밋의 스크립트는 평면 그림 판이다. 래스터 판은 `edd23e00^` 에 있다. 그 판은 원본 PNG 를 sharp 로 줄여 webp·jpg 를 만드는 스크립트라 그대로 되살리면 ADR 2.1 의 「다시 인코딩하지 않는다」 와 부딪힌다. 그래서 지금 구조(실행 진입 판정·`buildTypeArtOutputs`·`--check`)를 두고 그림 판 값 식만 `edd23e00^` 판에서 가져왔다(1절 A1).
- 남은 위험: 운영 Workers 에서 공유 이미지가 jpg 를 얻는 길(자기 주소 fetch)은 자동 시험이 보지 못한다. 배포 직후 점검이 본다. TASK-2 가 머지되기 전까지 에픽 브랜치의 세 화면은 걷어 낸 평면 그림 주소를 가리킨다(task N절에 적힌 중간 상태).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1 반입 스크립트: 인자 `<그림 폴더>` 는 완성된 webp·jpg 64장이 든 폴더다(원본 PNG 폴더가 아니다). 다른 폴더면 64장을 바이트 그대로 `public/types` 로 복사하고 같은 폴더면 복사하지 않는다. 그 뒤 매니페스트(유형 키 → `{ webp, jpg }` sha256)와 `artVersion.ts` 를 쓴다. 그림 판 값 식은 `edd23e00^` 판 그대로다(폴더의 `.webp`·`.jpg` 를 이름 차례로 이름과 내용을 이어 sha256 한 앞 10자). 결과는 `1f5307ed7f` 로 2026-11-13 전 값과 같다.
- A2 `node` 실행: 워커 허용 목록이 `node scripts/import-type-art.mjs …` 를 거부했다. task N절대로 임시 탐침 시험이 `buildTypeArtOutputs(apps/web/public/types)` 의 `files` 내용을 출력하게 하고 그 글을 그대로 썼다. 탐침은 커밋하지 않고 지웠다. 게이트 시험 `type art outputs match import script` 와 인수 TC-003(자식 프로세스 `--check` 종료 0 포함)이 디스크와 함수 출력이 같은지 본다.
- A3 `typeArtDataUri` 의 길: 먼저 자기 주소 fetch(`requestOrigin()` + `/types/<이름>.jpg?v=<판 값>`)를 쓴다. `e7968547^` 의 공유 이미지 코드는 평면 그림을 같은 길로 읽었고 그보다 앞(커밋 49c1dadc 부터 2026-11-13 전까지) 운영 코드가 이 길로 jpg 를 읽었다. 그래서 확장자와 MIME 만 바꾼 꼴이다. fetch 가 실패하면(요청 문맥이 없거나 서버가 없는 시험) `node:fs/promises` 를 동적 import 해 `public/types/<이름>.jpg` 를 읽는다. 둘 다 실패하면 던지고 라우트가 받아 문양으로 물러선다.
- A4 `/types/` 주소 글은 `type-art-path.ts` 한 곳에서 만든다. 공유 이미지가 jpg 주소를 얻으려고 `typeArtUrlForFile(fileName)` 을 이 파일에 더했다(6절 공개 시그니처 밖 보조 함수).
- A5 궁합 공유 이미지에서 그림을 못 얻었을 때 물러서는 번지는 판도 원 꼴로 바꾸고 line 테두리를 걷었다(그림 자리와 같은 꼴).
- A6 `e7968547^` 는 main 에서 닿는다(`git merge-base --is-ancestor e7968547^ origin/main` 종료 0).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/public/types/*.webp`·`*.jpg` | 추가 64 | `git checkout e7968547^ -- …` | read |
| `apps/web/public/types/*.svg` | 삭제 32 | `git rm` | read |
| `apps/web/public/types/README.md` | 수정 | 래스터 기준 안내 | read |
| `scripts/import-type-art.mjs` | 수정 | webp·jpg 판, `buildTypeArtOutputs`, `--check` | read |
| `apps/web/lib/artVersion.ts` | 수정 | 값 `1f5307ed7f`, 머리 주석 | read |
| `apps/web/lib/design/type-art.manifest.json` | 신규 | 스크립트 출력 | read |
| `apps/web/lib/design/type-art.ts`·`type-art-path.ts`·`type-art-server.ts` | 수정 | 스텁을 구현으로 | read |
| `apps/web/components/og/og-type-art.tsx` | 수정 | 원 + 라일락 띠 | read |
| 두 `opengraph-image.tsx` | 수정 | `typeArtDataUri` + `OgTypeArt` | read |
| `apps/web/lib/typeArt.ts` | 수정 | `shareArtSrc` 걷기 | read |
| `apps/web/server/result-view/result-reading.ts` | 수정 | import 한 줄을 `emblem-path` 로 | read |
| `apps/web/lib/design/type-emblems.ts`·`type-emblems.sha256.json` | 삭제 | 옛 모듈 | read |
| `apps/web/lib/design/__tests__/type-emblems.test.ts`·`type-emblems-render.test.ts`·`apps/web/lib/__tests__/typeArt.test.ts` | 삭제 | 게이트 시험 다섯으로 대신 | read |
| `apps/web/lib/design/__tests__/type-art.test.ts` | 수정 | 게이트 시험 다섯 더함 | read |
| `apps/web/test-support/__tests__/adr-0029-exports.test.ts` | 수정 | 옛 모듈 줄 걷기 | read |
| `docs/architecture.md` | 수정 | 공유 이미지 그림 길 설명 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 그림 64장 되살리기·반입 스크립트·주소·공유 이미지 | 2절 전부 | V1~V7 |

작은 변경 예외는 아니다(파일이 셋을 넘는다). 이어진 한 묶음이라 batch 하나로 두고 이 세션이 직접 구현했다.

커밋 규모 가드(파일 5개·200줄)가 한 커밋을 막아 책임별로 나눴다. 그림 파일은 유형마다 한 커밋(32개)이다. 스크립트는 「`buildTypeArtOutputs` 계산」과 「실행 경로·`--check`」 두 커밋이다. 그 뒤 출력 파일, 주소·data URI, 공유 이미지, 옛 모듈 걷기 순이다. 중간 커밋에서는 게이트 시험이 red 일 수 있다. 마지막 커밋에서 게이트를 돌렸다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `vitest run test/acceptance/epic-20261122` 에서 TC-002·003·004 | TC-002·003·004 green |
| V2 | 1 | unit | `vitest run apps/web/lib/design/__tests__/type-art.test.ts` | 6건 green |
| V3 | 1 | static·unit | `gate_verify.sh --base origin/epic/epic-20261122` | `GATE_VERIFY_RESULT=green` |
| V4 | 1 | static | `git diff --name-status epic/epic-20261122 -- apps/web/public/types` | A 64·D 32·M 1(README) |
| V5 | 1 | static | 게이트 시험 `type emblem module leaves no strings` | 0건 |
| V6 | 1 | static | 색 리터럴·`/types/` 글 검색 | 0건, `PASTEL_TOKENS`·`OgTypeArt`·`typeArtDataUri` 있음 |
| V7 | 1 | static | `git diff epic/epic-20261122 -- apps/web/lib/artVersion.ts` | 값 한 줄과 머리 주석 |

## 5. 리스크·트레이드오프

- 공유 이미지가 jpg 를 Workers 에서 얻는 길은 2026-11-13 전 운영 길과 같아 서리라 본다. 자동 시험은 이 길을 보지 못한다.
- 시험에서 `typeArtDataUri` 는 `localhost` 자기 주소 fetch 가 연결 거부로 실패한 뒤 파일을 읽는다. 시험 머신 80번 포트에 다른 서버가 떠 있으면 그 응답이 jpg 머리가 아니어서 버리고 파일을 읽는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 TC-002·003·004 passed(인수 묶음에서 실패 셋은 TC-001·005·009 로 TASK-2·3 몫). V2 6건 passed. V4 A 64·D 32·M 1. V5 게이트 시험 0건. V6 색 리터럴·`/types/` 0건. V7 값 `bd99a8e23e` → `1f5307ed7f` 와 머리 주석 | 미사용(qmd MCP 연결 실패, 관계는 파일 직접 읽기로 확인) | 생략: 게이트 시험을 구현 뒤에 썼다. 스텁 판에서는 `typeArtFileName`·`typeArtSrc`·`typeArtDataUri` 가 빈 글이라 네 시험이 red 였을 것이다(코드 대조) | `apps/web/lib/design/__tests__/type-art.test.ts`: `type art files are legacy raster only`, `type art outputs match import script`, `type art src is versioned webp`, `type art data uri is the jpg bytes`, `type emblem module leaves no strings`. `apps/web/test-support/__tests__/adr-0029-exports.test.ts`: 지운 모듈의 export 표 줄 하나를 걷었다(남은 표는 그대로 green) |

## N. Notes

- `typeArtDataUri` 가 고른 길: 자기 주소 fetch 를 먼저, Node 파일 읽기를 다음으로 둔다(1절 A3). `e7968547^` 의 옛 길은 `shareArtSrc(typeEmblemPath(k), requestOrigin())` 로 평면 그림을 자기 주소로 fetch 하는 길이었다. 2026-11-13 전 운영은 같은 함수로 `/types/<이름>.jpg` 를 fetch 했다.
- 반입 스크립트 되돌릴 판(1절 A1): `git log e7968547 -- scripts/import-type-art.mjs` 에서 평면 그림 판으로 바꾼 커밋은 `edd23e00` 이다.
