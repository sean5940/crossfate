# TASK-1 컨텍스트: 파일 되살리기·그림 판 값·공유 이미지

원본과 해시(입력 매니페스트 git_blob):

- `decisions/adr/0051-legacy-type-art-restore.md` 9ae2941d9abc1f33772aa61bcc4a92c32fd4610a (2.1·2.3 사본)
- `decisions/uxdr/0044-legacy-type-art-lilac-band.md` 998d42734d52ffb63a454e5142eef6a54b80422f (공유 이미지 대목 사본)
- 이 task 가 green 으로 만드는 TC 원문은 `context/TASK-0d.md` 2절에 있다: TC-epic-20261122-002·003·004. 6절 시그니처 사본과 Source 확인 기록은 `context/TASK-0a.md` 1~3절에 있다.

## 1. ADR-0051 2.1 파일 되살리기와 그림 판 값(REQ-002, AC-002·003) 사본

- 되살리는 명령은 저장소 루트에서 `git checkout e7968547^ -- 'apps/web/public/types/*.webp' 'apps/web/public/types/*.jpg'` 다. 파일을 내려받거나 다시 인코딩하거나 편집기로 저장하지 않는다. 그 뒤 `git rm 'apps/web/public/types/*.svg'` 로 SVG 32장을 걷는다(PRD N절: 어느 화면도 가리키지 않게 되므로 폴더에서 걷는다. git 기록에 남는다).
- 기준 커밋은 상수 `LEGACY_TYPE_ART_REV = 'e7968547^'` 한 곳에 둔다. 첫 task 가 그 커밋이 main 에서 닿는지(`git merge-base --is-ancestor`) 확인한다. 닿지 않으면(스쿼시 머지로 가지 커밋만 남은 경우) 같은 폴더 트리 id(`git rev-parse <rev>:apps/web/public/types`)가 같은 main 조상 커밋을 찾아 상수 옆 주석에 적는다. 상수 값은 PRD 가 정한 `e7968547^` 그대로 둔다.
- 반입 스크립트 `scripts/import-type-art.mjs` 는 `e7968547^` 판(webp·jpg 를 읽어 매니페스트와 `ART_VERSION` 을 쓰던 판)으로 되돌린다. TASK-3 이 SVG 에 맞추려고 바꾼 부분만 되돌리고 그 뒤 다른 변경이 있으면 남긴다(첫 task 가 `git diff e7968547^ HEAD -- scripts/import-type-art.mjs` 로 본다). 매니페스트와 `artVersion.ts` 는 손으로 고치지 않고 `node scripts/import-type-art.mjs apps/web/public/types` 가 쓴 것만 커밋한다(DESIGN.md U-14).
- 스크립트에 쓰지 않는 확인 길 둘을 더한다. (1) 내보낸 순수 함수 `buildTypeArtOutputs(dir)` 가 스크립트가 쓸 매니페스트와 `ART_VERSION` 을 계산해 돌려준다. (2) `--check` 인자는 그 값을 디스크의 파일과 견줘 같으면 종료 0, 다르면 다른 항목을 한 줄씩 내고 종료 1 이며 아무것도 쓰지 않는다. AC-003 의 「다시 돌리면 작업 트리에 차이가 없다」 는 이 둘로 본다(워커 세션에서 `node` 실행이 막혀도 시험이 같은 함수를 부른다. epic-20261104 발견 목록 2026-11-13 TASK-3 셋째 줄).
- `ART_VERSION` 은 스크립트가 낸 값을 그대로 쓴다. 파일과 스크립트가 2026-11-13 전과 같으면 옛 값(`1f5307ed7f`, 발견 목록의 옛 주소)으로 돌아올 것으로 본다. 그 글자를 시험이 단언하지는 않는다. 단언은 「화면 주소의 `v` 가 `ART_VERSION` 과 같다」 와 「`ART_VERSION` 이 `SVG_ERA_ART_VERSION` 과 다르다」 둘이다. `SVG_ERA_ART_VERSION` 은 첫 task 가 되돌리기 전 커밋(epic root 가 갈라진 main 커밋)의 `ART_VERSION` 을 글자 그대로 적은 시험용 상수이고 그 커밋 sha 를 주석에 적는다.
- 매니페스트의 키 집합은 `TYPE_KEYS`(ADR-0026, 32개)와 같다. 파일 이름의 앞부분(예: `stone-bee`)과 유형 키의 대응은 `e7968547^` 의 대응 그대로이고 `typeArtFileName(typeKey, format)` 한 곳이 낸다.

## 2. ADR-0051 2.3 공유 이미지의 그림(REQ-003, AC-004) 사본

