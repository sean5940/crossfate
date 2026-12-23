<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: type-variety
task-id: TASK-0a
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 가르기 순수 함수·자기 칸 스텁·시험 도움·바꾸기 전 덤프 명령

## 판정 요약

- 만드는 것: 영역 값을 가르는 순수 함수, 자기 칸의 이름과 타입, 시험 도움, 바꾸기 전 덤프 명령이다.
  - 운영 상수 `TYPE_DOMAIN_CUTS` 는 옛 규칙 값 그대로다. 결과의 유형 키는 하나도 바뀌지 않는다.
- 지금 판정할 것: 없다. 새 가르는 값은 네 합격선을 모두 넘었다(아래 「합격선 미리 재기」).
- 남은 위험: 가장 큰 유형이 11.75% 로 합격선 12% 에 0.25%p 남는다. 판정 규칙이 바뀌면 다시 재야 한다.
- 관찰: `auditTypeKeys` 의 `before` 는 `ZERO_DOMAIN_CUTS` 를 직접 넘겨 센다. 운영 상수가 새 값으로 바뀐 뒤에도 옛 규칙과 견주기 위해서다.
- 관찰: 결과 화면 관측은 `NEXT_PUBLIC_SITE_URL` 을 스스로 넣는다. 덤프 명령은 vitest 밖의 환경값을 받지 않아 이 값이 없으면 실패했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit `type-cuts.test.ts`·`type-variety-cuts.test.ts`<br>V2 충족 · unit 표본 B 1,200건이 옛 본문과 같음, static `regenerate-reading-data.ts --check` 종료 코드 0<br>V3 충족 · unit `type-variety-exports.test.ts` 52건<br>V4 충족 · integration 덤프를 두 번 뽑아 `cmp` 로 같음을 확인. 표본 1,200·유형 페이지 32·결과 화면 34·공유 12/10/10<br>V5 충족 · unit 아래 「합격선 미리 재기」<br>V6 충족 · unit 단독 실행 1 skipped, 새 덤프 없음<br>V7 · static 게이트 결과는 PR 확인 기록에 적는다 | 미사용(새 심볼과 `typeKeyOf` 선택 인자만 더함) | `--sample type-variety-b` 시험은 명령을 고치기 전 종료 코드 1 로 red 였다. 덤프 명령은 사이트 주소를 넣기 전 `NEXT_PUBLIC_SITE_URL 이 없습니다` 로 실패했다 | 테스트: 새 4파일 `packages/axes/src/__tests__/type-cuts.test.ts`(가르기 셈), `apps/web/test-support/__tests__/type-variety-cuts.test.ts`(점검 표본의 가르는 값과 옛 규칙 유지), `apps/web/test-support/__tests__/type-variety-exports.test.ts`(이름·표본·경계·지문 명령), `apps/web/scripts/dump-type-variety-base.test.ts`(덤프 뽑기, 평소에는 건너뜀)<br>테스트 이름: 한국어 서술형<br>케이스 판단: 자기 칸은 스텁이라 이름과 기본값만 본다<br>주석 문체: 한국어 평서문 |

## N. Notes

### 합격선 미리 재기

점검 표본 A 로 `deriveDomainCuts` 를 부르고 그 값을 점검 표본 B 에 적용한 수다.

| 영역 | 출발 중앙값(`tieTo`) | `cut`(`tieTo`) | 표본 B 작은 글자 비율 전 → 후 |
|---|---|---|---|
| A | 0.3125 (positive) | 0.34375 (positive) | 26.08% → 46.25% |
| B | 0.1666666667 (positive) | 0.1666666667 (positive) | 32.58% → 49.00% |
| C | 0.125 (negative) | 0.1770833333 (positive) | 36.42% → 46.75% |
| D | 0.3333333333 (negative) | 0.28125 (positive) | 17.08% → 42.67% |
| E | -0.1048611111 (positive) | -0.1232638889 (positive) | 37.83% → 47.08% |

| 표본 B 의 수 | 바꾸기 전 | 새 가르는 값 | 합격선 |
|---|---|---|---|
| 나온 유형 수 | 32 | 32 | 32 |
| 실효 유형 수 | 15.46 | 23.10 | 20 이상 |
| 가장 큰 유형 비율 | 28.42% | 11.75% | 12% 이하 |
| 작은 글자 비율의 최솟값 | 17.08% | 42.67% | 40% 이상 |

- 표본 A 의 실효 유형 수: 옛 규칙 15.22, 출발 중앙값 21.51, 최종 21.99.
- 표본 B 에서 유형 키가 바뀌는 입력: 1,200건 중 819건.
- `context/TASK-0a.md` 2.1 의 미리 잰 값과 차이가 없다.

### 절기 표가 덮는 해

- `SOLAR_TERM_TABLE`(`packages/engines/src/solar-term-table.generated.ts`)에 자료가 있는 해는 1920~2027년이다.
- 1920~2029년 가운데 2028·2029년은 자료가 없다. `solarTerms.ts` 의 `jieEntry` 가 태양 황경으로 셈한다. 표는 넓히지 않았다.

### 유형 키나 이름을 저장하는 칸

- D1 표에 유형 키·유형 이름 전용 칸은 없다. `readings` 는 입력을 저장하고 유형은 열 때마다 셈한다.
- 열람 시점의 본문을 JSON 으로 담는 칸이 둘 있다.
  - `period_deep_snapshots.content`: 이미 연 기간 상세는 저장된 글을 그대로 보인다. 글 안에 유형 이름이 섞이는지는 확인하지 않았다(미확정).
  - `group_deep_kept_peers.content`: 타입은 `GroupDeepMemberContent`(축 이름·점수·풀이와 일 조언)다. 유형 키 칸이 없다.
- 공유 이미지 `apps/web/app/[locale]/result/[id]/opengraph-image.tsx` 는 요청마다 저장된 입력으로 유형 키를 셈한다. `open-next.config.ts` 에 증분 캐시 설정이 없어 서버가 이미지를 저장하는 칸은 없다.

### 덤프 뽑는 법

- 명령: `node apps/web/scripts/dump-type-variety-base.ts --base-commit <커밋 40자> --out <경로>`
- `--out` 을 빼면 `test/acceptance/type-variety/fixtures/base-dump.json` 에 쓴다. 이 task 는 그 경로에 쓰지 않았다.
- 결과 화면은 종류마다 유형 키가 바뀌는 입력 셋을 번호 순으로 먼저 담는다.
- 사이트맵 경로는 두 언어를 켠 `buildSitemap()` 의 118개다.
