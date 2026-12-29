describe('@api rendered table width', function () {
  const Table = require('../src/table');

  it('counts terminal columns when the first line contains full-width text', function () {
    const table = new Table({
      chars: { top: '', 'top-mid': '', 'top-left': '', 'top-right': '' },
      style: { 'padding-left': 0, 'padding-right': 0, head: [], border: [] },
    });
    table.push(['漢']);

    expect(table.toString().split('\n')[0]).toEqual('│漢│');
    expect(table.width).toEqual(4);
  });

  it('counts the visible border without style bytes', function () {
    const table = new Table({
      chars: { top: '\u001b[31m─\u001b[39m' },
      head: ['Hi'],
      style: { head: [], border: [] },
    });

    expect(table.toString().split('\n')[0]).toContain('\u001b[31m');
    expect(table.width).toEqual(6);
  });
});
