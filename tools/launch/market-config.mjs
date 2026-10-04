// Trusted launch configuration. Country comes from verified billing details at the host.
// Provider price IDs and merchant authorisation are a separate server-side setup task.
export const marketPolicy=Object.freeze({phase:'anz',activePaidCountries:Object.freeze(['AU','NZ']),audCountries:Object.freeze(['AU','NZ']),interval:'month'});
const amounts=Object.freeze({booth:49500,podcaster:9900,vip:1100});
export class MarketError extends Error{constructor(code){super(code);this.code=code}}
export function resolveLaunchPrice(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['tier','billingCountry'].includes(k)))throw new MarketError('INVALID_REQUEST');
 if(typeof input.tier!=='string'||!Object.hasOwn(amounts,input.tier))throw new MarketError('UNKNOWN_TIER');
 if(typeof input.billingCountry!=='string'||!/^[A-Z]{2}$/.test(input.billingCountry))throw new MarketError('INVALID_BILLING_COUNTRY');
 if(!marketPolicy.activePaidCountries.includes(input.billingCountry))throw new MarketError('MARKET_NOT_OPEN');
 return Object.freeze({tier:input.tier,country:input.billingCountry,currency:'AUD',amountMinor:amounts[input.tier],interval:'month',taxTreatment:'exclusive',taxPolicySource:'TODO/01-stripe-payment-links.md',liveCheckoutReady:false});
}
export function preparedInternationalPrice(tier){
 if(typeof tier!=='string'||!Object.hasOwn(amounts,tier))throw new MarketError('UNKNOWN_TIER');
 return Object.freeze({tier,currency:'USD',amountMinor:amounts[tier],interval:'month',active:false});
}
export function walkingAccess(){return Object.freeze({paid:false,priceMinor:0,vipRequired:false})}
export function resolveEntryMarket(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>k!=='country')||typeof input.country!=='string'||!/^[A-Z]{2}$/.test(input.country))throw new MarketError('INVALID_REQUEST');
 if(!marketPolicy.activePaidCountries.includes(input.country))throw new MarketError('MARKET_NOT_OPEN');
 return Object.freeze({country:input.country,phase:'anz',walkingPaid:false,vipRequired:false});
}
