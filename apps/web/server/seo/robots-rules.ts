import type { MetadataRoute } from "next";

import { enabledLocales } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";

import { PRIVATE_PATH_SEGMENTS } from "./public-pages";
import { absoluteUrl } from "./site-origin";

/** 켜진 언어마다 비공개 세 마디의 공개 경로를 낸다(ko 는 `/result/`, en 은 `/en/result/`). */
export function privateDisallowPaths(env?: Readonly<Record<string, string | undefined>>): readonly string[] {
  return enabledLocales(env).flatMap((l) => PRIVATE_PATH_SEGMENTS.map((segment) => publicPath(l, `/${segment}/`)));
}

export function buildRobots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: [...privateDisallowPaths()] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
