// The product-voice tripwire (docs/voice/PRODUCT.md, rules 7, 13, 19, and
// 26): no word from rule 7's list and no abstract noun from rule 26's list
// in the structural copy the site renders, no curly quote (rule 19), and no
// em dash (rule 13) except the bare "—" no-data glyph PRODUCT.md's rule 13
// reading keeps. Both word lists are read from PRODUCT.md's rules table, so
// the doc and the guard cannot drift; edit the table, never a list here.
//
// Scope is rendered structural copy only: index.html's meta, the share
// descriptions, and every string the app and chart modules render. Comments
// are never read, which is why "the team surface" can stay working
// vocabulary in a comment (PRODUCT.md's rule 26 reading) and still never
// reach a page. Hero copy and the report card's computed copy are
// VOICE.md's, so their modules (src/heroes/<slug>.ts, src/teams/
// computedCopy.ts, the registries' alt text and credits) are outside the
// scan, and the README and docs rely on the unslop pass, not this guard.
//
// A hit means rewrite the sentence with the concrete word. Never weaken the
// matcher or narrow the scope to admit one.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const ROOT = process.cwd()

interface BannedLists {
  words: string[]
  nouns: string[]
}

/** Rule 7's words and rule 26's nouns, from PRODUCT.md's rules table. */
function bannedLists(): BannedLists {
  const doc = readFileSync(join(ROOT, 'docs/voice/PRODUCT.md'), 'utf8')
  const listOf = (id: number): string[] => {
    const row = doc.split(/\r?\n/).find((line) => line.startsWith(`| ${id} |`))
    if (row === undefined) throw new Error(`PRODUCT.md has no rule ${id} row`)
    // "None of these words: a, b, c. ...": the list runs from the first
    // colon to the first period.
    const list = /:\s*([^.]+)\./.exec(row)
    if (list === null) throw new Error(`rule ${id}'s row has no "...: a, b." list`)
    return list[1].split(',').map((w) => w.trim().toLowerCase())
  }
  return { words: listOf(7), nouns: listOf(26) }
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Rule 7 bans the word in any inflection ("underscores", "crucially");
 * rule 26 bans the noun and its plural only, so the verb "surfaced" passes. */
function bannedMatcher({ words, nouns }: BannedLists): RegExp {
  const wordForms = words.flatMap((w) => {
    const forms = [w, `${w}s`, `${w}es`, `${w}d`, `${w}ed`, `${w}ing`, `${w}ly`]
    if (w.endsWith('e')) forms.push(`${w.slice(0, -1)}ing`)
    return forms
  })
  const nounForms = nouns.flatMap((n) => [n, `${n}s`, `${n}es`])
  const pattern = [...wordForms, ...nounForms]
    .map((f) => escapeRegExp(f).replace(/ /g, '\\s+'))
    .join('|')
  return new RegExp(`\\b(?:${pattern})\\b`, 'gi')
}

interface CopyString {
  where: string
  text: string
}

const collapse = (s: string) => s.replace(/\s+/g, ' ').trim()

/** JSX attributes whose values are read by people (or screen readers). */
const COPY_ATTRIBUTES = new Set(['aria-label', 'aria-description', 'alt', 'title', 'placeholder'])

/** Every string a module could render: JSX text, string and template
 * literals, and copy attributes. Comments are trivia to the parser and never
 * appear; module specifiers, object keys, and non-copy JSX attributes
 * (className, id, href, ...) are skipped. */
function copyStrings(relPath: string): CopyString[] {
  const text = readFileSync(join(ROOT, relPath), 'utf8')
  const kind = relPath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  const sf = ts.createSourceFile(relPath, text, ts.ScriptTarget.Latest, true, kind)
  const out: CopyString[] = []

  const skipped = (node: ts.Node): boolean => {
    for (let p: ts.Node | undefined = node.parent; p !== undefined; p = p.parent) {
      if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p)) return true
      if (ts.isJsxAttribute(p)) return !COPY_ATTRIBUTES.has(p.name.getText(sf))
    }
    return ts.isPropertyAssignment(node.parent) && node.parent.name === node
  }

  const visit = (node: ts.Node) => {
    const isText =
      ts.isJsxText(node) ||
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    if (isText && !skipped(node)) {
      const value = collapse((node as ts.LiteralLikeNode).text)
      if (value !== '') {
        const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1
        out.push({ where: `${relPath}:${line}`, text: value })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

/** index.html's description meta, the dev-server fallback and the template
 * every emitted page starts from. */
function htmlMetaCopy(): CopyString[] {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8')
  return [...html.matchAll(/<meta\b[^>]*?\bcontent="([^"]*)"/g)].map((m) => ({
    where: 'index.html',
    text: collapse(m[1]),
  }))
}

