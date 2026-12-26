import { unstable_isUnrecognizedActionError } from "next/navigation";
import { useTransition, type MouseEvent } from "react";

import { isOnline } from "@/lib/online";

/** 두 오류 화면이 Next 에게 받는 값이다. */
export interface ErrorScreenProps {
  error: Error & { digest?: string };
  retry: () => void;
}

/** 새 판을 배포해 이 화면이 쓰던 묶음 파일이나 제출 주소가 없어졌다. 다시 그려도 같은 오류라 문서를 새로 연다. */
function isOldBuild(error: Error | null | undefined): boolean {
  return error?.name === "ChunkLoadError" || unstable_isUnrecognizedActionError(error);
}

/** 「다시 열기」 가 하는 일과 여는 중인지다. 끊긴 채로 누르면 아무것도 하지 않아 이 화면이 남는다. */
export function useReopen({ error, retry }: ErrorScreenProps): readonly [opening: boolean, reopen: () => void] {
  const [opening, start] = useTransition();
  const reopen = () =>
    start(async () => {
      if (!(await isOnline())) return;
      if (isOldBuild(error)) location.reload();
      else retry();
    });
  return [opening, reopen];
}

/** 끊긴 채로 「처음으로」 를 눌러도 브라우저의 오류 쪽으로 가지 않게 막는다. */
export function stayWhenOffline(event: Pick<MouseEvent, "preventDefault">): void {
  if (!navigator.onLine) event.preventDefault();
}
