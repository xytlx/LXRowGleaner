'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const file = process.argv[2] || path.join(__dirname,'..','LXRowGleaner.html');
const source = fs.existsSync(file) ? fs.readFileSync(file,'utf8') : '';
const code = source.match(/<script id="engine">([\s\S]*?)<\/script>/)?.[1];
const engine = code && Function(code + '\nreturn Engine')();
const parse = s => engine.parse(s);
test('the distributable exposes the tested engine',()=>assert.ok(engine));
test('CRLF, BOM, escaped pipes, matching backtick lengths, escaped backslashes',()=>{
  const d=parse('\ufeff# Notes\r\n| A | B |\r\n| :-: | ---: |\r\n| red\\|blue | ``x`|y`` |\r\nleft\\\\|`x|y`\r\n');
  assert.deepEqual(d.tables[0].rows,[
    {line:4,cells:['red|blue','``x`|y``']},{line:5,cells:['left\\\\','`x|y`']}
  ]);
  assert.equal(d.lines[3],'| red\\|blue | ``x`|y`` |');
});
test('fences, indentation, comments and unclosed fences cannot leak rows',()=>{
  const h='A|B\n-|-\nx|y\n';
  const d=parse(' ````md\n'+h+'```\n'+h+'````\n~~~md\n'+h+'~~~\n    A|B\n    -|-\n    x|y\n<!--\n'+h+'-->\n'+h+'~~~\n'+h);
  assert.equal(d.tables.length,1);
  assert.equal(d.tables[0].rows.length,1);
  assert.equal(d.issues.at(-1).kind,'fence');
});
test('duplicate or empty headers and short delimiter block entire tables',()=>{
  for(const [header,kind] of [['Tag| tag','duplicate'],['| |Cost|','missing'],['x|y|z','separator']]){
    const t=parse(header+'\n--|--\nx|y').tables[0];
    assert.equal(t.valid,false);
    assert.equal(t.issues[0].kind,kind);
    assert.equal(t.issues[0].line,kind==='separator'?2:1);
    assert.equal(t.rows.length,0);
  }
});
test('wrong widths skip only affected rows, preserving exact raw line numbers',()=>{
  const t=parse('A|B\n-|- \n|one|\n1|2|3\ncorrect|2\n| |x|').tables[0];
  assert.deepEqual(t.issues.map(i=>[i.kind,i.line,i.got]),[['width',3,1],['width',4,3]]);
  assert.deepEqual(t.rows.map(r=>r.cells),[['correct','2'],['','x']]);
});
test('adjacent tables, one column, empty body, plain paragraph',()=>{
  const d=parse('|A|\n|--|\n|x|\nB|C\n-|-\nHello\n\nnot|table');
  assert.equal(d.tables.length,2);
  assert.deepEqual(d.tables[0].rows,[{line:3,cells:['x']}]);
  assert.equal(d.tables[1].issues[0].kind,'empty');
});
test('10 documents, 20 tables, first selected schema order and exact provenance',()=>{
  const tables=[];
  for(let i=0;i<10;i++){
    const name='n'+i+'.md';
    const d=parse('ID|Price\n-|-\n'+i+'|7\n\nPrice|ID\n-|-\n8|X'+i);
    tables.push(...d.tables.map(t=>({...t,name})));
  }
  assert.equal(tables.length,20);
  assert.equal(new Set(tables.map(t=>t.key)).size,1);
  assert.notEqual(tables[0].key,parse('ID|price\n-|-\nx|y').tables[0].key);
  const out=engine.merge(tables);
  assert.deepEqual(out.headers,['ID','Price']);
  assert.equal(out.rows.length,20);
  for(let i=0;i<10;i++){
    assert.deepEqual(out.rows[i*2].cells,[String(i),'7']);
    assert.deepEqual(out.rows[i*2+1].cells,['X'+i,'8']);
    assert.equal(out.rows[i*2+1].name,'n'+i+'.md');
    assert.equal(out.rows[i*2+1].line,7);
  }
  assert.throws(()=>engine.merge([tables[0],parse('ID|Name\n-|-\nx|a').tables[0]]));
});
test('CSV protects source, labels and values, doubles quotes, avoids metadata collisions',()=>{
  const csv=engine.csv({headers:['File','@SUM','Line','__proto__'],rows:[
    {name:'+危.md',line:12,cells:['a,"b"',' \u200b=9','－123','中文']}
  ]},['File','Line']);
  assert.equal(csv,'\ufeff"File (2)","Line (2)","File","\'@SUM","Line","__proto__"\r\n"\'+危.md","12","a,""b""","\' \u200b=9","\'－123","中文"\r\n');
});
test('invalid UTF-8 and binary inputs fail, size and width limits fail closed',()=>{
  assert.ok(engine);
  assert.throws(()=>engine.decode(Uint8Array.of(0xff)));
  assert.throws(()=>engine.decode(Uint8Array.of(0,10)));
  assert.throws(()=>parse('x'.repeat(70000)));
  assert.throws(()=>parse('a|'.repeat(200)+'b\n'+'-|'.repeat(200)+'-'));
});


test('a damaged separator cannot silently absorb or hide a second table',()=>{
  const doc=parse('A|B\n-|-\n1|2\n\nX|Y|Z\n|-||-|\nfoo|bar|baz\n\np|q\n-|- \nx|y');
  assert.equal(doc.tables.length,3);
  assert.equal(doc.tables[1].valid,false);
  assert.deepEqual(doc.issues.map(i=>[i.kind,i.line]),[['separator',6]]);
  assert.equal(doc.tables[2].rows[0].line,11);
});
test('a missing header line produces a source warning',()=>{
  assert.ok(parse('|--|--|\n|1|2|').issues.some(i=>i.kind==='missing' && i.line===1));
});
test('escaped trailing pipe, inline code, unmatched backtick and literal HTML',()=>{
  const t=parse('C|D\n-|-\na|end\\|\n`aa|b`|<i>\n`a|b').tables[0];
  assert.deepEqual(t.rows.map(r=>r.cells),[['a','end|'],['`aa|b`','<i>'],['`a','b']]);
});
test('keys are structured, not an ambiguous join, and formulas with leading controls are marked',()=>{
  const d=parse('A\\|B|C\n-|-\nx|1\n\nA|B\\|C\n-|-\nx|2');
  assert.notEqual(d.tables[0].key,d.tables[1].key);
  for(const value of ['=1','-9','+1','@A','\u200f＝1','\tfoo','＋foo'])assert.equal(engine.protect(value),"'"+value);
  assert.equal(engine.protect('12+3'),'12+3');
});
