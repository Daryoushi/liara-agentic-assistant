const fs = require('fs');
const path = require('path');

const DOCS_DIR = 'C:/Users/Abalfazl Daryoushi/Desktop/liara/github/docs/public/llms';
const OUTPUT_JSON = path.join(__dirname, '../src/lib/rag/knowledge-base.json');

const CATEGORIES = [
  'paas', 'dbaas', 'iaas', 'ai', 'object-storage',
  'email-server', 'dns-management-system', 'one-click-apps',
  'references', 'overview', 'mirrors', 'tv'
];

const PLATFORMS = [
  'nextjs', 'nodejs', 'python', 'django', 'fastapi', 'flask',
  'laravel', 'php', 'react', 'vue', 'angular', 'go', 'dotnet',
  'docker', 'static', 'postgresql', 'mysql', 'mariadb', 'mongodb',
  'redis', 'elasticsearch', 'rabbitmq', 'wordpress', 'directus',
  'ghost', 'strapi', 'n8n', 'metabase', 'mattermost'
];

function walkDir(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walkDir(filePath));
    } else if (file.endsWith('.md')) {
      results.push(filePath);
    }
  }
  return results;
}

function cleanContent(text) {
  return text
    .split('\n')
    .filter(line => {
      const lower = line.trim().toLowerCase();
      if (lower.includes('all links of docs') || lower.includes('all-links-llms.txt')) return false;
      if (lower === '## all links' || lower === '# all links') return false;
      return true;
    })
    .join('\n')
    .trim();
}

function extractMetadata(filePath, relPath) {
  const parts = relPath.replace(/\\/g, '/').toLowerCase().split('/');
  
  let category = 'general';
  for (const cat of CATEGORIES) {
    if (parts.includes(cat)) {
      category = cat;
      break;
    }
  }

  let platform = null;
  for (const p of PLATFORMS) {
    if (parts.includes(p)) {
      platform = p;
      break;
    }
  }

  return { category, platform };
}

function parseMarkdownFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const normalized = raw.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  if (!lines.length) return [];

  let canonicalUrl = 'https://docs.liara.ir';
  let startIndex = 0;

  if (lines[0].startsWith('Original link:')) {
    canonicalUrl = lines[0].replace('Original link:', '').trim();
    startIndex = 1;
  } else {
    const rel = path.relative(DOCS_DIR, filePath).replace(/\\/g, '/').replace(/\.md$/, '');
    canonicalUrl = `https://docs.liara.ir/${rel}/`;
  }

  let pageTitle = path.basename(filePath, '.md');
  for (let i = startIndex; i < Math.min(lines.length, 10); i++) {
    if (lines[i].startsWith('# ')) {
      pageTitle = lines[i].replace('# ', '').trim();
      break;
    }
  }

  const relPath = path.relative(DOCS_DIR, filePath).replace(/\\/g, '/');
  const { category, platform } = extractMetadata(filePath, relPath);

  const sections = [];
  let currentSectionTitle = pageTitle;
  let currentLines = [];
  let sectionCount = 0;

  function pushCurrentSection(title) {
    const rawSection = currentLines.join('\n').trim();
    const cleaned = cleanContent(rawSection);
    if (cleaned.length > 25) {
      const slug = title.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase();
      const sectionId = `${relPath}#${slug || 'section-' + sectionCount}`;

      const breadcrumb = [category];
      if (platform) breadcrumb.push(platform);
      breadcrumb.push(pageTitle);
      if (title !== pageTitle) breadcrumb.push(title);

      sections.push({
        id: sectionId,
        pageUrl: canonicalUrl,
        pageTitle: pageTitle,
        sectionTitle: title === pageTitle ? pageTitle : `${pageTitle} > ${title}`,
        category: category,
        platform: platform,
        relPath: relPath,
        breadcrumb: breadcrumb,
        content: cleaned
      });
      sectionCount++;
    }
    currentLines = [];
  }

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('## ') || line.startsWith('### ')) {
      const newTitle = line.replace(/^#{2,3}\s+/, '').trim();
      pushCurrentSection(currentSectionTitle);
      currentSectionTitle = newTitle;
    } else {
      currentLines.push(line);
    }
  }

  // Push final section
  pushCurrentSection(currentSectionTitle);

  return sections;
}

function buildKnowledgeBase() {
  console.log(`Starting ingestion from ${DOCS_DIR}...`);
  const files = walkDir(DOCS_DIR);
  console.log(`Found ${files.length} markdown documentation files.`);

  let allChunks = [];
  for (const f of files) {
    try {
      const chunks = parseMarkdownFile(f);
      allChunks = allChunks.concat(chunks);
    } catch (err) {
      console.error(`Error processing ${f}:`, err);
    }
  }

  console.log(`Generated ${allChunks.length} semantic heading-based chunks.`);

  let totalWords = 0;
  for (const c of allChunks) {
    totalWords += c.content.split(/\s+/).length;
  }
  const estimatedTokens = Math.round(totalWords * 1.3);

  console.log(`Total words: ${totalWords}`);
  console.log(`Estimated tokens: ${estimatedTokens}`);
  const estCost = ((estimatedTokens / 1000000) * 0.02).toFixed(5);
  console.log(`Estimated Embedding Cost (text-embedding-3-small): $${estCost} USD`);

  const outputDir = path.dirname(OUTPUT_JSON);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const kbData = {
    metadata: {
      totalDocuments: files.length,
      totalChunks: allChunks.length,
      totalWords: totalWords,
      estimatedTokens: estimatedTokens,
      embeddingModel: 'text-embedding-3-small',
      embeddingProvider: 'AvalAI / OpenAI',
      embeddingDimension: 1536,
      categories: CATEGORIES,
      platforms: PLATFORMS,
      generatedAt: new Date().toISOString()
    },
    chunks: allChunks
  };

  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(kbData, null, 2), 'utf-8');
  console.log(`Knowledge base successfully written to ${OUTPUT_JSON}`);
}

buildKnowledgeBase();
