import React, { useMemo } from 'react';
import katex from 'katex';

// -----------------------------------------------------------------------------
// Printed-Textbook Mathematical Typesetting Engine (KaTeX + Recursive Parser)
// Supports both standard LaTeX delimiters ($...$, $$...$$, \(...\), \[...\])
// and automatic conversion of engineering formulas (fractions, radicals,
// Greek symbols, subscripts, superscripts, sums, integrals) to printed LaTeX.
// -----------------------------------------------------------------------------

const GREEK_TO_TEX: Record<string, string> = {
  σ: '\\sigma',
  ς: '\\sigma',
  τ: '\\tau',
  ε: '\\varepsilon',
  γ: '\\gamma',
  δ: '\\delta',
  Δ: '\\Delta',
  θ: '\\theta',
  φ: '\\varphi',
  ρ: '\\rho',
  ν: '\\nu',
  α: '\\alpha',
  ω: '\\omega',
  π: '\\pi',
  Φ: '\\Phi',
  Ω: '\\Omega',
  μ: '\\mu',
};

const SUPER_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
};

const SUB_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

const TRIG_FUNCS = new Set(['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'ln', 'log']);
const ITALIC_SUB_PAIRS = new Set(['xy', 'xi', 'yi', 'xf', 'yf', 'yz', 'xz', 'ab']);

type Token =
  | { type: 'REL'; val: string }
  | { type: 'ADD'; val: string }
  | { type: 'MUL'; val: string }
  | { type: 'DIV' }
  | { type: 'LP'; kind: '(' | '[' | '{' }
  | { type: 'RP'; kind: ')' | ']' | '}' }
  | { type: 'BAR' }
  | { type: 'SQRT' }
  | { type: 'SUM' }
  | { type: 'INT' }
  | { type: 'DEG' }
  | { type: 'SUP'; val: string }
  | { type: 'FUNC'; val: string }
  | { type: 'ATOM'; tex: string }
  | { type: 'NUM'; val: string };

type AstNode =
  | { kind: 'atom'; tex: string; sup?: string }
  | { kind: 'group'; open: '(' | '[' | '{'; inner: AstNode; sup?: string }
  | { kind: 'abs'; inner: AstNode; sup?: string }
  | { kind: 'sqrt'; inner: AstNode; sup?: string }
  | { kind: 'unary'; op: string; right: AstNode }
  | { kind: 'prefix_op'; op: '\\sum' | '\\int'; right: AstNode }
  | { kind: 'func'; name: string; sup?: string; arg: AstNode }
  | { kind: 'mul'; items: { node: AstNode; sep: '' | '\\cdot' | '\\times' }[] }
  | { kind: 'div'; num: AstNode; den: AstNode }
  | { kind: 'add'; head: AstNode; tail: { op: string; node: AstNode }[] }
  | { kind: 'rel'; head: AstNode; tail: { op: string; node: AstNode }[] };

function formatSubscript(rawSub: string): string {
  const parts = rawSub.split(',').map((part) => {
    if (!part) return '';
    if (/^[0-9]+$/.test(part)) return part;
    if (part.length === 1) return part;
    if (ITALIC_SUB_PAIRS.has(part)) return part;
    return `\\text{${part}}`;
  });
  const joined = parts.join(',');
  return joined.length === 1 ? `_${joined}` : `_{${joined}}`;
}

function preNormalize(raw: string): string {
  let s = raw.trim();

  // Strip surrounding LaTeX delimiters if passed directly
  if (s.startsWith('$$') && s.endsWith('$$')) s = s.slice(2, -2).trim();
  else if (s.startsWith('$') && s.endsWith('$')) s = s.slice(1, -1).trim();
  else if (s.startsWith('\\(') && s.endsWith('\\)')) s = s.slice(2, -2).trim();
  else if (s.startsWith('\\[') && s.endsWith('\\]')) s = s.slice(2, -2).trim();

  // Accent combining marks: ȳ -> @By, ỹ -> @Ty, Ī -> @BI
  s = s.replace(/([A-Za-z])\u0304/g, '@B$1');
  s = s.replace(/([A-Za-z])\u0303/g, '@T$1');

  // Common shorthands without underscore
  s = s.replace(/\bIxy\b/g, 'I_xy');
  s = s.replace(/\bIx\b/g, 'I_x');
  s = s.replace(/\bIy\b/g, 'I_y');

  // Prime & Unicode minus
  s = s.replace(/\u2032/g, "'");
  s = s.replace(/\u2212/g, '-');

  // Unicode superscripts (e.g. 10⁻⁶ -> 10^{-6}, d² -> d^2)
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => {
    const ascii = m
      .split('')
      .map((ch) => SUPER_MAP[ch] ?? ch)
      .join('');
    return ascii.length > 1 ? `^{${ascii}}` : `^${ascii}`;
  });

  // Unicode subscripts (e.g. σ₁,₂ -> σ_1,2 , σ₀ -> σ_0)
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉]+(?:,[₀₁₂₃₄₅₆₇₈₉]+)*/g, (m) => {
    const ascii = m
      .split('')
      .map((ch) => SUB_MAP[ch] ?? ch)
      .join('');
    return `_${ascii}`;
  });

  s = s.replace(/__/g, '_');

  return s;
}

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  const isGreek = (ch: string) => ch in GREEK_TO_TEX;
  const isAlpha = (ch: string) => /[A-Za-z]/.test(ch);
  const isAlnum = (ch: string) => /[A-Za-z0-9]/.test(ch);

  while (i < src.length) {
    const ch = src[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '⇒') {
      tokens.push({ type: 'REL', val: '\\Rightarrow' });
      i++;
      continue;
    }
    if (ch === '≤') {
      tokens.push({ type: 'REL', val: '\\le' });
      i++;
      continue;
    }
    if (ch === '≥') {
      tokens.push({ type: 'REL', val: '\\ge' });
      i++;
      continue;
    }
    if (ch === '≈') {
      tokens.push({ type: 'REL', val: '\\approx' });
      i++;
      continue;
    }
    if (ch === '≠') {
      tokens.push({ type: 'REL', val: '\\ne' });
      i++;
      continue;
    }
    if (ch === '=' || ch === '<' || ch === '>') {
      tokens.push({ type: 'REL', val: ch });
      i++;
      continue;
    }

    if (ch === '+' || ch === '-') {
      tokens.push({ type: 'ADD', val: ch });
      i++;
      continue;
    }
    if (ch === '±') {
      tokens.push({ type: 'ADD', val: '\\pm' });
      i++;
      continue;
    }

    if (ch === '·' || ch === '*') {
      tokens.push({ type: 'MUL', val: '\\cdot' });
      i++;
      continue;
    }
    if (ch === '×') {
      tokens.push({ type: 'MUL', val: '\\times' });
      i++;
      continue;
    }
    if (ch === '/') {
      tokens.push({ type: 'DIV' });
      i++;
      continue;
    }

    if (ch === '(' || ch === '[' || ch === '{') {
      tokens.push({ type: 'LP', kind: ch });
      i++;
      continue;
    }
    if (ch === ')' || ch === ']' || ch === '}') {
      tokens.push({ type: 'RP', kind: ch });
      i++;
      continue;
    }
    if (ch === '|') {
      tokens.push({ type: 'BAR' });
      i++;
      continue;
    }

    if (ch === '√') {
      tokens.push({ type: 'SQRT' });
      i++;
      continue;
    }
    if (ch === 'Σ') {
      tokens.push({ type: 'SUM' });
      i++;
      continue;
    }
    if (ch === '∫') {
      tokens.push({ type: 'INT' });
      i++;
      continue;
    }
    if (ch === '°') {
      tokens.push({ type: 'DEG' });
      i++;
      continue;
    }

    // Explicit exponent ^... (either {...}, digits only [0-9]+, or single letter)
    if (ch === '^') {
      i++;
      if (src[i] === '{') {
        const end = src.indexOf('}', i + 1);
        if (end !== -1) {
          tokens.push({ type: 'SUP', val: src.slice(i + 1, end) });
          i = end + 1;
        }
      } else if (i < src.length && /[0-9]/.test(src[i])) {
        let j = i;
        while (j < src.length && /[0-9]/.test(src[j])) j++;
        tokens.push({ type: 'SUP', val: src.slice(i, j) });
        i = j;
      } else if (i < src.length && /[A-Za-z]/.test(src[i])) {
        tokens.push({ type: 'SUP', val: src[i] });
        i++;
      }
      continue;
    }

    // Number
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      tokens.push({ type: 'NUM', val: src.slice(i, j) });
      i = j;
      continue;
    }

    // Accented variable marker @B or @T
    if (ch === '@' && (src[i + 1] === 'B' || src[i + 1] === 'T') && i + 2 < src.length) {
      const cmd = src[i + 1] === 'B' ? '\\bar' : '\\tilde';
      const base = src[i + 2];
      i += 3;
      let tex = `${cmd}{${base}}`;
      if (src[i] === "'") {
        tex += "'";
        i++;
      }
      if (src[i] === '_') {
        i++;
        let sub = '';
        if (src[i] === '{') {
          const end = src.indexOf('}', i + 1);
          if (end !== -1) {
            sub = src.slice(i + 1, end);
            i = end + 1;
          }
        } else {
          const start = i;
          while (i < src.length && (isAlnum(src[i]) || (src[i] === ',' && i + 1 < src.length && isAlnum(src[i + 1])))) {
            i++;
          }
          sub = src.slice(start, i);
        }
        if (sub) tex += formatSubscript(sub);
      }
      if (src[i] === "'") {
        tex += "'";
        i++;
      }
      tokens.push({ type: 'ATOM', tex });
      continue;
    }

    // Named function (sin, cos, tan, ...) or special multi-letter constant (FS)
    if (isAlpha(ch)) {
      const rest = src.slice(i);
      const funcMatch = rest.match(/^(sin|cos|tan|cot|sec|csc|ln|log)(?![A-Za-z])/);
      if (funcMatch) {
        tokens.push({ type: 'FUNC', val: funcMatch[1] });
        i += funcMatch[1].length;
        continue;
      }
      if (rest.startsWith('FS') && !isAlnum(rest[2] || '')) {
        tokens.push({ type: 'ATOM', tex: '\\text{FS}' });
        i += 2;
        continue;
      }
    }

    // Single variable atom (Greek or Latin letter) + optional ' + optional _sub
    if (isGreek(ch) || isAlpha(ch)) {
      const base = GREEK_TO_TEX[ch] ?? ch;
      i++;
      let hasPrime = false;
      if (src[i] === "'") {
        hasPrime = true;
        i++;
      }
      let subTex = '';
      if (src[i] === '_') {
        i++;
        let sub = '';
        if (src[i] === '{') {
          const end = src.indexOf('}', i + 1);
          if (end !== -1) {
            sub = src.slice(i + 1, end);
            i = end + 1;
          }
        } else {
          const start = i;
          while (
            i < src.length &&
            (isAlnum(src[i]) ||
              src[i] in GREEK_TO_TEX ||
              (src[i] === ',' && i + 1 < src.length && (isAlnum(src[i + 1]) || src[i + 1] in GREEK_TO_TEX)))
          ) {
            i++;
          }
          sub = src.slice(start, i);
        }
        if (sub) {
          const mapped = sub
            .split('')
            .map((c) => (c in GREEK_TO_TEX ? GREEK_TO_TEX[c] + ' ' : c))
            .join('')
            .trim();
          if (mapped.includes('\\')) {
            subTex = `_{${mapped}}`;
          } else {
            subTex = formatSubscript(sub);
          }
        }
      }
      if (src[i] === "'") {
        hasPrime = true;
        i++;
      }
      tokens.push({ type: 'ATOM', tex: `${base}${subTex}${hasPrime ? "'" : ''}` });
      continue;
    }

    i++;
  }

  return tokens;
}

