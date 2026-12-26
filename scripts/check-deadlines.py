"""Read-only public deadline summary; no source crawl, database writes or credentials beyond publishable key."""
import json
import os
import re
import urllib.request
from datetime import date, datetime
from zoneinfo import ZoneInfo

ORIGIN = 'https://vovaqebiivlbovohtaim.supabase.co/rest/v1/opportunities'


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def counts(rows, today):
    result = {'published': len(rows), 'closing_within_14_days': 0, 'past_deadline': 0, 'unknown_deadline': 0}
    for row in rows:
        try:
            days = (date.fromisoformat(row['deadline']) - today).days
        except (KeyError, TypeError, ValueError):
            result['unknown_deadline'] += 1
            continue
        if days < 0:
            result['past_deadline'] += 1
        elif days <= 14:
            result['closing_within_14_days'] += 1
    return result


def fetch_rows():
    key = os.environ['PUBLIC_KEY']
    if not re.fullmatch(r'sb_publishable_[\w-]+', key):
        raise RuntimeError('Missing publishable key')
    result = []
    for offset in range(0, 20000, 1000):
        request = urllib.request.Request(
            ORIGIN + '?select=id,deadline&status=eq.published&order=id.asc&limit=1000&offset=' + str(offset),
            headers={'apikey': key, 'Prefer': 'count=exact'})
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=12) as response:
            rows = json.load(response)
            total = int(response.headers['Content-Range'].split('/')[-1])
        if not isinstance(rows, list) or len(rows) > 1000:
            raise RuntimeError('Invalid public catalog')
        result.extend(rows)
        if len(result) == total:
            if len({r['id'] for r in result}) != total:
                raise RuntimeError('Catalog changed while reading; retry later')
            return result
        if not rows or len(rows) < 1000 or len(result) > total:
            raise RuntimeError('Incomplete public catalog')
    raise RuntimeError('Deadline monitor safety limit reached')


def main():
    result = counts(fetch_rows(), datetime.now(ZoneInfo('Asia/Karachi')).date())
    report = '\n'.join(f'- {k}: {v}' for k, v in result.items())
    print(report)
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf8') as out:
        out.write('## Read-only recorded deadline check\n' + report + '\n')
    if result['past_deadline'] or result['closing_within_14_days']:
        print('::notice::Review recorded dates in Listings. No records changed.')


if __name__ == '__main__':
    main()
