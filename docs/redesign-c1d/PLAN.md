# xvsf 博客改版开发书：便当格 · 猫蓝粉 · 手作可爱（代号 C1d）

> 写给执行这份计划的 AI 开发者。请从头到尾读完再动手。
> 博客主人已经确认了这里的所有设计决定。**不要自己换方向，也不要「顺手优化」计划之外的东西。**
> 遇到计划没写到、又必须做决定的地方，按第 0.3 节处理。

---

## 0. 先读：怎么工作、怎么汇报

### 0.1 博客主人是谁、想要什么

- 博客：<https://xvshifu.github.io/xvsf/>，Hugo + PaperMod 主题，部署在 GitHub Pages 的 `/xvsf/` 子路径下。
- 内容：安全研究、代码审计、网络实验、AI Agent 的中文技术文章，大约 97 篇。
- 他觉得现在的页面「简陋」，想要**简约但高级**的感觉，并且明确说过：只调静态布局不够，要有好的动效和质感。
- 他和 AI 沟通时最受不了的是：**满篇术语、说不清做了什么、说做完了其实没做完**。

### 0.2 汇报规则（必须遵守）

每完成一个阶段（见第 9 节），用下面的模板写一段汇报。**用简单的中文，像跟一个不写代码的朋友解释。**

```
【阶段 N 完成：一句话说明】
看得见的变化：
- （用户打开网页能看到什么。不要写文件名，要写「首页的格子会……」）
怎么看：
- （具体操作，例如：运行 hugo server，打开 http://localhost:1313/xvsf/ ，把鼠标放在格子上）
已验证：
- （跑了哪些检查，结果是什么。失败就写失败，并贴出关键的报错行）
没做完 / 有问题：
- （没有就写「无」）
需要你决定：
- （没有就写「无」）
```

禁止事项：

- 不要用「优化了」「增强了」「提升了体验」这类空话。说清楚具体变成了什么样。
- 第一次出现的技术词，后面用括号加一句人话解释。例如：「View Transitions（浏览器自带的页面切换动画）」。
- 没有亲自验证过的，不要写「已完成」。验证不了就写「未验证，原因是……」。
- 除非用户问，不要贴大段代码或一长串文件清单。

### 0.3 遇到计划没写到的情况

1. 先在仓库里找有没有现成的做法（`DESIGN.md`、`PRODUCT.md`、`docs/`、现有模板），有就照着做。
2. 没有现成做法、影响又小（比如某个间距是 12px 还是 14px）：选更保守的那个，写进汇报的「没做完 / 有问题」里。
3. 影响大的（要删掉某个现有功能、要改网址、要加新的第三方服务）：**停下来**，写进「需要你决定」，不要自己拍板。

### 0.4 Git 规则

- 从**最新的 `origin/main`** 新建分支 `feat/bento-redesign`。先 `git fetch`，不要从本地的旧 `main` 建（本地 `main` 落后远程）。
- 每个阶段完成后提交一次，提交信息用英文、写清楚改了什么，例如 `feat: add bento homepage grid`。
- **不要推送、不要开 PR、不要合并**，除非用户明确要求。
- 不要改 `content/` 下的任何文章，不要改 `workbench/`（作者写作后台）。

---

## 1. 目标：做完以后是什么样

一句话：**首页变成一组大小不一的圆角格子（便当格）。整站用提纯后的猫蓝粉配色，标题用「站酷快乐体」。点击格子时，格子会平滑展开成文章页。页面上有一只会追着鼠标跑的像素小猫。**

逐条看：

1. **首页**：格子拼盘布局，包括：我、推荐连载、三个专题、最近更新、分类、手气不错、终端、项目、友链。
2. **全站质感**：格子有柔和的多层阴影和一条细的内高光；背景有极淡的纸纹；导航栏是磨砂玻璃；深色模式单独设计，不是反色。
3. **动效**（全站统一一套规范）：
   - 招牌效果：点击格子，格子放大变成文章页头部（跨页面过渡）
   - 首页进场：格子依次轻轻上浮
   - 鼠标跟随光：鼠标在格子上移动时，有一圈很淡的光跟着走
   - 一组统一的微交互
4. **小猫**：和参考站 <https://blog.jiabin.xyz/> 一样的经典像素猫（oneko），追鼠标、坐下、睡觉、冒话泡；会趴在格子上；页脚有「隐藏小猫」开关。
5. **速度**：鼠标悬停在站内链接上时提前加载那一页，点下去几乎瞬间打开。

**参考原型**：同目录下的 `mockup-reference.html`，用浏览器打开，选预设「猫咪便当盒」，再把配色切成「1 猫蓝粉」、字体切成「d 手作可爱」，就是 C1d。
⚠️ 原型**只用来参考格子的排列和内容**。博客主人觉得原型很简陋，最终成品的质感必须明显超过它：阴影、动效、细节都按本文档来，不要照抄原型的 CSS。

---

## 2. 不能动、不能坏的东西

开发过程中和完成时，下面每一条都必须仍然成立：

