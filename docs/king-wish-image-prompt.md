# 国王老头许愿插画

- 生成方式：内置 imagegen，2026-09-22。
- 项目资源：`assets/old-man/king-wish.png`。
- 原始生成文件：`C:\Users\Administrator\.codex\generated_images\01a0c396-b742-7263-821f-605339362d0a\exec-0f558923-0762-473d-828e-a7c76fb91037.png`。
- 原始生成 PNG：1254 × 1254，32-bit ARGB，1,317,030 bytes（约 1.26 MiB）。原始生成文件保留。
- 当前运行 PNG：512 × 512，8-bit RGBA，319,089 bytes（311.6 KiB）。2026-09-22 按用户要求缩小，与林肯图尺寸一致；不重绘角色，不改变图片引用或旧林肯资源。
- 文案不烘焙进图片，由 WXML 渲染，便于调整字号与读屏。

## 2026-09-22 体积优化

- 使用 Windows System.Drawing 高质量双三次缩放，再保存为全彩 RGBA PNG；没有改成 JPEG，也没有进行调色板减色。
- 体积减少 997,941 bytes（974.6 KiB，75.8%），四角 alpha 均为 0。林肯图保持 372,310 bytes（363.6 KiB），SHA256 校验确认未修改。
- 操作前原图已校验并备份到项目外：`C:\Users\Administrator\.codex\visualizations\2026\09\21\01a0c396-b742-7263-821f-605339362d0a\king-image-compression\king-wish-original-1254.png`，不会随小程序打包。
- 原图 SHA256：`01171FAD20093C5686F0691BBD48D39713FDBF240134F931FD30FBB9E616BC2D`。
- 压缩图 SHA256：`90240F1F7697E7BCA833AFA2ED7E3FCE4C3B792E5478E404D57F68891542E674`。
- 新增尺寸、透明 PNG 格式与 400 KiB 体积上限测试；原图先触发失败，替换后全量 114 / 114 测试通过。
- 366px 模拟器：真实点击扩展模式与国王牌，许愿弹层正常打开；`wx.getImageInfo` 返回 512 × 512，`kingImageFailed=false`，文案和本局状态不变。Console 筛选未匹配 error / fail / exception。
- 已目视检查资源和 [压缩后弹层截图](screenshots/king-image-compression/king-reveal-512.png)。未执行上传；实际代码包大小仍需下一次预览/上传打包确认，不能把本地资源节省量当作实测包大小。

## 最终提示词

Use case: stylized-concept. Asset type: a standalone original character illustration for the king reveal overlay of a Chinese offline party card mini-program. Primary request: 国王老头，一张有抽象感、荒诞感、表情包气质的原创老头国王插画，代表允许玩家许一个愿望。 Subject: one elderly king with an oversized lopsided golden crown, dramatically oversized head and tiny upper body, wobbly asymmetrical spectacles, round mischievous eyes, curling white moustache and beard, a gleefully smug but friendly grin, one raised index finger to indicate one wish. A simple royal-blue cape with a pink detail. Style: bold hand-drawn Pop Card sticker illustration, thick irregular nearly black outlines, flat saturated color fills, eccentric abstract shapes, memorable expressive silhouette, humorous rather than realistic, polished and legible when small. Palette matches the existing UI: black #101114, yellow #FFD84A, royal blue #4169F6, pink #FF5DA5, warm off-white #FFFDF8. Composition: single centered bust with crown and hand fully inside frame, small transparent margins, square 512x512 asset suitable for mobile, compact flat colors. Background: genuinely transparent alpha background, no rectangular background, no checkerboard painted into image, no scene. No text, no letters, no watermark, no logo, no frame, no other characters. Do not imitate a real person. Not frightening, not a generic realistic fantasy king. UI text will be rendered separately in code.
