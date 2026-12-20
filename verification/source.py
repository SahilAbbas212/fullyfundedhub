"""Untrusted HTML is only input to a bounded text parser. Never run JS or follow links."""
import hashlib, json, re, time, ssl, urllib.request, urllib.error, http.client
from urllib.parse import urlsplit
from html.parser import HTMLParser
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict

ROOT = Path(__file__).parent
HOSTS = set(json.loads((ROOT / 'hosts.json').read_text()))


def host(url):
    if not isinstance(url, str) or len(url)>600 or not re.fullmatch(r'https://[a-z0-9.-]+/[A-Za-z0-9_./%~+-]*', url):
        return None
    h = urlsplit(url).hostname
    return h if h in HOSTS and '..' not in url and not re.search('%(?![89a-fA-F][0-9a-fA-F])',url) else None


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = None
        self.title = False
        self.heading = []
        self.body = []

    def handle_starttag(self, tag, attrs):
        if self.skip:
            return
        if tag in ('script','style','template','noscript','svg','iframe'):
            self.skip = tag
        if tag == 'title':
            self.title = True

    def handle_endtag(self, tag):
        if tag == self.skip:
            self.skip = None
        if tag == 'title':
            self.title = False

    def handle_data(self, data):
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
                if response.status!=200 or response.headers.get_content_type()!='text/html':
                    return {'error':'Unsupported response'}
                raw=response.read(1500001)
                if len(raw)>1500000:
                    return {'error':'Page too large'}
                page=Text()
                page.feed(raw.decode('utf-8-sig'))
                page.close()
                body=' '.join(' '.join(page.body).split())
                if len(body)<60:
                    return {'error':'Insufficient text'}
                return {'sha256':hashlib.sha256(raw).hexdigest(),'text':body,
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
