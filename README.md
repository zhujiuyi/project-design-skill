# project-design-skill

让 Codex 根据项目用途、目标用户、设备和技术栈选择前端设计规范，优先复用成熟组件，实际操作并查看多尺寸截图。内置六套中文设计规则和十个 GitHub 组件库的适配信息。项目类型不明确时，先询问用户，收到回答后再修改。

## 安装到 Codex

将整个目录放在下列任一位置，选择一处即可。

| 使用范围 | 安装目录 |
| --- | --- |
| Windows 当前用户的所有项目 | `%USERPROFILE%\.agents\skills\project-design-skill\` |
| macOS 或 Linux 当前用户的所有项目 | `~/.agents/skills/project-design-skill/` |
| 仅当前项目 | `<项目根目录>/.agents/skills/project-design-skill/` |

直接复制文件夹或解压 [GitHub ZIP](https://github.com/zhujiuyi/project-design-skill/archive/refs/heads/main.zip) 即可。下载 ZIP 时，将解压后的 `project-design-skill-main` 改名为 `project-design-skill`。确认打开该文件夹就能看到 [SKILL.md](SKILL.md)、`agents`、`assets`、`references` 和 `scripts`。

也可以使用 Git 安装到当前用户目录。

```sh
git clone https://github.com/zhujiuyi/project-design-skill.git "$HOME/.agents/skills/project-design-skill"
```

在目标项目打开 Codex，输入 `$project-design-skill`。如果列表中暂未出现，重启 Codex。安装目录说明见 [Codex 官方文档](https://developers.openai.com/codex/skills/)。

## 调用示例

| 目标 | 提示词 |
| --- | --- |
| 建立规范并实际调整项目 | `$project-design-skill` |
| 改善已有交互 | `$project-design-skill 把保存成功后的阻塞弹窗改成轻提示，保留提交逻辑。` |
| 限定改动范围 | `$project-design-skill 只调整订单列表页，保留现有品牌色和查询功能。` |
| 只做评估 | `$project-design-skill 只分析项目并解释选型，不修改任何文件。` |

默认调用会创建或更新项目的 `DESIGN.md`，合并设计变量，调整相关页面。在项目允许写入指令时，还会在 `AGENTS.md` 中加入后续界面开发的检查规则。已有成熟主题时沿用现有体系。

## 自动复用组件

调用时无需指定组件名。Codex 检查目标页面的实际交互和项目已有实现。确有缺口时，按负责渲染该页面的框架与版本选择适配包，查阅对应 GitHub 仓库并核对 npm 发布信息，再用项目原有包管理器安装，绑定真实数据、事件和主题，验证使用效果。

例如 Vue 3 项目需要可滑动的图集时，会核对 `embla-carousel-vue`。React 项目已有可复用的通知服务时，优先接入已有服务。普通静态表格不需要因此安装复杂数据表格库。

| 场景 | 收录的组件 |
| --- | --- |
| 消息与命令 | Sonner、cmdk |
| 表单与文件 | Input OTP、DayPicker、React Dropzone |
| 数据与展示 | NumberFlow、Embla Carousel、TanStack Table |
| 拖拽和浮层 | dnd kit、Floating UI |

[查看仓库链接与复用流程](references/component-reuse.md) · [查看框架和包名映射](references/components.json)

## 设计依据

从 [Apple HIG](references/apple-hig.md)、[Material 3](references/material-3.md)、[Fluent 2](references/fluent-2.md)、[Carbon](references/carbon.md)、[Atlassian](references/atlassian.md) 和 [Ant Design](references/ant-design.md) 中选一套主规范。按需参考另一套的适用原则，保持同一套尺寸和间距。只有本地规则不足、需要核对版本或用户要求时，才查阅[官网索引](references/official-sources.md)。

## 运行条件

- 设计选型和规范可离线使用。无需为 Skill 预装组件、配置专用 API 密钥或复制其他 Skill。Codex 自身需要正常可用。
- 新增组件时通常需要访问 GitHub、npm 和项目配置的包源。内置 [组件查询脚本](scripts/components.mjs) 使用 Node.js 22+，不依赖第三方包。它只查询公开仓库和包信息，安装和代码接入由 Codex 在目标应用中完成。离线时优先复用项目内已有能力。
- 预览应用仍需项目原有的运行环境。内置网页截图脚本使用 Node.js 22 或更高版本和 Chrome、Edge 或 Chromium 中的一个。也可使用项目已有的截图工具。原生应用按平台使用模拟器或真机。
- 默认检查 390×844、768×1024 和 1440×900 三种视口。脚本输出截图和布局数据，Codex 再逐张检查并修正。模拟视口无法替代真机测试。详见[截图与视觉验收](references/visual-check.md)。

## 许可

本项目采用 [MIT + NO CLAUDE License（MITNC-1.0）](LICENSE)。这是带特定使用限制的源码可用许可。适用对象、限制及独立用户条款见许可正文第 2 节。[上游固定版本](https://github.com/the-shop/mitnc/blob/main/versions/MITNC-1.0/LICENSE)。