const sourcesIn = (dir: string, ext: RegExp) =>
  readdirSync(join(ROOT, dir))
    .filter((f) => ext.test(f) && !/\.test\.tsx?$/.test(f))
    .map((f) => `${dir}/${f}`)

/** The modules that hold rendered structural copy. */
const SCANNED = [
  ...sourcesIn('src/app', /\.tsx?$/),
  ...sourcesIn('src/chart', /\.tsx?$/),
  'src/format.ts',
  'src/teams/copy.ts',
  'src/teams/shareCards.ts',
  'src/heroes/socialCards.ts',
]

const allCopy = () => [...htmlMetaCopy(), ...SCANNED.flatMap(copyStrings)]

describe('product voice tripwire (PRODUCT.md rules 7, 13, 19, and 26)', () => {
  it("reads both lists from PRODUCT.md's rules table", () => {
    const { words, nouns } = bannedLists()
    expect(words).toHaveLength(11)
    expect(words).toContain('delve')
    expect(nouns).toHaveLength(12)
    expect(nouns).toContain('surface')
    expect(nouns).toContain('north star')
  })

  it('matches inflections of the words and spares the verb "surfaced"', () => {
    const matcher = bannedMatcher(bannedLists())
    const hits = (s: string) => (s.match(matcher) ?? []).map((h) => h.toLowerCase())
    expect(hits('It underscores a vibrant landscape, crucially.')).toEqual([
      'underscores',
      'vibrant',
      'landscape',
      'crucially',
    ])
    expect(hits('Enhancing the team surface, our north  star.')).toEqual([
      'enhancing',
      'surface',
      'north  star',
    ])
    expect(hits('His season surfaced the first outage.')).toEqual([])
  })

  it('reaches the copy it guards, and never a comment', () => {
    const texts = allCopy().map((c) => c.text)
    const has = (fragment: string) => texts.some((t) => t.includes(fragment))
    // One anchor per kind of source: meta, JSX text, a table note split
    // around an expression, a glossary literal, a share template.
    expect(has("Good Shots asks one question of an NBA player's season")).toBe(true)
    expect(has("Good Shots asks one question of a player's season")).toBe(true)
    expect(has('It stays in the table, but treat it as uncertain.')).toBe(true)
    expect(has("Where a player's shots come from")).toBe(true)
    expect(has('This NBA shot-selection argument puts the verdict first')).toBe(true)
    // MethodologyPage's source comment says "the team surface"; the page
    // never does.
    expect(has('the team surface')).toBe(false)
  })

  it('finds no rule 7 word or rule 26 noun in rendered structural copy', () => {
    const matcher = bannedMatcher(bannedLists())
    const violations = allCopy().flatMap(({ where, text }) =>
      (text.match(matcher) ?? []).map((hit) => `${where} "${hit}" in "${text}"`),
    )
    expect(violations).toEqual([])
  })

  it('finds no curly quote (rule 19) in rendered structural copy', () => {
    const violations = allCopy()
      .filter(({ text }) => /[‘’“”]/.test(text))
      .map(({ where, text }) => `${where} "${text}"`)
    expect(violations).toEqual([])
  })

  it('finds no em dash (rule 13) in rendered structural copy but the no-data glyph', () => {
    // The data cells' "—" placeholder stands alone in its string (EM_DASH in
    // src/format.ts and its inline uses); a dash inside prose is punctuation.
    const glyphs = allCopy().filter(({ text }) => text === '—')
    expect(glyphs.length).toBeGreaterThan(0)
    const violations = allCopy()
      .filter(({ text }) => text.includes('—') && text !== '—')
      .map(({ where, text }) => `${where} "${text}"`)
    expect(violations).toEqual([])
  })
})