- 공유 이미지는 jpg 를 읽는다. 근거: `ImageResponse`(Satori)는 webp 를 그린다는 보장이 없고 2026-11-13 전 운영 코드가 `public/types/*.jpg` 를 그대로 썼다(DESIGN.md U-14). 예전 일러스트가 형식 둘(webp·jpg)인 까닭이 이것이다(venture-brief A-epic-20261122-04). 화면은 webp, 공유 이미지는 jpg 이고 둘 다 예전 일러스트 64장 안의 파일이다.
- 두 `opengraph-image.tsx` 는 `typeArtDataUri(typeKey)` 로만 그림을 얻는다. 이 함수는 그 유형의 jpg 파일 바이트를 그대로 base64 로 실은 `data:image/jpeg;base64,…` 를 돌려준다(다시 인코딩하지 않는다). 파일을 읽는 길은 `e7968547^` 의 공유 이미지 코드가 jpg 를 읽던 길을 되살린다(2026-11-13 전까지 Workers 운영에서 돌던 길). 지금 코드가 SVG 를 읽는 길이 같은 꼴이면 확장자만 바꾼다. 어느 쪽인지는 첫 task 가 확인해 N절에 적는다.
- 틀은 `OgTypeArt` 조각 하나가 그린다: 지름 `diameter` 원 `img`(`borderRadius` 원, `objectFit: 'cover'`)를 `PASTEL_TOKENS.lilac` 바탕의 원(지름 `diameter + 2 × band`)이 감싼다. 감싼 원에 `margin: -band` 를 주어 그림 상자의 자리와 이웃 요소의 자리가 띠가 없을 때와 같다. 값은 `OG_TYPE_ART`(결과 지름 360·띠 16, 궁합 지름 300·띠 16)다. 지금 코드의 그림 지름이 다르면 코드 값을 두고 띠만 16 으로 둔다(UX-01·03 og 절). Satori 가 지원하는지 불확실한 `outline`·상자 그림자 퍼짐을 쓰지 않는다.
- 배치·글자·바탕 빛·크기 1200×630 은 지금 공유 이미지 그대로다. 두 파일과 `og-type-art.tsx` 의 색은 `PASTEL_TOKENS` 에서만 오고 색 리터럴이 0개다(AC-006). 결과 이미지에 그림 하나, 궁합 이미지에 둘이다.
- AC-004 관측: 응답(상태 200, `image/png`, 1200×630)은 앞 에픽 진입점 `fetchOgImageForTest(kind, id)` 로 본다. 그림은 새 진입점 `ogImageElementForTest(kind, id)` 가 `ImageResponse` 에 넘기는 JSX 를 돌려주므로 시험이 그 안 `img` 를 세고(결과 1, 궁합 2) 각 `src` 가 그 유형의 `typeArtDataUri` 값과 같은지, base64 를 푼 바이트의 sha256 이 `public/types/<이름>.jpg` 파일의 것과 같은지 본다(「읽는 파일이 64장 안」). 그래서 사람 눈 없이 자동으로 판정된다(epic-20261104 테스트 계획 N절 2 가 요청했던 `ogImageElement` 를 이 에픽이 둔다). 남색 그림이 파스텔 바탕에서 어떻게 보이는지는 S5 화면 검토가 본다.

## 3. S4a 가 머지본에 맞춰 정한 것

`context/TASK-0a.md` 2·3절의 Source 확인 기록을 먼저 읽는다. 아래는 이 task 에 걸리는 것만 다시 적는다.

