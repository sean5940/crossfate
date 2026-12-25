# 신년 화면 글꼴

원본은 Google Fonts 저장소(`google/fonts` 의 `ofl/`)에서 2026-12-22 에 받았다. 세 글꼴 모두 SIL OFL 1.1 이고 라이선스 글은 `OFL-*.txt` 다.

| 파일 | 원본 | 쓰는 곳 |
|---|---|---|
| `hahmlet-var.woff2` | Hahmlet 가변(굵기 100~900) | 화면 제목 |
| `gothic-a1-400.woff2`·`-500`·`-700` | Gothic A1 | 화면 본문 |
| `noto-serif-kr-700-branches.ttf` | Noto Serif KR 굵기 700 | 낙관의 지지 열두 글자. 화면과 공유 이미지 |
| `hahmlet-700-og-title.ttf` | Hahmlet 굵기 700 | 공유 이미지에 나오는 정해진 한국어 글(유형 이름과 앞말, 자기 칸 이름, 궁합 등급, 뽑기 등급, 요일 줄, 고정 문구)과 ASCII |

woff2 는 `pyftsubset` 으로 완성형 한글 2,350자, 자모, 라틴·라틴 확장, 문장 부호만 남겼다. 그 밖의 글자는 다음 순위 글꼴로 그린다.

`hahmlet-700-og-title.ttf` 에 없는 글자는 그 글자만 기본 글꼴로 그려진다. 유형 이름이나 공유 이미지 문구를 바꾸면 `components/og/__tests__/og-title-font.test.ts` 가 빠진 글자를 알려 준다. 그 글자를 더해 `pyftsubset` 으로 다시 뽑는다.

일본어 산통 공유 그림의 글꼴 `noto-serif-jp-700-santong.ttf`(Noto Serif JP 굵기 700)는 그림을 만드는 `scripts/omikuji-grade-preview/` 에 있다. 만들 때만 읽고 화면에는 싣지 않는다. 라이선스 글은 `OFL-noto-serif-jp.txt` 다. 등급 이름이나 공유 그림 문구를 바꿔 글자가 빠지면 `components/omikuji/__tests__/copy-ja.test.ts` 가 알려 준다.
