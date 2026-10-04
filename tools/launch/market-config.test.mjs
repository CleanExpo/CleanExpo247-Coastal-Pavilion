import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveLaunchPrice,preparedInternationalPrice,walkingAccess} from './market-config.mjs';
import fs from 'node:fs';
test('AU and NZ monthly base offers preserve approved amounts and the established exclusive-tax policy',()=>{
 for(const billingCountry of ['AU','NZ'])for(const [tier,amountMinor]of Object.entries({booth:49500,podcaster:9900,vip:1100}))assert.deepEqual(resolveLaunchPrice({tier,billingCountry}),{tier,country:billingCountry,currency:'AUD',amountMinor,interval:'month',taxTreatment:'exclusive',taxPolicySource:'TODO/01-stripe-payment-links.md',liveCheckoutReady:false});
});
test('international fixed USD prices are prepared but unavailable to paid checkout',()=>{
 for(const country of ['US','CA','GB','DE','JP','FJ'])assert.throws(()=>resolveLaunchPrice({tier:'booth',billingCountry:country}),{code:'MARKET_NOT_OPEN'});
 for(const [tier,amountMinor]of Object.entries({booth:49500,podcaster:9900,vip:1100}))assert.deepEqual(preparedInternationalPrice(tier),{tier,currency:'USD',amountMinor,interval:'month',active:false});
});
test('client cannot inject currency, price, market activation, IP country or unknown tiers',()=>{
 for(const input of [{tier:'booth',billingCountry:'AU',currency:'USD'},{tier:'booth',billingCountry:'AU',amountMinor:1},{tier:'booth',billingCountry:'US',phase:'global'},{tier:'booth',ipCountry:'AU'},{tier:'booth',billingCountry:'au'},{tier:'booth',billingCountry:' AUS'},{tier:'__proto__',billingCountry:'AU'},{tier:['booth'],billingCountry:'AU'},{tier:{toString:()=> 'booth'},billingCountry:'NZ'},null,[]])assert.throws(()=>resolveLaunchPrice(input),e=>['INVALID_REQUEST','INVALID_BILLING_COUNTRY','UNKNOWN_TIER'].includes(e.code));
 for(const tier of [['booth'],{toString:()=> 'booth'},null,undefined])assert.throws(()=>preparedInternationalPrice(tier),{code:'UNKNOWN_TIER'});
});
test('free walking remains available independently of VIP',()=>assert.deepEqual(walkingAccess(),{paid:false,priceMinor:0,vipRequired:false}));
test('executable policy agrees with authoritative owner decisions',()=>{
 const plan=JSON.parse(fs.readFileSync(new URL('../../launch-tasks.json',import.meta.url),'utf8'));
 assert.equal(plan.pricing.freeWalking,true);assert.deepEqual(plan.pricing.rollout.activePaidCountries,['AU','NZ']);
 for(const tier of ['booth','podcaster','vip']){assert.equal(resolveLaunchPrice({tier,billingCountry:'NZ'}).amountMinor,plan.pricing.tiers[tier].AUD);assert.equal(preparedInternationalPrice(tier).amountMinor,plan.pricing.tiers[tier].USD)}
 assert.equal(plan.pricing.taxPolicy.behavior,'exclusive');assert.equal(plan.pricing.taxPolicy.sourceFile,'TODO/01-stripe-payment-links.md');
 assert.equal(plan.pricing.taxPolicy.currentProviderBindingsVerified,false);
 const taxSource=fs.readFileSync(new URL('../../'+plan.pricing.taxPolicy.sourceFile,import.meta.url),'utf8');assert(taxSource.includes('price excludes tax'));
 assert.equal(plan.pricing.vipBenefits.approved.length,0);
});
test('first-release account/entry routing supports AU/NZ and holds other markets for later',async()=>{
 const {resolveEntryMarket}=await import('./market-config.mjs');
 for(const country of ['AU','NZ'])assert.equal(resolveEntryMarket({country}).walkingPaid,false);
 for(const country of ['US','CA','GB'])assert.throws(()=>resolveEntryMarket({country}),{code:'MARKET_NOT_OPEN'});
 assert.throws(()=>resolveEntryMarket({country:'US',phase:'global'}),{code:'INVALID_REQUEST'});
});