| # | 必须保持 | 说明 |
|---|---|---|
| 1 | 所有网址不变 | `/xvsf/` 子路径、文章网址、`/index.xml` RSS、分类和标签网址都不变 |
| 2 | 文章内容不变 | 不改 `content/` |
| 3 | 九章顺序来自 `data/reading_series.json` | 首页推荐连载、文章页系列导航都从这里读，不写死 |
| 4 | 专题来自 `data/home.yaml` | `featured`、`spotlights`、`topics` 继续生效 |
| 5 | 导航顺序 | 左：xvsf 标志、明暗切换、搜索。右：文章、分类、归档、项目、友链、关于、手气不错，然后是检查模式按钮（`` ` ``）和终端按钮。不加「随记」入口 |
| 6 | 明暗切换 | 保留现有四种随机切换动画（`extend_footer.html` 里的那段脚本）和 `pref-theme` 本地记忆 |
| 7 | 检查模式（按 `` ` `` 键查看内容底层） | 文章页和列表页的行为不变；首页的处理见 4.6 |
| 8 | 伪终端 | 导航栏的终端按钮照常工作 |
| 9 | 搜索 | Pagefind 搜索页照常工作 |
| 10 | 头像 | 首页头像加载时旋转一圈（1 秒），点击进入「关于」页 |
| 11 | 无障碍 | 键盘可以走到每个链接和按钮，焦点框清楚可见；屏幕阅读器能读出按钮名称 |
| 12 | 减少动态效果 | 系统开启「减少动态效果」（`prefers-reduced-motion: reduce`）时，所有位移、倾斜、跨页过渡都关闭，小猫隐藏 |
| 13 | 不开 JavaScript 也能读 | 关闭 JS 后，首页和文章页内容完整可读，布局不乱 |
| 14 | 不编造内容 | 所有数字、标题、友链都来自真实数据；没有数据就显示空状态，不放假数据 |
| 15 | `/admin/` 写作后台 | 不改，不受新样式影响 |
| 16 | Hugo 版本 | CI 用的是 **Hugo 0.162.0**（见 `.github/workflows/pages.yml`），本地可能更新。**不要用 0.162.0 之后才有的 Hugo 功能** |

---

## 3. 设计规范（所有数值都按这里来）

### 3.1 新建一个 CSS 文件放设计变量

PaperMod 会把 `assets/css/extended/` 下所有 `.css` 文件**按文件名字母顺序**拼成一个样式表，排在后面的覆盖前面的。这就是现有文件名前面一串 `z` 的原因。目前排最后的是 `zzzzzzz-taxonomy-explorer.css`（7 个 z）。

本次新建的文件用 **8 个 z** 开头，保证排在最后：

```
assets/css/extended/zzzzzzzz-a-tokens.css      设计变量（颜色、字体、阴影、动效）
assets/css/extended/zzzzzzzz-b-surfaces.css    全站质感（背景、导航、卡片、文章页、列表页）
assets/css/extended/zzzzzzzz-c-home-bento.css  首页便当格
assets/css/extended/zzzzzzzz-d-motion.css      动效（进场、跟随光、微交互、跨页过渡）
```

### 3.2 深色模式怎么写

这个站的深色模式写在 `<html>` 的 `data-theme` 属性上，有三个值：`light`、`dark`、`auto`。`auto` 表示跟随系统。所以每个颜色变量都要写**三遍**：

```css
:root { /* 浅色值 */ }
:root[data-theme="dark"] { /* 深色值 */ }
@media (prefers-color-scheme: dark) {
  :root[data-theme="auto"] { /* 深色值，和上面一模一样 */ }
}
```

只写 `[data-theme="dark"]` 是错的：系统是深色、用户没手动选过的访客会看到浅色。

### 3.3 颜色

变量统一用 `--x-` 前缀，避免和 PaperMod 自带的 `--theme`、`--primary` 等变量冲突。写好以后，**把 PaperMod 的几个核心变量也指向新颜色**，这样没改到的旧页面也会自动跟着变：

```css
--theme: var(--x-bg);
--entry: var(--x-surface);
--primary: var(--x-text);
--secondary: var(--x-text-2);
--content: var(--x-text);
--border: var(--x-line);
```

| 变量 | 用途 | 浅色 | 深色 |
|---|---|---|---|
| `--x-bg` | 页面底色 | `#f3f6fb` | `#12161d` |
| `--x-surface` | 格子、卡片 | `#ffffff` | `#1a2029` |
| `--x-surface-2` | 格子里的凹陷区、行悬停 | `#f6f8fc` | `#151a22` |
| `--x-text` | 主文字 | `#1b2330` | `#e6eaf0` |
| `--x-text-2` | 次要文字 | `#5b6677` | `#98a3b4` |
| `--x-line` | 细边框、分隔线 | `rgba(27,35,48,.08)` | `rgba(255,255,255,.07)` |
| `--x-accent` | 猫蓝，主强调色 | `#366593` | `#93bbe8` |
| `--x-on-accent` | 猫蓝底上的文字 | `#ffffff` | `#0f213a` |
| `--x-accent-soft` | 标签底色、进度条底色 | `#e6eef7` | `#1f2b3b` |
| `--x-pink` | 猫粉，「我」那一格的底色 | `#f1dce6` | `#3d2d39` |
| `--x-pink-ink` | 猫粉底上的文字 | `#8c3f66` | `#f2bfd6` |
| `--x-focus` | 键盘焦点框 | `#366593` | `#93bbe8` |

规则：

- 一个画面里只有**一个**大面积猫蓝块（首页的「推荐连载」格），其余地方猫蓝只用在小面积：链接、标签、进度、焦点。
- 猫粉只用在「我」那一格和少量点缀，不要到处用。
- 代码块保留现有的 dracula 高亮配色，不要改语法颜色，只改圆角和阴影。

### 3.4 字体

在 `layouts/partials/extend_head.html` 里，沿用现有的 Google Fonts 不阻塞加载写法（`rel="preload"` + `onload`，外加 `<noscript>` 兜底），在同一个 URL 里加上 `ZCOOL+KuaiLe` 和 `JetBrains+Mono:wght@400;600`：

```
https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=ZCOOL+KuaiLe&family=JetBrains+Mono:wght@400;600&display=swap
```

| 变量 | 字体栈 | 用在哪里 |
|---|---|---|
| `--x-font-display` | `'ZCOOL KuaiLe', 'Noto Sans SC', system-ui, sans-serif` | **只用在大标题**：站名 xvsf、首页「她和她的猫」、首页各格子的标题、格子里的大数字、文章页 h1、列表页 h1 |
| `--x-font-body` | `'Inter', 'Noto Sans SC', system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif` | 其他所有文字，包括文章正文里的 h2–h4 |
| `--x-font-mono` | `'JetBrains Mono', 'Fira Code', Menlo, Consolas, monospace` | 日期、数字标签、代码 |

