/** 쪽지 판 저장 이미지의 명세를 만든다. 문구 표를 부르므로 서버만 쓴다. 그리는 일은 클라이언트의 `share-image.ts` 가 한다. */
import { omikujiPath, type OmikujiLocale } from "../../server/omikuji/paths";
import type { OmikujiSlipContent } from "../../server/omikuji/result-view";

import { OMIKUJI_RESULT_COPY_KO, type OmikujiResultCopy } from "./copy";
import { omikujiForeignCopy } from "./copy-by-locale";
import { gradeFigureSrc } from "./grade-figure";
import type { ShareImageSpec } from "./share-image";
import type { SlipShareImage } from "./slip-share-image";

const SLIP_IMAGE_COPY_KO = { heading: "산통을 흔들어 뽑은 운세", address: "crossfate.app/santong", brand: "교차운세" } as const;

function slipImageCopy(locale: OmikujiLocale): Pick<SlipShareImage, "heading" | "address" | "brand"> {
  if (locale === "ko") return SLIP_IMAGE_COPY_KO;
  const { heading, brand } = omikujiForeignCopy(locale).image;
  return { heading, address: `crossfate.app${omikujiPath(locale)}`, brand };
}

/**
 * 쪽지 판 이미지 명세다. 등급 이름에 한자 라벨을 붙이고 풀이 자리에는 첫 항목 줄을 쓴다.
 * 다른 언어 보기에는 한자가 없어 이름만 쓴다. 할 일 줄이 없어 그 자리는 비워 둔다. 막대 번호·토큰·뽑기 ID 는 담지 않는다.
 */
export function buildSlipShareImageSpec(
  view: Pick<OmikujiSlipContent, "grade" | "gradeName" | "gradeHanja" | "poem" | "items">,
  copy: OmikujiResultCopy = OMIKUJI_RESULT_COPY_KO,
  locale: OmikujiLocale = "ko",
): ShareImageSpec {
  const first = view.items[0];
  const { heading, address, brand } = slipImageCopy(locale);
  return {
    gradeName: `${view.gradeName} ${view.gradeHanja}`.trimEnd(),
    sijo: [view.poem[0], view.poem[1], view.poem[2]],
    readingSummary: first === undefined ? "" : `${first.label}: ${first.line}`,
    todoLine: "",
    artSrc: gradeFigureSrc(view.grade),
    footer: copy.imageFooter,
    slip: {
      gradeName: view.gradeName,
      gradeHanja: view.gradeHanja,
      heading,
      poem: view.poem,
      itemLabel: first?.label ?? "",
      itemLine: first?.line ?? "",
      address,
      brand,
      locale,
    },
  };
}
