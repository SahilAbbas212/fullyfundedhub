import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { publicClient } from '../../scripts/public-client.js';

// Fetch one real published record. All browser requests outside the preview
// are intercepted below, including every sign-in and database write.
const {data: item, error} = await publicClient().from('opportunities')
  .select('id,title,organization,country,degree_level,opportunity_type,deadline,funding_type,description')
  .eq('status','published').eq('opportunity_type','Scholarship').order('deadline',{ascending:false})
  .limit(1).single();
assert(!error && item?.id);
const base = 'http://127.0.0.1:4182';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
const user = {id:randomUUID(),email:'review@example.invalid',user_metadata:{},app_metadata:{},aud:'authenticated'};
const password=randomUUID();
let role='user', signed=false, saved=[], denySave=true;
const changes=[], failures=[];
let decision=null;
const finding={finding:1,evidence:{kind:'Expired',title:item.title,id:item.id}};
const run={run_id:1,scanned_at:new Date().toISOString(),stats:{published:1}};
try {
  const p=await browser.newPage({serviceWorkers:'block'});
  p.setDefaultTimeout(25000);
  p.on('pageerror', e=>failures.push(e.name));
  await p.route('**/*',async route=>{
    const req=route.request(), u=new URL(req.url()), method=req.method();
    if(u.origin===base && method==='GET') return route.continue();
    if(!u.hostname.endsWith('.supabase.co')) return route.abort();
    const respond=(json,status=200,headers={})=>route.fulfill({json,status,headers:{
      'access-control-allow-origin':'*','access-control-expose-headers':'content-range',...headers
    }});
    const list=rows=>respond(rows,200,{'content-range':rows.length?'0-'+(rows.length-1)+'/'+rows.length:'*/0'});
    const path=u.pathname.split('/').pop();
    if(path==='editorial_runs')return u.searchParams.has('run_id')?respond({history:[]}):list([run]);
    if(path==='editorial_queue')return list([{...finding,editorial_decisions:decision}]);
    if(path==='editorial_decisions')return list(decision?[{...decision,editorial_queue:finding}]:[]);
    if(path==='editorial_decide' && method==='POST' && role==='admin'){
      const {target,outcome,note}=req.postDataJSON();
      decision={finding:target,decision:outcome,reason:note,actor:user.id,decided_at:run.scanned_at};
      return respond(null);
    }
    if(path==='signup')return respond(user);
    if(path==='token'){
      if(!signed) return respond({message:'Invalid login credentials',code:'invalid_credentials'},400);
      return respond({access_token:randomUUID(),refresh_token:randomUUID(),expires_in:3600,token_type:'bearer',user});
    }
    if(path==='user')return respond(user);
    if(method==='HEAD') return route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-range':'*/0'}});
    if(path==='profiles' && method==='GET') return respond({role});
    if(path==='opportunities'){
      if(method==='GET')return u.searchParams.has('id') ? respond(item) : list([item]);
      if(role==='admin' && ['POST','PATCH'].includes(method)){
        changes.push([method,req.postDataJSON().status]);
        return respond([]);
      }
    }
    if(path==='saved_opportunities'){
      if(method==='GET')return list(saved);
      if(method==='POST'){
        if(denySave)return respond({message:'Test denial'},403);
        saved=[{id:randomUUID(),...req.postDataJSON()}];
        return respond(saved[0],201);
      }
      if(method==='DELETE' && u.searchParams.get('user_id')==='eq.'+user.id && u.searchParams.get('id')==='eq.'+saved[0]?.id) return respond(saved.pop());
    }
    if(method==='GET' && ['blog_posts','submissions','contact_leads','newsletter_signups'].includes(path))return list([]);
    failures.push([path,method]);
    return route.abort();
  });
  const visible=t=>p.getByText(t,{exact:true}).first().waitFor();
  const button=name=>p.getByRole('button',{name,exact:true}).first();
  const submit=()=>p.locator('button[type=submit]').click();
  const credentials=async()=>{
    await p.locator('#email').fill(user.email);
    await p.locator('#password').fill(password);
  };
  await p.goto(base+'/dashboard'); await p.waitForURL(base+'/login');
  await p.goto(base+'/register'); await credentials();
  await p.locator('#confirm').fill(password+'a'); await submit();await visible('Passwords do not match');
  await p.locator('#confirm').fill(password);await submit();await visible('Check your email');
  console.log('PASS guest redirect, signup validation and confirmation');
  await p.goto(base+'/login?next=/dashboard');await credentials();await submit();
  await p.getByText(/Incorrect email or password/).waitFor();
  signed=true;await submit();await visible('My Dashboard');await visible('No saved opportunities yet');
  await p.goto(base+'/admin');await p.waitForURL(base+'/');
  console.log('PASS rejected and successful login, student dashboard and admin guard');
  await p.goto(base+'/opportunities/'+item.id);
  await button('Save opportunity').click();await visible('Couldn’t sync. Retry.');
  denySave=false;await button('Save opportunity').click();await button('Remove from saved').waitFor();
  assert.equal(saved[0].user_id,user.id);assert.equal(saved[0].opportunity_id,item.id);
  await p.goto(base+'/dashboard');await visible(item.title.trim());
  await button('Remove from saved').click();await visible('No saved opportunities yet');
  assert.equal(saved.length,0);
  console.log('PASS save denial, retry, dashboard persistence and removal');
  role='admin';await p.goto(base+'/admin');await visible('Live Listings');await visible('Locked until publisher approval and configuration.');
  await p.goto(base+'/admin/editorial');await p.locator('article').getByText('Expired').waitFor();
  for(const width of [390,768,1440]){
    await p.setViewportSize({width,height:900});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  }
  await p.getByLabel('Decision evidence').fill('Review test only');
  await p.getByLabel('Decision',{exact:true}).selectOption('approved');
  p.once('dialog',dialog=>dialog.accept());
  await button('Record decision').click();await visible('0 results');
  await button('Audit').click();await p.getByText(/Review test only/).first().waitFor();
  assert.equal(decision.decision,'approved');
  assert.deepEqual(changes,[]);
  console.log('PASS editorial approval, audit and no listing writes');

  await p.goto(base+'/admin/opportunities/new');await visible('Add New Opportunity');
  await p.getByPlaceholder(/Chevening/).fill(item.title);await button('Save as Draft').click();
  await visible('Manage Listings');
  await p.goto(base+'/admin/opportunities/'+item.id+'/edit');await visible('Edit Opportunity');
  await button('Publish').click();await visible('Manage Listings');
  assert.deepEqual(changes,[['POST','draft'],['PATCH','published']]);
  assert.deepEqual(failures,[]);
  console.log('PASS admin overview, create draft, edit and publish simulation');
}finally{await browser.close()}
