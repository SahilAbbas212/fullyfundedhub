import {publicClient} from './public-client.js';
import {drafts} from './funding-review.js';

const client=publicClient();
const fields=Object.keys(drafts('2026-12-17')[0]).join(',');
for (const status of ['published','draft']) {
  const {count,error}=await client.from('opportunities')
    .select(fields,{head:true,count:'exact'}).eq('status',status);
  if (error || count===null) throw Error('Guest schema or count check failed');
  console.log('Guest-visible',status,count);
  if (status==='draft' && count>0) throw Error('Review draft visibility immediately');
}
