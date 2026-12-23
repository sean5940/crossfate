<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: type-variety
task-id: TASK-2
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 태어난 날과 띠로 자기 칸을 정하고 글을 엮어 개인 결과에 보인다

## 판정 요약

- 만드는 것: 태어난 날 366가지와 입춘 기준 띠 12가지로 4,392칸을 가른다. 짧은 글 522개를 엮어 칸마다 다른 이름과 글을 낸다. 개인 결과의 유형 이름 다음에 보인다.
- 지금 판정할 것: 새로 지은 글 522개의 말투가 서비스에 맞는지 본다(`packages/narrate/src/birth-cell/`).
- 다르게 간 결정: 명세는 `computeDdi` 가 `ipchunDdiOf` 를 부르게 하라고 했다. `computeDdi` 는 시각 확인 여부도 필요해서 두 함수가 `ipchunYear` 와 `ddiOfYear` 를 함께 쓰게 했다. 띠 셈은 한 곳에만 있다.
- 다르게 간 결정: `release:build` 대신 `cf:build` 로 운영 빌드를 확인했다(아래 「운영 빌드」).
- 남은 위험: 글의 규칙은 시험이 지키지만 재미와 어색함은 사람이 읽어야 안다.
- 지금 판정할 것: 자기 칸 이름의 앞말은 날짜마다 하나다. 공유 링크를 받은 사람이 이름을 대조표와 맞추면 태어난 월·일을 알 수 있다. ADR-0079 2.9 가 공유 링크도 새 칸으로 열린다고 정해 그대로 두었다.
- 남은 위험: 이 가지에는 공유 그림 기준 파일이 옛 값이라 앞 에픽 인수 시험 5건이 실패한다. 에픽 가지의 `3f80a760` 이 기준을 바꿨고 그 커밋에서는 5건이 통과한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `release:build` 를 끝까지 돌리지 못했다 | 배포 단계(S6) | GA4 측정 ID 가 있는 환경에서 `release:build` 를 돌린다 |
| 자기 칸 이름으로 태어난 월·일을 되짚을 수 있다 | 사람 | 만든 사람에게만 보일지 정한다. 막으려면 `apps/web/app/[locale]/result/[id]/page.tsx` 에서 만든 사람일 때만 칸을 넘긴다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 칸 계산 | V1 충족 · TC-type-variety-005·006 통과. 띠 시험은 기대값을 고치지 않고 통과했다 | `computeDdi` 를 부르는 곳의 입력과 반환 모양은 그대로다 | 구현 전에는 칸 함수가 -1·null·빈 목록만 내 인수 시험이 실패했다 | 테스트: `packages/engines/src/__tests__/birth-cell.test.ts`(칸 번호·띠·없는 날)<br>테스트 이름: 한국어 서술형<br>케이스 판단: 입춘 당일 시각과 2월 29일처럼 띠나 날짜가 갈리는 경계를 본다<br>주석 문체: 한국어 평서문 |
| 2 글 | V2 충족 · TC-type-variety-007·009·010 통과<br>V3 충족 · 날짜 문장끼리 같은 구간이 19자를 넘지 않는지 단위 시험이 모든 짝을 본다 | `birthCellView` 는 결과 페이지 한 곳에서만 부른다 | 글을 처음 넣었을 때 금지 낱말 검사가 3건을 잡아 문장을 고쳤다. 규칙을 어긴 자료가 같은 검사에 걸리는 시험도 있다 | 테스트: `packages/narrate/src/__tests__/birth-cell.test.ts`(길이·중복·겹침·금지 낱말·엮기·화면용 값)<br>테스트 이름: 한국어 서술형<br>케이스 판단: 글 전체를 한 번에 검사하고 일부러 어긴 자료로 검사 자체를 확인한다<br>주석 문체: 한국어 평서문 |
| 3 화면 | V4 충족 · TC-type-variety-008·011·014~017 통과<br>V5 충족 · TC-type-variety-012·013 통과<br>V6 충족 · 아래 「화면 확인」<br>V7 충족 · 이 에픽 시험은 모두 통과했고 제품 결함은 0건이다. 아래 「인수 시험 결과」<br>V8 일부 미확인 · 아래 「운영 빌드」<br>V9 · 게이트 결과는 PR 확인 기록에 적는다 | `ResultBody` 의 이벤트를 보내는 자식에는 칸을 넘기지 않는다 | 화면을 고치기 전에는 유형 덩어리에 칸 요소가 없어 TC-type-variety-011 이 실패했다 | 테스트: `apps/web/components/result-layout/__tests__/ResultBody.test.tsx`(칸 문단의 순서와 개수)<br>테스트 이름: 한국어 서술형<br>케이스 판단: 2월생 네 문단, 3월생 세 문단, 칸이 없을 때 기존 마크업 그대로를 본다<br>주석 문체: 한국어 평서문 |

