// @vitest-environment jsdom
/** 그림을 다 그려 둔 뒤에도 「공유」 가 글과 주소만 넘기는지 본다. 그림을 함께 넘기면 글과 주소를 버리는 앱이 있다. */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { omikujiActionTexts } from "../client-texts-by-locale";
import { OmikujiSaveButton } from "../OmikujiSaveButton";
import { OmikujiShareBox } from "../OmikujiShareBox";
import type { ShareImageSpec } from "../share-image";
import { OmikujiShareImageProvider } from "../share-image-context";

vi.mock("next/font/local", () => ({ default: () => ({ className: "brush" }) }));

afterEach(cleanup);

const URL_TEXT = "https://crossfate.app/en/santong/s/abcdefabcdef?share=santong";

it.each(["ko", "en"] as const)("%s: 파일을 받는 기기에서도 공유 창에 그림을 넘기지 않는다", async (locale) => {
  const { copy, shareText, isMarked } = omikujiActionTexts(locale, "대길", true);
  const share = vi.fn(async () => undefined);
  const nav = { share, canShare: () => true } as unknown as Navigator;
  const save = vi.fn(async () => "saved" as const);
  const { container } = render(
    <OmikujiShareImageProvider spec={{} as ShareImageSpec} render={async () => new Blob(["그림"], { type: "image/png" })}>
      <OmikujiSaveButton grade="daekichi" copy={copy} save={save} />
      <OmikujiShareBox url={URL_TEXT} grade="daekichi" copy={copy} nav={nav} isMarked={isMarked} shareText={shareText} />
    </OmikujiShareImageProvider>,
  );
  const press = (key: string) => act(async () => container.querySelector<HTMLElement>(`[data-ux-key$=".02.${key}"]`)?.click());
  await press("save_image");
  expect(save).toHaveBeenCalledOnce();
  await press("share_button");
  expect(share).toHaveBeenCalledExactlyOnceWith(shareText === undefined ? { url: URL_TEXT } : { text: shareText, url: URL_TEXT });
});
