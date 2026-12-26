# 六套设计规范官网索引

先读所选体系的本地规则。表中第一列直达官网，第二列链接到本地文件，文件内保留各专题的官方原文链接。需要进一步查证时，先找对应专题，只有专题未覆盖或链接失效时再从官网查找。

| 官方入口 | 本地规则与专题链接 | 适合补充查证的问题 |
| --- | --- | --- |
| [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) | [Apple HIG](apple-hig.md) | 特定设备的安全区、文字缩放、系统控件和辅助功能 |
| [Google Material Design 3](https://m3.material.io/) | [Material 3 与 Android 官方指南](material-3.md) | 可折叠设备、窗口变化、导航切换、双窗格交互与触控范围 |
| [Microsoft Fluent 2](https://fluent2.microsoft.design/) | [Fluent 2](fluent-2.md) | 工具栏命令收纳、多窗格布局、焦点状态和平台字体差异 |
| [IBM Carbon Design System](https://www.carbondesignsystem.com/) | [Carbon](carbon.md) | 数据表行高、批量操作、复杂表头和密集数据的布局 |
| [Atlassian Design System](https://atlassian.design/) | [Atlassian](atlassian.md) | 侧栏与主内容区、跨页面间距、任务状态和协作组件 |
| [Ant Design](https://ant.design/) | [Ant Design](ant-design.md) | 表单、栅格断点、主题变量和组件版本支持 |

## 怎样采用官网意见

1. 先明确需要解决的具体问题，只查与已选体系、目标平台和项目版本匹配的页面。应用类型不明时仍要先问用户。
2. 区分平台或组件的实际限制、官方建议和示例参数。建议仅用于补充本地规则。若示例与项目主题不同，保留项目变量。若确认存在版本或平台限制，说明差异，按当前项目支持的方式实现并验证。
3. 采纳后，用自己的话把具体做法、适用条件和官方章节直链写进项目 `DESIGN.md` 的相关位置。只读任务在答复中注明。保留完整的本地执行规则，让下一次无需打开链接也能照做。不要自动改写 Skill 的通用规则。
4. 无法读取官方正文时，不凭标题推断细节，不把未核实内容写成官方要求。可根据已有本地规则、已安装版本和实际渲染结果继续。
