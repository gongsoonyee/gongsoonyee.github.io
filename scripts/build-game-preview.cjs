const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const postsDir = path.join(root, '_posts');
const outDir = path.join(root, '_site');

const names = [
  '2023-10-23-portal-2.md',
  '2023-11-28-hamster-playground.md',
  '2024-03-28-it-takes-two.md',
  '2024-06-28-dave-the-diver.md',
  '2025-03-25-오구와-비밀의-숲.md',
  '2025-08-19-split-fiction.md',
  '2025-10-05-ibb-obb.md',
  '2025-11-07-biped.md',
  '2025-11-14-patricks-parabox.md',
  '2025-11-14-방-탈출-시뮬레이터.md',
  '2025-12-07-human-fall-flat.md',
  '2026-02-07-unravel-two.md',
  '2026-03-06-방-탈출-시뮬레이터2.md',
  '2026-03-15-stardew-valley.md',
  '2026-10-05-peak.md',
  '2026-12-09-database-detective-minor-crimes-division-demo.md',
  '2023-12-13-chill-corner.md',
  '2026-08-23-sql-noir.md',
  '2026-12-19-townlet.md',
  '2026-12-19-레이튼-교수와-증기의-신세계.md',
];

const escapeHtml = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

function parsePost(filename) {
  const source = fs.readFileSync(path.join(postsDir, filename), 'utf8');
  const [, front = '', body = ''] = source.split('---', 3);
  const field = (name) => {
    const match = front.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'));
    return match ? match[1].trim().replace(/^"|"$/g, '') : '';
  };
  const slug = filename.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
  const tags = field('tags').replace(/^\[|\]$/g, '').split(',').map((tag) => tag.trim()).filter(Boolean);
  return { filename, slug, title: field('title'), date: field('date').slice(0, 10), image: field('image'), tags, body };
}

function inline(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function renderBody(body) {
  return body.trim().split(/\r?\n\r?\n+/).map((block) => {
    const image = block.match(/^!\[([^\]]*)\]\(\{\{\s*['"]([^'"]+)['"]\s*\|\s*relative_url\s*\}\}\)$/);
    if (image) return `<img src="${escapeHtml(image[2])}" alt="${escapeHtml(image[1])}">`;
    const heading = block.match(/^(#{1,4})\s+(.+)$/);
    if (heading) return `<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;
    return `<p>${inline(block).replace(/\r?\n/g, '<br>')}</p>`;
  }).join('\n');
}

function page(post) {
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(post.title)}</title><link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.1.3/css/bootstrap.min.css">
<link rel="stylesheet" href="/assets/css/screen.css"><style>
body{color:#222}.preview-nav{border-bottom:1px solid #eee;padding:18px 24px}.preview-nav a{color:#222;font-weight:700}.preview-wrap{max-width:860px;margin:60px auto;padding:0 24px}.posttitle{font-size:2.6rem;font-weight:700;margin-bottom:.6rem}.postdate{color:#777;margin-bottom:.7rem}.posttags{display:flex;gap:8px;margin-bottom:2rem}.posttag{background:#f0f0ed;border-radius:999px;padding:5px 10px;font-size:.78rem;font-weight:700}.featured-image{width:100%;margin-bottom:2.5rem}.article-post{font-size:1.08rem;line-height:1.9}.article-post p{margin:0 0 1.5rem}.article-post img{width:100%;height:auto;display:block;margin:2rem 0;border-radius:4px}.article-post code{background:#f3f3f3;padding:.15rem .35rem;border-radius:3px}</style></head>
<body><nav class="preview-nav"><a href="/_site/">← 게임 글 목록</a></nav><main class="preview-wrap"><h1 class="posttitle">${escapeHtml(post.title)}</h1><div class="postdate">${escapeHtml(post.date)}</div><div class="posttags">${post.tags.map((tag) => `<span class="posttag">${escapeHtml(tag)}</span>`).join('')}</div>
<img class="featured-image img-fluid" src="/${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}"><article class="article-post">${renderBody(post.body)}</article></main></body></html>`;
}

const posts = names.map(parsePost);
for (const post of posts) {
  const destination = path.join(outDir, post.slug);
  fs.mkdirSync(destination, { recursive: true });
  fs.writeFileSync(path.join(destination, 'index.html'), page(post), 'utf8');
}

const cards = posts.map((post) => `<a class="card" href="/_site/${encodeURI(post.slug)}/"><img src="/${encodeURI(post.image)}" alt=""><span><small>${escapeHtml(post.date)}</small>${escapeHtml(post.title)}</span></a>`).join('\n');
const index = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>게임 글 로컬 미리보기</title><style>
*{box-sizing:border-box}body{margin:0;background:#f7f7f5;color:#222;font-family:Arial,'Noto Sans KR',sans-serif}.wrap{max-width:1100px;margin:0 auto;padding:56px 24px}h1{margin:0 0 8px;font-size:34px}.desc{color:#666;margin-bottom:32px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px}.card{display:block;overflow:hidden;border-radius:10px;background:#fff;color:#222;text-decoration:none;box-shadow:0 2px 12px #00000012;transition:.15s}.card:hover{transform:translateY(-2px);box-shadow:0 6px 20px #0000001c}.card img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.card span{display:block;padding:16px;font-weight:700;line-height:1.4}.card small{display:block;color:#888;font-weight:400;margin-bottom:5px}</style></head><body><main class="wrap"><h1>게임 글 로컬 미리보기</h1><p class="desc">이번에 추가·수정한 게임 글 ${posts.length}개</p><div class="grid">${cards}</div></main></body></html>`;
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), index, 'utf8');
console.log(`Built ${posts.length} game previews.`);
