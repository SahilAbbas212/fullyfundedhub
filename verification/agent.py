"""Deterministic verifier. Provider text can never define a policy or a destination."""
import json, re, unicodedata
from datetime import datetime, timezone, timedelta
from collections import Counter
from functools import lru_cache
from notices import fingerprint, funding_gate, inspect_notice, notice_rules, shared_form, evidence_packet
from family import candidate, derive, template, INDEX
from source import ROOT, host, collect

FIELDS = set('award provider country degree programs funding tuition housing stipend exclusions eligibility nationalities pakistan fees english opens closes status application'.split())
ALIASES = {'bachelors':'undergraduate','bachelor':'undergraduate','bsc':'undergraduate',
           'msc':'masters','master':'masters','doctoral':'phd','doctorate':'phd',
           'bursary':'award','scholarships':'award','scholarship':'award','grant':'award',
           'overseas':'international','foreign':'international','global':'international'}


@lru_cache(maxsize=4096)
def identity(value):
    return ' '.join(re.findall(r'[^\W_]+',unicodedata.normalize('NFKC',value or '').casefold()))


@lru_cache(maxsize=4096)
def terms(value):
    words=re.findall(r'[^\W_]+',unicodedata.normalize('NFKC',value or '').casefold())
    return {ALIASES.get(w,w) for w in words if w not in {'of','the','and','for','at','in','to','a','an','university'}}


def key(url):
    return (url or '').split('#')[0].rstrip('/')


def overlap(a,b):
    return len(a & b)/max(1,len(a | b))


def compare(title,provider,app,other):
    a,b=terms(title),terms(other.get('title'))
    p,q=terms(provider),terms(other.get('organization'))
    if a and p and identity(title)==identity(other.get('title')) and identity(provider)==identity(other.get('organization')):
        return 'duplicate'
    # Common abbreviations in admissions catalogs and different intake labels.
    hk=terms('Hong Kong University of Science and Technology')
    if p==hk and (q==hk or 'hkust' in q or 'hkust' in b):
        if ('olympiad' in a and 'olympiad' in b) or {'other','qualifications'}<=a&b:
            return 'Similar award'
    if app and key(app)==key(other.get('application_url')):
        return 'Shared portal'
    if min(len(a),len(b))>=2 and (overlap(a,b)>=.72 or
            (p and p==q and a-p and overlap(a-p,b-q)>=.5)):
        return 'Similar award'
    return None


