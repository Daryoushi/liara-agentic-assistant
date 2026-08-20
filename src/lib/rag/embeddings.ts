/**
 * Embedding Service & Vector Utilities
 * Supports AvalAI / OpenAI text-embedding-3-small with fallback
 */

export async function generateEmbedding(text: string): Promise<number[] | null> {
  const apiKey = process.env.EMBEDDING_API_KEY || process.env.AVALAI_API_KEY;
  const baseUrl = process.env.AVALAI_BASE_URL || 'https://api.avalai.ir/v1';
  const model = process.env.EMBEDDING_MODEL || 'text-embedding-3-small';

  if (!apiKey) {
    return null;
  }

  try {
    const response = await fetch(`${baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        input: text.slice(0, 8000),
        model: model,
      }),
      // Set a short timeout
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    if (data?.data?.[0]?.embedding) {
      return data.data[0].embedding as number[];
    }
    return null;
  } catch {
    return null;
  }
}

export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
