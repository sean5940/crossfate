// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0013 6절 그대로.
export interface PortOneConfig {
  storeId: string;
  channelKeys: { domestic: string; eximbay: string | null };
}

export function getPortOneConfig(env?: Record<string, string | undefined>): PortOneConfig {
  void env;
  return { storeId: "", channelKeys: { domestic: "", eximbay: null } };
}

export const TEST_PORTONE_CONFIG: PortOneConfig = {
  storeId: "store-test",
  channelKeys: { domestic: "channel-domestic-test", eximbay: "channel-eximbay-test" },
};

export const TEST_PORTONE_CONFIG_NO_EXIMBAY: PortOneConfig = {
  storeId: "store-test",
  channelKeys: { domestic: "channel-domestic-test", eximbay: null },
};
