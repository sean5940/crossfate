<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: active
epic-key: manse-daily-taekil-i2
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
related: [ADR-0081, UXDR-0074]
supersedes: null
superseded-by: null
---

# manse-daily-taekil-i2 — Task Index

## 1. 개요

이전 증분이 만든 만세력·오늘의 일진·택일 계산을 한국어 화면 셋으로 연다. 계산은 브라우저가 하고 출생 입력은 밖으로 나가지 않는다. 첫 화면과 개인 결과에 입구를 두고, 세 주소를 검색에 열고, 지표 이벤트 여섯을 보낸다(PRD REQ-001~009, ADR-0081, UXDR-0074).

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync manse-daily-taekil-i2     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify manse-daily-taekil-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0081 6절 스텁과 화면 라우트 셋, 이벤트 표, 시험 지원 파일 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 이 에픽 인수 시험(TC-001~015)과 실행 환경, 입구·주소가 늘어 깨질 앞 에픽 시험 고치기 | todo | TASK-0a | 8 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 택일 시작 날과 규칙 줄, 만세력·오늘의 일진·택일 화면 셋 | todo | TASK-0m | 9 |
| [TASK-2](./TASK-2.md) | 첫 화면·개인 결과의 입구, 검색 노출, 세 화면을 잇는 통합 흐름 | todo | TASK-0m, TASK-1 | 9 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행.

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

AC 와 TC 의 배정이다. 자동 TC 의 `authors` 는 모두 TASK-0d 다.

| AC | TC | green 으로 바꾸는 task |
|---|---|---|
| AC-manse-daily-taekil-i2-001 | 001, 009 | TASK-2 |
| AC-manse-daily-taekil-i2-002 | 002, 010, 011 | TASK-1 |
| AC-manse-daily-taekil-i2-003 | 003 | TASK-1 |
| AC-manse-daily-taekil-i2-004 | 004 | TASK-1 |
| AC-manse-daily-taekil-i2-005 | 005, 012 | TASK-1 |
| AC-manse-daily-taekil-i2-006 | 006 | TASK-2 |
| AC-manse-daily-taekil-i2-007 | 013 / 007, 014 | TASK-1 / TASK-2 |
| AC-manse-daily-taekil-i2-008 | 008, 015 | TASK-2 |

## N. Notes

계획의 까닭:

- 구현 task 를 둘로 나눈 까닭: 화면 셋과 엔진 고침만으로 제품 코드 1,200줄 안팎일 것으로 어림했다. 입구와 검색 노출까지 더하면 한 워커 세션에 넘친다. 두 task 의 경로가 겹치는 곳은 세 `page.tsx`(본문은 TASK-1, 메타와 JSON-LD 는 TASK-2)와 `lib/date-tools/entries.ts` 다. 그래서 deps 로 이었다.
- TASK-2 는 통합 흐름 task 다. 입구가 여는 화면과 이어 쓰기가 있어야 TC-006·014 가 green 이 된다. TASK-0m 뒤의 사슬은 둘이다.
- 인수 시험을 TASK-0d 에 둔 까닭: 인수 시험 경로는 QA 소유다. 엔지니어 task 가 쓰면 `foreign_owned` 로 막힌다. 앞 에픽 newyear-screens·crossfate-s3-design-md 와 같은 배정이다. TASK-0b 는 만들지 않았다.
- TASK-0c 는 만들지 않았다. CI 정의가 이미 있고 ADR-0081 7절이 workflow 를 바꾸지 않는다.
- 웹 venture 기본 task 셋(SEO 파일, 지표·동의, 바닥 법적 링크)을 따로 두지 않았다. 동의 배너, 법적 링크, robots·사이트맵·llms.txt 장치는 운영 사이트에 이미 있다. 이 에픽 몫은 구현 task 의 V 가 본다. 메타·canonical·JSON-LD·사이트맵은 TASK-2 V3·V5·V8, 이벤트 여섯은 TASK-1 V3 과 TASK-2 V1·V2, 법적 링크는 TASK-2 V8 이다.
- 앞 에픽 인수 시험 가운데 입구 수와 주소 수를 정확히 견주는 단언은 TASK-0d 가 먼저 고치고 TASK-2 V6 이 green 을 확인한다. 그 TC 이름은 다른 에픽 것이라 `authors` 에 넣지 않고 TASK-0d 2절에 적었다. 그 사이 CIC-0002 는 red 지만 비필수 체크다.

ADR-0081 이 「모른다」 고 남긴 것 가운데 S4a 가 Source(3454320c)에서 본 것:

- 첫 화면 기능 등록표(ADR-0078), `PAGE_KIND_LOCALES`(ADR-0076), 출생 시각 보정(ADR-0080)의 코드가 시작 커밋에 있다. 그래서 2.6 은 등록표를 채우는 쪽을 따른다.
- 개인 결과의 `branchTenGod` 은 이미 정기 기준이다. 만세력 표는 같은 뜻을 따로 셈한다. TASK-1 이 함수 하나로 합친다.
- 규칙 글은 이미 ADR-0080 의 규칙을 적고 있다. 지금 문장은 다섯이고 ADR 은 세 줄을 요구하므로 TASK-1 이 뜻을 잃지 않게 묶는다.

드레인 설정:

- 루트 `ultra.config.json` 이 심볼릭 링크로 이미 있어 고치지 않았다. 링크 대상이 이 세션의 읽기 범위 밖이라 `gates` 와 `allowlist` 는 확인하지 못했다. 단계 루프의 `ultra_config_check` 가 본다.
- 이 에픽의 V 가 쓰는 명령 접두는 `corepack pnpm`, `git grep`, `git diff`, `~/.ai-config/rust-bin/aic-gate-verify`·`aic-seo-static`·`aic-ui-lint` 다.

열린 점:

- 그림 원본 둘이 Source 에 없다. 책력 그림은 Product `references/korean-3d-kit/render/book-chaekryeok-closed.webp`, 빈칸 달력은 UX-03 이 `assets/gfx-01.svg` 로 적은 시안 그림이다(Product 안의 정확한 자리는 확인하지 못했다). 워커는 Product 를 읽지 못한다. TASK-1 이 시작하기 전에 사람이나 허브 세션이 `apps/web/public/date-tools/` 로 옮기면 시안대로 나온다. 옮기지 않으면 TASK-1 이 코드 SVG 로 그리고 멈추지 않는다.
- UXDR-0074 의 해시가 둘이다. 입력 매니페스트는 `0888d2dc…`, brief 의 승인 해시는 `4b53e207…` 다. 이 계획은 입력 사본을 따랐다. 두 판의 차이는 이 세션에서 볼 수 없었다.
- 하루 글과 까닭 글의 말맛 읽기(PRD N절)가 남아 있다. TASK-1 이 화면에서 읽고 어색한 글을 적는다. 고칠지는 그 뒤에 정한다.
- GA4 사용자 정의 측정기준 `tool`·`place`·`purpose` 를 이벤트 범위로 더하는 일은 운영자 몫이다(ADR-0081 N절).
- 앞 에픽 인수 시험, `aic-ui-lint`, `aic-seo-static` 의 지금 위반 수는 재지 않았다. 이 세션에는 셸이 없다. 그래서 V 를 「에픽 루트 대비 새 위반 0건」 으로 적었다.
