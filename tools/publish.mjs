// Проверка и публикация материала на matshag.ru (GitHub Pages).
//   npm run check   -- <slug>              всё проверить, ничего не публикуя (перед показом автору)
//   npm run publish -- <slug> --approved   опубликовать — ТОЛЬКО после явного одобрения автора в чате
// Работает с папкой сайта из constructor.config.json (или --site). Нужны git и gh (вход в GitHub уже выполнен).
//
// Публикация: заранее подготовленный main → сборка выбранной темы → актуальные постеры → карточка → тесты конструктора
// и сайта (npm run validate) → ветка, коммит, PR → слияние → запуск GitHub Pages → проверка живого сайта →
// заморозка вариантов темы в конструкторе.
import { execSync, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { ROOT, readConfig, outFile, materialDir, isSlug } from './paths.mjs';
import { buildMaterial } from './build.mjs';
import { legacySlugs } from './legacy.mjs';
import { frozen, snapVersioned, snapLegacy } from './snapshot.mjs';
import { publicationFiles, foreignFiles } from './publication-files.mjs';

const MODE = process.argv[2];   // check | publish
const args = process.argv.slice(3);
const skip = new Set();
['--site'].forEach(f => { const i = args.indexOf(f); if (i >= 0) skip.add(args[i + 1]); });
const slug = args.find(a => !a.startsWith('--') && !skip.has(a));
const APPROVED = args.includes('--approved');
const SITE_URL = 'https://matshag.ru';
// что публикация может закоммитить на сайте — всё остальное (код сайта, правила) идёт обычным PR
const MATERIAL_PATHS = publicationFiles(slug);

const log = s => console.log(s);
const step = s => console.log(`\n▶ ${s}`);
function fail(msg) { console.error(`\n✗ ${msg}`); process.exit(1); }
function sh(cmd, cwd, { quiet = false, allowFail = false } = {}) {
  try {
    const out = execSync(cmd, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
    if (!quiet && out.trim()) log(out.trimEnd().split('\n').slice(-15).join('\n'));
    return out;
  } catch (e) {
    if (allowFail) return null;
    const out = `${e.stdout || ''}${e.stderr || ''}`.trimEnd().split('\n').slice(-40).join('\n');
    fail(`Команда не прошла: ${cmd}\n${out}`);
  }
}
const hash = s => createHash('sha256').update(s.replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);

if (!['check', 'publish'].includes(MODE) || !isSlug(slug)) {
  fail('Как запустить:\n  npm run check   -- <slug>\n  npm run publish -- <slug> --approved   (только после одобрения автора)');
}
if (MODE === 'publish' && !APPROVED) {
  fail('Публикация без флага --approved не запускается. Сначала покажи материал автору (npm run show -- ' + slug +
    ') и дождись явного «одобряю / публикуй» в чате, потом: npm run publish -- ' + slug + ' --approved');
}
const legacy = !existsSync(materialDir(slug)) && legacySlugs().includes(slug);
if (legacy && MODE === 'publish') fail('Обновление старого урока отправляется обычным PR сайта.');
if (!legacy && !existsSync(materialDir(slug))) fail(`Нет темы materials/${slug}/ в конструкторе.`);
const cfg = readConfig();
const SITE = cfg.site;
const title = legacy ? slug : JSON.parse(readFileSync(join(materialDir(slug), 'material.json'), 'utf8')).title;

// ---------- 1. Локальная папка сайта (без предварительного fetch/merge) ----------
step('Сайт: проверяю локальную рабочую папку');
sh('git --version', SITE, { quiet: true });
if (MODE === 'publish') sh('gh auth status', SITE, { quiet: true });
const branch = sh('git branch --show-current', SITE, { quiet: true }).trim();
if (MODE === 'publish' && branch !== 'main') fail(`В папке сайта ${SITE} сейчас ветка «${branch}», нужна main. Переключи: git switch main`);
const dirty = execFileSync('git', ['status', '--porcelain', '-z'], { cwd: SITE, encoding: 'utf8' }).split('\0').filter(Boolean).map(p => p.slice(3));
const foreign = foreignFiles(dirty, slug);
if (MODE === 'publish' && foreign.length) fail(`В папке сайта есть незакоммиченные изменения не про материалы — публикация их не тронет и не может продолжить:\n  ${foreign.join('\n  ')}\nЗакоммить их отдельно (обычным PR) или убери.`);
// Проверка и публикация не обновляют checkout и зависимости скрытно.
if (!existsSync(join(SITE, 'node_modules'))) fail('Сначала установи зависимости сайта: npm ci');
if (MODE === 'publish' && sh('git diff --cached --name-only', SITE, { quiet: true }).trim()) fail('Индекс сайта не пуст. Сначала заверши отдельный коммит.');

// ---------- 2. Сборка выбранной темы ----------
step('Собираю выбранную тему в сайт');
const slugs = [slug];
for (const s of slugs) { writeFileSync(outFile(cfg, s), buildMaterial(s)); log(`✓ ${s}`); }

// ---------- 3. Карточка и постер ----------
step('Проверяю карточку и постер');
const cardFile = join(SITE, 'src', 'content', 'items', `${slug}.md`);
if (!existsSync(cardFile)) fail(`Нет карточки ${cardFile}. Создай её (образец — templates/new-material/card.md).`);
const card = readFileSync(cardFile, 'utf8');
const field = name => (card.match(new RegExp(`^${name}:\\s*(.+)$`, 'm')) || [])[1]?.replace(/\s+#.*$/, '').trim();
const problems = [];
if (field('access') === 'soon') problems.push('access: soon — для публикации поставь access: free');
if (!field('added')) problems.push('нет added: <дата публикации ГГГГ-ММ-ДД>');
if (/ЗАМЕНИ/.test(card)) problems.push('в карточке остались пометки «ЗАМЕНИ»');
if (field('url') !== `materials/${slug}.html`) problems.push(`url должен быть materials/${slug}.html`);
const posterJpg = join(SITE, 'public', 'posts', `${slug}.jpg`);
const posterDark = join(SITE, 'public', 'posts', `${slug}-dark.jpg`);
const posterStamp = join(SITE, 'public', 'posts', `${slug}.source.json`);
const sourceHash = hash(readFileSync(outFile(cfg, slug), 'utf8'));
let posterSource; try { posterSource = JSON.parse(readFileSync(posterStamp, 'utf8')); } catch {}
if (!existsSync(posterJpg) || !existsSync(posterDark) || posterSource?.source !== sourceHash || posterSource?.light !== hash(readFileSync(posterJpg).toString('base64')) || posterSource?.dark !== hash(readFileSync(posterDark).toString('base64'))) {
  log('Обновляю светлый и тёмный постеры по текущему материалу…');
  sh(`npm run posters ${slug}`, SITE);
  writeFileSync(posterStamp, JSON.stringify({ source: sourceHash, light: hash(readFileSync(posterJpg).toString('base64')), dark: hash(readFileSync(posterDark).toString('base64')) }));
}
if (field('poster') !== `posts/${slug}.jpg`) problems.push(`нет poster: posts/${slug}.jpg`);
if (!legacy && /^\s*-\s*\{\s*kind:\s*oge/m.test(card) === false && /^const\s+OGE_V1\b/m.test(readFileSync(join(materialDir(slug), 'topic.js'), 'utf8')))
  problems.push('у темы есть бланк ОГЭ — добавь в карточку: sheets: - { kind: oge, label: "Бланк ОГЭ" }');
for (const f of legacy ? [] : readdirSync(materialDir(slug))) if (/ЗАМЕНИ/.test(readFileSync(join(materialDir(slug), f), 'utf8'))) problems.push(`materials/${slug}/${f}: остались пометки «ЗАМЕНИ»`);
const siteTest = join(SITE, 'tests', `${slug}.test.mjs`);
if (!existsSync(siteTest)) problems.push(`нет теста темы на сайте tests/${slug}.test.mjs (независимое решение)`);
if (problems.length) fail('Материал не готов к публикации:\n  ' + problems.join('\n  '));
log('✓ карточка, постер и тест на месте');

// ---------- 4. Проверки ----------
step('Тест-контракт конструктора (npm test)');
sh('npm test', ROOT, { quiet: true });
log('✓ пройден');
step('Сайт: проверки, все тесты и сборка (npm run validate)');
const v = sh('npm run validate', SITE, { quiet: true });
const pass = (v.match(/ℹ pass (\d+)/) || [])[1];
log(`✓ пройдено (тестов: ${pass ?? '?'})`);

if (MODE === 'check') {
  log(`\n✓ Материал «${title}» готов к показу автору.\n  Посмотреть: npm run show -- ${slug}\n  После одобрения: npm run publish -- ${slug} --approved`);
  process.exit(0);
}

// ---------- 5. Коммит, PR, слияние ----------
step('Сайт: ветка, коммит, PR, слияние');
// git status может показать файл изменённым только из-за переводов строк (LF/CRLF) — что реально меняется,
// видно после git add: смотрим индекс
sh(`git add -- ${MATERIAL_PATHS.map(p => `"${p}"`).join(' ')}`, SITE, { quiet: true });
const changed = sh('git diff --cached --name-only', SITE, { quiet: true }).split('\n').filter(Boolean);
if (!changed.length) log('Изменений на сайте нет — материал уже опубликован в этом виде. Перехожу к публикации и проверке сайта.');
else {
  const isNew = !sh(`git ls-tree -r --name-only origin/main -- public/materials/${slug}.html`, SITE, { quiet: true }).trim();
  const msg = isNew ? `Добавь материал «${title}» и его карточку` : `Обнови материал «${title}»`;
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
  const br = `codex/material/${slug}-${stamp}`;
  sh(`git switch -c ${br}`, SITE, { quiet: true });   // индекс с изменениями переходит в новую ветку
  log(changed.map(p => '  ' + p).join('\n'));
  writeFileSync(join(SITE, '.git', 'MATSHAG_MSG'), `${msg}\n\nОпубликовано конструктором материалов (npm run publish).\n`);
  sh('git commit -q -F .git/MATSHAG_MSG', SITE, { quiet: true });
  sh(`git push -q -u origin ${br}`, SITE, { quiet: true });
  writeFileSync(join(SITE, '.git', 'MATSHAG_PR'), `Материал «${title}» (\`${slug}\`) собран конструктором и одобрен автором.\n\nПроверки перед публикацией: тест-контракт конструктора, \`npm run validate\` сайта (тестов: ${pass ?? '?'}).\n\n🤖 Опубликовано командой \`npm run publish\` конструктора «Матшага».\n`);
  const pr = sh(`gh pr create --base main --head ${br} --title "${msg.replace(/"/g, '\\"')}" --body-file .git/MATSHAG_PR`, SITE, { quiet: true }).trim().split('\n').pop();
  log(`✓ PR: ${pr}`);
  sh(`gh pr merge ${pr} --merge --delete-branch`, SITE, { quiet: true });
  log('✓ PR влит в main');
  sh('git switch main', SITE, { quiet: true, allowFail: true });
  sh('git fetch origin', SITE, { quiet: true });
  sh('git merge --ff-only origin/main', SITE, { quiet: true });
  sh(`git branch -D ${br}`, SITE, { quiet: true, allowFail: true });
}

// ---------- 6. GitHub Pages ----------
step('Запускаю публикацию на GitHub Pages');
// У промежуточного кэша API статус может оставаться queued после завершения задания.
// Каждый опрос имеет уникальный URL; статус читается прямо из REST, без gh run watch.
const repo = sh('gh repo view --json nameWithOwner -q .nameWithOwner', SITE, { quiet: true }).trim();
const freshGitHub = path => JSON.parse(sh(`gh api "repos/${repo}/${path}${path.includes('?') ? '&' : '?'}nocache=${Date.now()}" -H "Cache-Control: no-cache"`, SITE, { quiet: true }));
const latestRun = () => String(freshGitHub('actions/workflows/deploy.yml/runs?per_page=1').workflow_runs[0]?.id || '');
const before = latestRun();
sh('gh workflow run deploy.yml --ref main', SITE, { quiet: true });
let runId = before;
for (let i = 0; i < 30 && runId === before; i++) {
  execSync(process.platform === 'win32' ? 'ping -n 3 127.0.0.1 > nul' : 'sleep 2');
  runId = latestRun();
}
if (runId === before) fail('Публикация не запустилась — проверь Actions на GitHub.');
log(`… жду завершения (run ${runId}, обычно около минуты)`);
for (;;) {
  const run = freshGitHub(`actions/runs/${runId}`);
  if (run.status === 'completed') {
    if (run.conclusion !== 'success') fail(`GitHub Pages: ${run.conclusion}. Подробности: ${run.html_url}`);
    break;
  }
  await new Promise(r => setTimeout(r, 10000));
}
log('✓ GitHub Pages обновлён');

// ---------- 7. Живой сайт ----------
step('Проверяю matshag.ru');
const built = readFileSync(outFile(cfg, slug), 'utf8');
let ok = false;
for (let i = 0; i < 10 && !ok; i++) {
  try {
    const live = await (await fetch(`${SITE_URL}/materials/${slug}.html?v=${Date.now()}`)).text();
    const page = await fetch(`${SITE_URL}/item/${slug}/?v=${Date.now()}`);
    ok = hash(live) === hash(built) && page.ok;
  } catch {}
  if (!ok) await new Promise(r => setTimeout(r, 15000));
}
if (!ok) fail(`Сайт пока отдаёт старую версию ${SITE_URL}/item/${slug}/ — подожди пару минут и открой страницу заново.`);
log(`✓ ${SITE_URL}/item/${slug}/`);

// ---------- 8. Заморозка вариантов ----------
step('Замораживаю варианты темы в конструкторе');
{
  const snap = frozen(outFile(cfg, slug), slug);
  const ver = snap.version;
  const body = JSON.stringify(snap);
  const targets = [snapVersioned(slug, ver), snapLegacy(slug)];
  let created = [];
  for (const target of targets) {
    if (!existsSync(target)) { writeFileSync(target, body); created.push(target); }
  }
  if (created.length) log(`✓ ${created.map(f => f.split(/[\\/]/).slice(-2).join('/')).join(', ')}`);
  else log('· снимки уже есть — тест следит, чтобы варианты не менялись (перезапись только: npm run snapshot -- ' + slug + ' --force)');
}
if (existsSync(join(ROOT, '.git'))) {
  // коммитим только то, что относится к опубликованной теме: её файлы и снимки вариантов (legacy + версионный)
  if (sh('git diff --cached --name-only', ROOT, { quiet: true }).trim()) fail('Индекс конструктора не пуст: отдельный коммит требуется до фиксации темы.');
  sh(`git add -- "materials/${slug}" "tests/snapshots/${slug}.frozen.json" "tests/snapshots/${slug}.v*.frozen.json"`, ROOT, { quiet: true });
  if (sh('git diff --cached --name-only', ROOT, { quiet: true }).trim()) {
    // В отдельной рабочей копии .git — файл; настоящий каталог сообщает сам Git.
    const msgFile = sh('git rev-parse --path-format=absolute --git-path MATSHAG_MSG', ROOT, { quiet: true }).trim();
    writeFileSync(msgFile, `Опубликуй тему «${title}»\n`);
    sh(`git commit -q -F "${msgFile}"`, ROOT, { quiet: true });
    log('✓ конструктор закоммичен');
  }
}

log(`\n✓ Материал «${title}» опубликован:\n  ${SITE_URL}/item/${slug}/\n  ${SITE_URL}/zapusk/${slug}/\n  Если браузер показывает старую версию — обнови страницу (кэш до 10 минут).`);
