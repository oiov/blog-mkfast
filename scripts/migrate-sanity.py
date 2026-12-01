"""Export published Sanity posts, projects, media and legacy public comments.
Run with --source ../blog-next; database export is created separately and kept private.
"""
import argparse, concurrent.futures, hashlib, json, mimetypes, re, shutil, urllib.parse, urllib.request
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--source', type=Path, default=Path('../blog-next'))
args = parser.parse_args()
private = Path('.migration-private'); private.mkdir(exist_ok=True)
env = dict(re.findall(r'^([A-Z_]+)=[\"\']?([^\n\"\']*)', (args.source / '.env').read_text(), re.M))
project, dataset = env['NEXT_PUBLIC_SANITY_PROJECT_ID'], env['NEXT_PUBLIC_SANITY_DATASET']
query = '*[_type in ["post", "category", "settings", "project"] && !(_id in path("drafts.**"))]'
url = f'https://{project}.api.sanity.io/v2024-02-12/data/query/{dataset}?' + urllib.parse.urlencode({'query': query})
documents = json.load(urllib.request.urlopen(url))['result']
(private / 'sanity-export.json').write_text(json.dumps(documents, ensure_ascii=False, indent=2))
posts = [p for p in documents if p['_type'] == 'post']
by_id = {p['_id']: p for p in documents}
settings = next(p for p in documents if p['_type'] == 'settings')

def image_url(image):
    ref = (image or {}).get('asset', {}).get('_ref', '')
    if not ref: return ''
    _, digest, dimensions, ext = ref.split('-')
    return f'https://cdn.sanity.io/images/{project}/{dataset}/{digest}-{dimensions}.{ext}'

image_pattern = r'!\[[^\]]*\]\(([^\s)]+)'
html_pattern = r'<img[^>]+src=[\"\']([^\"\']+)'
urls = set()
for p in posts:
    if not p.get('markdown', '').strip(): raise ValueError(f'Missing Markdown: {p["_id"]}')
    urls.update(re.findall(image_pattern, p['markdown']))
    urls.update(re.findall(html_pattern, p['markdown']))
    urls.add(image_url(p.get('mainImage')))
projects = [by_id[p['_ref']] for p in settings.get('projects', []) if p['_ref'] in by_id]
projects += [p for p in documents if p['_type'] == 'project' and p not in projects]
urls.update(image_url(p.get('icon')) for p in projects)
urls.discard('')
shutil.copytree(args.source / 'public/article', Path('public/article'), dirs_exist_ok=True)
media = Path('public/media'); media.mkdir(exist_ok=True)
failures = []

def download(url):
    if url.startswith('/'):
        if not Path('public' + urllib.parse.unquote(url)).is_file():
            return url, None, 'Missing source image'
        return url, url, None
    try:
        encoded = urllib.parse.quote(url, safe=':/?=&%+@')
        req = urllib.request.Request(encoded, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=25) as response:
            data = response.read()
            kind = response.headers.get_content_type()
        if not kind.startswith('image/'):
            raise ValueError(f'Not an image: {kind}')
        ext = mimetypes.guess_extension(kind) or Path(urllib.parse.urlparse(url).path).suffix or '.img'
        name = hashlib.sha256(url.encode()).hexdigest()[:20] + ext
        (media / name).write_bytes(data)
        return url, '/media/' + name, None
    except Exception as e:
        return url, None, str(e)

mapping = {}
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
    for source, local, error in executor.map(download, sorted(urls)):
        if error: failures.append({'url': source, 'error': error})
        else: mapping[source] = local
Path('content/posts').mkdir(parents=True, exist_ok=True)
post_ids = {}
for p in posts:
    slug = p['slug']['current']
    if not re.fullmatch(r'[a-zA-Z0-9_-]+', slug): raise ValueError(f'Unsafe slug: {slug}')
    post_ids[p['_id']] = slug
    markdown = p['markdown']
    for source, local in sorted(mapping.items(), key=lambda item: -len(item[0])):
        markdown = markdown.replace(source, local)
    # Keep existing article URLs working after moving to the new origin.
    markdown = re.sub(r'https://(?:www\.)?oiov\.dev(/(?:blog|article)/)', r'\1', markdown)
    meta = {
        'title': p['title'].strip(), 'slug': slug, 'description': p.get('description', ''),
        'publishedAt': p['publishedAt'], 'updatedAt': p.get('_updatedAt', p['publishedAt']),
        'categories': [by_id[c['_ref']]['title'] for c in p.get('categories', []) if c['_ref'] in by_id],
        'cover': mapping.get(image_url(p.get('mainImage')), image_url(p.get('mainImage'))),
        'sanityId': p['_id'],
    }
    # JSON is valid YAML and preserves multiline descriptions without escaping ambiguity.
    Path(f'content/posts/{slug}.md').write_text('---\n' + json.dumps(meta, ensure_ascii=False, indent=2) + '\n---\n\n' + markdown.strip() + '\n')
Path('content/projects.json').write_text(json.dumps([{
    'name': p['name'], 'url': p['url'], 'description': p.get('description', ''),
    'icon': mapping.get(image_url(p.get('icon')), image_url(p.get('icon'))),
} for p in projects], ensure_ascii=False, indent=2) + '\n')
report = {'posts': len(posts), 'projects': len(projects),
          'legacyComments': 'Backed up locally only; excluded from the new site by owner request.',
          'imagesFound': len(urls), 'imagesLocalized': len(mapping), 'imageFailures': failures}
Path('content/migration-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(report, ensure_ascii=False, indent=2))
