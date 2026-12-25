"use client";

/**
 * 그림 저장 단추다. 만든 그림을 내려받고 화면에도 보인다.
 * 카카오톡 같은 앱 안 브라우저는 내려받기를 알림 없이 막는다. 그때는 보이는 그림을 길게 눌러 저장한다.
 */
import { useEffect, useState, type JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { downloadBlob } from "@/lib/bell/picture";

export interface SavePictureCopy {
  save: string;
  saved: string;
  savedAlt: string;
  saveFailed: string;
}

export function SavePicture({
  copy,
  draw,
  fileName,
  variant = "primary",
  uxKey,
}: {
  copy: SavePictureCopy;
  /** 그림을 만들지 못하면 null 이다. */
  draw(): Promise<Blob | null>;
  fileName: string;
  variant?: "primary" | "secondary";
  uxKey: string;
}): JSX.Element {
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (saved !== null) URL.revokeObjectURL(saved);
    },
    [saved],
  );

  const save = async () => {
    const blob = await draw();
    setFailed(blob === null);
    if (blob === null) return;
    downloadBlob(blob, fileName);
    setSaved(URL.createObjectURL(blob));
  };

  return (
    <>
      <Button variant={variant} onClick={() => void save()} uxKey={uxKey}>
        {copy.save}
      </Button>
      <div role="status" className={`${KR_LABEL} text-center text-balance empty:hidden`}>
        {failed ? <p>{copy.saveFailed}</p> : null}
        {failed || saved === null ? null : (
          <>
            <p>{copy.saved}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- 브라우저가 방금 만든 그림이라 최적화할 주소가 없다 */}
            <img src={saved} alt={copy.savedAlt} width={1080} height={1350} className="mx-auto mt-3 h-auto w-full max-w-60" />
          </>
        )}
      </div>
    </>
  );
}
