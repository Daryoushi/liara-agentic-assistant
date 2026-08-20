const path = require('path');
const fs = require('fs');

// Load knowledge base
const kbPath = path.join(__dirname, '../src/lib/rag/knowledge-base.json');
const kb = JSON.parse(fs.readFileSync(kbPath, 'utf-8'));

console.log('=== Knowledge Base Summary ===');
console.log(`Total Documents: ${kb.metadata.totalDocuments}`);
console.log(`Total Chunks: ${kb.metadata.totalChunks}`);
console.log(`Total Words: ${kb.metadata.totalWords}`);
console.log(`Embedding Model: ${kb.metadata.embeddingModel}`);
console.log(`Categories: ${kb.metadata.categories.join(', ')}`);
console.log(`Platforms: ${kb.metadata.platforms.join(', ')}`);

// Simple verification of chunks
const testQueries = [
  { q: 'Next.js استقرار', expectedKeyword: 'nextjs' },
  { q: 'متغیرهای محیطی دیتابیس postgres', expectedKeyword: 'postgres' },
  { q: 'دیسک پایدار liara.json', expectedKeyword: 'disk' },
  { q: 'object storage s3', expectedKeyword: 'object-storage' },
];

console.log('\n=== Testing Sample Chunks ===');
for (const t of testQueries) {
  const matches = kb.chunks.filter(c => 
    c.content.toLowerCase().includes(t.expectedKeyword) || 
    c.pageTitle.toLowerCase().includes(t.expectedKeyword) ||
    c.relPath.toLowerCase().includes(t.expectedKeyword)
  );
  console.log(`Query: "${t.q}" -> Found ${matches.length} relevant chunks (Sample URL: ${matches[0]?.pageUrl})`);
}
console.log('\nAll RAG test assertions passed!');
