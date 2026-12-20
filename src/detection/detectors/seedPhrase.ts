import { BIP39_ENGLISH_WORDS } from "../bip39Words";
import { createRawMatch } from "../matchFactory";
import { sha256 } from "../sha256";
import type { RawMatch } from "../utils";

const WORD_INDEX = new Map<string, number>(BIP39_ENGLISH_WORDS.map((word, index) => [word, index]));
const VALID_LENGTHS = [24, 21, 18, 15, 12] as const;
const WORD_REGEX = /\b[a-z]+\b/gi;

interface WordToken {
  index: number;
  start: number;
  end: number;
}

function checksumMatches(indexes: number[]): boolean {
  const wordCount = indexes.length;
  if (!VALID_LENGTHS.includes(wordCount as (typeof VALID_LENGTHS)[number])) return false;

  const totalBits = wordCount * 11;
  const checksumBits = totalBits / 33;
  const entropyBits = totalBits - checksumBits;
  const entropy = new Uint8Array(entropyBits / 8);

  let bitOffset = 0;
  for (const wordIndex of indexes) {
    for (let bit = 10; bit >= 0; bit -= 1) {
      if (bitOffset < entropyBits && ((wordIndex >> bit) & 1) === 1) {
        entropy[bitOffset >> 3] |= 1 << (7 - (bitOffset & 7));
      }
      bitOffset += 1;
    }
  }

  const hash = sha256(entropy);
  let expected = 0;
  for (let bit = 0; bit < checksumBits; bit += 1) {
    expected = (expected << 1) | ((hash[bit >> 3]! >> (7 - (bit & 7))) & 1);
  }

  let actual = 0;
  let seen = 0;
  for (const wordIndex of indexes) {
    for (let bit = 10; bit >= 0; bit -= 1) {
      if (seen >= entropyBits) {
        actual = (actual << 1) | ((wordIndex >> bit) & 1);
      }
      seen += 1;
    }
  }

  return actual === expected;
}

export function isValidSeedPhrase(words: string[]): boolean {
  const indexes: number[] = [];
  for (const word of words) {
    const index = WORD_INDEX.get(word.toLowerCase());
    if (index === undefined) return false;
    indexes.push(index);
  }
  return checksumMatches(indexes);
}

function collectWordTokens(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  const pattern = new RegExp(WORD_REGEX.source, WORD_REGEX.flags);
  let match = pattern.exec(text);
  while (match) {
    const value = match[0].toLowerCase();
    const index = WORD_INDEX.get(value);
    tokens.push({
      index: index ?? -1,
      start: match.index,
      end: match.index + match[0].length,
    });
    match = pattern.exec(text);
  }
  return tokens;
}

export function hasSeedPhraseSignal(text: string): boolean {
  let run = 0;
  const pattern = new RegExp(WORD_REGEX.source, WORD_REGEX.flags);
  let match = pattern.exec(text);
  while (match) {
    if (WORD_INDEX.has(match[0].toLowerCase())) {
      run += 1;
      if (run >= 12) return true;
    } else {
      run = 0;
    }
    match = pattern.exec(text);
  }
  return false;
}

function matchAt(text: string, tokens: WordToken[], startIndex: number, maxEnd: number): RawMatch | null {
  for (const length of VALID_LENGTHS) {
    if (startIndex + length > maxEnd) continue;
    const indexes = tokens.slice(startIndex, startIndex + length).map((token) => token.index);
    if (!checksumMatches(indexes)) continue;
    const start = tokens[startIndex]!.start;
    const end = tokens[startIndex + length - 1]!.end;
    return createRawMatch({
      category: "seed_phrase",
      label: "Seed phrase",
      value: text.slice(start, end),
      start,
      confidence: "high",
      reason: "This looks like a wallet recovery phrase and passes a checksum check.",
      placeholderKey: "SEED_PHRASE",
    });
  }
  return null;
}

export function detectSeedPhrases(text: string): RawMatch[] {
  const tokens = collectWordTokens(text);
  const matches: RawMatch[] = [];
  let index = 0;

  while (index < tokens.length) {
    if (tokens[index]!.index < 0) {
      index += 1;
      continue;
    }

    let runEnd = index;
    while (runEnd < tokens.length && tokens[runEnd]!.index >= 0) {
      runEnd += 1;
    }

    const runLength = runEnd - index;
    if (runLength <= 48) {
      let cursor = index;
      while (cursor < runEnd) {
        const match = matchAt(text, tokens, cursor, runEnd);
        if (match) {
          matches.push(match);
          cursor += match.value.trim().split(/\s+/).length;
          continue;
        }
        cursor += 1;
      }
    } else {
      const lines = text.slice(tokens[index]!.start, tokens[runEnd - 1]!.end).split(/\n+/);
      let searchFrom = tokens[index]!.start;
      for (const line of lines) {
        const lineStart = text.indexOf(line, searchFrom);
        searchFrom = lineStart + line.length;
        const lineTokens = tokens
          .map((token, tokenIndex) => ({ token, tokenIndex }))
          .filter(({ token }) => token.start >= lineStart && token.end <= lineStart + line.length);
        if (lineTokens.length < 12 || lineTokens.length > 24) continue;
        const match = matchAt(text, tokens, lineTokens[0]!.tokenIndex, lineTokens[0]!.tokenIndex + lineTokens.length);
        if (match) matches.push(match);
      }
    }

    index = runEnd;
  }

  return matches;
}
