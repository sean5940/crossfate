/**
 * 열 등급 판 뽑기의 공유 미리보기 PNG 를 한국어 열 장, 영어 열 장과 영어 초대 카드 한 장 미리 그리는 개발 스크립트다.
 *
 * `corepack pnpm --filter @crossfate/web omikuji:grade-previews` 로 돌린다. 출력은 `public/omikuji/og/<판>/<등급>.png` 이고 영어는 판 앞에 `en-` 이 붙는다.
 * 언어를 인자로 주면 그 언어만 그린다(예: `omikuji:grade-previews en`).
 * 등급 그림(`public/omikuji/grade/*.svg`)이나 짜임을 고치면 다시 그리고 `OMIKUJI_GRADE_PREVIEW_VERSION` 을 올린다.
 * 메신저가 그림 주소를 오래 기억하기 때문이다. 제목 글꼴은 공유 이미지와 같은 함렛, 한자 낙관은 이 폴더의 Noto Serif KR 부분집합이다(둘 다 OFL 1.1).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { OMIKUJI_EXPRESSIONS_EN } from "../../content/expressions/omikuji.en.ts";
import { OMIKUJI_SLIP_GRADE_LABELS } from "../../content/omikuji/slips.ko.ts";
import type { OmikujiSlipGrade } from "../../content/omikuji/slips.ko.ts";
import { KR_TOKENS } from "../../lib/design/kr-tokens.ts";
import { OMIKUJI_GRADE_PREVIEW_SIZE, OMIKUJI_INVITE_PREVIEW_PATH_EN, OMIKUJI_LOCALES, omikujiGradePreviewPath } from "../../server/omikuji/paths.ts";
import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";

const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const COLOR = KR_TOKENS.light;
const SEAM = 2;
const TITLE = "Hahmlet";
const SEAL = "Noto Serif KR";

interface Box {
  type: string;
  props: Record<string, unknown>;
}

function box(style: Record<string, string | number>, children?: Box | string | Box[]): Box {
  return { type: "div", props: { style: { display: "flex", ...style }, children } };
}

function card(name: string, hanja: string, figure: string): Box {
  return box(
    { width: "100%", height: "100%", gap: SEAM, background: COLOR["kr-seam-day"], color: COLOR["kr-ottchil"], fontFamily: TITLE },
    [
      { type: "img", props: { src: figure, width: OMIKUJI_GRADE_PREVIEW_SIZE.height, height: OMIKUJI_GRADE_PREVIEW_SIZE.height } },
      box({ flex: 1, flexDirection: "column", gap: SEAM }, [
        box({ height: 130, alignItems: "center", padding: "0 48px", background: COLOR["kr-yeonjjok"], fontSize: 34 }, "산통을 흔들어 뽑은 오늘의 운세"),
        box({ flex: 1, alignItems: "center", justifyContent: "space-between", padding: "0 48px", background: COLOR["kr-saemosi"] }, [
          box({ fontSize: name.length > 2 ? 116 : 156, lineHeight: 1 }, name),
          box(
            {
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              width: 116,
              height: hanja.length > 2 ? 208 : 164,
              border: `5px solid ${COLOR["kr-hongwha"]}`,
              borderRadius: 4,
              color: COLOR["kr-hongwha"],
              fontFamily: SEAL,
              fontSize: 62,
              lineHeight: 1,
            },
            [...hanja].map((char) => box({}, char)),
          ),
        ]),
        box({ height: 100, gap: SEAM }, [
          box({ flex: 1, alignItems: "center", padding: "0 48px", background: COLOR["kr-yeonchija"], fontSize: 34 }, "나도 뽑아 보기"),
          box({ width: 220, alignItems: "center", justifyContent: "center", background: COLOR["kr-hongwha"], color: COLOR["kr-saemosi"], fontSize: 36 }, "교차운세"),
        ]),
      ]),
    ],
  );
}

/** 영어 카드의 틀이다. 한국어 카드와 같은 조각보이고 글자는 모두 영어라 한자 낙관이 없다. */
function cardEn(art: Box, title: string[]): Box {
  const longest = Math.max(...title.map((word) => word.length));
  return box(
    { width: "100%", height: "100%", gap: SEAM, background: COLOR["kr-seam-day"], color: COLOR["kr-ottchil"], fontFamily: TITLE },
    [
      art,
      box({ flex: 1, flexDirection: "column", gap: SEAM }, [
        box({ height: 110, alignItems: "center", padding: "0 44px", background: COLOR["kr-yeonjjok"], fontSize: 36 }, "Korean fortune sticks"),
        box(
          { flex: 1, flexDirection: "column", justifyContent: "center", padding: "0 44px", background: COLOR["kr-saemosi"], fontSize: longest > 8 ? 80 : 104, lineHeight: 1.2 },
          title.map((word) => box({}, word)),
        ),
        box({ height: 100, gap: SEAM }, [
          box({ flex: 1, alignItems: "center", padding: "0 30px", background: COLOR["kr-yeonchija"], fontSize: 26, whiteSpace: "nowrap" }, "Shake your own, free"),
          box({ width: 190, flexShrink: 0, alignItems: "center", justifyContent: "center", background: COLOR["kr-hongwha"], color: COLOR["kr-saemosi"], fontSize: 30 }, "Crossfate"),
        ]),
      ]),
    ],
  );
}