class Parser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private next(): Token | undefined {
    return this.tokens[this.pos++];
  }

  parse(stopAtBar = false): AstNode {
    return this.parseRel(stopAtBar);
  }

  private parseRel(stopAtBar: boolean): AstNode {
    const head = this.parseAdd(stopAtBar);
    const tail: { op: string; node: AstNode }[] = [];
    while (this.peek()?.type === 'REL') {
      const op = (this.next() as { type: 'REL'; val: string }).val;
      const node = this.parseAdd(stopAtBar);
      tail.push({ op, node });
    }
    return tail.length ? { kind: 'rel', head, tail } : head;
  }

  private parseAdd(stopAtBar: boolean): AstNode {
    const head = this.parseFrac(stopAtBar);
    const tail: { op: string; node: AstNode }[] = [];
    while (this.peek()?.type === 'ADD') {
      const op = (this.next() as { type: 'ADD'; val: string }).val;
      const node = this.parseFrac(stopAtBar);
      tail.push({ op, node });
    }
    return tail.length ? { kind: 'add', head, tail } : head;
  }

  private parseFrac(stopAtBar: boolean): AstNode {
    let left = this.parseMul(stopAtBar);
    while (this.peek()?.type === 'DIV') {
      this.next();
      const right = this.parseMul(stopAtBar);
      left = { kind: 'div', num: left, den: right };
    }
    return left;
  }

  private canStartPrimary(tok: Token | undefined, stopAtBar: boolean): boolean {
    if (!tok) return false;
    if (tok.type === 'BAR') return !stopAtBar;
    return (
      tok.type === 'LP' ||
      tok.type === 'SQRT' ||
      tok.type === 'SUM' ||
      tok.type === 'INT' ||
      tok.type === 'FUNC' ||
      tok.type === 'ATOM' ||
      tok.type === 'NUM'
    );
  }

  private parseMul(stopAtBar: boolean): AstNode {
    const items: { node: AstNode; sep: '' | '\\cdot' | '\\times' }[] = [];
    items.push({ node: this.parseUnary(stopAtBar), sep: '' });

    while (true) {
      const tok = this.peek();
      if (tok?.type === 'MUL') {
        const sep = tok.val as '\\cdot' | '\\times';
        this.next();
        const right = this.parseUnary(stopAtBar);
        items.push({ node: right, sep });
      } else if (this.canStartPrimary(tok, stopAtBar)) {
        const right = this.parseUnary(stopAtBar);
        items.push({ node: right, sep: '' });
      } else {
        break;
      }
    }

    return items.length === 1 ? items[0].node : { kind: 'mul', items };
  }

  private parseUnary(stopAtBar: boolean): AstNode {
    const tok = this.peek();
    if (tok?.type === 'ADD') {
      const op = tok.val;
      this.next();
      const right = this.parseUnary(stopAtBar);
      return { kind: 'unary', op, right };
    }
    if (tok?.type === 'SUM' || tok?.type === 'INT') {
      const op = tok.type === 'SUM' ? '\\sum' : '\\int';
      this.next();
      const right = this.parsePrimary(stopAtBar);
      return { kind: 'prefix_op', op, right };
    }
    if (tok?.type === 'SQRT') {
      this.next();
      const inner = this.parsePrimary(stopAtBar);
      const sup = this.consumePostModifiers();
      return { kind: 'sqrt', inner, sup };
    }
    if (tok?.type === 'FUNC') {
      const name = tok.val;
      this.next();
      let sup: string | undefined;
      if (this.peek()?.type === 'SUP') {
        sup = (this.next() as { type: 'SUP'; val: string }).val;
      }
      const arg = this.parsePrimary(stopAtBar);
      return { kind: 'func', name, sup, arg };
    }
    return this.parsePrimary(stopAtBar);
  }

  private consumePostModifiers(): string | undefined {
    const parts: string[] = [];
    while (true) {
      const tok = this.peek();
      if (tok?.type === 'DEG') {
        this.next();
        parts.push('\\circ');
      } else if (tok?.type === 'SUP') {
        this.next();
        parts.push(tok.val);
      } else {
        break;
      }
    }
    if (!parts.length) return undefined;
    return parts.join('');
  }

  private parsePrimary(stopAtBar: boolean): AstNode {
    const tok = this.peek();
    if (!tok) return { kind: 'atom', tex: '' };

    if (tok.type === 'LP') {
      const open = tok.kind;
      const expectedClose = open === '(' ? ')' : open === '[' ? ']' : '}';
      this.next();
      const inner = this.parseRel(false);
      if (this.peek()?.type === 'RP' && (this.peek() as { type: 'RP'; kind: string }).kind === expectedClose) {
        this.next();
      } else if (this.peek()?.type === 'RP') {
        this.next();
      }
      const sup = this.consumePostModifiers();
      return { kind: 'group', open, inner, sup };
    }

    if (tok.type === 'BAR' && !stopAtBar) {
      this.next();
      const inner = this.parseRel(true);
      if (this.peek()?.type === 'BAR') {
        this.next();
      }
      const sup = this.consumePostModifiers();
      return { kind: 'abs', inner, sup };
    }

    if (tok.type === 'ATOM') {
      this.next();
      const sup = this.consumePostModifiers();
      return { kind: 'atom', tex: tok.tex, sup };
    }

    if (tok.type === 'NUM') {
      this.next();
      const sup = this.consumePostModifiers();
      return { kind: 'atom', tex: tok.val, sup };
    }

    this.next();
    return { kind: 'atom', tex: '' };
  }
}

