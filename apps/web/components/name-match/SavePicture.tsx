/** 판을 그림으로 저장한다. 그림은 이 기기 안에서만 만들고 이름을 가리면 획수만 남는다. */
import { useEffect, useRef, useState, type JSX } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type { NameMatchDeskCopy } from "@/content/name-match";
import { withEul, withGwa } from "@/lib/name-match/josa";
import { drawNamePicture, namePicture, PICTURE_FILE, PICTURE_HEIGHT, PICTURE_WIDTH } from "@/lib/name-match/picture";
import { cellsOf, fill, type Person } from "@/lib/name-match/words";
import { savePicture } from "@/lib/share/save-picture";

import { nameKey } from "./keys";

/** 사파리는 누른 뒤 시간이 지나면 공유 창을 열어 주지 않는다. 판이 다 내려올 즈음 미리 만들어 둔다. */
const EARLY_MS = 400;

export function SavePicture({
  copy,
  first,
  second,
  rows,
  back,
  line,
  address,
}: {
  copy: NameMatchDeskCopy;
  first: Person;
  second: Person;
  rows: readonly (readonly number[])[];
  back: number;
  line: string;
  /** 그림에 적는 이 쪽의 주소다. */
  address: string;
}): JSX.Element {
  const { board, picture, result } = copy;
  const [hidden, setHidden] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "failed" | "saved">("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const made = useRef<Promise<Blob | null> | null>(null);

  function draw(): Promise<Blob | null> {
    const names = [first, second].map(({ shown }) => shown);
    const known = first.hangul !== null && second.hangul !== null;
    const [one, two] = hidden ? [picture.firstHidden, picture.secondHidden] : names.map((name) => fill(board.first, { name }));
    const cells = cellsOf(first, second);
    const [a, b] = [cells[0]!.strokes!, cells[1]!.strokes!];
    const sum = a + b;
    const content = {
      title: hidden || !known ? null : names.join(" × "),
      cells: hidden ? cells.map((cell) => ({ ...cell, letter: null })) : cells,
      rows,
      left: [one!],
      right: [two!, `${back}%`],
      line,
      sum: fill(sum < 10 ? picture.plain : picture.carry, { a: `${withGwa(a)} ${withEul(b)}`, sum, digit: withEul(sum % 10) }),
      play: picture.play,
      address,
    };
    return drawNamePicture(namePicture(content), getComputedStyle(document.documentElement).getPropertyValue("--kr-font-serif") || "serif");
  }

  useEffect(() => {
    let stale = false;
    made.current = null;
    const timer = setTimeout(() => {
      made.current = draw();
      void made.current.then((blob) => {
        if (!stale && blob !== null) setPreview(URL.createObjectURL(blob));
      });
    }, EARLY_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 그림은 두 이름의 차례와 가리기로만 정해진다
  }, [first, second, hidden]);

  useEffect(() => () => {
    if (preview !== null) URL.revokeObjectURL(preview);
  }, [preview]);

  async function save() {
    setState("busy");
    const blob = await (made.current ?? draw());
    if (blob === null) {
      made.current = null;
      setState("failed");
      return;
    }
    // 앱 안 브라우저는 내려받기를 조용히 막는다. 옆의 그림을 길게 눌러 저장하게 알린다.
    setState((await savePicture(blob, PICTURE_FILE)) === "download" ? "saved" : "idle");
  }

  return (
    <div className="mt-5 grid grid-cols-[112px_minmax(0,1fr)] items-start gap-4">
      <div className="aspect-[4/5] w-full bg-(--kr-saemosi) outline-2 outline-(--kr-seam-line) dark:bg-(--kr-mosi-muted)">
        {preview === null ? null : (
          // eslint-disable-next-line @next/next/no-img-element -- 브라우저가 방금 만든 그림이라 최적화할 주소가 없다
          <img src={preview} width={PICTURE_WIDTH} height={PICTURE_HEIGHT} alt={result.previewAlt} className="h-auto w-full" />
        )}
      </div>
      <div className="min-w-0">
        <Button variant="secondary" uxKey={nameKey("save")} disabled={state === "busy"} onClick={() => void save()}>
          {state === "busy" ? result.saving : result.save}
        </Button>
        <label className={`${KR_LABEL} flex min-h-12 cursor-pointer items-center gap-2`}>
          <input type="checkbox" checked={hidden} onChange={(event) => setHidden(event.currentTarget.checked)} data-ux-key={nameKey("hide")} className="size-5 accent-(--kr-hongwha)" />
          {result.hide}
        </label>
        <div role="status" className={KR_CAPTION}>
          {state === "failed" ? <p>{result.saveFailed}</p> : null}
          {state === "saved" ? <p>{result.saved}</p> : null}
        </div>
      </div>
    </div>
  );
}
