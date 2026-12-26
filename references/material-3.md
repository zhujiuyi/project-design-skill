# Google Material Design 3

适合 Android、移动优先和跨窗口应用。官方入口为 [Material Design 3](https://m3.material.io/)。本页根据 Google 的 Android 实现与自适应指南整理。需要扩展参考时，可按主题查阅下方官方文档。

## 官方依据

[窗口尺寸分类](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes) 依据应用当前可用窗口，宽高独立判断。前三档对应 Material 的主要宽度分类，后两档是 Android 针对更大显示区域的扩展。下表第三列是落地建议。

| 宽度类别 | 宽度 w，单位 dp | 可尝试的布局 |
| --- | --- | --- |
| compact | w < 600 | 单窗格，列表进入详情，主要目的地可放底部 |
| medium | 600 ≤ w < 840 | 侧边导航条，内容适度分列，优先留足主内容 |
| expanded | 840 ≤ w < 1200 | 列表和详情并排或主内容带辅助面板 |
| large | 1200 ≤ w < 1600 | 常驻导航，主窗格限宽，次要工具独立 |
| extra large | w ≥ 1600 | 按任务扩充信息，避免无限拉长阅读行 |

高度小于 480dp 时为紧凑，480 至不足 900dp 为中等，900dp 起为扩展。横屏高度不足时优先收起次要面板。折叠、旋转或调整窗口要保留选中项、输入和滚动上下文。

- [网格与单位](https://developer.android.com/design/ui/mobile/guides/layout-and-content/grids-and-units) 布局按 8dp 组织，小图标、文字及控件细节可按 4dp 对齐。Android 的字体使用 sp。
- [触控范围](https://developer.android.com/develop/ui/compose/accessibility/api-defaults) 交互目标至少 48×48dp，图形尺寸和可点击范围分开设置。
- [主题](https://developer.android.com/develop/ui/compose/designsystems/material3) 复用主题的颜色、字体和形状角色。表面与其前景色配对，让最重要的操作突出。正文、标题、标签各用对应文字角色。
- [典型布局](https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts) 按任务选列表与详情、浏览流、主内容与辅助面板。并排空间不足时优先保留用户正在处理的内容。

## 在项目中应用

间距可先取 4、8、12、16、24、32、48。图标与标签间 8，卡片内边距 16，分组 24 或 32，主标题与内容共享起始线。紧凑窗口预留 16 外边距，较宽用 24。按可容纳的最小内容宽度决定分列。

Web 项目可明确约定 600、840、1200、1600 CSS px 为候选阈值，按内容选用。这是网页适配策略，不能将 dp 与物理像素直接等同。检查导航切换后当前页、主动作与详情仍可访问，底部栏不盖住提交按钮。
