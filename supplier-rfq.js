(function(root){
  'use strict';
  const clean=(v,n)=>String(v||'').replace(/[\r\n\t]+/g,' ').trim().slice(0,n);
  const reference=id=>'LT-RFQ-'+clean(id,36).replace(/[^a-z0-9]/gi,'').slice(0,12).toUpperCase();
  function draft(ref,fields){
    if(!/^LT-RFQ-[A-Z0-9]{1,12}$/.test(ref))throw Error('Invalid RFQ reference');
    const product=clean(fields.product,180);if(!product)throw Error('Enter a public product name or CAS');
    const lines=[['Product / CAS',product],['Required grade / specification',clean(fields.grade,160)],['Quantity / unit',clean(fields.quantity,80)],['Target market',clean(fields.market,80)],['Required documentation',clean(fields.documents,160)],['Requested delivery',clean(fields.delivery,80)]].filter(x=>x[1]).map(x=>x[0]+': '+x[1]);
    return ['Subject: LentoTech sourcing enquiry | '+ref+' | '+product,'','Dear Supplier,','','LentoTech is evaluating the following sourcing requirement. Please confirm your manufacturing and commercial capability.','','RFQ reference: '+ref,...lines,'','Please provide the original manufacturer and site, representative COA, applicable quality/regulatory documentation, MOQ, available quantity, lead time, price with currency and Incoterm, quote validity and payment terms.','','Please respond to LentoTech directly: https://lentotech.com/supplier-partners?ref='+encodeURIComponent(ref),'','This is a request for information and quotation, not a purchase commitment.','','Best regards,','LentoTech Procurement'].join('\n');
  }
  root.LentoSupplierRFQ={reference,draft};
})(typeof window!=='undefined'?window:globalThis);
