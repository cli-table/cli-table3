const Table = require('..');
const { colorizeLines, truncate } = require('../src/utils');

describe('compound SGR sequences', () => {
  it('continues and closes each supported style across line breaks', () => {
    expect(colorizeLines(['\x1b[1;4;31mHello', 'Hi\x1b[0m'])).toEqual([
      '\x1b[1;4;31mHello\x1b[22m\x1b[24m\x1b[39m',
      '\x1b[31m\x1b[4m\x1b[1mHi\x1b[0m',
    ]);
  });

  it('tracks foreground and background colors separately', () => {
    expect(colorizeLines(['\x1b[31;44mHello', 'Hi\x1b[0m'])).toEqual([
      '\x1b[31;44mHello\x1b[49m\x1b[39m',
      '\x1b[31m\x1b[44mHi\x1b[0m',
    ]);
  });

  it('applies styles after a reset in the same sequence', () => {
    expect(colorizeLines(['\x1b[1m\x1b[0;31mHello', 'Hi\x1b[0m'])).toEqual([
      '\x1b[1m\x1b[0;31mHello\x1b[39m',
      '\x1b[31mHi\x1b[0m',
    ]);
  });

  it('clears styles when the last parameter is a reset', () => {
    expect(colorizeLines(['\x1b[31;0mHello', 'Hi'])).toEqual(['\x1b[31;0mHello', 'Hi']);
  });

  it('treats an empty parameter as a reset', () => {
    expect(colorizeLines(['\x1b[1m\x1b[;31mHello', 'Hi\x1b[0m'])).toEqual([
      '\x1b[1m\x1b[;31mHello\x1b[39m',
      '\x1b[31mHi\x1b[0m',
    ]);
  });

  it('applies combined selective resets before the next line', () => {
    expect(colorizeLines(['\x1b[1m\x1b[31mHello\x1b[22;39m', 'Hi'])).toEqual(['\x1b[1m\x1b[31mHello\x1b[22;39m', 'Hi']);
  });

  it('keeps a zero palette index inside the foreground color', () => {
    expect(colorizeLines(['\x1b[1;38;5;0mHello', 'Hi\x1b[0m'])).toEqual([
      '\x1b[1;38;5;0mHello\x1b[22m\x1b[39m',
      '\x1b[38;5;0m\x1b[1mHi\x1b[0m',
    ]);
  });

  it('does not interpret RGB components as style or reset codes', () => {
    expect(colorizeLines(['\x1b[1;38;2;0;22;39mHello', 'Hi\x1b[0m'])).toEqual([
      '\x1b[1;38;2;0;22;39mHello\x1b[22m\x1b[39m',
      '\x1b[38;2;0;22;39m\x1b[1mHi\x1b[0m',
    ]);
  });

  it('handles a foreground code following a background RGB color', () => {
    expect(colorizeLines(['\x1b[48;2;0;1;4;31mHello', 'Hi\x1b[0m'])).toEqual([
      '\x1b[48;2;0;1;4;31mHello\x1b[49m\x1b[39m',
      '\x1b[31m\x1b[48;2;0;1;4mHi\x1b[0m',
    ]);
  });

  it('closes combined styles before the truncation marker', () => {
    expect(truncate('\x1b[1;31mHello world\x1b[0m', 6)).toEqual('\x1b[1;31mHello\x1b[22m\x1b[39m…');
  });

  it('keeps wrapped content styled without styling the table borders', () => {
    const table = new Table({ style: { border: [], head: [] }, wordWrap: true, colWidths: [7] });
    table.push(['\x1b[1;31mHello world\x1b[0m']);

    expect(table.toString()).toEqual(
      ['┌───────┐', '│ \x1b[1;31mHello\x1b[22m\x1b[39m │', '│ \x1b[31m\x1b[1mworld\x1b[0m │', '└───────┘'].join('\n')
    );
  });
});
