import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { detectDelimiter, parseCsvOrTsv, parseDelimited } from './parse';

const testdata = path.join(__dirname, '..', 'testdata');

describe('detectDelimiter', () => {
  it('uses .tsv extension', () => {
    assert.equal(detectDelimiter('a,b', { fileName: 'data.tsv' }), '\t');
  });

  it('uses .csv extension', () => {
    assert.equal(detectDelimiter('a\tb', { fileName: 'data.csv' }), ',');
  });

  it('sniffs tabs when no extension hint', () => {
    assert.equal(detectDelimiter('a\tb\tc'), '\t');
  });

  it('sniffs commas when no extension hint', () => {
    assert.equal(detectDelimiter('a,b,c'), ',');
  });
});

describe('parseDelimited', () => {
  it('parses simple comma CSV', () => {
    const text = readFileSync(path.join(testdata, 'simple.csv'), 'utf8');
    const rows = parseDelimited(text, ',');
    assert.deepEqual(rows, [
      ['name', 'age', 'city'],
      ['Ada', '36', 'London'],
      ['Bob', '42', 'Paris'],
    ]);
  });

  it('parses simple TSV', () => {
    const text = readFileSync(path.join(testdata, 'simple.tsv'), 'utf8');
    const rows = parseDelimited(text, '\t');
    assert.deepEqual(rows, [
      ['name', 'age', 'city'],
      ['Ada', '36', 'London'],
      ['Bob', '42', 'Paris'],
    ]);
  });

  it('handles quoted commas and escaped quotes', () => {
    const text = readFileSync(path.join(testdata, 'quoted.csv'), 'utf8');
    const rows = parseDelimited(text, ',');
    assert.deepEqual(rows, [
      ['name', 'note', 'score'],
      ['Ada', 'hello, world', '10'],
      ['Bob', 'she said "hi"', '20'],
    ]);
  });

  it('pads nothing for uneven rows (keeps short rows)', () => {
    const rows = parseDelimited('a,b\nc\n', ',');
    assert.deepEqual(rows, [
      ['a', 'b'],
      ['c'],
    ]);
  });

  it('keeps empty cells', () => {
    const rows = parseDelimited('a,,c\n,b,\n', ',');
    assert.deepEqual(rows, [
      ['a', '', 'c'],
      ['', 'b', ''],
    ]);
  });

  it('returns empty array for empty input', () => {
    assert.deepEqual(parseDelimited('', ','), []);
  });

  it('supports newlines inside quoted fields', () => {
    const rows = parseDelimited('a,"b\nc",d\n', ',');
    assert.deepEqual(rows, [['a', 'b\nc', 'd']]);
  });
});

describe('parseCsvOrTsv', () => {
  it('picks delimiter from file name', () => {
    const { delimiter, rows } = parseCsvOrTsv('a\tb\n', { fileName: 'x.tsv' });
    assert.equal(delimiter, '\t');
    assert.deepEqual(rows, [['a', 'b']]);
  });
});
