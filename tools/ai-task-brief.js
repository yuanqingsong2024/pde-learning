(() => {
  'use strict';
  const fields = [
    { id: 'title', label: '任务名称', required: true },
    { id: 'goal', label: '问题与目标', required: true },
    { id: 'scope', label: '本轮范围', required: true },
    { id: 'nonScope', label: '明确不做', required: true },
    { id: 'constraints', label: '已有条件、限制' },
    { id: 'acceptance', label: '验收标准', required: true },
    { id: 'evidence', label: '验收证据', required: true },
    { id: 'questions', label: '待确认项、依赖和风险' },
    { id: 'approval', label: '需要人工批准的动作', required: true },
    { id: 'rollback', label: '回退或停止条件', required: true },
  ];
  const sample = {
    title: '为个人笔记增加 Markdown 导出',
    goal: '模拟场景：个人笔记工具的使用者希望将当前这条笔记保存为 .md，便于自行保管和迁移。',
    scope: '在现有笔记详情页增加导出入口。\n将当前笔记标题与正文导出为 UTF-8 Markdown。\n空正文时仍可导出标题。',
    nonScope: '不做批量导出、云同步、账号系统和付费功能。\n不改变笔记存储结构，不对外发送笔记。',
    constraints: '沿用现有浏览器端存储与界面；不引入新的后端服务；不使用实际客户数据。',
    acceptance: '给定标题和正文含中文，当点击导出，则得到可用文本编辑器打开的 UTF-8 .md 文件。\n给定正文为空但有标题，当点击导出，则文件保留标题且不报错。\n给定导出完成，原笔记内容与保存状态应保持不变。',
    evidence: '在本地用模拟笔记执行三条验收操作，记录文件内容与预期对照。\n执行仓库已有测试，附真实日志；未执行的测试单独列明。',
    questions: '文件名允许哪些字符尚待确认；在确定之前沿用固定安全文件名。浏览器兼容范围待确认。',
    approval: '允许仅在独立开发分支使用模拟数据测试。合并主分支、发布正式站点、处理真实用户数据须另行确认。',
    rollback: '如果原笔记被修改、导出有数据丢失或回归测试失败，停止发布，回退本轮独立分支改动并记录失败。',
  };
  const el = id => document.getElementById(id);
  const values = () => Object.fromEntries(fields.map(field => [field.id, el(field.id).value.trim()]));
  const quote = input => (input || '【待补充】')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\r\n?/g, '\n').split('\n').map(line => `> ${line}`).join('\n');
  const missingFields = current => fields.filter(field => field.required && !current[field.id]);
  const markdown = current => [
    '# AI 交付任务书（待人工审阅草稿）',
    `必填信息：${fields.filter(f => f.required).length - missingFields(current).length}/${fields.filter(f => f.required).length} 项已填写（只检查非空）`,
    '注意：这份任务书不授权执行任何动作。请人工审阅、验证可行性并确认执行权限。',
    ...fields.flatMap(field => [`## ${field.label}`, quote(current[field.id])]),
    '## 交付回报约定',
    '- 说明实际改动、未完成项与原因。\n- 附真实验收证据、失败和未执行的检查；不得声称未运行的测试通过。\n- 若需求冲突或发现超范围工作，先停下澄清，不自动扩大权限。',
  ].join('\n\n') + '\n';
  function render() {
    const current = values();
    el('preview').textContent = markdown(current);
    const required = fields.filter(field => field.required);
    const missing = missingFields(current);
    el('readiness').textContent = missing.length ? `${required.length - missing.length}/${required.length} 项已填写，仍缺 ${missing.length} 项。` : `${required.length}/${required.length} 项已填写。仍需人工审阅语义与可行性。`;
    const items = required.map(field => {
      const item = document.createElement('li');
      const present = !!current[field.id];
      item.dataset.present = String(present);
      item.textContent = `${present ? '已填写' : '待填写'}：${field.label}`;
      return item;
    });
    el('checklist').replaceChildren(...items);
    el('feedback').textContent = '';
  }
  function updateForm(next) {
    fields.forEach(field => {el(field.id).value = next[field.id] || '';});
    render();
  }
  function hasInput() { return Object.values(values()).some(Boolean); }
  el('brief-form').addEventListener('input', render);
  el('brief-form').addEventListener('submit', event => event.preventDefault());
  el('sample').addEventListener('click', () => {
    if (!hasInput() || window.confirm('载入案例会替换当前填写内容，确定继续？')) updateForm(sample);
  });
  el('clear').addEventListener('click', () => {
    if (!hasInput() || window.confirm('清空尚未保存的任务书，确定继续？')) updateForm({});
  });
  el('download').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([markdown(values())], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ai-delivery-brief.md';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    el('feedback').textContent = '已请求下载 Markdown 草稿，请检查浏览器下载记录。';
  });
  el('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(markdown(values()));
      el('feedback').textContent = '已复制 Markdown 草稿。';
    } catch (_) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(el('preview'));
      selection.removeAllRanges();
      selection.addRange(range);
      el('feedback').textContent = '无法自动复制，已选中预览文字，请手动复制或下载。';
    }
  });
  el('brief-form').reset();
  render();
})();
