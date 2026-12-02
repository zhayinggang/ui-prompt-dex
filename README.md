# UI Prompt Dex

UI 交互词典。先试用转场、动效和组件，再把可复用的效果拼成面向目标技术栈的 AI Prompt。词条由项目自动扫描注册。

## 开始使用

使用 Node.js 20.19+ 或 22.12+。

```sh
npm ci
npm run dev
```

- **工作台**可以重播和操作预览，查看大白话与多端实现关键词。顶部可以切换目标技术栈，默认使用通用 UI。
- **速查网格**支持中英文、关键词搜索、分类筛选和收藏筛选。按 `/` 或 `Ctrl / ⌘ + K` 聚焦搜索。
- 将多个词条加入底部拼装条，在弹窗选用场景模板或填写业务场景，再复制组合 Prompt。输出包含技术约束、实现要求和验收标准。
- 通过目录底部的「新建词条」添加文本词条。收藏和自定义词条保存在当前浏览器的本地存储中。

## 构建和部署

| 命令 | 产物 |
| --- | --- |
| `npx tsc --noEmit` | 严格类型检查，覆盖前端、Vite 配置和 CLI |
| `npm run build` | `dist/`，静态站点 |
| `npm run build:single` | `dist-single/index.html`，可直接打开的离线文件 |
| `npm run preview` | 通过本地 HTTP 预览 `dist/` |

普通产物使用相对资源路径，页面切换使用 URL 片段。GitHub Pages 可以用 Actions 将 `dist/` 上传为发布产物；Cloudflare Pages 的构建命令填 `npm run build`，输出目录填 `dist`。 [Vite 静态部署文档](https://vite.dev/guide/static-deploy)

离线版本把脚本、样式和预览图片嵌入同一份 HTML。双击 `dist-single/index.html` 即可使用。各浏览器对本地文件的存储权限不同，应用可在当前页面继续使用并提示保存失败。

## 扩展词条

```sh
npm run new:demo -- motion/my-effect
```

编辑 `src/demos/motion/my-effect.ts` 即可在工作台看到新词条。每个文件默认导出一个 `DemoDefinition`，注册器通过 Vite 的 `import.meta.glob` 扫描。新增分类在 `src/core/categories.ts` 声明，新增目标技术栈在 `src/core/platforms.ts` 声明。技术栈的 `references` 可按分类 ID 或 `分类/词条 ID` 配置实现关键词。

让 AI 代写词条时可直接提供 [AI_DEMO_SPEC.md](./AI_DEMO_SPEC.md)。

## 示例素材

`src/assets/wind-carved-canyon.webp` 由内置 ImageGen 生成，用于共享元素和遮罩演示。

> Photorealistic editorial travel photograph for the cover inside a small offline UI interaction demo. A beautifully layered wind-carved sandstone slot canyon in the American Southwest at blue hour, a ray of warm late sunlight cutting diagonally through an opening and lighting the copper-red and pale peach rock. Wide landscape 3:2 framing, low viewpoint, the winding canyon leads inward near the center, clear large forms that stay legible even at 300px wide, natural textures and quiet atmosphere. Fill the frame with the canyon, mostly stone with only a small opening of sky. No people, text, logos, or watermark. Produce only the photograph.