function formatSup(sup?: string): string {
  if (!sup) return '';
  return sup.length === 1 ? `^${sup}` : `^{${sup}}`;
}

function unwrapGroupForContainer(node: AstNode): AstNode {
  if (node.kind === 'group' && !node.sup && (node.open === '(' || node.open === '[')) {
    return node.inner;
  }
  return node;
}

function stripLeadingUnaryMinus(node: AstNode): { neg: boolean; inner: AstNode } {
  if (node.kind === 'unary' && node.op === '-') {
    return { neg: true, inner: unwrapGroupForContainer(node.right) };
  }
  if (node.kind === 'group' && !node.sup && node.open === '(') {
    const res = stripLeadingUnaryMinus(node.inner);
    if (res.neg) return res;
  }
  return { neg: false, inner: node };
}

function hasLeadingNeg(node: AstNode): boolean {
  if (node.kind === 'unary' && (node.op === '-' || node.op === '\\pm')) return true;
  if (node.kind === 'div') return hasLeadingNeg(node.num);
  if (node.kind === 'mul' && node.items.length > 0) return hasLeadingNeg(node.items[0].node);
  return false;
}

function astToLatex(node: AstNode): string {
  switch (node.kind) {
    case 'atom':
      return `${node.tex}${formatSup(node.sup)}`;

    case 'unary':
      return `${node.op}${astToLatex(node.right)}`;

    case 'prefix_op': {
      const inner = unwrapGroupForContainer(node.right);
      if (node.op === '\\sum' && node.right.kind === 'group' && node.right.open === '[') {
        return `\\sum ${astToLatex(inner)}`;
      }
      return `${node.op} ${astToLatex(node.right)}`;
    }

    case 'sqrt': {
      const inner = unwrapGroupForContainer(node.inner);
      return `\\sqrt{${astToLatex(inner)}}${formatSup(node.sup)}`;
    }

    case 'abs':
      return `\\left|${astToLatex(node.inner)}\\right|${formatSup(node.sup)}`;

    case 'func': {
      const fn = TRIG_FUNCS.has(node.name) ? `\\${node.name}` : `\\text{${node.name}}`;
      const sup = formatSup(node.sup);
      if (node.arg.kind === 'group' && !node.arg.sup && node.arg.inner.kind === 'atom' && !node.arg.inner.sup) {
        return `${fn}${sup}\\,${astToLatex(node.arg.inner)}`;
      }
      return `${fn}${sup}${astToLatex(node.arg)}`;
    }

    case 'group': {
      if (!node.sup && node.open === '(' && node.inner.kind === 'div' && !hasLeadingNeg(node.inner)) {
        return astToLatex(node.inner);
      }
      if (node.open === '[') {
        return `\\left[${astToLatex(node.inner)}\\right]${formatSup(node.sup)}`;
      }
      if (node.open === '{') {
        return `\\left\\{${astToLatex(node.inner)}\\right\\}${formatSup(node.sup)}`;
      }
      return `\\left(${astToLatex(node.inner)}\\right)${formatSup(node.sup)}`;
    }

    case 'div': {
      const { neg, inner: cleanNum } = stripLeadingUnaryMinus(unwrapGroupForContainer(node.num));
      const finalNum = unwrapGroupForContainer(cleanNum);
      const finalDen = unwrapGroupForContainer(node.den);
      const frac = `\\dfrac{${astToLatex(finalNum)}}{${astToLatex(finalDen)}}`;
      return neg ? `-${frac}` : frac;
    }

    case 'mul': {
      return node.items
        .map((it, idx) => {
          const piece = astToLatex(it.node);
          if (idx === 0) return piece;
          if (!it.sep) {
            // Add thin space before differential d if inside integral expression
            return piece === 'd' ? `\\,${piece}` : `${piece}`;
          }
          return `${it.sep} ${piece}`;
        })
        .join(' ');
    }

    case 'add': {
      const headTex = astToLatex(node.head);
      const tailTex = node.tail.map((t) => `${t.op} ${astToLatex(t.node)}`).join(' ');
      return `${headTex} ${tailTex}`;
    }

    case 'rel': {
      const headTex = astToLatex(node.head);
      const tailTex = node.tail.map((t) => `${t.op} ${astToLatex(t.node)}`).join(' ');
      return `${headTex} ${tailTex}`;
    }
  }
}

