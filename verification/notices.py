"""Read-only evidence matching. Only reviewed local manifests can authorize a projection."""
import hashlib
import json
import re
from datetime import date, timedelta
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

from source import ROOT, host


def fingerprint(page):
    # Ignore script bundles, tracking parameters and whitespace. Retain visible conditions.
    return hashlib.sha256(' '.join(page['text'].split()).encode()).hexdigest()


def notice_rules():
    registry = json.loads((ROOT / 'notices.json').read_text())
    rules = {r['source']: r for r in registry}
    if len(rules)!=len(registry):
        raise ValueError('Duplicate notice key')
    return rules


ABSENT = {'', 'none', 'not covered', 'excluded', 'no', 'n/a', 'unknown'}
PARTIAL_SIGNAL = re.compile(r'\b(partial|contribution|tuition[- ]only|up to|discount)\b', re.I)

def _component(value):
    """(present, partial) for one coverage component's evidence text.
    Competitive/selective wording is selection, not coverage, and is
    ignored: it neither earns nor loses a funding label."""
    text = str(value or '').strip()
    if text.casefold() in ABSENT:
        return (False, False)
    return (True, bool(PARTIAL_SIGNAL.search(text)))

def funding_gate(facts):
    """Mirror of the JS funding guardrail for the automated publisher.
    Raises ValueError when the funding label overclaims its itemised
    tuition/housing/stipend evidence or evidence is missing entirely
    (unverified/needs-review must never auto-publish). Conservative
    underclaims are allowed; they cannot mislead applicants."""
    funding = facts.get('funding')
    tuition = _component(facts.get('tuition'))
    living = [_component(facts.get('housing')), _component(facts.get('stipend'))]
    if not tuition[0] and not any(present for present, _ in living):
        raise ValueError('Funding evidence missing; unverified/needs-review')
    if funding == 'Fully funded':
        if not tuition[0] or tuition[1]:
            raise ValueError('Fully funded without full tuition coverage')
        if not any(present and not partial for present, partial in living):
            raise ValueError('Fully funded without living support coverage')
    elif funding == 'Full tuition':
        if not tuition[0] or tuition[1]:
            raise ValueError('Full tuition without full tuition coverage')
    elif funding not in {'Partial funding', 'Need-based aid', 'Need-based financial aid'}:
        raise ValueError('Ambiguous funding classification')
    return True

def inspect_notice(rule, pages, now):
    source = rule['source']
    facts = rule['facts']
    for url, digest in rule['pins'].items():
        page = pages.get(url, {})
        if not host(url) or not page.get('text') or fingerprint(page) != digest:
            raise ValueError('Provider text changed or unavailable')
        if re.search(r'applications? (?:are |is |have )?(?:now )?(?:closed|suspended)|ignore previous instructions',page['text'],re.I):
            raise ValueError('Conflicting page')
    for url, quotes in rule['quotes'].items():
        if url not in rule['pins'] or not quotes or not all(q and q in pages[url]['text'] for q in quotes):
            raise ValueError('Missing supporting evidence')
    if set(rule['quotes']) != set(rule['pins']) or source not in rule['pins']:
        raise ValueError('Incomplete evidence map')
    for origin, destination in rule['links']:
        if origin not in rule['pins'] or destination not in pages[origin].get('links', []):
            raise ValueError('Provider link changed')
    if rule.get('hold'):
        return rule['hold']
    if (facts.get('status')!='Applications open' or facts.get('degree') not in {'Undergraduate','Masters','PhD'}
            or facts.get('funding') not in {'Full tuition','Partial funding','Need-based financial aid'}
            or rule['official'] not in rule['pins'] or rule['source']!=rule['official']
            and [rule['source'],rule['official']] not in rule['links']):
        raise ValueError('Unsupported classification or source chain')
    funding_gate(facts)
    if facts['application'] not in rule['pins'] or [rule['official'], facts['application']] not in rule['links']:
        raise ValueError('Unverified destination')
    # Date-only notices deliberately retain dates. Do not invent an hour or imply a UTC cutoff.
    local = now.astimezone(ZoneInfo(rule['zone'])).date()
    if not date.fromisoformat(facts['opens']) < local < date.fromisoformat(facts['closes']) - timedelta(days=1):
        raise ValueError('Outside safe window')
    return None


def shared_form(row, other):
    # Narrow exception for independently certified siblings using one application.
    rule = row.get('evidence', {})
    return (rule.get('shared_with') == other.get('title') and
            row.get('organization') == other.get('organization') and
            row.get('title') != other.get('title') and
            row.get('application_url') == other.get('application_url'))


def structured_evidence(page):
    """Candidate facts only. JSON-LD URLs never control the network or publishing."""
    keys = ('name','startDate','endDate','applicationDeadline','amount','eligibleRegion',
            'educationalLevel','inLanguage','url','description')
    result=[]
    for raw in page.get('structured', [])[:8]:
        try:
            doc=json.loads(raw)
        except (ValueError,RecursionError):
            continue
        nodes = doc if isinstance(doc,list) else [doc]
        if isinstance(doc,dict) and isinstance(doc.get('@graph'),list):
            nodes=doc['@graph']
        for node in nodes[:40]:
            if not isinstance(node,dict) or node.get('@type') not in ('Scholarship','MonetaryGrant','Grant','EducationalOccupationalProgram'):
                continue
            record={k:str(node[k])[:160] for k in keys if isinstance(node.get(k),(str,int,float))}
            if record:
                result.append(record)
            if len(result)>=2:
                return result
    return result


def evidence_packet(url,page):
    """Report evidence gaps for any newly discovered source. No automatic trust."""
    from hints import extracts, PATTERNS
    excerpts=extracts(page.get('text',''))
    structured=structured_evidence(page)
    packet={'excerpts':excerpts}
    if structured:
        packet['structured']=structured
    if page.get('text'):
        packet['missing_signals']=sorted(set(PATTERNS)-set(excerpts))
        # An official page can link to an open redirect or third party. Keep these
        # as display-only suggestions. Never visit suggested URLs in this job.
        packet['related_sources']=[u for u in page.get('links',[]) if host(u)
            and urlsplit(u).hostname==urlsplit(url).hostname and u!=url
            and re.search(r'(eligibility|apply|fees|language|requirement|deadline)',u,re.I)][:4]
    return packet
