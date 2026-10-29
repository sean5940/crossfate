// @vitest-environment node
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import { createD1GroupStore } from "../d1-group-store";
import { runGroupStoreCases } from "./support/group-store-cases";

runGroupStoreCases("D1", () => createD1GroupStore(sqliteD1()));
