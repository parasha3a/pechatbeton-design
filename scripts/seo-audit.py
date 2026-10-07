#!/usr/bin/env python3
"""Crawl rendered production HTML; no JavaScript, third-party packages or SEO scores.

Run after `npm run build` and `npm start -- --port 3100`:
  python3 scripts/seo-audit.py --output docs/seo-crawl.json
Exit 0 means the checks passed, 1 means blocking findings, 2 means invalid CLI input.
"""

import argparse
import datetime
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urljoin, urlsplit, urlunsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import xml.etree.ElementTree as ET


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = []
        self.meta = {}
        self.canonicals = []
        self.links = []
        self.images = []
        self.headings = []
        self.main_text = []
        self.jsonld = []
        self.main = 0
        self.in_title = False
        self.script = None
        self.hidden = 0
        self.stack = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        # Do not count hidden marquee copies or script text as page content.
        is_hidden = a.get('aria-hidden') == 'true' or 'hidden' in a
        if tag not in ('area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'):
            self.stack.append((tag, is_hidden))
            self.hidden += is_hidden
        if tag == 'main':
            self.main += 1
        if tag == 'title':
            self.in_title = True
        if tag == 'meta':
            name = a.get('name', a.get('property', '')).lower()
            self.meta.setdefault(name, []).append(a.get('content', ''))
        if tag == 'link' and 'canonical' in a.get('rel', '').split():
            self.canonicals.append(a.get('href', ''))
        if tag == 'a' and a.get('href'):
            self.links.append(a['href'])
        if tag == 'img':
            self.images.append(a)
        if self.main and not self.hidden and re.fullmatch(r'h[1-6]', tag):
            self.headings.append(int(tag[1]))
        if tag == 'script':
            self.script = {'json': a.get('type') == 'application/ld+json', 'text': []}

    def handle_endtag(self, tag):
        if tag == 'script' and self.script is not None:
            if self.script['json']:
                self.jsonld.append(''.join(self.script['text']))
            self.script = None
        if tag == 'title':
            self.in_title = False
        if tag == 'main':
            self.main = max(0, self.main - 1)
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                self.hidden -= sum(int(h) for _, h in self.stack[i:])
                del self.stack[i:]
                break

    def handle_data(self, data):
        if self.script is not None:
            self.script['text'].append(data)
        elif self.in_title:
            self.title.append(data)
        elif self.main and not self.hidden and data.strip():
            self.main_text.append(data.strip())


