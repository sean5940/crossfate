"use client";

import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type { SendCopy } from "@/i18n/friend-board";
import { tagShareUrl } from "@/lib/traffic/share-tag";

import { CopyNoticeLine, useSendLink } from "./send-link";

/** 화면을 옮기지 않고 링크 하나를 바로 보내는 단추다. 안내는 단추 바로 아래에 나온다. */
export function SendLinkButton({
  path,
  text,
  image,
  kakaoKey,
  label,
  copy,
  variant,
  uxKey,
}: {
  path: string;
  text: string;
  /** 카카오톡 말풍선에 싣는 그림의 경로 */
  image: string;
  kakaoKey: string | null;
  label: string;
  copy: SendCopy;
  variant: "primary" | "secondary";
  uxKey: string;
}): JSX.Element {
  const { opening, send, notice } = useSendLink({ url: path, text, image, kakaoKey, tag: tagShareUrl });
  return (
    <div>
      <Button
        variant={variant}
        aria-disabled={opening || undefined}
        onClick={send}
        uxKey={uxKey}
        // 이름이 길고 글자를 키운 화면에서도 단추가 조각 밖으로 나가지 않는다.
        className="[overflow-wrap:anywhere] aria-disabled:opacity-60"
      >
        {label}
      </Button>
      <CopyNoticeLine
        notice={notice}
        copied={{ text: copy.textCopied, link: copy.linkCopied }}
        copyFailed={copy.copyFailed}
        className={`${KR_LABEL} text-center [&:not(:empty)]:mt-2`}
      />
    </div>
  );
}
