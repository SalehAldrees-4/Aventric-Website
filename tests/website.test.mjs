import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import {resolve,dirname} from 'node:path';

const page = readFileSync('index.html','utf8');
const scripts = [...page.matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]);
const baseline = {
  "alloy.css": "fdbe69b246ef4d452943e05d63061d508ee22e89",
  "chrome.css": "c821809afb8ad0901a547120591c121f6f39ebfe",
  "deck.css": "a4d384bc06a94e66775ac15d4f07faa2fc223423",
  "dialogs.css": "9fcc680a88056c80fce8d7aa5387a4c2a49f596d",
  "examples.css": "a716eeef9ce300769145cbfe1771da1c4e583317",
  "examples.js": "d2b09a8505f4f96a29514d37986fc93b555f0b25",
  "favicon.svg": "5e902e1be2c39c6b1024aad917133eeab1b68001",
  "fonts/Geist-Variable.woff2": "068343d49f61c52af0d96bf8a35a13763bf35243",
  "fonts/GeistPixel-Square.woff2": "02cd121c51af45ed4873e6996477a9b25a46f0cc",
  "fonts/NotoSansArabic-Bold.ttf": "98d9cdb1a709b50cf8d9e3b51765dde5dcc19637",
  "fonts/NotoSansArabic-Regular.ttf": "a3c66dce265dbe08ff0bc89e919284ba871b4c27",
  "fonts/PixelifySans.woff2": "7b5bd9a96f59eb14b226f020993b9aba6a185def",
  "fonts/poppins-300.woff2": "962b734ef688e20c2cf6072485b43c18c3e172a8",
  "fonts/poppins-400.woff2": "b69e0091c26c46151996a7feec95515567f95ac2",
  "fonts/poppins-500.woff2": "c6603368bf147d85b919d0ce9766bff0a73959d0",
  "fonts/poppins-600.woff2": "921e962b91ded5f8574b8605d1e0b2af1294189f",
  "form.css": "07479fc318971afadbad92497e40a33b35054206",
  "lettering.js": "3f6dd1f67d6f593a6215d3e3ded74c11cd7b8ab6",
  "mark-navy.svg": "b9ec569810bdc5efb565f87562535254c44ba2c4",
  "mark.svg": "2dc073ee40a4e7ce66dea67fa2dde547c1959b99",
  "mercury.js": "264f87e8c10552a9d1902662d91f8a8475b2f311",
  "opening.css": "c1485d1d6d3f3421c15860c5280464c3547c5959",
  "pathways.css": "2819c476efbf0600f5e3aac2a10ff32013160249",
  "pixel.css": "5a438704e8ab47ee8d33426e44e6a919d52480fb",
  // v35.1 keeps the label emphasis and uses one outlined icon for all capabilities.
  "products.css": "5353aa8ff23353e1ce235a5ad7eba19a0b404740",
  "silver.css": "2f78407a82c5e6e7cc20145205b83a46994e4827",
  "studio.css": "2472cadc60885edabd7bcaf4db1cbf43a5d4f82d",
  "style.css": "e87b2160985effad8ee401a05d98d891ed0ac7c8",
  "trace.css": "a7d1ddb7d8aceca9149a9c1bdf4cc943b6fec64b",
  "trellis.css": "a950c465182564cafedb7c3cf50b6558b5090d51",
  "trellis.js": "4ba62434a35e16da876ea503f415ab60ff6e9910"
};

test('v35 styles, graphics, demos and fonts match their approved Git objects',()=>{
  for (const [file, oid] of Object.entries(baseline)) {
    const b=readFileSync(file);
    const actual=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
    assert.equal(actual,oid,file);
  }
});
test('HTML loads local, parseable scripts and all declared assets exist',()=>{
  assert.ok(scripts.length);
  for(const file of scripts) new Script(readFileSync(file,'utf8'),{filename:file});
  for(const m of page.matchAll(/(?:href|src)="(?!#|https:|mailto:)([^"?]+)/g)) assert.ok(existsSync(m[1]),m[1]);
  for(const file of Object.keys(baseline).filter(p=>p.endsWith('.css'))){
    const css=readFileSync(file,'utf8');
    for(const m of css.matchAll(/url\(['"]?(fonts\/[^'")]+)['"]?\)/g)) assert.ok(existsSync(resolve(dirname(file),m[1])),m[1]);
  }
  assert.ok(existsSync('assets/og.png'));
  assert.equal(readFileSync('CNAME','utf8').trim(),'aventric.io');
});
test('both journeys keep v35 controls and the legacy routes',()=>{
  const opening=readFileSync('opening.js','utf8');
  for(const key of ['#services','#products','#approach','#systems','#convoy','#trellis','#order-desk','#stock-planning','#product-process']) assert.ok(opening.includes(key),key);
  for(const title of ['Skip intro','Custom Solutions','SaaS Products','What to expect.','Business logic, engineered.']) assert.ok(page.includes(title),title);
  const deck=readFileSync('deck.js','utf8');
  for(const name of ['Profit optimization','Business transparency','Profit assurance','Accountable execution']) assert.ok(deck.includes(name),name);
  assert.match(deck,/stage:'Soon',unavailable:true/);
  assert.equal((page.match(/<button aria-pressed="(?:true|false)"><small>0/g)||[]).length,4);
});
test('review mode keeps delivery off and does not install tracking',()=>{
  const script=new Script(readFileSync('site.js','utf8')+'\n;aventricSite');
  const sandbox={location:{origin:'https://preview.example.com'},document:{addEventListener(){}},window:{}};
  const site=script.runInNewContext(sandbox);
  assert.equal(site.endpoint,null);
  site.track('path_open','saas');
  assert.equal(sandbox.window.dataLayer,undefined);
});

test('all four Trellis actions use one outlined play icon with emphasis on the first label',()=>{
  const css=readFileSync('products.css','utf8');
  const shared=readFileSync('pixel.css','utf8');
  assert.ok(shared.includes('-webkit-text-stroke:var(--pixel-stroke) currentColor'));
  const deck=readFileSync('deck.js','utf8');
  assert.match(deck, /<circle[^>]+fill="none" stroke="currentColor"/);
  assert.match(deck, /data-trellis="[^>]+>.*play.*name/);
  assert.doesNotMatch(css, /\[data-trellis="profit"\]\s+(?:svg|circle|path)/);
  assert.match(css, /\[data-trellis="profit"\]\{[^}]*--pixel-stroke:\.029em/);
});
