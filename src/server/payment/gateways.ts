import { PaymentUnavailable,type OnlineProvider,type PaymentGateway } from "./contracts.ts";
export class UnconfiguredPaymentGateway implements PaymentGateway {
  readonly id:OnlineProvider; readonly configured=false; readonly merchantReference=null;
  constructor(id:OnlineProvider){this.id=id;}
  async createPayment():Promise<never>{throw new PaymentUnavailable();}
  async verifyNotification():Promise<never>{throw new PaymentUnavailable();}
  async requestCancellation():Promise<never>{throw new PaymentUnavailable();}
}
/** Official implementations must be reviewed and registered in code; env flags cannot enable them. */
export function paymentGateway(id:OnlineProvider):PaymentGateway{return new UnconfiguredPaymentGateway(id);}