为什么要限制快乐体：它是可爱风格的手写字体，小字号难读，用多了会显得廉价。**任何小于 20px 的文字都不要用快乐体。**

排版细节：

- 标题：`text-wrap: balance`；正文段落：`text-wrap: pretty`。
- 日期、数字：`font-variant-numeric: tabular-nums`。
- 小号标签文字（12px 左右的灰色标签）：`letter-spacing: .06em`。
- 中英文之间自动留空：`text-autospace: normal`（不支持的浏览器会忽略，不影响）。
- 快乐体标题：`letter-spacing: .02em`，字重保持 400（这个字体只有一个字重，不要设 700，否则浏览器会生成假粗体）。

### 3.5 形状、间距、阴影

```css
--x-radius-tile: 22px;    /* 格子 */
--x-radius-inner: 14px;   /* 格子里面的小块 */
--x-radius-chip: 999px;   /* 标签、按钮 */
--x-gap: 16px;            /* 格子之间，手机上 12px */
--x-pad: 24px;            /* 格子内边距，手机上 20px */

/* 浅色 */
--x-shadow-1: 0 1px 1px rgba(20,30,50,.04), 0 2px 4px rgba(20,30,50,.04), 0 8px 24px -8px rgba(20,30,50,.10);
--x-shadow-2: 0 1px 1px rgba(20,30,50,.04), 0 6px 12px rgba(20,30,50,.06), 0 20px 44px -12px rgba(20,30,50,.18);
--x-highlight: inset 0 1px 0 rgba(255,255,255,.75);

/* 深色：阴影在深色背景上几乎看不见，改用描边加微光 */
--x-shadow-1: 0 0 0 1px rgba(255,255,255,.06), 0 8px 24px -8px rgba(0,0,0,.5);
--x-shadow-2: 0 0 0 1px rgba(147,187,232,.22), 0 20px 44px -12px rgba(0,0,0,.6);
--x-highlight: inset 0 1px 0 rgba(255,255,255,.05);
```

格子的标准样式：

```css
.x-tile {
  background: var(--x-surface);
  border-radius: var(--x-radius-tile);
  box-shadow: var(--x-highlight), var(--x-shadow-1);
  padding: var(--x-pad);
  transition: box-shadow var(--x-dur-2) var(--x-ease), transform var(--x-dur-2) var(--x-ease);
}
.x-tile:hover { box-shadow: var(--x-highlight), var(--x-shadow-2); transform: translateY(-2px); }
```

### 3.6 背景纸纹

在 `body` 的背景上叠一层极淡的噪点，去掉纯数字界面的塑料感。用内联 SVG（`data:` 地址），不额外请求图片：

```css
body {
  background-color: var(--x-bg);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .035 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
```

深色模式把 `.035` 改成 `.06`（深色下要稍微明显一点才看得见）。只加在 `body` 上，**不要每个格子都加**，影响性能。

### 3.7 磨砂玻璃导航栏

```css
.header {
  position: sticky; top: 0; z-index: 50;
  background: color-mix(in srgb, var(--x-bg) 72%, transparent);
  backdrop-filter: saturate(1.6) blur(14px);
  -webkit-backdrop-filter: saturate(1.6) blur(14px);
  border-bottom: 1px solid var(--x-line);
}
@supports not (backdrop-filter: blur(1px)) {
  .header { background: var(--x-bg); }
}
```

整个站**只有导航栏**用毛玻璃，别的地方都不用。

### 3.8 动效规范

全站**只用一条缓动曲线和三档时长**。这条曲线就是 `extend_footer.html` 里明暗切换已经在用的 `silk`，保持一致：

```css
--x-ease: cubic-bezier(.22, 1, .36, 1);
--x-dur-1: 150ms;   /* 颜色、透明度变化 */
--x-dur-2: 280ms;   /* 位移、阴影、按下 */
--x-dur-3: 450ms;   /* 进场、跨页过渡 */
```

除了明暗切换原有的四种动画，不要出现别的曲线和时长。

---

## 4. 首页：便当格

改的是 `layouts/index.html`，整页重写。保留文件开头那段 Hugo 取数逻辑：`$home`、`$posts`、`$series`、`$featured`、`$spotlights`、`$recent`。尤其是「最近更新每个分类最多一篇、共 5 篇」的挑选规则，**原样保留**。

### 4.1 格子排列

**桌面（宽度 ≥ 1024px）：6 列网格**

```
┌────────────┬──────────────────────────┐
│            │                          │
│   我 (2×2)  │     推荐连载 (4×2)        │
│            │                          │
├────────┬───┴────┬─────────────────────┤
│ 专题1   │ 专题2   │ 专题3               │   各 2 列
├────────┴────────┴───────┬─────────────┤
│                         │  分类 (2)    │
│   最近更新 (4×2)          ├──────┬──────┤
│                         │手气不错│ 终端 │   各 1 列
├─────────────────────────┼──────┴──────┤
│      项目 (3)            │   友链 (3)   │
└─────────────────────────┴─────────────┘
```

**平板（721–1023px）：4 列网格**

- 「我」占 4 列，内容改成横排：头像在左，文字在右
- 推荐连载占 4 列
- 专题 1、2 各占 2 列，专题 3 占 4 列
- 最近更新占 4 列；分类占 2 列；手气不错和终端各占 1 列；项目、友链各占 2 列

**手机（≤ 720px）：单列**

- 顺序：我（紧凑横排）→ 推荐连载 → 最近更新 → 专题 1、2、3 → 分类 → 手气不错和终端（这两个并排成两列）→ 项目 → 友链
- 用 CSS `order` 调整顺序，HTML 保持桌面顺序（这样屏幕阅读器读起来也通顺）
- 格子间距 12px，内边距 20px，页面左右留白至少 16px
- **页面不能出现横向滚动条**

