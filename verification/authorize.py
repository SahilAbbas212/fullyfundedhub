"""Print auditable owner SQL offline. Does not connect to any service."""
import json
from agent import FIELDS, metadata, notice_rules


def statements():
    yield 'BEGIN;'
    yield 'SET LOCAL standard_conforming_strings=on;'
    for url,rule in notice_rules().items():
        if rule.get('hold'):
            continue
        facts=rule['facts']
        from datetime import date
        date.fromisoformat(facts['closes'])
        if set(facts)!=FIELDS or facts['application'] not in rule['pins']:
            raise ValueError('Incomplete policy')
        body=dict(facts=facts,evidence=rule,title=metadata(facts)['title'],description=rule['summary'])
        literal=json.dumps(body,ensure_ascii=False,sort_keys=True).replace("'","''")
        source=url.replace("'","''")
        yield ("INSERT INTO ffh_verify.allowed(url,payload,expires) VALUES "
               f"('{source}','{literal}'::jsonb,least(now()+interval '14 days',"
               f"('{facts['closes']}'::date::timestamp at time zone 'Asia/Hong_Kong'))) ON CONFLICT (url) DO NOTHING;")
    yield 'COMMIT;'


if __name__=='__main__':
    print(*statements(),sep='\n')
