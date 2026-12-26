/** 채운 단추와 읽는 글을 올리는 새모시 조각이다. 휴대폰에서는 화면 끝까지 닿아 위의 밤 구획과 이어진다. */
import type { JSX, ReactNode } from "react";

import { Patch, PatchGrid } from "@/components/ui/Patch";

export function WishPiece({ children }: { children: ReactNode }): JSX.Element {
  return (
    <PatchGrid columns={1} className="-mx-4 min-[840px]:mx-0">
      <Patch tone="kr-saemosi" weave className="py-4!">
        <div className="mx-auto grid max-w-[480px] grid-cols-[minmax(0,1fr)]">{children}</div>
      </Patch>
    </PatchGrid>
  );
}