整个网格最大宽度 1180px，居中。网格写法用 `display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--x-gap);`，格子之间的距离只用 `gap` 控制，不要给格子加 `margin`。

### 4.2 每个格子放什么

**① 我**（`.x-tile--me`）

- 底色 `--x-pink`，文字 `--x-pink-ink`，内容居中
- 头像 112×112 圆形，带 3px 的 `--x-surface` 色描边；加载时旋转一圈（1 秒，沿用现有效果）；点击进入 `/about/`
- 「她和她的猫」：快乐体，32px（来自 `site.Params.homeInfoParams.Title`）
- 签名「那一天，我被她抱回了家……」：14px（来自 `site.Params.homeInfoParams.Content`）
- 一行「安全研究、代码审计与网络实验记录。」
- 底部：GitHub · RSS 两个链接

**② 推荐连载**（`.x-tile--featured`，首页唯一的大面积猫蓝块）

- 底色 `--x-accent`，文字 `--x-on-accent`
- 左上角加一个很淡的高光：`background-image: radial-gradient(120% 80% at 0% 0%, rgba(255,255,255,.16), transparent 60%)`
- 小标签一行：「推荐阅读 · AI Agent · 9 章」（来自 `home.yaml` 的 `featured.eyebrow` 和 `featured.topic`，章数用 `len $series.chapters`）
- 标题「从零构建 Coding Agent」：快乐体，`clamp(30px, 3.6vw, 48px)`
- 描述一行
- **九章小方块**：按 `reading_series.json` 里的 `stage` 分成四组（基础机制 3、从零构建 3、源码对照 2、综合项目 1）。每组上方有组名小字，每个方块显示序号（01–09）和 `label`（如 Agent Loop）。第 01 章用反色（白底蓝字）高亮
- **方块下方一行「章节预览」**：鼠标悬停或键盘聚焦到某个方块时，这一行显示该章的完整标题和日期，文字以 150ms 淡入淡出切换。默认显示第 01 章。可以复用现有的 `assets/js/home-series-instrument.js`（它已经实现了 `data-series-chapter` → 预览框的联动），改成新的样式即可
- 按钮「从第 01 章开始 →」：白底蓝字的胶囊按钮，链接到第 01 章
- 手机上九个方块排成 3×3

**③ 专题 ×3**（`.x-tile--series`，数据来自 `$spotlights`）

- 第一行：分类标签（`config.term`）+ 右侧小字「更新于 2026.10.29」（`latest.Date`）
- 大数字「8 篇」：数字用快乐体 36px、`--x-accent` 色；「篇」字用正文字体 13px
- 标题：快乐体 20px
- 描述：最多两行，超出部分省略（`-webkit-line-clamp: 2`）
- 最新的三篇标题，小字列表
- **整个格子可以点**，跳到对应的分类页（和现在「进入计算机网络 →」的链接一样）。做法：格子里只放一个真正的 `<a>`（放在标题上），再用 `::after { content:""; position:absolute; inset:0 }` 把点击范围扩到整个格子。不要用 `<a>` 包住整个格子

**④ 最近更新**（`.x-tile--recent`，数据来自 `$recent`）

- 小标签「最近更新」+ 右上角「全部文章 →」
- 5 行，每行：日期（等宽字，`2026.10.29`）、标题（15px，500 字重）、分类标签
- 每行整行可点；悬停时整行背景变成 `--x-surface-2`，圆角 `--x-radius-inner`
- 每行要加跨页过渡的名字，见 5.1

**⑤ 分类**（`.x-tile--cats`）

- 取文章数最多的前 7 个分类（`site.Taxonomies.categories.ByCount`，取前 7 个）
- 每个分类一行：名字 + 右侧数字（等宽字）+ 下面一条 6px 高的横条。横条宽度 = 该分类文章数 ÷ 最多的那个分类的文章数 × 100%，颜色 `--x-accent`，底色 `--x-accent-soft`
- 每行链接到对应分类页；底部「全部分类 →」

**⑥ 手气不错**（`.x-tile--mini`）：左边一个 46×46 的圆角方块图标（底色 `--x-accent-soft`，图标用简单的骰子 SVG），右边「手气不错 / 随机翻开一篇旧文章」，链接 `/random/`

**⑦ 终端**（`.x-tile--mini`）：图标 `^_`，文字「打开终端 / 用 ls、cat 逛博客」。点击时触发导航栏终端按钮的同一个动作，做法是 `document.getElementById('terminal-entry').click()`。**如果 `site.Params.terminal.enabled` 是 `false`，这一格不输出**，同时手气不错改为占 2 列

**⑧ 项目**（`.x-tile--link`）：标题「项目」，描述「GitHub 置顶仓库与贡献日历」，链接 `/projects/`

**⑨ 友链**（`.x-tile--link`）

- 标题「友链」，链接 `/links/`
- 从 `data/friends/*.yaml` 读取 `status: "active"` 且 `enabled: true` 的条目，按 `weight` 排序，最多显示 6 个圆形头像（32px，`avatar` 字段，用 `relURL` 处理路径），头像互相叠一点（`margin-left: -8px`），鼠标悬停显示名字（`title` 属性 + 可见的 `aria-label`）
- 没有任何符合条件的友链时，只显示文字「去看看朋友们的小站」，**不要放假头像**

### 4.3 格子里的通用排版

- 格子顶部的小标签：12px，`--x-text-2`，`letter-spacing: .06em`
- 每个格子内部用 `display: grid; gap: 10px; align-content: start` 排列，不用 `margin` 控制间距
- 同一行的格子，内部元素的起始位置要对齐（标签都在顶部、标题都在标签下面）
- 文字太长时换行或省略，**不能被裁掉一半**

### 4.4 不开 JavaScript 时

