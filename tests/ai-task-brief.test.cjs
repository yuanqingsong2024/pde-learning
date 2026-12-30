/* Functional tests using a small DOM stand-in; not browser rendering tests. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '../tools/ai-task-brief.js'), 'utf8');
const fields = ['title', 'goal', 'scope', 'nonScope', 'constraints', 'acceptance', 'evidence', 'questions', 'approval', 'rollback'];
function harness() {
  const registry = new Map();
  const element = () => ({value: '', textContent: '', children: [], dataset: {}, events: {},
    addEventListener(event, handler) { this.events[event] = handler; },
    replaceChildren(...items) { this.children = items; },
    append() {}, remove() {}, click() {} });
  const get = id => { if (!registry.has(id)) registry.set(id, element()); return registry.get(id); };
  let saved, copied, confirmed = true, selected = false;
  get('brief-form').reset = () => { for (const id of fields) get(id).value = ''; };
  const context = {
    document: {
      getElementById: get, createElement: element, body: element(), createRange: () => ({selectNodeContents() {}}),
    },
    window: {confirm: () => confirmed, getSelection: () => ({removeAllRanges() {}, addRange() { selected = true; }})},
    navigator: {clipboard: {writeText: async text => { copied = text; }}},
    Blob, URL: {createObjectURL(blob) {saved = blob; return 'blob:test';}, revokeObjectURL() {}}, setTimeout: f => f(),
  };
  vm.runInNewContext(script, context);
  return {get, context, fill(id,value) {get(id).value=value; get('brief-form').events.input();},
    click(id) {return get(id).events.click();}, confirm(value) {confirmed=value;},
    get copied() {return copied;}, get saved() {return saved;}, get selected() {return selected;}};
}

test('missing fields and sample, empty strings, canceled replacement', () => {
  const h = harness();
  assert.match(h.get('readiness').textContent, /0\/8/);
  assert.equal(h.get('checklist').children.length, 8);
  h.click('sample');
  assert.match(h.get('readiness').textContent, /8\/8/);
  assert.match(h.get('preview').textContent, /模拟场景/);
  h.fill('approval', '  ');
  assert.match(h.get('readiness').textContent, /7\/8/);
  assert.equal(h.get('checklist').children.find(item => item.textContent.includes('需要人工批准')).dataset.present, 'false');
  h.confirm(false); h.click('sample'); h.click('clear');
  assert.match(h.get('readiness').textContent, /7\/8/);
  h.confirm(true); h.click('clear');
  assert.match(h.get('readiness').textContent, /0\/8/);
});

test('preview escapes user angle brackets, always a draft, download and copy agree', async () => {
  const h = harness();
  h.fill('title', '中文案例 <b>文字</b> & 数据\n第二行');
  const text = h.get('preview').textContent;
  assert.match(text, /待人工审阅草稿/);
  assert.match(text, /&lt;b&gt;文字&lt;\/b&gt; &amp; 数据\n> 第二行/);
  assert.match(text, /【待补充】/);
  assert.doesNotMatch(text, /<b>/);
  h.click('download');
  assert.equal(await h.saved.text(), text);
  await h.click('copy');
  assert.equal(h.copied, text);
  h.context.navigator.clipboard.writeText = async () => { throw Error('clipboard blocked'); };
  await h.click('copy');
  assert.equal(h.selected, true);
  assert.match(h.get('feedback').textContent, /手动复制或下载/);
});
