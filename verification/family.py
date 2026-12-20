"""A new HKUST qualification can match a reviewed template without an award-specific grant."""
from copy import deepcopy
import re
from notices import fingerprint
from source import HK

INDEX = HK + '/fees-and-scholarships'
PREFIX = HK + '/university-admissions-scholarship-for-'
SUFFIX = '-holders'
ORIGINAL = PREFIX + 'other-qualifications' + SUFFIX
PATTERN = re.compile(re.escape(PREFIX) + r'([a-z]{2,20}(?:-[a-z]{2,20}){0,4})' + SUFFIX)


def candidate(url):
    return url != ORIGINAL and bool(PATTERN.fullmatch(url))


def template(rules):
    return next((r for r in rules.values() if r['official']==ORIGINAL),None)


def derive(url, pages, base):
    if not base or url not in pages.get(INDEX,{}).get('links',[]):
        return None
    page=pages.get(url,{})
    match=PATTERN.fullmatch(url)
    if not match or not page.get('text') or not candidate(url):
        return None
    qualification=match[1].replace('-',' ')
    if set(qualification.split()) & {'local','other','mainland','gaokao','hkdse','test','expired','only','closed'}:
        return None
    heading='University Admissions Scholarship for '+qualification.title()+' Holders'
    body='top students with '+qualification+' based on academic merit'
    if page['text'].count(heading)!=1 or page['text'].count(body)!=1:
        return None
    normalized=page['text'].replace(heading,base['quotes'][ORIGINAL][0]).replace(
        body,'top students with other qualifications based on academic merit')
    if fingerprint({'text':normalized})!=base['pins'][ORIGINAL]:
        return None
    rule=deepcopy(base)
    for section in ('pins','quotes'):
        for u in (ORIGINAL,base['source']):
            del rule[section][u]
    rule.update(source=url,official=url,links=[[url,base['facts']['application']]],
                family='hkust-qualification',qualification=qualification,
                template_hash=base['pins'][ORIGINAL])
    rule['pins'][url]=fingerprint(page)
    rule['quotes'][url]=[heading,body,*base['quotes'][ORIGINAL][1:]]
    rule['facts']['award']=heading.removeprefix('University ')+' 2027/28'
    rule['facts']['eligibility']=base['facts']['eligibility'].replace('other qualifications',qualification)
    return rule