- 首页所有格子和内容都正常显示，没有任何东西是靠 JS 才出现的
- 章节预览那一行显示第 01 章，这本来就是 HTML 里的默认内容
- 终端格子在没有 JS 时没用，用 `<noscript><style>.x-tile--terminal{display:none}</style></noscript>` 隐藏

### 4.5 首页要删掉的旧东西

新首页完成后，下面这些很可能已经没有页面在用了。**逐个用搜索确认没有别的模板引用后再删**，确认不了就保留并在汇报里说明：

- `assets/css/extended/zzzz-home-journal.css`
- `assets/css/extended/zzzzzzz-home-inspect.css`
- `assets/css/extended/home-dashboard.css`
- `layouts/partials/home_dashboard.html`、`layouts/partials/home_info.html`

### 4.6 首页的检查模式

#66 版首页有「手记 / 机器」两种视图（按 `` ` `` 键切换，相关 class 是 `inspect-human` 和 `inspect-machine`）。新首页这样处理：

- 「我」和「推荐连载」两个格子保留机器视图，内容沿用 #66 现有的：`/etc/personality.conf` 和 `cat series.json | jq '.chapters'` 那两块。切到检查模式时，格子内容换成机器视图，格子大小不变
- 其他格子在检查模式下，右上角显示一行等宽小字，写明数据来源，例如 `data/home.yaml → spotlights[0]`、`taxonomies.categories`、`data/friends/*.yaml`
- 检查模式按钮本身的行为不改

---

## 5. 动效

### 5.1 招牌效果：格子展开成文章（跨页面过渡）

**原理**：浏览器自带「跨页面过渡」功能（CSS View Transitions，跨文档版）。旧页面和新页面上**名字相同**的元素，浏览器会自动把它从旧位置、旧大小平滑变到新位置、新大小。只要写 CSS 和给元素起名字，不需要任何 JS 框架。Chrome、Edge 126+ 和 Safari 18.2+ 支持；Firefox 不支持，就是普通跳转，不会出错。

**⚠️ 第一步必须先做，否则效果完全不生效**：

`assets/css/extended/reading.css` 第 14 节（大约第 314–336 行）有这段：

```css
::view-transition-old(root),
::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
```

这是给**明暗切换**的圆形扩散动画用的，但它是全局写法，会把**所有**页面过渡的默认动画都关掉。`zzzzzz-inspect-mode.css` 第 152 行附近也有类似写法。处理方法：

1. 明暗切换和检查模式在调用 `document.startViewTransition(...)` **之前**，给 `<html>` 加一个 class（比如 `is-theme-transition`、`is-inspect-transition`）；动画结束（`transition.finished`）后去掉
2. 把上面那些 `::view-transition-*(root)` 规则改成只在对应 class 存在时生效：`html.is-theme-transition::view-transition-old(root) { … }`
3. 改完后**分别测试**：明暗切换动画和原来一样；检查模式切换动画和原来一样；页面跳转有新的过渡

**第二步：开启跨页过渡**（写在 `zzzzzzzz-d-motion.css`）：

```css
@view-transition { navigation: auto; }

::view-transition-group(*) {
  animation-duration: var(--x-dur-3);
  animation-timing-function: var(--x-ease);
}
::view-transition-old(root),
::view-transition-new(root) { animation-duration: 250ms; }

.header { view-transition-name: site-header; }  /* 导航栏跨页不闪 */

@media (prefers-reduced-motion: reduce) {
  @view-transition { navigation: none; }
}
```

**第三步：给元素起名字**

用文章网址算出一个短名字，在 Hugo 模板里这样写：

```go-html-template
{{- $vt := printf "p-%s" (substr (md5 .RelPermalink) 0 10) -}}
```

然后：

| 页面 | 元素 | 名字 |
|---|---|---|
| 首页「最近更新」每一行 | 行容器 | `{{ $vt }}-card` |
| 首页「最近更新」每一行 | 标题 | `{{ $vt }}-title` |
| 首页「推荐连载」格 | 整个格子 | 第 01 章的 `$vt` 加 `-card` |
| 首页「推荐连载」格 | 「从零构建 Coding Agent」标题 | 第 01 章的 `$vt` 加 `-title` |
| 文章列表、分类页、归档页每一条 | 标题 | `{{ $vt }}-title` |
| 文章页 | 正文外面那个大格子 | `{{ $vt }}-card` |
| 文章页 | h1 标题 | `{{ $vt }}-title` |

写法：`style="view-transition-name: {{ $vt }}-title"`。

**⚠️ 同一个页面里，一个名字只能出现一次**。出现两次的话，浏览器会**放弃整个过渡**。所以：

- 首页上如果第 01 章同时出现在「最近更新」和「推荐连载」里，只给「推荐连载」那个起名字。在模板里用一个 `$used` 列表记录已经用过的名字，用过就跳过
- 专题格子链接的是分类页，不是文章，不起名字

**效果验收**：在 Chrome 里点首页「最近更新」的某一行，那一行的背景块会平滑放大成文章页的正文大格子，标题从行里飞到 h1 的位置，导航栏不动不闪，整个过程不超过半秒。按浏览器后退键，会反向收回去。

### 5.2 首页进场

**只在每次打开浏览器后第一次进首页时播放**。从文章页返回首页时不播（否则会和跨页过渡打架）。

1. 在 `extend_head.html` 里加一段放在页面最前面的小脚本，只在首页输出（`{{ if .IsHome }}`）：

```html
<script>
(function(){try{
  if(!sessionStorage.getItem('x-entered')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.documentElement.dataset.entrance='on';
    sessionStorage.setItem('x-entered','1');
  }
}catch(_){}})();
</script>
```

2. 每个格子在模板里带上序号：`style="--i: 0"`、`style="--i: 1"`……按桌面顺序编号

3. CSS：

```css
@keyframes x-rise { from { transform: translateY(10px); opacity: .001; } }
[data-entrance="on"] .x-tile {
  animation: x-rise var(--x-dur-3) var(--x-ease) both;
  animation-delay: calc(var(--i, 0) * 40ms);
}
```

