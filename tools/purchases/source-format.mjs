// Browser-safe display helper; prices and technical suitability are never inferred here.
export function catalogueSourceText(product){
 const source=product?.source;
 if(source?.status!=='official-feed-retrieved'||!Number.isFinite(Date.parse(source.retrievedAt)))return 'Current listing unavailable here · verify on CCW';
 const availability=product.availability===true?'available at that check':product.availability===false?'unavailable at that check':'availability unconfirmed';
 return 'Official feed checked '+new Date(source.retrievedAt).toLocaleString('en-AU')+' · '+availability;
}
