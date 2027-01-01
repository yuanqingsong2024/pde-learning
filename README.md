# PDE 学习站：从全栈开发到 PDE 解决方案工程师

> PDE（Prompt-Driven Engineering）是把 Prompt 当软件构件来做，而不是当聊天咒语来写。
>
> 核心目标：每个 Prompt（或一组 Prompt）都要**结构清楚、行为稳定、能测、能改、能复用**。
>
> 术语提醒：检索未发现 PDE / POG 的统一官方标准定义，本站按工作定义使用；对外沟通时先亮明定义。

**在线访问：** https://yuanqingsong2024.github.io/pde-learning/ （GitHub Pages，分支 main，根目录）

本仓库面向 Java / Web / 小程序背景的全栈开发工程师，目标是 PDE 解决方案工程师：为企业设计、交付并治理提示驱动的 AI 解决方案。

## 和相邻概念的分工

- **Prompt Engineering**：这一次怎么写才答得好
- **PDD**：开发循环快不快（意图 → 生成 → 评估 → 迭代）
- **PDE**：这个 Prompt 本身质量够不够，业务目标如何变成可靠系统
- **POG**：全公司怎么管、复用、审计这些资产

## 小站内容（index.html）

1. PDE 定义、术语提醒与概念对比
2. 解决方案工程师七阶段日常工作链
3. 0–8 阶段学习路线图，每阶段有出关标准，外加全栈迁移地图
4. 通用参考架构与五个必会用例：客服、代码评审、文档问答、数据分析、工作流自动化
5. 学习资源：官方文档、课程、书籍、评测与可观测工具
6. 作品集：6 个项目，每个含范围、提示资产、评测标准、交付物
7. 反模式、面试高频题与每两周自查清单
8. 实验场：五项质量自评、七部件检查（仅本次浏览内状态，不保存）

## 目录结构

```text
index.html              完整学习网站首页（GitHub Pages 入口）
prompts/
  code-review.md        代码评审 Prompt 构件（带版本、输入输出 Schema、测试要点）
  requirements-breakdown.md  需求拆解 Prompt 构件
eval/
  code-review-cases.md  代码评审的测试用例与评分标准
  requirements-breakdown-cases.md  需求拆解的测试用例与评分标准
docs/
  pdd-loop.md           PDD 循环：意图 → 生成 → 评估 → 迭代
  pog-governance.md     POG 治理：目录、版本、复用、审计
java/
  src/main/java/pde/PromptTemplate.java  最小 Prompt 模板渲染示例（Java）
```

## 原创实战工具

- [AI 交付任务书生成器](tools/ai-task-brief.html)：先把范围、验收证据、人工批准和回退条件写清，导出 Markdown 草稿。仅浏览器端运行，不调用模型、不保存或上传输入；刷新会清空。
- [配套原创模拟案例](docs/ai-delivery-brief-case.md)：一人公司如何从一句需求走到可验收的任务单，复用已有需求拆解模板及评估标准。没有宣称客户成效。
- [真实工程复盘 02：AI 交付验收](tools/ai-delivery-acceptance.html)：从本站 PR #9、Node 和 Chromium 测试证据学习验收，含[验收记录模板](docs/ai-delivery-acceptance-template.md)。历史证据与未验证项明确分开，不宣称客户成效。
- 静态工具从仓库根目录通过 GitHub Pages 提供；本地可启动 `python -m http.server 8000 --bind 127.0.0.1` 后访问 `/tools/ai-task-brief.html`。
- 回归检查：`node --test tests/ai-task-brief.test.cjs`（模拟 DOM）；真实浏览器检查需要 `python -m pip install playwright==1.62.0` 和 `python -m playwright install chromium`，运行 `python tests/test_ai_task_brief.py`，覆盖主页与工作台入口、桌面与窄屏、草稿复制下载、清空刷新与无外部请求。面向 main 的 PR 使用只读 GitHub Actions 执行这些检查，不部署或发布站点。

## 学习路线（建议）

- 全职约 3–4 个月、业余约 6 个月走完 0–6 阶段并做出 2 个可展示项目；7–8 阶段在真实项目中持续打磨。
- 最优先的三件事：带结构化输出 + 黄金评测集的 RAG 问答；带工具调用 + 人工确认的审批型工作流；提示入库、版本化并接可观测。

## 待办

- [ ] 把第一个真实业务 Prompt 按模板入库
- [ ] 给它配测试用例并跑通一次评估
- [ ] 在团队内评审一次，确定命名与版本规范
- [ ] 按作品集计划完成 P1 企业文档问答（RAG）

## 来源与核验说明

除标注“已核验”（Anthropic 智能体指南、Spring AI、LangChain4j，2026-10-28 直接读取）外，其余资源为检索摘要，未逐页全文核验，关键上线决策前请再打开原文确认。OWASP 引用为 2025 版二次整理，上线前以 OWASP 官方最新版为准；小程序平台具体 AI 接入细则未核验，落地前请核对目标平台最新规范。
