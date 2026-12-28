// @vitest-environment node
/** 체계 해설 네 쪽의 보기, 물음, 읽은 자료가 다섯 언어에 모두 있는지 본다. */
import { SYSTEM_SLUGS } from "@/lib/systemGuide";

import { systemDepth } from "../system-depth";

import { describeDepthPages } from "./depth-shape";

describeDepthPages({ slugs: SYSTEM_SLUGS, read: systemDepth, minQuestions: 3 });
