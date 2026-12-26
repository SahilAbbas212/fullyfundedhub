"""GitHub main only. Credentials are confined to the fixed RPC origin."""
import json, os, urllib.request, time, sys
from datetime import datetime
from zoneinfo import ZoneInfo
from collections import Counter
from agent import run
from source import Stop

ORIGIN='https://vovaqebiivlbovohtaim.supabase.co/rest/v1/rpc/verification_'


def rpc(method, **params):
    request=urllib.request.Request(ORIGIN+method,data=json.dumps(params).encode(),
        headers={'Content-Type':'application/json','apikey':os.environ['PUBLIC_KEY'],
                 'x-verification-token':os.environ['AGENT_TOKEN']})
    for delay in (1,2,4):
        try:
            with urllib.request.build_opener(Stop()).open(request,timeout=25) as response:
                return json.load(response)
        except OSError:
            time.sleep(delay)
    raise RuntimeError('Verification RPC failed')


def main():
    if os.environ.get('GITHUB_REF')!='refs/heads/main' or os.environ.get('GITHUB_REPOSITORY','').lower()!='sahilabbas212/fullyfundedhub':
        sys.exit('Wrong repository or branch')
    if os.environ.get('GITHUB_EVENT_NAME')!='schedule':
        sys.exit('Only the coordinated schedule may run the worker')
    now=datetime.now(ZoneInfo('Asia/Karachi'))
    if now.weekday() not in (2,5) or now.hour<9:
        sys.exit('Outside Wednesday/Saturday execution window')
    snapshot=rpc('snapshot')
    if snapshot.get('run') != int(os.environ['GITHUB_RUN_NUMBER']):
        sys.exit('Missing fresh editorial scan for this coordinated run')
    started=time.monotonic()
    rows=run(snapshot)
    print('Preflight',dict(Counter(r['state'] for r in rows)))
    if time.monotonic()-started>600:
        sys.exit('Stale verification')
    if os.environ.get('RELEASE')=='true' and not any(r.get('state')=='verified' for r in rows):
        print('::warning::No eligible provider evidence. Publishing remains blocked.')
    ids=rpc('record',batch_id=int(os.environ['GITHUB_RUN_ID']),snapshot=snapshot,results=rows,
            release=os.environ.get('RELEASE')=='true')
    print('Published',len(ids))
    if ids:
        # Existing Vercel sitemap route regenerates after 900s CDN TTL plus 300s SWR.
        import xml.etree.ElementTree as ET
        for attempt in range(23):
            try:
                with urllib.request.urlopen('https://fullyfundedhub.com/sitemap.xml',timeout=10) as response:
                    links={el.text for el in ET.fromstring(response.read(3000000)).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
                if all('https://fullyfundedhub.com/opportunities/'+i in links for i in ids):
                    return
            except (OSError,ET.ParseError):
                pass
            time.sleep(60)
        sys.exit('Publication recorded but sitemap did not converge. Inspect before retry.')


if __name__=='__main__':
    main()
