"""Untrusted HTML is only input to a bounded text parser. Never run JS or follow links."""
import hashlib, json, re, time, ssl, urllib.request, urllib.error, http.client
from urllib.parse import urlsplit, urljoin
from html.parser import HTMLParser
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict

ROOT = Path(__file__).parent
HOSTS = set(json.loads((ROOT / 'hosts.json').read_text()))
# The existing editorial list is reviewed in Git. It permits only the exact
# curated paths on additional domains, never arbitrary URLs supplied by a page.
CURATED = frozenset(json.loads((ROOT.parent / 'editorial/links.json').read_text()))


# Only these two public read-only responses are accepted as JSON. Never execute Drupal commands.
HK = 'https://join.hkust.edu.hk'
LOOKUPS = {
    HK + '/views/ajax?general_requirement=46223&view_name=admission_requirements&view_display_id=block_1&view_path=/node/6',
    HK + '/views/ajax?language_requirement=46244&view_name=admission_requirements&view_display_id=block_3&view_path=/node/6'
}


def host(url):
    if isinstance(url,str) and url in LOOKUPS:
        return 'join.hkust.edu.hk'
    if not isinstance(url, str) or len(url)>600 or not re.fullmatch(r'https://[a-z0-9.-]+/[A-Za-z0-9_./%~+-]*', url):
        return None
    h = urlsplit(url).hostname
    return h if (h in HOSTS or (url in CURATED and re.fullmatch(r'[a-z0-9.-]+[.][a-z]{2,}',h))) and '..' not in url and not re.search('%(?![89a-fA-F][0-9a-fA-F])',url) else None


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = None
        self.title = False
        self.heading = []
        self.body = []
        self.links = []
        self.structured = []
        self.ld = False

    def handle_starttag(self, tag, attrs):
        if self.skip:
            return
        if tag == 'script':
            self.ld = dict(attrs).get('type')=='application/ld+json'
        if tag in ('script','style','template','noscript','svg','iframe'):
            self.skip = tag
        if tag == 'a' and dict(attrs).get('href'):
            self.links.append(dict(attrs)['href'])
        if tag == 'title':
            self.title = True

    def handle_endtag(self, tag):
        if tag == 'script':
            self.ld = False
        if tag == self.skip:
            self.skip = None
        if tag == 'title':
            self.title = False

    def handle_data(self, data):
        if self.ld and len(data)<65536 and len(self.structured)<8:
            self.structured.append(data)
        if not self.skip:
            (self.heading if self.title else self.body).append(data)


class Stop(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args):
        return None


def fetch(url):
    if not host(url):
        return {'error':'Unapproved URL'}
    for attempt in range(3):
        try:
            req=urllib.request.Request(url,headers={'User-Agent':'FullyFundedHub/1.0 (+https://fullyfundedhub.com/contact)'})
            with urllib.request.build_opener(Stop()).open(req,timeout=9) as response:
                if response.status!=200 or response.headers.get_content_type()!=('application/json' if url in LOOKUPS else 'text/html'):
                    return {'error':'Unsupported response'}
                raw=response.read(1500001)
                if len(raw)>1500000:
                    return {'error':'Page too large'}
                page=Text()
                html=raw.decode('utf-8-sig')
                if url in LOOKUPS:
                    commands=json.loads(html)
                    if not isinstance(commands,list):
                        return {'error':'Unexpected lookup'}
                    html=' '.join(x['data'] for x in commands if isinstance(x,dict) and x.get('command')=='insert' and isinstance(x.get('data'),str))
                page.feed(html)
                page.close()
                body=' '.join(' '.join(page.body).split())
                if len(body)<60:
                    return {'error':'Insufficient text'}
                return {'sha256':hashlib.sha256(raw).hexdigest(),'text':body,'structured':page.structured,'links':sorted({urljoin(url,v) for v in page.links if len(v)<600}),
                        'title':' '.join(' '.join(page.heading).split())[:240]}
        except urllib.error.HTTPError as e:
            if e.code not in (429,500,502,503,504) or attempt==2:
                return {'error':f'HTTP {e.code}'}
        except (ValueError, AssertionError, ssl.SSLError):
            return {'error':'Unsupported page'}
        except (OSError, http.client.HTTPException):
            if attempt==2:
                return {'error':'Network failure'}
        time.sleep(2**attempt)


def collect(urls):
    groups=defaultdict(list)
    for url in sorted(set(urls)):
        groups[host(url)].append(url)
    def visit(group):
        result={}
        for url in group:
            if result:
                time.sleep(.35)
            result[url]=fetch(url)
        return result
    with ThreadPoolExecutor(6) as pool:
        return {k:v for group in pool.map(visit,groups.values()) for k,v in group.items()}
