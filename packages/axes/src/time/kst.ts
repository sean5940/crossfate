// 구현은 엔진 한 곳(`packages/engines/src/kst.ts`)에 있다. 엔진이 연도를 직접 세야 하는데
// 의존 방향이 engines → axes 라 엔진이 이 파일을 import 할 수 없어서 여기서는 다시 내보낸다.
export { KST_OFFSET_MS, kstYear } from "@crossfate/engines";
