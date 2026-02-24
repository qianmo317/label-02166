## How to Run

### 方式一：Docker（推荐）

```bash
docker-compose up --build -d
```

访问 http://localhost:8081

### 方式二：本地开发

```bash
cd frontend-user
npm install
npm run dev
```

访问 http://localhost:8081

### 放置 PDF 文件

将 PDF 文件放入 `frontend-user/public/` 目录，然后在页面中点击对应的示例按钮加载：
- `sample.pdf` — 学术论文
- `test.pdf` — 200页压测
- `document.pdf` — 图文混排

也可在页面中点击按钮选择本地 PDF 文件，或直接拖拽 PDF 文件到页面。

## Services

| 服务 | 端口 | 说明 |
|------|------|------|
| frontend-user | 8081 | PDF Viewer 前端 |

## 测试账号

纯前端项目，无需登录。

## 测试说明

### 生成测试 PDF

项目提供了一个 Node.js 脚本，可一键生成 3 个复杂测试 PDF 文件到 `frontend-user/public/` 目录：

```bash
# 根目录安装 pdfkit（仅生成脚本需要，前端项目不依赖）
npm install pdfkit

# 运行生成脚本
node scripts/generate-test-pdfs.mjs
```

### 测试文件清单

| 文件 | 页数 | 大小 | 内容说明 |
|------|------|------|----------|
| `sample.pdf` | 14 页 | ~993 KB | Mozilla TracemonKey 学术论文，包含复杂排版：双栏布局、图表、公式、参考文献、脚注 |
| `test.pdf` | ~200 页 | ~326 KB | 大文件压力测试：每页 8 段密集英文长段落 + 5 行数据行，6 个技术主题循环，用于验证滚动流畅度和内存管理 |
| `document.pdf` | ~50 页 | ~131 KB | 图文混排测试：每页包含 3 个矩形色块（不同透明度）、3 个圆形、带背景色的提示框、3 段正文、分隔线、页眉页脚 |

### 测试要点

1. **文字选择精度**：打开任意 PDF，用鼠标选中文字，验证选区是否与 Canvas 渲染的文字位置精确对齐，体验应如同选中 HTML 文字
2. **文字复制**：选中文字后 Ctrl+C 复制，粘贴到文本编辑器验证内容正确性
3. **大文件滚动**：打开 `test.pdf`（200 页），快速滚动验证不卡顿，页码实时更新
4. **内存管理**：打开 `test.pdf` 后通过浏览器 DevTools → Performance Monitor 观察 DOM 节点数，应稳定在合理范围（不会随滚动持续增长，因为离屏页面会被回收）
5. **缩放功能**：点击放大/缩小按钮或"适合宽度"，验证缩放后文字选择仍然精确
6. **多字号渲染**：打开 `sample.pdf` 第 3 页，验证 8pt~28pt 各字号的文字选择精度
7. **图文混排**：打开 `document.pdf`，验证图形区域不干扰文字选择
8. **文件加载方式**：
   - 点击示例按钮：点击工具栏上的"学术论文"、"200页压测"、"图文混排"按钮
   - 手动选择：点击工具栏"选择文件"按钮
   - 拖拽上传：将 PDF 文件拖入浏览器窗口

### 性能优化机制

针对大文件（200+ 页）的优化策略：

- **LRU 页面回收**：最多同时保留 15 个已渲染页面的 Canvas 和 TextLayer DOM，超出时回收最久未访问的离屏页面
- **逐页尺寸预计算**：加载时并发获取每页的真实 viewport 尺寸（每批 10 页），正确支持混合页面大小（纵向/横向/不同尺寸），避免布局错乱
- **渲染版本控制**：缩放切换时自动取消过期渲染任务，避免竞争
- **rAF 滚动节流**：使用 requestAnimationFrame 替代 setTimeout，滚动更流畅
- **CSS GPU 加速**：`will-change`、`contain` 属性优化布局和合成

## 题目内容

vue3 纯前端项目。用最稳定、优秀的 pdf 解析模式，解析 public/ 下的 pdf 文档，目标效果：解析后的文字位置和实际位置一一完全对应，选中 pdf 中的文字，就像选中 html 中的文字一样准确、感受。

## 项目介绍

基于 Vue 3 + Vite + PDF.js 构建的高精度 PDF 阅读器。

核心特性：
- 使用 PDF.js 的 TextLayer 实现文字位置与原始 PDF 像素级对齐
- 选中 PDF 中的文字如同选中 HTML 文字一样自然准确
- 支持高 DPI 屏幕（Retina）清晰渲染
- 支持缩放、适合宽度、页码导航
- 支持文件选择和拖拽上传
- 自动加载 public/ 目录下的 PDF 文件
- 滚动懒加载，按需渲染可见页面
- LRU 页面回收，大文件（200+ 页）不卡顿
- CMap 和标准字体支持，确保中文等复杂字体正确渲染

技术方案：
- PDF.js 三层渲染架构：Canvas（视觉）+ TextLayer（文字选择）+ AnnotationLayer（链接交互）
- TextLayer 将 PDF 中每个文字的精确坐标、字体大小、旋转角度映射为 DOM span 元素
- 透明文字层叠加在 Canvas 上方，实现视觉与交互的完美统一
