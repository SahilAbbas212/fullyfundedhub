"""Read-only link discovery and evidence drift checks. Never imports or publishes."""
import concurrent.futures, datetime, hashlib, json, re, sys, urllib.request
from pathlib import Path
from urllib.parse import urlsplit, urljoin
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1] / 'editorial'
raw = (ROOT / 'awards.json').read_bytes()
if hashlib.sha256(raw).hexdigest() != '3a6156d0b0d993a605ddacb6a666177242918889da39b1dac09a7e1251e41d53':
    sys.exit('Review the new official host list and digest first')
awards = json.loads(raw)
baseline = json.loads((ROOT / 'source-hashes.json').read_text())
urls = {u for a in awards for u in [*a['sources'], a['application_url']]}
urls.update(json.loads((ROOT / 'links.json').read_text()))
today = datetime.datetime.now(datetime.timezone.utc).date()

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

def discover(url, links):
    result = set()
    for href in links:
        try:
            target = urlsplit(urljoin(url, href))
            if target.scheme != 'https' or target.netloc != urlsplit(url).netloc:
                continue
            if not re.search('scholarship|bursar|fellowship|financial-aid|funding|grants', target.path, re.I):
                continue
            if not re.fullmatch(r'/[a-zA-Z0-9_./-]{1,155}',target.path):
                continue
            candidate = target._replace(query='', fragment='').geturl()
            if candidate.rstrip('/') not in known:
                result.add(candidate)
        except ValueError:
            continue
    return sorted(result)

known = {u.split('?')[0].rstrip('/') for u in urls}
def check(url):
    try:
        req = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0 (compatible; FullyFundedHub editorial review)'})
        with urllib.request.build_opener(NoRedirect()).open(req,timeout=18) as response:
            page = response.read(4000001)
        if len(page)>4000000:
            raise ValueError()
        soup = BeautifulSoup(page,'html.parser')
        for tag in soup(['script','style','noscript','svg']):
            tag.decompose()
        text = ' '.join(soup.get_text(' ',strip=True).split())
        digest = hashlib.sha256(text.encode()).hexdigest()
        status = 'manual' if len(text)<200 or 'resources that are being blocked' in text else 'baseline needed' if url not in baseline else 'unchanged' if digest==baseline.get(url) else 'changed'
        dates = re.findall(
            r'(?i)(?:deadline|apply by|closing date)[^.!?]{0,48}?'
            r'(?:20[2-4][0-9]-[01][0-9]-[0-3][0-9]|[0-3]?[0-9] [a-z]{3,9} 20[2-4][0-9]|'
            r'[a-z]{3,9} [0-3]?[0-9],? 20[2-4][0-9])', text)
        return dict(url=url, status=status, digest=digest, dates=list(dict.fromkeys(dates))[:3],
                    leads=discover(url, [a['href'] for a in soup.select('a[href]')]))
    except Exception as exc:
        return dict(url=url,status='unavailable',error=getattr(exc,'code',type(exc).__name__),leads=[])

def scan(group):
    import time
    output=[]
    for url in group:
        output.append(check(url))
        time.sleep(1)
    return output

if __name__=='__main__':
    hosts = sorted({urlsplit(u).netloc for u in urls})
    groups = [sorted(u for u in urls if urlsplit(u).netloc==h) for h in hosts]
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        results=[r for batch in pool.map(scan,groups) for r in batch]
    print(json.dumps(dict(checked=str(today),sources=results,
        leads=sorted({lead for r in results for lead in r['leads']}),
        expired=[a['key'] for a in awards if a['deadline']<str(today)],
        renew=[a['key'] for a in awards if (today-datetime.date.fromisoformat(a['verified_on'])).days>=7]),indent=2))
