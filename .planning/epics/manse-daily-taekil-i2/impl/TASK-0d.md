<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: manse-daily-taekil-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
  - .planning/epics/manse-daily-taekil-i2/tasks/TASK-0d.md
  - .planning/epics/manse-daily-taekil-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d TC-001~015 인수 시험과 앞 에픽 시험의 새 기대값

## 판정 요약

- 만드는 것: 인수 시험 열다섯, 표본 전제를 보는 `env:` 시험 둘, 시험 도우미. 앞 에픽 시험 파일 여섯의 기대값도 고친다.
- 지금 판정할 것:
  1. TC-006 은 로컬 D1 사본의 행 수를 보라고 한다. 시험은 `next start` 서버가 쓰는 파일 저장소의 기록 수를 센다. 인수 시험 서버에 D1 을 붙인 전례가 없다. D1 에만 쓰는 길이 생기면 이 시험은 잡지 못한다.
  2. 타입 확인 명령은 종료 코드 1 로 끝난다. 새 시험 파일과 고친 앞 에픽 파일의 오류는 0건이다. 남은 3건은 이 task 가 바꾸지 않은 파일 둘에 전부터 있던 오류다. 자세한 줄은 7절에 있다.
- 남은 위험:
  - 시간 칸은 `1400` 네 자리(`type=time` 이면 `14:00`)로 넣는다. 출생지는 이름을 넣고 `role=option` 첫 항목을 고른다. 화면이 없을 때 정한 조작이라 구현이 다르면 도우미를 고쳐야 한다.
  - 끊김 뒤에 부산을 넣는 단계는 도시 목록이 이미 메모리에 있어야 통과한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-006 의 저장소 기준 | 테스트 계획 | 파일 저장소로 봐도 되는지 정한다 |
| 바꾸지 않은 시험 파일의 타입 오류 3건 | 별도 task | 7절에 적은 두 파일을 고칠지 정한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration 15건이 모두 `AssertionError` 로 실패. 수집 오류·건너뜀·todo 0건<br>V2 충족 · static 정한 `git grep` 0줄<br>V3 충족 · static `it(` 이름이 001~015 마다 하나<br>V4 충족 · integration TC-007·013·014 가 이벤트 목록을 매개변수까지 `toEqual` 로 본다<br>V5 충족 · static 정한 `git grep` 0줄 | 해당 없음(시험만 더했다) | 구현 전이라 스텁 위 red 가 이를 대신한다 | 테스트(`test/acceptance/manse-daily-taekil-i2/` 아래): `entries.test.ts` ← TC-001·009·014, `manse.test.ts` ← 002·003, `iljin.test.ts` ← 004·010, `taekil.test.ts` ← 005·011·012·013, `flow.test.ts` ← 006·007, `search.test.ts` ← 008·015<br>케이스 판단: 표본의 전제는 `test/acceptance/manse-daily-taekil-i2/env.test.ts` 2건이 엔진만 불러 확인하고 통과한다 |
| 2 | V6 충족 · integration 고친 시험과 이웃 시험 125건 가운데 5건 실패. 까닭은 입구나 주소 셋의 부재뿐이다. 지운 단언 0건<br>V7 은 이 batch 에서 타입 확인을 못 했다. batch 3 에서 했다<br>V8 충족 · static 바뀐 경로는 두 인수 시험 폴더와 이 문서뿐이다 | 해당 없음(시험만 고쳤다) | 해당 없음 | 테스트: `integration_test/acceptance/seo-geo-aeo/env.test.ts` ← 한국어 공개 주소 63개와 날짜 화면 셋, `robots-llms.test.ts` ← 링크 수·경로 집합·차례, `json-ld-quality.test.ts` ← 세 화면의 WebPage 1건. 도우미만 바뀐 `seo-geo-aeo` 001·005·049 와 `crossfate-s3-design-md` 004 도 새 기대를 본다 |
| 3 (검토 지적 재작업) | V7 충족 · static 새 시험 파일과 고친 앞 에픽 파일의 타입 오류 0건. 명령과 남은 3건은 7절에 있다<br>V1 다시 확인 · integration 15건이 모두 assertion 으로 실패. 수집 오류 0건<br>V6 다시 확인 · integration 117건 가운데 5건 실패. 실패한 시험은 batch 2 와 같다 | 해당 없음(시험만 고쳤다) | 해당 없음 | 새 시험은 없다. 타입만 고쳤다 |

## 7. 타입 확인

```
corepack pnpm typecheck test/acceptance/manse-daily-taekil-i2/tsconfig.typecheck.json --pretty false
```

- 보는 범위는 이 폴더의 `.ts` 전부와 이 task 가 고친 앞 에픽 파일 여섯이다. 이 파일들의 오류는 0건이다.
- 저장소의 `corepack pnpm typecheck` 는 인수 시험 경로를 보지 않는다. 그래서 범위를 적은 설정 파일을 이 폴더에 두었다.
- 명령은 종료 코드 1 로 끝난다. import 로 딸려 온 파일 둘에 오류 3건이 있다. 두 파일은 base 와 같아서 고치지 않았다.
  - `integration_test/acceptance/open-to-unlock/support/page-env.ts` 96행 TS2322, 169행 TS2769
  - `integration_test/acceptance/seo-geo-aeo/fixtures/private-pages.ts` 43행 TS2322
- 처음 돌렸을 때 난 오류는 두 곳을 고쳐 없앴다.
  - 저장소에 `@types/jsdom` 이 없다. 쓰는 만큼만 적은 `support/jsdom.d.ts` 를 더했다.
  - `seo-geo-aeo/support/page-call.ts` 가 `I18nProvider` 의 `children` 을 셋째 인자로 넘겼다. 속성으로 옮겼다. 렌더하는 내용은 같다.

## N. Notes

- 앞 에픽 시험 5건은 입구와 공개 주소를 더하는 TASK-2 까지 red 다. 고치기 전 base 에서 이 5건이 green 이었는지는 돌려 보지 않았다.
- llms.txt 안에서 세 주소의 자리는 묶지 않았다. 명세가 정하지 않았다. 링크 수와 경로 집합은 본다.
