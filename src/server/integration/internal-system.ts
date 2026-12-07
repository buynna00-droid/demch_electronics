import { IntegrationUnavailable,type InternalSystemAdapter,type InventoryGateway } from "./contracts.ts";
/** No URL, credentials or inferred ERP/POS behavior. Replace only with an agreed implementation. */
export class UnconfiguredInternalSystem implements InternalSystemAdapter {
  readonly system="unconfigured";
  readonly capabilities={catalogRead:false,orderWrite:false,paymentWrite:false,externalInventoryReservation:false};
  async readCatalog():Promise<never> {throw new IntegrationUnavailable();}
  async deliverOrder():Promise<never> {throw new IntegrationUnavailable();}
}
export function internalSystem():InternalSystemAdapter {return new UnconfiguredInternalSystem();}
export class UnconfiguredInventoryGateway implements InventoryGateway {
  readonly authority="external" as const; readonly configured=false;
  async reserve():Promise<never>{throw new IntegrationUnavailable();}
  async release():Promise<never>{throw new IntegrationUnavailable();}
}
