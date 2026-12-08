// Product search.
//  - "t-shirt", "t shirt", "tshirts"   -> T-Shirt category
//  - "shirt" / "hoodies" / "jackets"   -> exactly that category (so "shirt" doesn't return T-shirts)
//  - "men" / "women"                   -> gender
//  - anything else ("black", "wool")   -> matches colour, name or description
//  - several words must all match      ("black hoodie")
import type { Product } from '../types';

const CATEGORIES = ['shirt', 'tshirt', 'hoodie', 'jacket'];

const clean = (s: string): string => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const singular = (w: string): string => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

interface Token {
  raw: string;
  word: string;
}

function parseQuery(query: string): Token[] {
  return String(query || '')
    .toLowerCase()
    .replace(/\bt[\s-]*shirts?\b/g, 'tshirt') // "t shirt" / "t-shirts" -> one word
    .split(/\s+/)
    .map((w) => w.replace(/[’']s?$/, '')) // men's -> men
    .filter(Boolean)
    .map((w) => ({ raw: w, word: singular(clean(w)) }))
    .filter((t) => t.word);
}

function matchesToken(p: Product, { word }: Token): boolean {
  if (['men', 'man', 'male', 'mens'].includes(word)) return p.gender === 'Men';
  if (['women', 'woman', 'female', 'ladie', 'lady', 'womens'].includes(word)) return p.gender === 'Women';
  if (CATEGORIES.includes(word)) return clean(p.category) === word;
  return clean(`${p.color} ${p.name} ${p.description}`).includes(word);
}

export function searchProducts(list: Product[], query: string): Product[] {
  const tokens = parseQuery(query);
  if (!tokens.length) return list;
  return list.filter((p) => tokens.every((t) => matchesToken(p, t)));
}
