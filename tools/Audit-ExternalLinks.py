"""Audit generated HTTP(S) links without downloading linked archives (Python 3.10+)."""
import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from html.parser import HTMLParser
import json
from pathlib import Path
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = set()

    def handle_starttag(self, tag, attrs):
        if tag != 'a':
            return
        href = dict(attrs).get('href', '')
        if href.startswith(('https://', 'http://')):
            self.urls.add(href)


def check(url):
    result = {'url': url}
    # HEAD avoids downloading archives; GET fallback opens headers only.
    for method in ('HEAD', 'GET'):
        try:
            request = urllib.request.Request(url, method=method, headers={
                'User-Agent': 'FalloutDocs-LinkAudit/1.0',
            })
            with urllib.request.urlopen(request, timeout=15) as response:
                result.update(status=response.status, destination=response.url)
            break
        except urllib.error.HTTPError as error:
            result.update(status=error.code, destination=error.url)
            error.close()
            if method == 'HEAD' and error.code in (403, 404, 405, 429, 500, 501, 502, 503):
                continue
            break
        except (urllib.error.URLError, TimeoutError, OSError) as error:
            result['error'] = str(error)
            break
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site', type=Path, default=ROOT / '_site')
    parser.add_argument('--output', type=Path, default=ROOT / '.fodocs-cache/external-links.json')
    parser.add_argument('--workers', type=int, default=4, choices=range(1, 9))
    parser.add_argument('--url', action='append', help='Check only these URLs (repeatable), including unpublished replacements')
    args = parser.parse_args()
    references = {}
    for page in sorted(args.site.rglob('*.html')):
        links = Links()
        links.feed(page.read_text(encoding='utf-8'))
        for url in links.urls:
            # Fragments are browser-side; this audit checks HTTP availability only.
            target = urllib.parse.urldefrag(url)[0]
            references.setdefault(target, set()).add(page.relative_to(args.site).as_posix())
    if args.url:
        references = {url: references.get(url, set()) for url in args.url}
    if not references:
        parser.error('No external links found; build the site first or provide --url')
    print(f'Checking {len(references)} unique external URLs', flush=True)
    results = []
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        jobs = {pool.submit(check, url): url for url in references}
        for future in as_completed(jobs):
            result = future.result()
            result['pages'] = sorted(references[result['url']])
            results.append(result)
            if len(results) % 25 == 0:
                print(f'Checked {len(results)}/{len(references)}', flush=True)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps({'checked_at': datetime.now(timezone.utc).isoformat(),
        'note': 'HTTP availability only; fragments and soft-error pages need manual review.',
        'results': sorted(results, key=lambda row: row['url'])}, indent=2), encoding='utf-8')
    failures = sum(row.get('status', 0) >= 400 or 'error' in row for row in results)
    redirects = sum(row.get('destination', row['url']) != row['url'] for row in results)
    print(f'{len(results)} checked; {failures} need investigation; {redirects} redirected. Report: {args.output}')


if __name__ == '__main__':
    main()
