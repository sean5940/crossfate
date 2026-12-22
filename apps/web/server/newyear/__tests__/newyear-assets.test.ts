import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import en from "@/i18n/en/newyear-kit.json";
import ko from "@/i18n/ko/newyear-kit.json";
import { KR_COLORS } from "@/lib/newyear/kr-tokens";

import { checkKitOutputs, KIT_SOURCE_NAMES, kitVersionOf } from "../../../../../scripts/import-newyear-kit.mjs";
import { checkMotionOutputs, motionProblems, motionVersionOf } from "../../../../../scripts/import-newyear-motion.mjs";
import { DDI_NAMES_EN, DDI_SLUGS } from "../constants";
import {
  KIT_ASSETS,
  KIT_VERSION,
  kitAltKey,
  kitAssetOfBranch,
  kitFileName,
  kitImageSrc,
  kitOgDataUri,
  type KitAsset,
} from "../kit";
import { MOTION_VERSION, NEWYEAR_MOTION_BUDGET, NEWYEAR_MOTION_FILE, newyearMotionSrc } from "../motion";

vi.mock("next/headers", () => ({
  headers: async () => {
    throw new Error("요청 문맥이 없다");
  },
}));

const PUBLIC = fileURLToPath(new URL("../../../public/newyear/", import.meta.url));
const KIT_DIR = join(PUBLIC, "kit");
const MOTION_DIR = join(PUBLIC, "motion");
/** 원본은 이 저장소 밖에 있다. 없는 기계(CI)에서는 사본과 매니페스트만 본다. */
const PRODUCT = join(homedir(), "Product/crossfate");
const RENDER_DIR = join(PRODUCT, "references/korean-3d-kit/render");
const LOTTIE_FILE = join(PRODUCT, "epics/newyear-screens/ux/assets/gfx-06.lottie");
const ifPresent = (path: string) => (existsSync(path) ? path : undefined);

const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8"));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("키트 그림", () => {
  it("사본 37장과 매니페스트가 맞고 판 값이 매니페스트에서 나온다", () => {
    expect(checkKitOutputs(KIT_DIR, ifPresent(RENDER_DIR))).toEqual({ ok: true, problems: [] });
    const manifest = readJson(join(KIT_DIR, "manifest.json"));
    expect(Object.keys(manifest.outputs)).toHaveLength(37);
    expect(KIT_VERSION).toBe(kitVersionOf(manifest));
    expect(KIT_VERSION).toMatch(/^[0-9a-f]{10}$/);
    expect([...KIT_SOURCE_NAMES]).toEqual([...KIT_ASSETS]);
  });

  it("없는 디렉토리는 던지지 않고 문제로 알린다", () => {
    expect(checkKitOutputs(join(PUBLIC, "none")).ok).toBe(false);
    expect(checkMotionOutputs(join(PUBLIC, "none")).ok).toBe(false);
  });

  it("지지 번호 열둘이 키트 이름과 맞고 양만 이름이 다르다", () => {
    expect(KIT_ASSETS).toHaveLength(13);
    DDI_SLUGS.forEach((slug, branch) => {
      const asset = kitAssetOfBranch(branch);
      expect(asset).toBe(slug === "goat" ? "zodiac-sheep" : `zodiac-${slug}`);
      expect(KIT_ASSETS[branch]).toBe(asset);
    });
    expect(() => kitAssetOfBranch(12)).toThrow();
  });

  it("그림 주소에 판 값이 붙고 그 파일이 있다", () => {
    expect(kitFileName("zodiac-rat", "og")).toBe("zodiac-rat-og.png");
    expect(kitImageSrc("book-tojeong", 384)).toBe(`/newyear/kit/book-tojeong-384.webp?v=${KIT_VERSION}`);
    for (const asset of KIT_ASSETS) expect(existsSync(join(KIT_DIR, kitFileName(asset, 384)))).toBe(true);
  });

  it("공유 이미지용 그림을 PNG data URI 로 낸다", async () => {
    const uri = await kitOgDataUri("zodiac-sheep");
    const file = readFileSync(join(KIT_DIR, "zodiac-sheep-og.png"));
    expect(uri).toBe(`data:image/png;base64,${file.toString("base64")}`);
  });

  it("대체 글이 자리마다 두 언어에 다 있고 비지 않는다", () => {
    const lookup = (messages: unknown, key: string) =>
      key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
    const animals = KIT_ASSETS.slice(0, 12);
    const slots: [Parameters<typeof kitAltKey>[0], readonly KitAsset[]][] = [
      ["head", ["zodiac-sheep"]],
      ["book", ["book-tojeong"]],
      ["ddi", animals],
      ["grid", animals],
    ];
    for (const [role, assets] of slots) {
      for (const asset of assets) {
        const key = kitAltKey(role, asset);
        expect(key).toBe(`newyear.kit.alt.${role}.${asset}`);
        expect(lookup(ko, key), key).toMatch(/[가-힣]/);
        expect(lookup(en, key), key).toMatch(/^[A-Z][^가-힣]+$/);
      }
    }
    animals.forEach((asset, branch) => {
      const name = DDI_NAMES_EN[branch]!.split(" ")[0]!.toLowerCase();
      expect(lookup(en, kitAltKey("ddi", asset))).toContain(` ${name} `);
      expect(lookup(en, kitAltKey("grid", asset))).toContain(` ${name}`);
    });
  });
});