class Audit:
    def __init__(self, args):
        self.args = args
        self.opener = build_opener(NoRedirect)
        self.cache = {}
        self.errors = []
        self.warnings = []
        self.pages = []
        self.counts = {'sitemap_pages': 0, 'pages_checked': 0, 'assets_checked': 0,
                       'internal_links_checked': 0, 'jsonld_documents': 0,
                       'not_found_probes': 0, 'legacy_redirect_probes': 0,
                       'query_canonical_probes': 0, 'user_agent_probes': 0}

    def issue(self, code, url, detail, warning=False):
        (self.warnings if warning else self.errors).append({'code': code, 'url': url, 'detail': detail})

    def fetch(self, url, user_agent='PechatBetonSEOAudit/1.0', read_body=True):
        key = (url, user_agent)
        if key in self.cache and (not read_body or self.cache[key].get('body_read')):
            return self.cache[key]
        try:
            req = Request(url, headers={'User-Agent': user_agent, 'Accept': '*/*'})
            try:
                response = self.opener.open(req, timeout=self.args.timeout)
            except HTTPError as exc:
                response = exc
            with response:
                result = {'status': response.code, 'headers': dict(response.headers.items()),
                          'body': response.read(12 * 1024 * 1024).decode('utf-8', errors='replace') if read_body else '',
                          'body_read': read_body}
        except (URLError, OSError, ValueError) as exc:
            result = {'status': 0, 'headers': {}, 'body': '', 'error': str(exc)}
        self.cache[key] = result
        return result

    def local(self, url):
        p = urlsplit(url)
        return urlunsplit((*urlsplit(self.args.base_url)[:2], p.path or '/', p.query, ''))

    def internal(self, href, page_url):
        u = urljoin(page_url, href)
        p = urlsplit(u)
        if p.scheme not in ('http', 'https') or p.netloc not in (urlsplit(self.args.site_url).netloc, urlsplit(self.args.base_url).netloc):
            return None
        return urlunsplit((*p[:4], ''))

    def require_ok(self, url, code):
        result = self.fetch(self.local(url))
        if result['status'] != 200:
            self.issue(code, url, f"Expected 200 without redirect, received {result['status']}: {result.get('error', '')}")
        return result

    def check_page(self, url, indexable):
        result = self.require_ok(url, 'page_status')
        if result['status'] != 200:
            return None
        content_type = next((v for k, v in result['headers'].items() if k.lower() == 'content-type'), '')
        if 'text/html' not in content_type:
            self.issue('page_content_type', url, f'Expected HTML, got {content_type}')
        page = Page()
        page.feed(result['body'])
        title = ''.join(page.title).strip()
        descriptions = page.meta.get('description', [])
        expected = urlunsplit((*urlsplit(self.args.site_url)[:2], urlsplit(url).path or '/', '', ''))
        # Treat the root's optional trailing slash as equivalent.
        canonical_ok = len(page.canonicals) == 1 and page.canonicals[0].rstrip('/') == expected.rstrip('/')
        if not canonical_ok:
            self.issue('canonical', url, f'Expected {expected}; got {page.canonicals}')
        if not title:
            self.issue('title_missing', url, 'Missing rendered title')
        if len(descriptions) != 1 or not descriptions[0].strip():
            self.issue('description_missing', url, 'Expected one nonempty meta description')
        robots = ' '.join(page.meta.get('robots', []) + page.meta.get('googlebot', []) +
                          [v for k, v in result['headers'].items() if k.lower() == 'x-robots-tag']).lower()
        if indexable and ('noindex' in robots or re.search(r'\bnone\b', robots)):
            self.issue('noindex', url, robots)
        if len(' '.join(page.main_text)) < 80:
            self.issue('ssr_content', url, 'Main has fewer than 80 text characters in initial HTML')
        if page.headings.count(1) != 1:
            self.issue('h1_count', url, f'Found {page.headings.count(1)} H1 headings in main')
        previous = 0
        for level in page.headings:
            if level > previous + 1:
                self.issue('heading_hierarchy', url, f'H{previous} → H{level} in visible main')
                break
            previous = level
        for img in page.images:
            if 'alt' not in img:
                self.issue('image_alt', url, f"Missing alt for {img.get('src', '?')}")
        og = page.meta.get('og:image', [])
        if not og:
            self.issue('og_image_missing', url, 'Missing og:image')
        schema = []
        for raw in page.jsonld:
            try:
                doc = json.loads(raw)
                nodes = doc if isinstance(doc, list) else doc.get('@graph', [doc])
                schema.extend(nodes)
                self.counts['jsonld_documents'] += 1
            except (json.JSONDecodeError, AttributeError, TypeError) as exc:
                self.issue('jsonld_invalid', url, str(exc))
        types = {t for node in schema if isinstance(node, dict) for t in
                 (node.get('@type', []) if isinstance(node.get('@type'), list) else [node.get('@type')]) if isinstance(t, str)}
        organizations = [n for n in schema if isinstance(n, dict) and n.get('@type') in ('Organization', 'LocalBusiness', 'HomeAndConstructionBusiness')]
        if not organizations or not all(n.get('name') and n.get('url') and n.get('@id') for n in organizations):
            self.issue('organization_schema', url, 'Expected named business with url and @id')
        route = urlsplit(url).path
        if route.startswith(('/services/', '/catalog/')):
            services = [n for n in schema if isinstance(n, dict) and n.get('@type') == 'Service']
            if not services or not all(n.get('name') and n.get('provider') and n.get('url') for n in services):
                self.issue('service_schema', url, 'Expected Service name, provider and url')
        if route.startswith('/blog/'):
            articles = [n for n in schema if isinstance(n, dict) and n.get('@type') in ('BlogPosting', 'Article')]
            if not articles or not all(n.get('headline') and n.get('datePublished') and n.get('author') and n.get('mainEntityOfPage') for n in articles):
                self.issue('article_schema', url, 'Expected article headline, datePublished, author, mainEntityOfPage')
        if indexable and route != '/' and 'BreadcrumbList' not in types:
            self.issue('breadcrumb_missing', url, 'No BreadcrumbList', warning=True)
        for node in schema:
            if not isinstance(node, dict):
                continue
            if node.get('@type') == 'BreadcrumbList':
                items = node.get('itemListElement', [])
                if not isinstance(items, list) or not items or any(not isinstance(n, dict) or n.get('position') != i or not n.get('name') or not n.get('item') for i, n in enumerate(items, 1)):
                    self.issue('breadcrumb_schema', url, 'Invalid breadcrumb positions/name/item')
            for key in ('url', '@id', 'mainEntityOfPage'):
                value = node.get(key)
                if isinstance(value, str) and (urlsplit(value).scheme != 'https' or urlsplit(value).netloc != urlsplit(self.args.site_url).netloc):
                    self.issue('schema_url', url, f'{key} is not a production HTTPS URL: {value}')
        self.pages.append({'url': url, 'status': result['status'], 'indexable_expected': indexable,
                           'title': title, 'description': descriptions[0] if descriptions else '',
                           'canonical': page.canonicals, 'h1_count': page.headings.count(1),
                           'main_text_chars': len(' '.join(page.main_text)), 'schema_types': sorted(t for t in types if t)})
        self.counts['pages_checked'] += 1
        return page, og

    def robots(self):
        url = self.args.site_url + '/robots.txt'
        result = self.require_ok(url, 'robots_status')
        if result['status'] != 200:
            return
        groups, agents, rules = [], [], []
        for line in result['body'].splitlines():
            line = line.split('#', 1)[0].strip()
            if ':' not in line:
                continue
            key, value = [s.strip() for s in line.split(':', 1)]
            key = key.lower()
            if key == 'user-agent':
                if rules:
                    groups.append((agents, rules)); agents, rules = [], []
                agents.append(value)
            elif key in ('allow', 'disallow'):
                rules.append((key, value))
        if agents:
            groups.append((agents, rules))
        if not groups:
            self.issue('robots_groups', url, 'No user-agent groups')
        for agents, rules in groups:
            if ('disallow', '/') in rules:
                self.issue('robots_blocks_site', url, f'{agents} disallow /')
            if not any(key == 'disallow' and value in ('/api', '/api/') for key, value in rules):
                self.issue('robots_api', url, f'{agents} do not disallow /api/')
        if self.args.site_url + '/sitemap.xml' not in result['body']:
            self.issue('robots_sitemap', url, 'Missing production sitemap reference')

    def run(self):
        self.robots()
        sitemap_url = self.args.site_url + '/sitemap.xml'
        result = self.require_ok(sitemap_url, 'sitemap_status')
        if result['status'] != 200:
            # Avoid labelling unavailable infrastructure as missing tags or soft
            # 404s. No page/probe verification is possible without this inventory.
            return self.report()
        try:
            root = ET.fromstring(result['body'])
            if root.tag.split('}')[-1] != 'urlset':
                self.issue('sitemap_type', sitemap_url, 'Expected a urlset sitemap')
            urls = [n.text.strip() for n in root.findall('.//{*}loc') if n.text]
        except ET.ParseError as exc:
            self.issue('sitemap_xml', sitemap_url, str(exc)); urls = []
        if not urls:
            self.issue('sitemap_empty', sitemap_url, 'No sitemap URL entries')
        if len(set(urls)) != len(urls):
            self.issue('sitemap_duplicate', sitemap_url, 'Duplicate sitemap URLs')
        urls = list(dict.fromkeys(urls))
        self.counts['sitemap_pages'] = len(urls)
        queue, seen, links, assets, adjacency = list(urls), set(), set(), set(), {}
        while queue:
            url = queue.pop(0)
            if url in seen:
                continue
            seen.add(url)
            if urlsplit(url).netloc != urlsplit(self.args.site_url).netloc or urlsplit(url).scheme != 'https' or urlsplit(url).query:
                self.issue('sitemap_url', sitemap_url, f'Noncanonical sitemap URL: {url}')
            checked = self.check_page(url, url in urls)
            if checked is None:
                continue
            page, og = checked
            adjacency[url] = set()
            for href in page.links:
                target = self.internal(href, url)
                if target:
                    links.add(target)
                    clean = urlunsplit((*urlsplit(target)[:3], '', ''))
                    adjacency[url].add(clean)
                    # Ignore fragment/query variations for recursive page traversal.
                    if clean not in seen and clean not in queue and not urlsplit(clean).path.startswith('/api/') and not Path(urlsplit(clean).path).suffix:
                        queue.append(clean)
            for img in page.images:
                if img.get('src'):
                    assets.add(urljoin(url, img['src']))
                for entry in img.get('srcset', '').split(','):
                    if entry.strip():
                        assets.add(urljoin(url, entry.strip().split()[0]))
            assets.update(urljoin(url, image) for image in og)
        for category, targets in (('internal_link', links), ('image', assets)):
            for target in sorted(targets):
                internal = self.internal(target, self.args.site_url + '/')
                check_url = self.local(target) if internal else target
                # GET headers are enough to detect status/MIME errors. Closing the
                # response avoids downloading every responsive image variant.
                result = self.fetch(check_url, read_body=False)
                if result['status'] == 0 or result['status'] >= 400:
                    self.issue(category + '_broken', target, f"HTTP {result['status']}: {result.get('error', '')}")
                elif 300 <= result['status'] < 400:
                    self.issue(category + '_redirect', target, f"HTTP {result['status']}", warning=True)
                if category == 'image' and result['status'] == 200:
                    content_type = next((v for k, v in result['headers'].items() if k.lower() == 'content-type'), '')
                    if not content_type.startswith('image/'):
                        self.issue('image_content_type', target, f'Expected image response; got {content_type}')
                self.counts['internal_links_checked' if category == 'internal_link' else 'assets_checked'] += 1
        reachable, pending = set(), [self.args.site_url + '/']
        while pending:
            url = pending.pop()
            if url not in reachable:
                reachable.add(url)
                pending.extend(adjacency.get(url, set()) - reachable)
        for url in urls:
            if url not in reachable:
                self.issue('orphan_page', url, 'Not reachable from home via rendered internal links')
        for field in ('title', 'description'):
            values = {}
            for page in self.pages:
                values.setdefault(page[field], []).append(page['url'])
            for value, duplicates in values.items():
                if value and len(duplicates) > 1:
                    self.issue('duplicate_' + field, duplicates[0], ', '.join(duplicates))
        for path in ('/__seo_audit_missing__', '/services/__seo_audit_missing__', '/catalog/__seo_audit_missing__', '/blog/__seo_audit_missing__', '/cart', '/shop'):
            result = self.fetch(self.args.base_url + path)
            self.counts['not_found_probes'] += 1
            if result['status'] != 404:
                self.issue('soft404', self.args.site_url + path, f"Expected 404, received {result['status']}")
        redirects = {'/wp-sitemap.xml': '/sitemap.xml', '/portfolio': '/works', '/about-us-3': '/about', '/contact-us': '/contacts', '/requisites': '/contacts', '/home-architecture-studio': '/', '/печатный-бетон-своими-руками': '/blog/pechatnyj-beton-svoimi-rukami'}
        for old, new in redirects.items():
            result = self.fetch(self.args.base_url + quote(old))
            location = next((v for k, v in result['headers'].items() if k.lower() == 'location'), '')
            self.counts['legacy_redirect_probes'] += 1
            if result['status'] not in (301, 308) or urlsplit(location).path != new:
                self.issue('legacy_redirect', self.args.site_url + old, f"Expected permanent redirect to {new}; got {result['status']} {location}")
        for path in ('/?utm_source=seo-audit', '/calculator?pattern=rvanyy-kamen'):
            result = self.require_ok(self.args.site_url + path, 'query_status')
            if result['status'] != 200:
                continue
            page = Page(); page.feed(result['body'])
            expected = self.args.site_url + urlsplit(path).path
            self.counts['query_canonical_probes'] += 1
            if len(page.canonicals) != 1 or page.canonicals[0].rstrip('/') != expected.rstrip('/'):
                self.issue('query_canonical', self.args.site_url + path, f'Expected {expected}; got {page.canonicals}')
        bot_agents = {
            'Googlebot': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
            'OAI-SearchBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',
        }
        critical = [self.args.site_url + '/', self.args.site_url + '/robots.txt', sitemap_url]
        for prefix in ('/services/', '/catalog/', '/blog/'):
            representative = next((u for u in urls if urlsplit(u).path.startswith(prefix)), None)
            if representative:
                critical.append(representative)
        for bot, user_agent in bot_agents.items():
            for url in critical:
                result = self.fetch(self.local(url), user_agent=user_agent)
                self.counts['user_agent_probes'] += 1
                if result['status'] != 200:
                    self.issue('user_agent_status', url, f"Simulated {bot} UA: HTTP {result['status']}")
                    continue
                if url.endswith(('/robots.txt', '/sitemap.xml')):
                    if result['body'] != self.fetch(self.local(url))['body']:
                        self.issue('user_agent_resource', url, f'Simulated {bot} UA received different crawler resource')
                else:
                    page = Page(); page.feed(result['body'])
                    if len(' '.join(page.main_text)) < 80 or page.headings.count(1) != 1:
                        self.issue('user_agent_ssr', url, f'Simulated {bot} UA did not receive visible SSR content and one H1')
                    robots = ' '.join(page.meta.get('robots', []) + page.meta.get('googlebot', []) +
                                      [v for k, v in result['headers'].items() if k.lower() == 'x-robots-tag']).lower()
                    if 'noindex' in robots or re.search(r'\bnone\b', robots):
                        self.issue('user_agent_noindex', url, f'Simulated {bot} UA: {robots}')
        return self.report()

    def report(self):
        return {'generated_at': datetime.datetime.now(datetime.timezone.utc).isoformat(),
                'base_url': self.args.base_url, 'site_url': self.args.site_url,
                'passed': not self.errors, 'verified_counts': self.counts,
                'blocking_errors': self.errors, 'warnings': self.warnings, 'pages': self.pages,
                'limits': ['Checks initial HTML and HTTP responses only; no browser, JavaScript or field performance measurement.',
                           'Does not verify real Googlebot identity, US access, Cloudflare rules, Search Console ownership or backlinks.',
                           'Googlebot/OAI probes simulate User-Agent strings from the audit host; they are not requests from verified crawler IPs.',
                           'No Lighthouse/Core Web Vitals score or search-ranking guarantee.']}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--base-url', default='http://127.0.0.1:3100')
    parser.add_argument('--site-url', default='https://pechatbeton.ru')
    parser.add_argument('--output', nargs='?', const='docs/seo-crawl.json', help='Write JSON (default when flag has no value: docs/seo-crawl.json)')
    parser.add_argument('--timeout', type=float, default=15, help='Per-request timeout in seconds')
    args = parser.parse_args()
    args.base_url = args.base_url.rstrip('/')
    args.site_url = args.site_url.rstrip('/')
    for label, value in (('base-url', args.base_url), ('site-url', args.site_url)):
        p = urlsplit(value)
        if p.scheme not in ('http', 'https') or not p.netloc or p.path or p.query or p.fragment:
            parser.error(f'--{label} must be an absolute HTTP(S) origin without a path')
    if args.timeout <= 0:
        parser.error('--timeout must be positive')
    report = Audit(args).run()
    if args.output:
        destination = Path(args.output)
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'passed': report['passed'], 'verified_counts': report['verified_counts'],
                      'blocking_errors': report['blocking_errors'], 'warnings': report['warnings'],
                      'output': args.output}, ensure_ascii=False, indent=2))
    return 0 if report['passed'] else 1


if __name__ == '__main__':
    sys.exit(main())
