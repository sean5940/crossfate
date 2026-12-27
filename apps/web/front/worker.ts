/** 꺼진 앞단이다. 받은 요청을 넘기기만 한다. 켜진 판의 진입점은 저장본 도구가 표와 함께 만든다. */
import { createFront } from "./front";
import { OFF_TABLE } from "./table";

const front = createFront(OFF_TABLE);

export default front;