**格子在 JS 不运行时必须是正常可见的**，动画只在 `data-entrance="on"` 存在时才有。整个进场在大约 0.8 秒内结束。

### 5.3 鼠标跟随光 + 轻微倾斜

新建 `assets/js/tile-spotlight.js`，在 `extend_footer.html` 里只在首页加载（和现有脚本一样用 `minify | fingerprint`、`defer`）。

- 只在「有精确指针、并且没开减少动态效果」时启用：`matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches`。手机触屏上完全不启用
- 监听格子的 `pointermove`，用 `requestAnimationFrame` 节流，把鼠标在格子里的位置写进 CSS 变量 `--mx`、`--my`（单位 px），同时算出倾斜角写进 `--rx`、`--ry`，**最大 ±2°**
- `pointerleave` 时把倾斜角归零（CSS 过渡 `--x-dur-2` 回正）

CSS：

```css
.x-tile { position: relative; transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); }
.x-tile::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--x-accent) 10%, transparent), transparent 70%);
  opacity: 0; transition: opacity var(--x-dur-1) var(--x-ease);
}
.x-tile:hover::before { opacity: 1; }
```

在猫蓝的「推荐连载」格里，光的颜色改成 `rgba(255,255,255,.14)`。

注意：3.5 节里悬停时的 `translateY(-2px)` 要和这里的 `rotate` 合在同一个 `transform` 里写，不要互相覆盖。

### 5.4 微交互（全站）

| 元素 | 效果 |
|---|---|
| 文字链接 | 下划线从左往右长出来：`background-image: linear-gradient(currentColor, currentColor); background-size: 0% 1px; background-position: 0 100%; background-repeat: no-repeat;`，悬停时 `background-size: 100% 1px`，过渡 `--x-dur-2` |
| 按钮、胶囊按钮 | 按下时 `transform: scale(.98)`，过渡 `--x-dur-1` |
| 带 `→` 的链接 | 箭头单独包在 `<span class="x-arrow">` 里，悬停时 `translateX(2px)` |
| 文章代码块的复制按钮 | 点击后图标变成对勾，1.5 秒后变回。如果 `reading-enhancements.js` 已有「已复制」状态，只改样式 |
| 键盘焦点 | 所有可聚焦元素统一：`outline: 2px solid var(--x-focus); outline-offset: 3px; border-radius: 6px` |

这些全部放在 `@media (prefers-reduced-motion: no-preference)` 里面。开了减少动态效果的人看到的是直接变化，没有过渡。

---

## 6. 文章页、列表页和其他页面

### 6.1 文章页（`layouts/_default/single.html`）

- 正文区放进一个大格子：底色 `--x-surface`，圆角 24px，阴影 `--x-shadow-1`，内边距 40px（手机上 20px）。这个格子带 5.1 节的 `-card` 名字
- h1 用快乐体，`clamp(28px, 4vw, 44px)`，带 `-title` 名字
- 右侧目录（现有的 `article-toc.css`）也放进一个小格子：圆角 20px，`position: sticky`，`top` 留出导航栏高度
- **系列导航**（`layouts/partials/reading/series-nav.html`，九章系列的文章才有）：改成文章头部下方的一条猫蓝色横条，显示「从零构建 Coding Agent · 第 01 / 09 章」+ 九段进度条（当前章及之前的段用 `--x-on-accent`，之后的用半透明）+ 上一章 / 下一章链接。**改现有组件的样式，不要新做一个重复的**
- 文章正文的 h2–h4 用正文字体，不用快乐体
- 正文宽度保持现有阅读宽度，不要变宽

### 6.2 文章列表、分类、标签、归档页

- 现有的列表结构保留，整个列表放进一个大格子；每一条之间用 `--x-line` 分隔
- 每条悬停时背景变成 `--x-surface-2`
- 页面 h1 用快乐体
- 每条标题带 5.1 节的 `-title` 名字
- #66 做的分类浏览器（`zzzzzzz-taxonomy-explorer.css`）只换成新的颜色变量和圆角，不改结构

### 6.3 其他页面（关于、项目、友链、搜索、404）

- **只换颜色、圆角、阴影**，不改结构
- 逐页打开检查：浅色、深色各看一遍，没有看不清的文字，没有白底白字、黑底黑字

---

## 7. 小猫（oneko）

### 7.1 用什么

参考站用的是开源库 **oneko**（MIT 许可，<https://github.com/0xdhrv/oneko>），经典像素猫皮肤 `classic`。参考站在运行时从 `oneko.dhrv.pw` 动态加载脚本。**我们不这样做**，而是从 npm 安装、和网站一起打包。原因：不依赖别人的服务器，版本固定，那个服务器挂了我们的猫也不会消失。

```bash
npm install oneko@0.6.1 --save-exact
```

放在 `dependencies` 里。CI 构建前会跑 `npm ci`，Hugo 打包时能找到它。

### 7.2 打包

新建 `assets/js/oneko-init.js`：

```js
import { createOneko } from 'oneko/vanilla';
// 选项见 7.3
```

在 `extend_footer.html`（全站）里用 Hugo 自带的打包功能输出：

```go-html-template
{{- $cat := resources.Get "js/oneko-init.js" | js.Build (dict "targetPath" "assets/js/oneko.js" "format" "esm" "minify" true) | fingerprint -}}
<script type="module" src="{{ $cat.RelPermalink }}" integrity="{{ $cat.Data.Integrity }}"></script>
```

打包后要检查：

- 打包出来的 JS 里**不能出现** `oneko.dhrv.pw`（`grep` 一下）。如果出现了，说明库在运行时还会去那个网站加载皮肤，要查它的文档和类型文件，找到关闭的办法，或者改用只含经典皮肤的入口
- 在浏览器开发者工具的「网络」面板里确认：没有任何请求发到 `oneko.dhrv.pw`，也没有 404
- 在 `README.md` 末尾加一个「第三方组件」小节，写明 oneko 的名字、MIT 许可和仓库地址

