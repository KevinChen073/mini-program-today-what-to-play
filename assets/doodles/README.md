# Pop Card 手绘素材

依据用户提供的 `D:\AI\小程序配置\ui\references\template.png` 的手绘线条、贴纸与碰杯视觉方向，以 SVG 独立绘制。不是从展板裁切出的低清图片，不依赖远程图片服务。

- `cheers` / `brush`：首页碰杯主插画与黄色笔刷。
- 六个游戏 ID 同名图标：支持首页和问答页复用。
- `crown`：同系列备用装饰；当前页面未引用。
- SVG 保留为可编辑源文件；页面仅使用 PNG，避免小程序 SVG 兼容问题。

PNG 从对应 SVG 以 `sharp` 的 `density: 192` 渲染。当前使用 Codex 自带运行环境中的 sharp，不增加小程序运行依赖。8 个在用 PNG 合计约 183 KiB；修改 SVG 后需要重新生成同名 PNG，并重新截图检查。
