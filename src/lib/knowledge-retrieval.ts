import fs from 'fs';
import path from 'path';

export interface ProjectKnowledge extends Record<string, unknown> {
  name?: string;
  slug?: string;
  verified?: boolean;
  metadata?: { category: string; project?: string; source: string; last_updated: string; visibility: 'public' };
}

const knowledgeDir = () => path.join(process.cwd(), 'src', 'data', 'knowledge');

function readDocuments(): ProjectKnowledge[] {
  try {
    return fs.readdirSync(knowledgeDir()).filter((file) => file.endsWith('.json')).map((file) => {
      const doc = JSON.parse(fs.readFileSync(path.join(knowledgeDir(), file), 'utf8')) as ProjectKnowledge;
      return { ...doc, metadata: doc.metadata || { category: file.replace('.json', ''), project: doc.name, source: `src/data/knowledge/${file}`, last_updated: '2026-12-14', visibility: 'public' } };
    }).filter((doc) => doc.metadata?.visibility === 'public');
  } catch { return []; }
}

export function getRelevantKnowledge(question: string, projectSlug?: string): ProjectKnowledge[] {
  const docs = readDocuments();
  const terms = question.toLowerCase().match(/[a-z0-9+#.-]{2,}/g) || [];
  const scored = docs.map((doc) => {
    const text = JSON.stringify(doc).toLowerCase();
    const aliases: Record<string, string[]> = {
      'content-radar': ['content', 'radar', 'mcp', 'buffer', 'research', 'audience', 'draft', 'idea', 'topic'],
      operon: ['operon', 'agent', 'retry', 'recovery', 'redis', 'workflow'],
      novora: ['novora', 'voice', 'evaluation', 'websocket', 'simulation'],
      tallyflow: ['tallyflow', 'reconciliation', 'invoice', 'payment', 'ledger'],
      churndesk: ['churndesk', 'support', 'incident', 'ticket', 'customer'],
    };
    const docName = (doc.slug || '').toLowerCase();
    const docTerms = new Set([...(aliases[docName] || []), ...((doc.metadata?.category || '').toLowerCase().split(/[^a-z0-9]+/))]);
    let score = terms.reduce((sum, term) => sum + (text.includes(term) || docTerms.has(term) ? 2 : 0), 0);
    if (projectSlug && doc.slug === projectSlug) score += 20;
    return { doc, score };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, 6);
  return scored.map(({ doc }) => doc);
}

export function getProjectKnowledge(slug: string): ProjectKnowledge | null {
  return readDocuments().find((doc) => doc.slug === slug) || null;
}

export function getGlobalKnowledge() {
  return { documents: readDocuments() };
}
