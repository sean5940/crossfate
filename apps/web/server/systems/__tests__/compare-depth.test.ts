// @vitest-environment node
/** 비교 여섯 쪽의 보기, 물음, 읽은 자료가 다섯 언어에 모두 있는지 본다. */
import { compareGuides } from "@/lib/compareGuide";

import { compareDepth } from "../compare-depth";

import { describeDepthPages } from "./depth-shape";

describeDepthPages({ slugs: compareGuides("ko").map(({ slug }) => slug), read: compareDepth, minQuestions: 2 });