### 7.3 选项

参考站用的选项如下，照抄：

```js
{
  skin: 'classic',
  meow: false,
  laserPointer: false,
  seasonal: true,          // 节日戴帽子
  persistPosition: true,   // 换页后猫留在原来的位置
  bubbleEnabled: true,     // 偶尔冒话泡
  followCursor: true,
  sleepEnabled: true,
  reducedMotion: 'hide',   // 开了减少动态效果就隐藏
}
```

另外加上这三个，让猫和便当格互动：

- `perchOnHover`：鼠标停在格子上时，猫跑过去趴在格子边上
- `napWhileTyping`：在搜索框打字时猫睡觉
- `followFocus`：用键盘 Tab 浏览时猫跟着焦点走

**⚠️ 选项名一个字都不要猜。** 先打开 `node_modules/oneko/dist/types/packages/oneko/src/vanilla.d.ts` 和 `node_modules/oneko/README.md`，逐个核对上面每个选项名是否存在、类型对不对。不存在的选项删掉，并在汇报里列出来。

### 7.4 和页面配合

- **页脚开关**：在 `layouts/partials/footer.html` 的 Powered by 那一行后面，加一个按钮 `<button type="button" class="x-cat-toggle" data-oneko-toggle>隐藏小猫</button>`。`data-oneko-toggle` 是库自带的约定，库会记住访客的选择。按钮文字要随状态在「隐藏小猫 / 显示小猫」之间切换，并设置 `aria-pressed`。样式是和页脚文字一样的小号文字按钮，带一条细下划线
- **避开导航栏**：给 `<header class="header">` 加 `data-oneko-zone="avoid"`（参考站这样做，猫不会挡住导航）。以文档为准核对这个属性名
- **趴在格子上**：如果库需要给可停靠的元素加标记（例如 `data-oneko-obstacle`），给首页 `.x-tile` 加上。以文档为准
- **不出现的地方**：终端全屏打开时；`/admin/` 写作后台（它不用这个模板，正常不会出现，验证一下就行）
- **换页**：猫的位置跨页保留（`persistPosition`）。配合 5.1 的跨页过渡，确认换页时猫不会闪一下或出现两只。如果出现两只，参考站的做法是创建前先检查页面上是否已有猫的元素

---

## 8. 悬停预渲染（让页面秒开）

在 `extend_head.html` 里加入（Chrome、Edge 支持，其他浏览器会忽略）：

```html
<script type="speculationrules">
{
  "prerender": [{
    "where": { "and": [
      { "href_matches": "/xvsf/*" },
      { "not": { "href_matches": ["/xvsf/admin/*", "/xvsf/random/*", "/xvsf/index.xml", "/xvsf/*.xml", "/xvsf/search/*"] } },
      { "not": { "selector_matches": "[target=_blank], [download], [rel~=nofollow]" } }
    ]},
    "eagerness": "moderate"
  }]
}
</script>
```

`moderate` 的意思是：鼠标在链接上停留大约 200 毫秒才开始预渲染，不会把整个站都加载一遍。

**⚠️ 必须同时处理访问统计**：预渲染会在后台真正运行页面里的脚本。`footer.html` 第 60 行左右，有一段动态加载不蒜子统计脚本的代码（`busuanzi.pure.mini.js`）。预渲染时它也会运行，导致访客没点进去也被算了一次。修改方法：

```js
function loadBusuanzi(){ /* 原来的加载代码 */ }
if (document.prerendering) {
  document.addEventListener('prerenderingchange', loadBusuanzi, { once: true });
} else {
  loadBusuanzi();
}
```

页面里其他「一打开就会产生副作用」的脚本（如果有的话）也照这个方法处理。

---

## 9. 开发顺序和每步的验收

按顺序做。每一步做完先自己验收，提交一次，写一段汇报（模板见 0.2），然后继续下一步。

### 阶段 0：准备

1. `git fetch`，从 `origin/main` 建 `feat/bento-redesign` 分支
2. `npm ci`
3. 跑一遍第 10 节的全部检查，**记录哪些本来就是失败的**（如果有）。后面只对自己引起的失败负责
4. 截图或记录当前首页、文章页、列表页的样子，作为对比

✅ 验收：分支建好，基线检查结果记录在汇报里。

### 阶段 1：设计变量和全站质感

做第 3 节的全部内容，再加上第 6.3 节（其他页面换色）。

✅ 验收：
- [ ] 浅色、深色、跟随系统三种情况下，所有页面颜色正确（跟随系统时，把操作系统切到深色再看一遍）
- [ ] 导航栏是毛玻璃，滚动时能隐约看到下面的内容
- [ ] 背景有纸纹，凑近才看得出来，不脏
- [ ] 站名 xvsf 是快乐体，正文不是
- [ ] 关于、项目、友链、搜索、404 页面没有看不清的文字

### 阶段 2：首页便当格

做第 4 节的全部内容。

