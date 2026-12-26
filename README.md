# project-design-skill

让 Codex 根据项目用途、目标用户、设备和现有技术栈选择前端设计规范，并用实际页面截图检查改动。内置六套中文规则，日常选型和设计工作不依赖外部设计文档。项目类型不明确时，先询问用户，收到回答后再修改。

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
| 限定改动范围 | `$project-design-skill 只调整订单列表页，保留现有品牌色和查询功能。` |
| 只做评估 | `$project-design-skill 只分析项目并解释选型，不修改任何文件。` |

默认调用会创建或更新项目的 `DESIGN.md`，合并设计变量，调整相关页面。在项目允许写入指令时，还会在 `AGENTS.md` 中加入后续界面开发的检查规则。已有成熟主题时沿用现有体系。

## 设计依据

从 [Apple HIG](references/apple-hig.md)、[Material 3](references/material-3.md)、[Fluent 2](references/fluent-2.md)、[Carbon](references/carbon.md)、[Atlassian](references/atlassian.md) 和 [Ant Design](references/ant-design.md) 中选一套主规范。按需参考另一套的适用原则，保持同一套尺寸和间距。只有本地规则不足、需要核对版本或用户要求时，才查阅[官网索引](references/official-sources.md)。

## 运行条件

- 选型、生成规范和设计变量不需要为本 Skill 安装 npm 包、配置专用 API 密钥或复制其他 Skill。Codex 自身需要正常可用。
- 预览应用仍需项目原有的运行环境。内置网页截图脚本使用 Node.js 22 或更高版本和 Chrome、Edge 或 Chromium 中的一个。也可使用项目已有的截图工具。原生应用按平台使用模拟器或真机。
- 默认检查 390×844、768×1024 和 1440×900 三种视口。脚本输出截图和布局数据，Codex 再逐张检查并修正。模拟视口无法替代真机测试。详见[截图与视觉验收](references/visual-check.md)。

## 许可

本项目采用 [MIT + NO CLAUDE License（MITNC-1.0）](LICENSE)。这是带特定使用限制的源码可用许可。适用对象、限制及独立用户条款见许可正文第 2 节。[上游固定版本](https://github.com/the-shop/mitnc/blob/main/versions/MITNC-1.0/LICENSE)。
