// Identity-only catalog validation; numerical publication remains disabled.
export function auditCatalog(catalog){
 const errors=[];const names=new Set();const records=catalog?.records;
 if(!Array.isArray(records))return {errors:['Missing records'],count:0,categories:0};
 for(const x of records){
 if(typeof x.name!=='string'||!x.name.trim())errors.push('Missing name');
 else {const key=x.name.trim().toLowerCase();if(names.has(key))errors.push('Duplicate: '+x.name);names.add(key)}
 if(typeof x.category!=='string'||!x.category.trim())errors.push('Missing category: '+x.name);
 try{if(new URL(x.identitySource).protocol!=='https:')throw Error()}catch{errors.push('Invalid identity source: '+x.name)}
 if(x.statistics!==null||x.verification!=='pending')errors.push('Numerical publication not approved: '+x.name);
 }
 return {errors,count:records.length,categories:new Set(records.map(x=>x.category)).size};
}