✅ 验收：
- [ ] 宽度 1440、1024、768、390 各看一遍，排列符合 4.1 节
- [ ] 390 宽度下没有横向滚动条
- [ ] 每个格子的数据都是真的（逐个和 `data/home.yaml`、`data/reading_series.json`、真实分类数对照）
- [ ] 九章方块悬停或键盘聚焦时，预览行切换章节标题
- [ ] 专题格子整格可以点，键盘 Tab 到格子时有焦点框
- [ ] 终端格子能打开终端
- [ ] 关闭 JavaScript 后首页完整可读
- [ ] 检查模式（按 `` ` ``）在首页能切换，符合 4.6 节
- [ ] 4.5 节的旧文件已确认后删除，或者在汇报里说明保留原因

### 阶段 3：文章页和列表页

做第 6.1、6.2 节。

✅ 验收：
- [ ] 打开第 01 章《从零理解 AI Agent：主循环、工具系统与执行预算》：正文在大格子里，系列横条显示「第 01 / 09 章」，目录格子吸顶
- [ ] 打开一篇不属于系列的文章：没有系列横条，其他正常
- [ ] 代码块的折叠、复制、就地解释、链接预览、反向引用都还能用
- [ ] 文章列表、分类页、归档页样式统一

### 阶段 4：进场、跟随光、微交互

做第 5.2、5.3、5.4 节。

✅ 验收：
- [ ] 新开一个浏览器窗口进首页，格子依次上浮；刷新首页不再播放（同一个会话里）
- [ ] 鼠标在格子上移动有淡光跟随，倾斜很轻微，不晕
- [ ] 手机上（或开发者工具模拟触屏）没有跟随光和倾斜
- [ ] 打开系统的「减少动态效果」后，以上动效全部消失

### 阶段 5：跨页过渡和悬停预渲染

做第 5.1、8 节。**先做 5.1 的「第一步」**。

✅ 验收：
- [ ] Chrome 里点「最近更新」的一行，有格子展开成文章的效果；后退时反向收回
- [ ] 文章列表点标题，标题飞到文章 h1 的位置
- [ ] 明暗切换动画和原来完全一样
- [ ] 检查模式切换动画和原来完全一样
- [ ] Firefox 里点击就是普通跳转，没有报错
- [ ] 开发者工具 Application → Speculative loads 里能看到悬停链接被预渲染
- [ ] 预渲染但没点进去的页面，不蒜子统计脚本没有被请求（在网络面板里确认）

### 阶段 6：小猫

做第 7 节。

✅ 验收：
- [ ] 猫追鼠标、停下坐着、一会儿睡觉、偶尔冒话泡
- [ ] 鼠标停在首页格子上，猫过去趴着（如果库支持）
- [ ] 在搜索框打字时猫睡觉（如果库支持）
- [ ] 页脚「隐藏小猫」能用，刷新后还记得
- [ ] 换页后猫在原位置，没有出现两只
- [ ] 网络面板里没有请求发到 `oneko.dhrv.pw`
- [ ] 打开减少动态效果后猫不出现
- [ ] 7.3 节的每个选项都已和类型文件核对，汇报里列出删掉的选项（如果有）

### 阶段 7：更新文档，完整验证

1. 更新 `DESIGN.md`：把颜色、字体、圆角、阴影、动效变量改成第 3 节的值，组件部分改成便当格的格子类型。保留文件开头 YAML 的结构
2. 更新 `.impeccable/design.json`，和 `DESIGN.md` 保持一致
3. 更新 `PRODUCT.md`：把描述 #66 首页的段落（「首页为居中单列……」等）改成便当格首页的描述，加上小猫、跨页过渡、悬停预渲染
4. 跑第 10 节的全部检查
5. 按第 11 节的清单手动走一遍

✅ 验收：第 10 节全部通过（或者只剩阶段 0 记录过的原有失败）；第 11 节逐条勾完。

---

## 10. 检查命令

在仓库根目录运行（这和 CI 跑的一样）：

```bash
npm ci
npm run frontmatter:check
npm run experience:test
npm run terminal:test
npm run pages:test
npm run workbench:test
node scripts/build-site.mjs --minify --panicOnWarning --cleanDestinationDir --destination .ci-site/xvsf
npm run terminal:validate
npm run search:index
npm run validate:html
```

本地预览：`hugo server`，然后打开 <http://localhost:1313/xvsf/>。

如果某个测试因为首页结构变了而失败（例如测试里写死了 #66 首页的 class 名），**先确认是测试过时了，而不是功能坏了**，再更新测试，并在汇报里说明改了哪个测试、为什么改。不要为了让测试通过而删掉测试。

---

## 11. 最后的手动检查清单

| 检查项 | 怎么查 |
|---|---|
| 四个宽度 | 1440 / 1024 / 768 / 390，首页、文章页、列表页 |
| 三种主题 | 浅色、深色、跟随系统（操作系统切深色） |
| 键盘 | 只用 Tab 和回车走完首页，每一步都看得见焦点框 |
| 减少动态效果 | 打开后，没有位移、倾斜、跨页过渡，没有猫 |
| 关闭 JavaScript | 首页、文章页内容完整 |
| Firefox | 页面正常，跳转正常 |
| Safari（如果有条件） | 毛玻璃、跨页过渡正常 |
| 控制台 | 首页、文章页、列表页的浏览器控制台没有报错 |
| 性能 | Chrome Lighthouse 跑首页，Performance 分数不低于改版前（阶段 0 记录的） |
| 数据真实 | 首页每个数字、标题、头像都能在仓库数据里找到出处 |

---

## 12. 常见的坑

1. **CSS 被覆盖**：新样式不生效时，先看是不是被文件名排在更后面的 CSS 覆盖了，或者是选择器优先级不够。用开发者工具看哪条规则赢了。**不要到处加 `!important`**
2. **深色模式只写了一半**：见 3.2 节，三处都要写
3. **跨页过渡没反应**：90% 是 5.1 节「第一步」没做，或者同一个页面里有重名元素
4. **格子一开始看不见**：不要给格子默认设 `opacity: 0` 再等 JS 显示。默认必须可见
5. **快乐体用在小字上**：小于 20px 不用
6. **Hugo 版本**：CI 是 0.162.0。本地能跑但 CI 报错的话，先查是不是用了新版本才有的功能
7. **Windows 路径**：模板里取文件路径要用 `replace .Path "\\" "/"`，现有代码已经这样做了，照着写
8. **猫的选项名**：以 `node_modules/oneko` 里的类型文件为准，不要凭印象写
9. **不要扩大范围**：计划之外的「顺便改进」一律不做。想到了好点子，写进汇报的「需要你决定」