def verify(url,rule,pages,now):
    # Every claim is an exact extract from a previously reviewed page version.
    if set(rule['fields'])!=FIELDS or url not in rule['pins']:
        raise ValueError('Missing material fields')
    for link,digest in rule['pins'].items():
        if not host(link) or not re.fullmatch('[a-f0-9]{64}',digest) or pages.get(link,{}).get('sha256')!=digest:
            raise ValueError('Source unavailable or changed')
        # Negative signals always win, including contradictory announcements.
        if re.search(r'\b(?:applications? (?:are |is |have )?(?:now )?(?:closed|suspended)|not accepting applications|ignore previous instructions)\b',pages[link]['text'],re.I):
            raise ValueError('Conflicting page')
    facts={}
    for k,(link,value) in rule['fields'].items():
        if link not in rule['pins'] or not isinstance(value,str) or not 1<=len(value.strip())<=500 or re.search(r'[<>\x00-\x1f]',value):
            raise ValueError('Invalid evidence')
        if value not in pages[link]['text'] or value.strip().casefold() in ('unknown','tbd','unspecified','pending','n/a'):
            raise ValueError('Unsupported claim')
        facts[k]=value
    if facts['application'] not in rule['pins'] or facts['status']!='Applications open':
        raise ValueError('Application unavailable')
    if facts['degree'] not in ('Undergraduate','Masters','PhD') or facts['funding'] not in ('Fully funded','Full tuition','Partial funding','Need-based aid'):
        raise ValueError('Ambiguous classification')
    start,end=[datetime.strptime(facts[k],'%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=timezone.utc) for k in ('opens','closes')]
    if not start<=now<end-timedelta(hours=24):
        raise ValueError('Outside safe window')
    # Coverage-component gate: competitive/selective wording never
    # downgrades full coverage; tuition-only/contribution/capped or
    # missing evidence never auto-publishes as Fully funded.
    funding_gate(facts)
    return facts


def metadata(f):
    return {'title':f['provider']+' — '+f['award'],
            'description':f"{f['degree']} funding in {f['country']} for {f['programs']}. {f['funding']}. Apply before {f['closes']}.",
            'organization':f['provider'],'application_url':f['application']}


def evaluate(snapshot,pages,rules,now):
    leads=snapshot['leads']
    rows=[]
    candidates={}
    notices=notice_rules()
    active={l['url'] for l in leads if not l['decision'] and not l.get('published')}
    base=template(notices)
    for url in active:
        if candidate(url) and url not in notices:
            derived=derive(url,pages,base)
            if derived:
                notices[url]=derived
    for lead in leads:
        u=lead['url']
        page=pages.get(u,{})
        row=dict(finding=lead['finding'],url=u,state='pending',reason='Provider evidence requires review',
                 digest=page.get('sha256'),heading=page.get('title',''))
        rows.append(row)
        row.update(evidence_packet(u,page))
        if lead['decision'] or lead.get('published'):
            row.update(state='rejected' if lead['decision']=='dismissed' else 'preserved',reason='Existing decision or prior publication')
            continue
        if page.get('error') or not page.get('sha256'):
            row['reason']=page.get('error','Not fetched')
            continue
        if u in notices:
            rule=notices[u]
            try:
                hold=inspect_notice(rule,pages,now)
                facts=rule['facts']
                row.update(evidence=rule,digest=fingerprint(page),raw_digest=page['sha256'])
                if hold:
                    row.update(reason=hold,notice_checked=True)
                elif set(facts)==FIELDS and all(isinstance(v,str) and v.strip() for v in facts.values()):
                    funding_gate(facts)
                    row.update(state='verified',reason='Provider evidence matched',facts=facts,**metadata(facts))
                    row['description']=rule['summary']
                else:
                    raise ValueError('Incomplete provider mapping')
            except (ValueError,KeyError):
                row['reason']='Refresh provider evidence before publication'
        elif u in rules:
            try:
                facts=verify(u,rules[u],pages,now)
                row.update(state='verified',reason='All checks passed',facts=facts,evidence=rules[u],**metadata(facts))
            except (KeyError,TypeError,ValueError):
                row['reason']='Evidence, classification or window failed'
        for target,notice in notices.items():
            if (u in notice.get('aliases',[]) and target in active and pages.get(target,{}).get('text')
                    and fingerprint(pages[target])==notice['pins'].get(target)
                    and notice['official'] in page.get('links',[])):
                row.update(state='duplicate',reason='Alternate language of the same award',conflict=target)
        if row['state']=='duplicate':
            continue
        if lead['latest']!=snapshot['run'] and row['state']=='verified':
            row.update(state='pending',reason='Absent from latest watch. Confirm continued availability.')
        candidates[row['finding']]=row
    # Decisions stay immutable but their source still participates in duplicate holds.
    peers=[dict(x,title=x.get('title',x['heading']),application_url=x.get('application_url',x['url'])) for x in rows]
    # Compare before choosing winners. Symmetric conflicts hold both records.
    for r in candidates.values():
        for other in leads:
            if r['finding']!=other['finding'] and key(r['url'])==key(other['url']) and other['latest']==snapshot['run']:
                r.update(state='pending',reason='Repeated discovery URL')
        for other in snapshot['catalog']+peers:
            if r['finding']==other.get('finding'):
                continue
            reason=compare(r.get('title',r['heading']),r.get('organization'),r.get('application_url',r['url']),
                           other)
            if (reason=='Shared portal' and r.get('evidence',{}).get('family')=='hkust-qualification'
                    and other.get('organization')==r.get('organization')
                    and other.get('title')!=r['title'] and r['application_url']==other.get('application_url')
                    and other.get('title') in {metadata(v['facts'])['title'] for v in notices.values() if not v.get('hold')}):
                continue
            if reason=='Shared portal' and shared_form(r,other):
                continue
            if reason and r.get('notice_checked') and reason!='duplicate':
                r['conflict']=other.get('finding') or other.get('title')
                continue
            if reason:
                r.update(state='duplicate' if reason=='duplicate' else 'pending',reason=reason,
                         conflict=other.get('finding') or other.get('title'))
                if reason=='duplicate':
                    break
    return rows


def run(snapshot):
    rules=json.loads((ROOT/'policies.json').read_text())
    urls={l['url'] for l in snapshot['leads'] if not l['decision'] and not l.get('published')}
    notices=notice_rules()
    sources={p for u in urls if u in notices for p in notices[u]['pins']}
    if any(candidate(u) for u in urls) and template(notices):
        sources.update(template(notices)['pins'])
        sources.add(INDEX)
    pages=collect(urls | sources | {p for u in urls if u in rules for p in rules[u]['pins']})
    if urls and not any('sha256' in p for p in pages.values()):
        raise RuntimeError('All sources unavailable')
    return evaluate(snapshot,pages,rules,datetime.now(timezone.utc))


if __name__=='__main__':
    import sys
    snapshot=json.load(open(sys.argv[1]))
    rows=run(snapshot)
    print(json.dumps(Counter(x['state'] for x in rows)))
