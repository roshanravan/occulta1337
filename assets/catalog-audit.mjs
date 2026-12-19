// Identity-only catalog validation; numerical publication remains disabled.
export function auditCatalog(catalog){
 const errors=[];const names=new Set();const records=catalog?.records;
 if(!Array.isArray(records))return {errors:['Missing records'],count:0,categories:0};
 const categories=new Set();
 for(const [i,x] of records.entries()){
 if(!x || typeof x!=='object' || Array.isArray(x)){
   errors.push('Invalid record at index '+i);
   continue;
 }
 if(typeof x.identityDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.identityDate)||
    !Number.isFinite(Date.parse(x.identityDate))||
    new Date(x.identityDate).toISOString().slice(0,10)!==x.identityDate){
   errors.push('Invalid identity date: '+x.name);
 }
 if(x.patch!==null || x.source!==null)errors.push('Unexpected numerical metadata: '+x.name);

 if(typeof x.name!=='string'||!x.name.trim())errors.push('Missing name');
 else {const key=x.name.trim().toLowerCase();if(names.has(key))errors.push('Duplicate: '+x.name);names.add(key)}
 if(typeof x.category!=='string'||!x.category.trim())errors.push('Missing category: '+x.name);
 else categories.add(x.category.trim().toLowerCase());
 try{if(new URL(x.identitySource).protocol!=='https:')throw Error()}catch{errors.push('Invalid identity source: '+x.name)}
 if(x.statistics!==null||x.verification!=='pending')errors.push('Numerical publication not approved: '+x.name);
 }
 return {errors,count:records.length,categories:categories.size};
}