const LATEX_CMD_RE = /\\[A-Za-z]+/;

export function expressionToLatex(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const hasDelimiters =
    (trimmed.startsWith('$$') && trimmed.endsWith('$$')) ||
    (trimmed.startsWith('$') && trimmed.endsWith('$')) ||
    (trimmed.startsWith('\\(') && trimmed.endsWith('\\)')) ||
    (trimmed.startsWith('\\[') && trimmed.endsWith('\\]'));
  const cleaned = preNormalize(trimmed);
  if (cleaned.startsWith('\\') || (hasDelimiters && cleaned.includes('\\')) || LATEX_CMD_RE.test(trimmed)) {
    return hasDelimiters ? trimmed.replace(/^\$\$?|^\\\(|^\\\[|\$\$?$|\\\)$|\\\]$/g, '').trim() : trimmed;
  }
  const tokens = tokenize(cleaned);
  if (!tokens.length) return cleaned;
  const parser = new Parser(tokens);
  const ast = parser.parse(false);
  return astToLatex(ast);
}

export function splitFormulaClauses(expr: string): string[] {
  return expr
    .split(/\s+,\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// -----------------------------------------------------------------------------
// <TextbookMath /> — Full KaTeX Display / Inline Formula Block
// -----------------------------------------------------------------------------
interface TextbookMathProps {
  expr: string;
  displayMode?: boolean;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const TextbookMath: React.FC<TextbookMathProps> = ({
  expr,
  displayMode = true,
  className = '',
  size = 'md',
}) => {
  const renderedClauses = useMemo(() => {
    const clauses = splitFormulaClauses(expr);
    return clauses.map((clause) => {
      const tex = expressionToLatex(clause);
      return katex.renderToString(tex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
        maxSize: 500,
        maxExpand: 200,
      });
    });
  }, [expr, displayMode]);

  const sizeClass =
    size === 'xs'
      ? 'text-xs'
      : size === 'sm'
      ? 'text-sm'
      : size === 'lg'
      ? 'text-base sm:text-lg'
      : 'text-sm sm:text-base';

  if (renderedClauses.length <= 1) {
    return (
      <span
        dir="ltr"
        className={`katex-textbook inline-block align-middle select-text ${sizeClass} ${className}`}
        dangerouslySetInnerHTML={{ __html: renderedClauses[0] || '' }}
      />
    );
  }

  return (
    <div
      dir="ltr"
      className={`katex-textbook flex flex-wrap items-center justify-center gap-x-4 gap-y-2 ${sizeClass} ${className}`}
    >
      {renderedClauses.map((html, idx) => (
        <React.Fragment key={idx}>
          <span className="inline-block" dangerouslySetInnerHTML={{ __html: html }} />
          {idx < renderedClauses.length - 1 && (
            <span className="text-slate-400 dark:text-slate-500 font-serif text-base select-none">,</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

// -----------------------------------------------------------------------------
// <RichMathText /> — Parses markdown **bold** and `code` outside math, explicit
// LaTeX delimiters ($...$, $$...$$, \(...\), \[...\]) AND auto-formats
// engineering variables/subscripts inside prose so everything renders like
// a printed textbook!
// -----------------------------------------------------------------------------
const DELIMITER_OR_SYM_RE =
  /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n\\])+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]|[A-Za-zσςτεγδΔθφρναωπΣΦΩμ][\u0304\u0303′']*_[A-Za-z0-9,′σςτεγδΔθφρναωπ]+(?:\^[0-9]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)?|[yI][\u0304\u0303]′?|[A-Za-zσςτεγδΔθφρναωπ]+[₀₁₂₃₄₅₆₇₈₉]+(?:,[₀₁₂₃₄₅₆₇₈₉]+)*)/g;

type ProseSegment =
  | { kind: 'text'; val: string }
  | { kind: 'bold'; val: string }
  | { kind: 'code'; val: string };

function findClosingMathDelimiter(src: string, start: number): number {
  if (src.startsWith('$$', start)) {
    const close = src.indexOf('$$', start + 2);
    return close !== -1 ? close + 2 : -1;
  }
  if (src[start] === '$') {
    for (let j = start + 1; j < src.length; j++) {
      if (src[j] === '\n') return -1;
      if (src[j] === '\\') {
        j++;
        continue;
      }
      if (src[j] === '$') return j + 1;
    }
    return -1;
  }
  if (src.startsWith('\\(', start)) {
    const close = src.indexOf('\\)', start + 2);
    return close !== -1 ? close + 2 : -1;
  }
  if (src.startsWith('\\[', start)) {
    const close = src.indexOf('\\]', start + 2);
    return close !== -1 ? close + 2 : -1;
  }
  return -1;
}

function splitMarkdownProse(src: string): ProseSegment[] {
  const out: ProseSegment[] = [];
  let plainStart = 0;
  let i = 0;

  const pushPlain = (end: number) => {
    if (end > plainStart) {
      out.push({ kind: 'text', val: src.slice(plainStart, end) });
    }
  };

  while (i < src.length) {
    const mathEnd = findClosingMathDelimiter(src, i);
    if (mathEnd > i) {
      i = mathEnd;
      continue;
    }

    if (src[i] === '\\' && i + 1 < src.length) {
      i += 2;
      continue;
    }

    if (src.startsWith('**', i) && i + 2 < src.length && !/\s/.test(src[i + 2])) {
      let j = i + 2;
      let closeIdx = -1;
      while (j < src.length) {
        if (src[j] === '\n') break;
        const innerMathEnd = findClosingMathDelimiter(src, j);
        if (innerMathEnd > j) {
          j = innerMathEnd;
          continue;
        }
        if (src.startsWith('**', j) && j > i + 2 && !/\s/.test(src[j - 1])) {
          closeIdx = j;
          break;
        }
        j++;
      }
      if (closeIdx !== -1) {
        pushPlain(i);
        out.push({ kind: 'bold', val: src.slice(i + 2, closeIdx) });
        i = closeIdx + 2;
        plainStart = i;
        continue;
      }
    }

    if (src[i] === '`' && i + 1 < src.length && !/\s/.test(src[i + 1])) {
      let j = i + 1;
      let closeIdx = -1;
      while (j < src.length && j - i <= 80) {
        if (src[j] === '\n') break;
        if (src[j] === '`' && j > i + 1 && !/\s/.test(src[j - 1])) {
          closeIdx = j;
          break;
        }
        j++;
      }
      if (closeIdx !== -1) {
        pushPlain(i);
        out.push({ kind: 'code', val: src.slice(i + 1, closeIdx) });
        i = closeIdx + 1;
        plainStart = i;
        continue;
      }
    }

    i++;
  }

  pushPlain(src.length);
  return out;
}

function renderMathAndVars(fragment: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  const re = new RegExp(DELIMITER_OR_SYM_RE.source, 'g');
  let m: RegExpExecArray | null;
  let k = 0;

  while ((m = re.exec(fragment)) !== null) {
    if (m.index > last) {
      nodes.push(<React.Fragment key={`${keyPrefix}-t-${k++}`}>{fragment.slice(last, m.index)}</React.Fragment>);
    }
    const tok = m[0];
    const isDisplay = tok.startsWith('$$') || tok.startsWith('\\[');
    const tex = expressionToLatex(tok);
    const html = katex.renderToString(tex, {
      displayMode: isDisplay,
      throwOnError: false,
      strict: false,
      trust: false,
      maxSize: 500,
      maxExpand: 200,
    });
    nodes.push(
      <span
        key={`${keyPrefix}-m-${k++}`}
        dir="ltr"
        className={
          isDisplay
            ? 'katex-textbook block my-2 text-center'
            : 'katex-textbook inline-block align-baseline mx-0.5 text-[0.95em]'
        }
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
    last = m.index + tok.length;
  }

  if (last < fragment.length) {
    nodes.push(<React.Fragment key={`${keyPrefix}-t-${k++}`}>{fragment.slice(last)}</React.Fragment>);
  }
  return nodes;
}

export const RichMathText: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  const safeText = typeof text === 'string' ? text : String(text ?? '');
  const segments = useMemo(() => splitMarkdownProse(safeText), [safeText]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'bold') {
          const innerParts = splitMarkdownProse(seg.val);
          return (
            <strong key={`b-${idx}`} className="font-bold text-slate-900 dark:text-white">
              {innerParts.map((part, pIdx) =>
                part.kind === 'code' ? (
                  <code
                    key={`b-${idx}-c-${pIdx}`}
                    dir="ltr"
                    className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 font-mono text-[0.88em] font-semibold"
                  >
                    {part.val}
                  </code>
                ) : (
                  <React.Fragment key={`b-${idx}-t-${pIdx}`}>
                    {renderMathAndVars(part.val, `b-${idx}-${pIdx}`)}
                  </React.Fragment>
                )
              )}
            </strong>
          );
        }
        if (seg.kind === 'code') {
          return (
            <code
              key={`c-${idx}`}
              dir="ltr"
              className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 font-mono text-[0.88em]"
            >
              {seg.val}
            </code>
          );
        }
        return <React.Fragment key={`p-${idx}`}>{renderMathAndVars(seg.val, `p-${idx}`)}</React.Fragment>;
      })}
    </span>
  );
};

// -----------------------------------------------------------------------------
// <SvgSymText /> — Renders SVG text with clean typographic <tspan> subscripts
// and superscripts inside SVG diagrams (no raw underscores like σ_gross!)
// -----------------------------------------------------------------------------
const SVG_TOKEN_RE =
  /([A-Za-zσςτεγδΔθφρναωπΣΦΩμ][\u0304\u0303′']*_[A-Za-z0-9,]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+|[₀₁₂₃₄₅₆₇₈₉]+(?:,[₀₁₂₃₄₅₆₇₈₉]+)*)/g;

interface SvgSymTextProps {
  text: string;
}

export const SvgSymText: React.FC<SvgSymTextProps> = ({ text }) => {
  const runs: React.ReactNode[] = [];
  let last = 0;
  const re = new RegExp(SVG_TOKEN_RE.source, 'g');
  let m: RegExpExecArray | null;
  let k = 0;

  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      runs.push(<React.Fragment key={k++}>{text.slice(last, m.index)}</React.Fragment>);
    }
    const tok = m[0];
    if (tok.includes('_')) {
      const [base, sub] = tok.split('_');
      runs.push(
        <React.Fragment key={k++}>
          {base}
          <tspan dy="3" fontSize="0.72em">
            {sub}
          </tspan>
          <tspan dy="-3">{''}</tspan>
        </React.Fragment>
      );
    } else if (tok[0] in SUB_MAP) {
      const subAscii = tok
        .split('')
        .map((c) => SUB_MAP[c] ?? c)
        .join('');
      runs.push(
        <React.Fragment key={k++}>
          <tspan dy="3" fontSize="0.72em">
            {subAscii}
          </tspan>
          <tspan dy="-3">{''}</tspan>
        </React.Fragment>
      );
    } else if (tok[0] in SUPER_MAP) {
      const supAscii = tok
        .split('')
        .map((c) => SUPER_MAP[c] ?? c)
        .join('');
      runs.push(
        <React.Fragment key={k++}>
          <tspan dy="-4" fontSize="0.72em">
            {supAscii}
          </tspan>
          <tspan dy="4">{''}</tspan>
        </React.Fragment>
      );
    } else {
      runs.push(<React.Fragment key={k++}>{tok}</React.Fragment>);
    }
    last = m.index + tok.length;
  }

  if (last < text.length) {
    runs.push(<React.Fragment key={k++}>{text.slice(last)}</React.Fragment>);
  }

  return <>{runs}</>;
};