export async function main(args: readonly string[] = process.argv.slice(2)): Promise<OpsResult> {
  const [{ default: satori }, { Resvg }] = await Promise.all([import("satori"), import("@resvg/resvg-js")]);
  const fonts = [
    { name: TITLE, data: await readFile(path.join(WEB_ROOT, "assets/fonts/hahmlet-700-og-title.ttf")), weight: 700 as const, style: "normal" as const },
    { name: SEAL, data: await readFile(new URL("./noto-serif-kr-700-grades.ttf", import.meta.url)), weight: 700 as const, style: "normal" as const },
  ];
  const locales = args.length === 0 ? OMIKUJI_LOCALES : OMIKUJI_LOCALES.filter((locale) => args.includes(locale));
  let count = 0;
  const write = async (publicPath: string, tree: Box): Promise<void> => {
    const file = path.join(WEB_ROOT, "public", publicPath);
    await mkdir(path.dirname(file), { recursive: true });
    const svg = await satori(tree as unknown as ReactNode, { ...OMIKUJI_GRADE_PREVIEW_SIZE, fonts });
    await writeFile(file, new Resvg(svg).render().asPng());
    count += 1;
  };

  const side = OMIKUJI_GRADE_PREVIEW_SIZE.height;
  for (const locale of locales) {
    for (const grade of Object.keys(OMIKUJI_SLIP_GRADE_LABELS) as OmikujiSlipGrade[]) {
      const { ko, hanja } = OMIKUJI_SLIP_GRADE_LABELS[grade];
      const svg = await readFile(path.join(WEB_ROOT, "public/omikuji/grade", `${grade}.svg`));
      const figure = `data:image/svg+xml;base64,${svg.toString("base64")}`;
      const tree =
        locale === "ko"
          ? card(ko, hanja, figure)
          : cardEn(
              { type: "img", props: { src: figure, width: side, height: side, style: { flexShrink: 0 } } },
              OMIKUJI_EXPRESSIONS_EN.grades[grade].name.value.split(" "),
            );
      await write(omikujiGradePreviewPath(grade, locale), tree);
    }
  }
  if (locales.includes("en")) {
    // `santong.png` 는 화면이 쓰는 `public/omikuji/santong/santong.webp` 를 줄인 사본이다. satori 가 webp 를 읽지 못한다.
    const santong = (await readFile(new URL("./santong.png", import.meta.url))).toString("base64");
    const art = box({ width: 480, height: side, alignItems: "center", justifyContent: "center", background: COLOR["kr-chija"] }, [
      { type: "img", props: { src: `data:image/png;base64,${santong}`, width: 450, height: 550 } },
    ]);
    await write(OMIKUJI_INVITE_PREVIEW_PATH_EN, cardEn(art, ["Shake", "a Santong"]));
  }
  return { exitCode: 0, lines: [`PNG ${count}장을 public/omikuji/og 아래에 썼다.`] };
}


runAsEntry(import.meta.url, main);
