// 만세력·오늘의 일진·택일 페이지의 메타와 구조화 데이터. 한국어판만 있다(ADR-0081).
import type { Metadata } from "next";

import { DATE_TOOL_ENTRIES, type DateTool } from "@/lib/date-tools/entries";

import { alternatesMetadata } from "./alternates";
import { webPageJsonLdBlock } from "./page-json-ld";
import { dateToolPageDescription, publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function pageOf(tool: DateTool): PublicPage {
  const page = findPublicPage(`date_tool:${tool}`);
  if (!page) throw new Error(`date_tool:${tool} 이 공개 페이지 등록표에 없습니다`);
  return page;
}

export function dateToolMetadata(tool: DateTool): Metadata {
  const page = pageOf(tool);
  const title = publicPageTitle(page, "ko");
  const description = dateToolPageDescription(tool);
  return {
    title,
    description,
    alternates: alternatesMetadata(page, "ko"),
    ...sharePreview(page, "ko", { title: shareTitleOf(tool), description }),
  };
}

/** 대화방에서는 「만세력」 만으로 무엇을 하는 화면인지 모르므로 입구 글을 잇는다. */
function shareTitleOf(tool: DateTool): string {
  const entry = DATE_TOOL_ENTRIES.find((each) => each.tool === tool);
  if (!entry) throw new Error(`${tool} 의 입구 글이 없습니다`);
  return `${entry.name}: ${entry.description}`;
}

export function dateToolJsonLd(tool: DateTool): ReturnType<typeof webPageJsonLdBlock> {
  return webPageJsonLdBlock(pageOf(tool), "ko", dateToolPageDescription(tool));
}