- `ART_VERSION` 의 자리는 `apps/web/lib/artVersion.ts` 다. 옮기지 않는다. 매니페스트 자리는 TASK-0a 가 정한 `TYPE_ART_MANIFEST_PATH` 다.
- 반입 스크립트는 지금 저장소 루트를 cwd 로 가정한다. `buildTypeArtOutputs(dir)` 는 cwd 와 상관없이 같은 값을 내야 한다(인수 시험과 게이트 시험이 vitest 프로세스에서 부르고 TC-003 은 `os.tmpdir()` 아래 폴더를 넘긴다). 저장소 안 파일(유형 이름 대응)은 스크립트 파일 자리 기준으로 찾는다. `files[].path` 는 저장소 루트 기준이다. 그림은 디코딩하지 않고 바이트만 읽는다. 그림 판 값에 폴더 자리를 섞지 않는다(TC-003 (3): 사본 폴더의 값이 `ART_VERSION` 과 같다).
- 그림 판 값 계산은 `e7968547^` 판의 식을 따른다. 그 식이 webp·jpg 가운데 한 형식의 바이트만 읽어도 된다(TC-003 은 두 형식을 함께 바꿔 본다).
- 공유 이미지 지름은 지금 코드 값이다: 결과 380, 궁합 220. 띠는 16 이다(`OG_TYPE_ART`, TASK-0a 가 적었다). 지금 `img` 의 `borderRadius: 28`·`24` 와 line 2px 테두리는 걷는다(UXDR-0044: 원, 선 없음). 궁합 사람 칸 너비 280 은 그대로다(220 + 2×16 = 252 가 든다).
- `typeArtDataUri` 가 jpg 바이트를 얻는 길. 조건은 둘이다.
  - 운영(Cloudflare Workers)에서는 파일 읽기가 없다(`apps/web/lib/typeArt.ts` 머리말). 지금 길은 정적 자산을 자기 주소로 `fetch` 하는 `shareArtSrc(path, origin)` 이다. `e7968547^` 의 길이 이것과 같은 꼴이면 확장자와 MIME 만 바꾼다.
  - 시험(TC-004 (3), 게이트 시험 `type art data uri is the jpg bytes`)은 서버 없이 `typeArtDataUri(k)` 를 32번 직접 부른다. 자기 주소 `fetch` 만으로는 시험에서 그림을 얻지 못한다.
  - 그래서 Node 에서 파일을 읽을 수 있으면 `apps/web/public/types/<이름>.jpg` 를 읽고, 읽을 수 없는 실행 환경에서는 자기 주소 `fetch` 로 물러서는 꼴을 권한다. 시그니처는 6절 그대로 `typeArtDataUri(typeKey): Promise<string>` 이고 요청 주소가 필요하면 함수 안에서 `requestOrigin()` 을 부른다. 두 길 모두에서 그림을 얻지 못하면 6절대로 `Error` 다.
  - 공유 이미지 라우트가 그 `Error` 를 받아 지금의 문양(`EmblemBars`·번지는 판)으로 물러서는 코드는 남겨도 된다(응답 500 을 막는다). 단 시험 문맥에서는 `img` 가 결과 1개·궁합 2개여야 한다.
- `apps/web/lib/typeArt.ts` 의 `shareArtSrc` 는 쓰는 곳이 없어지면 걷는다. `hasTypeArt`·`requestOrigin` 은 다른 곳이 쓰면 남긴다.
- 이 task 는 평면 그림 32장을 걷는다. 그 파일을 읽는 비인수 시험(`apps/web/lib/__tests__/typeArt.test.ts`, `apps/web/lib/design/__tests__/type-emblems.test.ts`·`type-emblems-render.test.ts`)은 6절 게이트 시험 다섯으로 대신하고 `apps/web/test-support/__tests__/adr-0029-exports.test.ts` 123행의 옛 모듈 줄을 걷는다. `apps/web/public/types/README.md` 를 래스터 기준으로 고친다.
- `apps/web/lib/design/emblem-path.ts`(`emblemPathForArt`)는 화면 셋이 아직 쓴다. 이 task 는 지우지 않는다(TASK-2 가 지운다). `server/result-view/result-reading.ts` 가 `type-emblems` 에서 다시 내보낸 `emblemPathForArt` 를 import 하므로 그 import 한 줄만 `emblem-path` 로 옮긴다.
- 이 task 가 머지된 뒤 TASK-2 가 머지되기 전까지 에픽 브랜치의 화면은 걷어 낸 평면 그림 주소를 가리킨다. 에픽 브랜치 안의 중간 상태이고 main 으로는 TASK-2 뒤에만 간다.

## 4. UXDR-0044 공유 이미지 대목(사본)

- 공유 이미지: 배치·글자·바탕 빛은 지금 공유 이미지 그대로이고 그림 자리만 예전 일러스트와 띠 16px 로 바뀐다. 띠 색은 화면과 같은 토큰 원천에서 온다. 공유 이미지 코드에 색 리터럴을 두지 않는다(AC-epic-20261122-006).
- 띠: lilac(#ebe4f7) 한 색의 고른 띠다. 그림 상자 밖에 그려 배치를 밀지 않는다(그림 요소의 테두리 상자와 이웃 요소의 자리가 띠가 없을 때와 같다). 띠 폭은 여백 단계 4 와 16 에서 왔다.
- 띠에 두지 않는 것: line 선, 그림자, 흰 띠, 살구→라일락 그라데이션, 번짐(글로우).
- 그림 꼴: 파일을 자르거나 다시 그리지 않는다. 원형 자리에 꽉 차게(`object-fit: cover`) 놓고 원 밖을 가린다. 그림 위에 색 겹침·필터·불투명도·그라데이션을 얹지 않는다.
