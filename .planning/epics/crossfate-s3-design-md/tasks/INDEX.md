<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
epic-key: crossfate-s3-design-md
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
related: []
supersedes: null
superseded-by: null
---

# crossfate-s3-design-md — Task Index

## 1. 개요

서비스 모든 공개 화면을 조각보와 자개 디자인(DESIGN.md v5)의 공통 부품과 두 판 색으로 그리고, 첫 화면·뽑기·뽑기 결과의 배치를 새로 짠다. 뽑기 상자는 동작을 그대로 두고 한국 산통으로 바꾼다(PRD REQ-001~007, ADR-0078, UXDR-0073).

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync crossfate-s3-design-md     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify crossfate-s3-design-md   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0078 6절 진입점 스텁, 공용 파일 자리, 시험 빌드 길, 확인표 | todo | _N/A_ | 7 |
| [TASK-0d](./TASK-0d.md) | 이 에픽 인수 시험(TC-001~016), 빌드 셋 실행 환경, 새 배치로 깨질 앞 에픽 시험 고치기 | todo | TASK-0a | 8 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 두 판 토큰과 공통 부품 한 벌을 만들고 산통 소재를 들인 뒤 첫 화면을 그 부품으로 다시 짠다 | todo | TASK-0m | 14 |
| [TASK-3](./TASK-3.md) | 뽑기 상자를 산통으로 바꾸고 뽑기 화면과 결과 화면을 조각보 배치로 다시 그린다 | todo | TASK-1 | 10 |
| [TASK-4](./TASK-4.md) | 나머지 공개 화면에 공통 부품과 틀을 입히고 옛 부품을 지운 뒤 전 화면을 통합 확인한다 | todo | TASK-1, TASK-3 | 10 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-3
  ↓
