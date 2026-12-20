"""Short literal review excerpts only. Never authorize publication from keyword matches."""
import re

PATTERNS={
 'eligibility':r'eligible|eligibility|nationalities|citizenship',
 'degree':r'undergraduate|bachelor|masters?|doctoral|phd',
 'funding':r'tuition|stipend|accommodation|living expenses',
 'fees':r'application fees?|fee waiver',
 'language':r'IELTS|TOEFL|English proficiency',
 'deadline':r'deadlines?|closing date|apply by',
 'apply':r'apply online|application portal|how to apply'
}


def extracts(text):
    evidence={}
    for k,pattern in PATTERNS.items():
        match=re.search(r'\b(?:'+pattern+r')\b',text,re.I)
        if match:
            evidence[k]=text[max(0,match.start()-32):match.end()+92]
    return evidence
