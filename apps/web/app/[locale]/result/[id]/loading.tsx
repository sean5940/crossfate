import { ResultLoadingIndicator } from "@/components/result-layout/ResultLoadingIndicator";
import { ResultPageFrame } from "@/components/result-layout/ResultPageFrame";

/** 공유 링크로 결과를 바로 열 때 계산이 끝날 때까지 보여준다. 두 단인지 아직 모르므로 한 단 틀에 둔다. */
export default function Loading() {
  return (
    <ResultPageFrame layout="single" header={null} pageEnd={null}>
      <ResultLoadingIndicator />
    </ResultPageFrame>
  );
}