## N. Notes

### 화면 확인

- 지어낸 1992년 2월 4일 결과를 개발 서버에 띄워 `aic-web-shot` 으로 375·1280 폭과 375 다크를 찍었다.
- 셋 다 HTTP 200 이고 가로 넘침과 콘솔 오류가 없었다.
- 375 와 1280 그림은 직접 열어 보았다. 글이 넘치거나 겹치지 않고 낱말 사이에서만 줄이 바뀐다.
- 다크 그림은 열어 보지 않았다.
- `aic-ui-lint apps/web` 은 3건이다. 에픽 시작 커밋 `3454320c` 도 같은 3건이다.

### 다시 뽑은 렌더 스냅숏

- `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 을 vitest `-u` 로 다시 뽑았다.
- 두 파일 모두 유형 이름과 풀이 링크 사이에 칸 이름·글·근거 문장이 더해졌다. 지워지거나 바뀐 글은 없다.

### 인수 시험 결과

- 명령: `corepack pnpm test test/acceptance integration_test/acceptance`
- 글을 고친 커밋 `5ca45b52` 의 결과: 전체 2,327, 통과 2,294, 실패 5, 건너뜀 28. `--shard` 로 둘로 나눠 동시에 돌렸다.
- 실패 5건은 아래와 같고 이 task 의 base `450f17c4` 에서도 같은 이름으로 실패한다.
- 「시작 커밋에서 통과하던 시험」 기준으로는 유형 글자를 바꾼 앞 task 가 만든 실패다.

| 시험 | 실패한 단언 | 원인 |
|---|---|---|
| TC-epic-20261116-004, i2-006, i3-003 | 공유 그림 해시가 기준에 없는 꼴이다(82곳) | 공유 그림 기준 미갱신 |
| TC-epic-20261116-i2-007, i3-005 | 공유 그림 해시가 기준과 다르다(122칸) | 공유 그림 기준 미갱신 |

- 에픽 가지의 `3f80a760` 이 공유 그림 기준 파일을 바꿨다. 그 커밋을 따로 받아 위 5건이 든 시험 파일 다섯을 돌렸고 모두 통과했다. 이 가지와 합친 판에서는 돌리지 않았다.

### 리뷰 뒤 고친 글

- 뜻이 어색하거나 같은 칸에서 장면이 겹치는 문장을 골라 날짜 글·띠 글·잇는 문장을 고쳤다.
- 말띠 문장이 바뀌어 위 스냅숏 두 장을 한 번 더 뽑았다.- 글을 고친 뒤 단위 시험, 이 에픽의 글 시험, 생성 자료 대조(`regenerate-reading-data.ts --check`)는 통과했다.

### 운영 빌드

- `release:build` 는 「빌드 실패: GA4_MEASUREMENT_ID 가 비었다」 로 종료 코드 1 이 났다. 이 환경에는 측정 ID 가 없다.
- 같은 앱을 묶는 `cf:build` 는 성공했다.
- `aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 은 오류 10, 경고 0 이다. 에픽 시작 커밋 `3454320c` 를 따로 빌드해 잰 결과도 오류 10, 경고 0 이고 목록이 같다.
- 오류는 `index.html`·`robots.txt`·`llms.txt`·`sitemap.xml` 과 FAQ 구조화 데이터를 묶음 폴더에서 찾지 못했다는 내용이다. 이 앱은 그 주소를 Next 라우트가 낸다.
- 브라우저로 가는 묶음(`apps/web/.next/static`)에는 칸 글이 없다. 글 두 구절로 찾아 확인했다.
