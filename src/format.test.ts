import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatAsciiTable } from './format';

describe('formatAsciiTable', () => {
  it('renders a classic box table with header separator', () => {
    const out = formatAsciiTable([
      ['name', 'age'],
      ['Ada', '36'],
      ['Bob', '42'],
    ]);
    assert.equal(
      out,
      [
        '+------+-----+',
        '| name | age |',
        '+------+-----+',
        '| Ada  | 36  |',
        '| Bob  | 42  |',
        '+------+-----+',
      ].join('\n')
    );
  });

  it('pads missing cells for uneven rows', () => {
    const out = formatAsciiTable([
      ['a', 'b'],
      ['c'],
    ]);
    assert.equal(
      out,
      [
        '+---+---+',
        '| a | b |',
        '+---+---+',
        '| c |   |',
        '+---+---+',
      ].join('\n')
    );
  });

  it('truncates long cells when maxCellWidth is set', () => {
    const out = formatAsciiTable([['header'], ['abcdefghij']], { maxCellWidth: 5 });
    assert.equal(
      out,
      [
        '+-------+',
        '| head… |',
        '+-------+',
        '| abcd… |',
        '+-------+',
      ].join('\n')
    );
  });

  it('handles empty input', () => {
    assert.equal(formatAsciiTable([]), '+--+\n|  |\n+--+');
  });

  it('flattens newlines inside cells', () => {
    const out = formatAsciiTable([['h'], ['a\nb']]);
    assert.equal(
      out,
      ['+-----+', '| h   |', '+-----+', '| a b |', '+-----+'].join('\n')
    );
  });
});
