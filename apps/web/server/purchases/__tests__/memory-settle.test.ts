import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { registerSettleCases } from "./support/settle-cases";
import type { SeedStore } from "./support/store-fixtures";

const seed: SeedStore = async (records) => createMemoryPurchaseStore(records);

registerSettleCases("메모리 저장소", seed);