TASK-4
```

AC 마다 덮는 TC 와 green 으로 만드는 task 다. TC 는 모두 TASK-0d 가 쓴다.

| AC | 우선순위 | TC | task |
|---|---|---|---|
| AC-crossfate-s3-design-md-001 | must | 001, 002 | TASK-4(001), TASK-1(002) |
| AC-crossfate-s3-design-md-002 | must | 009, 010, 014, 015 | TASK-4 |
| AC-crossfate-s3-design-md-003 | must | 003 | TASK-1 |
| AC-crossfate-s3-design-md-004 | must | 004, 011 | TASK-1 |
| AC-crossfate-s3-design-md-005 | must | 005 | TASK-3 |
| AC-crossfate-s3-design-md-006 | must | 006, 012, 013 | TASK-3 |
| AC-crossfate-s3-design-md-007 | must | 007, 016 | TASK-3 |
| AC-crossfate-s3-design-md-008 | should | 008 | TASK-4 |

## N. Notes

- 입력 blob: ADR-0078 `33a85b0f`, UXDR-0073 `9745d696`, prd `3dd5fb67`, test-plan `83c2f7cc`, analytics-spec `c72c172a`, keys.md `fbe30879`, UX-01 `6bd37128`, UX-02 `09f11ec7`, UX-03 `fa889df3`, DESIGN.md `d99660b0`.
- 반복 2: 게이트 `increment_check` 의 `increment_tasks_over`(게이트를 뺀 task 6개, 상한 5개)를 고쳤다. 첫 화면(옛 TASK-2)을 TASK-1 에 합쳐 5개가 됐다. 첫 화면은 공통 부품을 처음 쓰는 화면이고 AC-002 의 비교 기준이라 부품과 함께 바뀐다. TASK-3·4 의 번호는 그대로 두어 TASK-2 는 빈 번호다.
- 구현 task 를 셋으로 나눈 까닭: 공개 화면 열둘의 부품 교체, 배치 셋, 장면 물리까지라 한 워커 세션(제품 코드 약 1,200줄)을 넘는다. 토큰·부품·첫 화면(TASK-1), 장면과 뽑기·결과(TASK-3), 나머지 화면(TASK-4)은 주로 고치는 화면이 다르다. TASK-3 은 TASK-1 의 부품과 토큰을 import 해야 컴파일된다.
- 의존 사슬: TASK-0m 뒤는 TASK-1 → TASK-3 둘이다. TASK-4 는 나머지 전부에 기대는 통합 흐름 task 다. 전 화면을 한꺼번에 재는 TC(001·009·010·014·015)가 그 앞에서는 green 이 될 수 없다.
- TASK-0b 는 만들지 않는다(ADR-0069 하네스 결정). TASK-0c 는 `.github/workflows/ci.yml` 이 이미 있고 ADR-0078 7절이 바꾸지 않아 만들지 않는다.
- 인수 시험을 TASK-0a 가 아니라 TASK-0d 가 쓰는 까닭: `test/acceptance/` 가 QA 소유다. 형제 에픽 newyear-screens 와 같은 나눔이다.
- 웹 venture 기본 task 셋(SEO 파일, 지표·동의, 바닥 법적 링크)을 따로 두지 않았다. 운영 사이트에 이미 있고 이 에픽은 새 파일이나 이벤트를 만들지 않는다. 확인은 TASK-4 V7(`aic-seo-static` 0건)과 TC-004·005·011·012 가 한다.
- 드레인 설정: 루트 `ultra.config.json` 이 심볼릭 링크로 이미 있어 고치지 않았다. 링크 대상이 이 세션의 읽기 범위 밖이라 내용은 확인하지 못했다. 단계 루프의 `ultra_config_check` 가 본다. 이 에픽의 V 가 쓰는 명령 접두는 `corepack pnpm`, `node scripts/`, `git grep`, `git diff`, `~/.ai-config/rust-bin/aic-gate-verify`·`aic-seo-static`·`aic-ui-lint` 다.
- ADR 과 Source 가 다른 곳과 정한 길(근거는 각 task N절):

  | 다른 곳 | 정한 길 | task |
  |---|---|---|
  | 문구가 `messages/` 가 아니라 `apps/web/i18n/` 에 있다 | 있는 자리를 쓴다 | 0a |
  | `language-links.ts` 가 이미 있다 | 같은 파일에 6절 이름을 더한다 | 0a |
  | 신년 `kr-tokens.ts` 의 꼴이 6절과 다르다 | 정본을 옮기고 옛 이름은 재수출한다 | 1 |
  | 반입 스크립트 이름이 다르다 | 루트 `scripts/` 에 같은 꼴로 새로 둔다 | 1 |
  | 첫 화면에 신년 입구가 이미 있다 | 새 기능 입구가 대신한다 | 1 |
  | 장면 단위가 시제품과 다르다 | 배율 하나로 맞춘다 | 3 |
  | 용수철 판이 Source 에 없다 | 새로 만들고 Rapier 를 못 쓸 때 쓴다 | 3 |
  | 정지 그림 판이 `svg_only` 를 보낸다 | `fallback` 으로 바꾼다 | 3 |

- 열린 점:
  1. 산통 소재와 등급 그림 원본이 Product 에만 있다(`references/korean-3d-kit/` 의 `santong.glb`·`santong.webp`·`santong-top.webp`·`sangaji.webp`, `epics/crossfate-s3-design-md/ux/assets/` 의 `gfx-01.svg`·`gfx-02.lottie`). S4b 워커가 닿지 못하면 TASK-1 이 draft 로 멈춘다. S4b 전에 사람이 Source 로 옮겨 두면 막히지 않는다.
  2. ADR-0078 상류 확인 요청 1(기능 입구를 주소마다 하나로 읽기)은 답이 오기 전까지 (가)로 간다. 답이 바뀌면 TASK-1 의 등록표와 TC-004 기대표만 고친다.
  3. 앞 에픽 렌더 스냅숏(`match-share-box.free.html`, `epic-20261104` 골든)을 TASK-4 가 다시 뽑는다. Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 이 경로가 있는지 확인하지 못했다. 없으면 그 키에 스냅숏 glob 을 더해야 엔지니어 PR 이 막히지 않는다.
  4. S6 전에 무료 열기의 운영 값과 약관 게시 시점을 확인한다. `FREE_OPEN` 은 Source 에 배선돼 있다. 꺼진 채로 나가면 첫 화면에서만 가격이 사라지므로 release-report 에 적고 사람에게 알린다(PRD N절).
  5. `release.json` 의 `adr` 이 임시 번호 ADR-9001 이다. 스모크 경로 `/ko`·`/ko/omikuji` 가 접두어 없는 주소로 옮겨 가는지는 TASK-0a 확인표 5번이 적는다. 고치는 일은 S3 문서 몫이다.
  6. 등급 그림 아홉 장은 TASK-3 이 새로 그린다. 시안은 대길 하나뿐이라 사람이 PR 화면에서 본다.
