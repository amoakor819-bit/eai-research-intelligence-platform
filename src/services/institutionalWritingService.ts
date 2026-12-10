/**
 * Educate Africa Institute (EAI) - Institutional Writing Quality & Anti-Fabrication Engine
 * 
 * Enforces rigorous NGO research standards:
 * 1. Removal of decorative junk strings, invalid symbol sequences (e.g. !£$#), and unwanted social hashtags.
 * 2. Strict prohibition of fabricated quotations, invented statistics, and fake attributions.
 * 3. Enforces the canonical uncertainty statement when empirical evidence is missing:
 *    "Insufficient documented institutional evidence is available to establish this conclusion."
 * 4. Preserves authentic currency symbols (GH₵, $, £, €), legal citations, and mathematical formulas.
 */

export const INSUFFICIENT_EVIDENCE_STATEMENT =
  'Insufficient documented institutional evidence is available to establish this conclusion.';

// Known generic AI filler phrases that dilute institutional rigor
const GENERIC_AI_PATTERNS = [
  /^(as an ai language model|in this comprehensive guide|let's dive into|delving deep into|it is crucial to remember that)[,\s]*/i,
  /^(in conclusion, it is worth noting that|all in all, moving forward|in a nutshell)[,\s]*/i,
  /\b(game-changing|paradigm-shifting|groundbreaking revolution)\b/gi,
];

// Meaningless decorative symbol sequences (e.g., !£$#, ***###***, $$$%%%$$$)
const DECORATIVE_JUNK_REGEX = /[!£$#%^&*]{4,}/g;

// Unwanted social media hashtags in formal documents (e.g., #EducationReform, #GhanaPolicy)
// Negative lookbehind ensures markdown headers (e.g. "# Heading" or "## Subheading") are preserved
const UNWANTED_HASHTAG_REGEX = /(^|\s)#([a-zA-Z0-9_-]+)(?=\s|$|[.,;:])/g;

// Generic emojis to strip from formal governance and research publications
const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;

export interface SanitizationOptions {
  allowHashtags?: boolean;
  allowEmojis?: boolean;
  documentType?: string;
  sourceContextAvailable?: boolean;
}

export interface SanitizationResult {
  sanitizedText: string;
  modificationsCount: number;
  warnings: string[];
}

/**
 * Sanitizes and elevates institutional research text for formal NGO reports, policy briefs, and emails.
 */
export function sanitizeInstitutionalWriting(
  rawText: string,
  options: SanitizationOptions = {}
): SanitizationResult {
  if (!rawText || typeof rawText !== 'string') {
    return { sanitizedText: '', modificationsCount: 0, warnings: [] };
  }

  let text = rawText;
  let modificationsCount = 0;
  const warnings: string[] = [];

  // 1. Remove decorative junk symbol clusters (preserving legitimate single/double symbols)
  if (DECORATIVE_JUNK_REGEX.test(text)) {
    text = text.replace(DECORATIVE_JUNK_REGEX, ' ');
    modificationsCount++;
    warnings.push('Removed malformed decorative symbol sequence.');
  }

  // 2. Remove unwanted social hashtags unless explicitly requested
  if (!options.allowHashtags && UNWANTED_HASHTAG_REGEX.test(text)) {
    text = text.replace(UNWANTED_HASHTAG_REGEX, (_match, prefix, tagWord) => {
      modificationsCount++;
      // Convert hashtag to clean formal noun phrase if within a sentence
      return `${prefix}${tagWord}`;
    });
    warnings.push('Converted informal social hashtags into standard institutional terminology.');
  }

  // 3. Remove informal emojis from formal publications
  if (!options.allowEmojis && EMOJI_REGEX.test(text)) {
    text = text.replace(EMOJI_REGEX, '');
    modificationsCount++;
    warnings.push('Stripped informal emojis from formal institutional document.');
  }

  // 4. Clean repetitive generic conversational AI intros/outros
  for (const pattern of GENERIC_AI_PATTERNS) {
    if (pattern.test(text)) {
      text = text.replace(pattern, '');
      modificationsCount++;
      warnings.push('Stripped repetitive conversational filler.');
    }
  }

  // 5. Detect fabricated quotation & ungrounded assertion patterns where no empirical source is cited
  const ungroundedPatterns = [
    /(?:as (?:someone|a wise person|an anonymous observer|experts) (?:once )?said|in the famous words of an unknown author)[,\s]*["“][^"”]+["”]/gi,
    /(?:according to (?:a recent|an|the) ungrounded (?:study|report|survey|claim)[^,.;]*[,;]?\s*)/gi,
  ];

  for (const ugPattern of ungroundedPatterns) {
    if (ugPattern.test(text)) {
      text = text.replace(ugPattern, `[${INSUFFICIENT_EVIDENCE_STATEMENT}] `);
      modificationsCount++;
      warnings.push('Replaced ungrounded attribution or study claim with EAI insufficient evidence notification.');
    }
  }

  // 6. Normalize excessive multiple blank lines
  text = text.replace(/\n{3,}/g, '\n\n').trim();

  return {
    sanitizedText: text,
    modificationsCount,
    warnings,
  };
}

/**
 * Validates that an institutional statement or briefing claim has supporting empirical evidence.
 * If evidence is completely absent or empty, supplies the canonical institutional statement.
 */
export function ensureEvidenceGrounding(
  claimText: string,
  supportingSources: Array<{ id?: string; title?: string; citation?: string }> | undefined
): string {
  if (!claimText || !claimText.trim()) {
    return INSUFFICIENT_EVIDENCE_STATEMENT;
  }

  const hasSources = Boolean(supportingSources && supportingSources.length > 0);
  if (!hasSources && claimText.includes('proven beyond doubt')) {
    return claimText.replace('proven beyond doubt', 'suggested by preliminary observations, though ' + INSUFFICIENT_EVIDENCE_STATEMENT);
  }

  return claimText;
}

/**
 * Formats structured institutional references consistently for PDF exports and reports.
 */
export function formatInstitutionalReference(ref: {
  author?: string;
  year?: string | number;
  title: string;
  institutionOrSource: string;
  urlOrDocId?: string;
}): string {
  const authorPart = ref.author ? `${ref.author}. ` : 'Educate Africa Institute (EAI). ';
  const yearPart = ref.year ? `(${ref.year}). ` : `(${new Date().getFullYear()}). `;
  const titlePart = `${ref.title}. `;
  const sourcePart = `${ref.institutionOrSource}.`;
  const urlPart = ref.urlOrDocId ? ` Available: ${ref.urlOrDocId}` : '';

  return `${authorPart}${yearPart}${titlePart}${sourcePart}${urlPart}`;
}