describe("기다림 움직임", () => {
  it("움직임 파일이 상한 안이고 바깥 그림·글꼴이 없다", () => {
    expect(checkMotionOutputs(MOTION_DIR, ifPresent(LOTTIE_FILE))).toEqual({ ok: true, problems: [] });
    expect(readFileSync(join(MOTION_DIR, NEWYEAR_MOTION_FILE)).length).toBeLessThanOrEqual(
      NEWYEAR_MOTION_BUDGET.animationBytes,
    );
    expect(MOTION_VERSION).toBe(motionVersionOf(readFileSync(join(MOTION_DIR, NEWYEAR_MOTION_FILE))));
    expect(newyearMotionSrc()).toBe(`/newyear/motion/gfx-06.json?v=${MOTION_VERSION}`);
  });

  it("바깥 그림·글꼴·표현식·효과가 든 움직임을 거른다", () => {
    expect(motionProblems({ layers: [] })).toEqual([]);
    expect(motionProblems({ layers: [], assets: [{ id: "a", layers: [] }] })).toEqual([]);
    expect(motionProblems({ layers: [], assets: [{ p: "img_0.png", u: "images/" }] })).toHaveLength(1);
    expect(motionProblems({ layers: [], fonts: { list: [{ fName: "Arial" }] } })).toHaveLength(1);
    expect(motionProblems({ layers: [{ ks: { r: { k: 0, x: "var $bm_rt = 1;" } } }] })).toHaveLength(1);
    expect(motionProblems({ layers: [{ ef: [{ ty: 5 }] }] })).toHaveLength(1);
  });

  it("칠과 선의 색이 모두 한국 판 색이다", () => {
    const allowed = new Set(Object.values(KR_COLORS));
    const found = new Set<string>();
    const hex = (rgb: number[]) =>
      `#${rgb.slice(0, 3).map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`;
    const walk = (node: unknown): void => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (typeof node !== "object" || node === null) return;
      const shape = node as { ty?: unknown; c?: { k?: unknown } };
      if ((shape.ty === "fl" || shape.ty === "st") && Array.isArray(shape.c?.k)) {
        const k = shape.c.k as unknown[];
        if (typeof k[0] === "number") found.add(hex(k as number[]));
        else for (const frame of k as { s?: number[] }[]) if (frame.s) found.add(hex(frame.s));
      }
      Object.values(node).forEach(walk);
    };
    walk(readJson(join(MOTION_DIR, NEWYEAR_MOTION_FILE)));
    expect(found.size).toBeGreaterThan(0);
    expect([...found].filter((color) => !allowed.has(color))).toEqual([]);
  });
});
