---
name: xvsf · 她和她的猫
description: 猫蓝连载、柔粉作者格与纸纹背景组成的中文技术手记。
colors:
  accent: "#366593"
  on-accent: "#ffffff"
  accent-soft: "#e6eef7"
  pink: "#f1dce6"
  pink-ink: "#8c3f66"
  bg: "#f3f6fb"
  surface: "#ffffff"
  surface-2: "#f6f8fc"
  text: "#1b2330"
  text-2: "#5b6677"
  line: "rgba(27,35,48,.08)"
  focus: "#366593"
  accent-dark: "#93bbe8"
  on-accent-dark: "#0f213a"
  accent-soft-dark: "#1f2b3b"
  pink-dark: "#3d2d39"
  pink-ink-dark: "#f2bfd6"
  bg-dark: "#12161d"
  surface-dark: "#1a2029"
  surface-2-dark: "#151a22"
  text-dark: "#e6eaf0"
  text-2-dark: "#98a3b4"
  line-dark: "rgba(255,255,255,.07)"
  focus-dark: "#93bbe8"
typography:
  display:
    fontFamily: "'ZCOOL KuaiLe', 'Noto Sans SC', system-ui, sans-serif"
    fontSize: "clamp(30px, 3.6vw, 48px)"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: ".02em"
  headline:
    fontFamily: "'ZCOOL KuaiLe', 'Noto Sans SC', system-ui, sans-serif"
    fontSize: "clamp(28px, 4vw, 44px)"
    fontWeight: 400
    lineHeight: 1.28
    letterSpacing: ".02em"
  title:
    fontFamily: "'ZCOOL KuaiLe', 'Noto Sans SC', system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: ".02em"
  body:
    fontFamily: "'Inter', 'Noto Sans SC', system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "1rem"
    lineHeight: 1.9
  label:
    fontFamily: "'Inter', 'Noto Sans SC', system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "12px"
    letterSpacing: ".06em"
  code:
    fontFamily: "'JetBrains Mono', 'Fira Code', Menlo, Consolas, monospace"
rounded:
  tile: "22px"
  inner: "14px"
  chip: "999px"
  article: "24px"
  toc: "20px"
  circle: "50%"
spacing:
  gap: "16px"
  pad: "24px"
  gap-mobile: "12px"
  pad-mobile: "20px"
  article-pad: "40px"
components:
  tile-author:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.pink-ink}"
    rounded: "{rounded.tile}"
    padding: "{spacing.pad}"
  tile-featured:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.tile}"
    padding: "{spacing.pad}"
  tile-spotlight:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.tile}"
    padding: "{spacing.pad}"
  tile-recent:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.tile}"
    padding: "{spacing.pad}"
  tile-categories:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.tile}"
    padding: "{spacing.pad}"
  tile-mini:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.tile}"
    padding: "{spacing.pad}"
  tile-link:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.tile}"
    padding: "{spacing.pad}"
  start-link:
    backgroundColor: "{colors.on-accent}"
    textColor: "{colors.accent}"
    rounded: "{rounded.chip}"
    padding: "8px 16px"
  category-chip:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
    rounded: "{rounded.chip}"
    padding: "3px 9px"
  search-input:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    rounded: "{rounded.inner}"
    padding: "0 16px"
  navigation-main:
    textColor: "{colors.text}"
---

# xvsf · 她和她的猫

## Overview

**她和她的猫**

猫蓝连载和柔粉作者格是首页最先读到的两块内容。作者自己的圆头像、纸张底纹和经典像素猫，给安全研究与网络实验手记留下个人印记。进入文章后，正文和目录各占一张安静的纸面。

- 首页用格子的大小和排列标出阅读顺序。
- 标题带手写感，中文长段落、代码和日期各有适合的字形。

## Colors

**首页主色**　大面积猫蓝留给推荐连载，粉底标识作者。其余首页入口用内容底色，蓝色用于链接、标签和数量条。

浅色主题在灰蓝纸面上放白色格子，深色主题改用深灰蓝纸面。两套主题分别指定蓝底字色和粉底字色。次文字承载日期与摘要，细线分开相邻条目。跟随系统的深色状态与手动深色共用同一组色值。

## Typography

**标题字号**　站酷快乐体只用于 20px 及以上的标题与大数字，字重为 400。

- 站名为 25px，作者格标题为 32px，专题篇数为 36px。连载标题随视窗在 30–48px 之间变化。普通格子标题为 24px，专题和小入口标题为 20px。快乐体字距为 0.02em。
- 文章标题为 28–44px。正文与文内小标题沿用 Inter、Noto Sans SC 和系统回退字体，常规正文为 1rem、1.9 倍行高。正文段落优化换行，标题平衡断行。
- 日期、章节编号和代码使用 JetBrains Mono 与 Fira Code 回退，日期使用等宽数字。推荐说明和更新时间标签为 12px，字距为 0.06em。

## Layout

首页网格最宽 1180px。自 1024px 起采用六列，首行作者格占两列、推荐连载占四列，三个专题各占两列。最近更新占四列，右侧放分类与小入口。末行项目和友链各占三列。

721–1023px 采用四列，作者、连载与最近更新各占整行。720px 及以下改为两列，作者、连载之后紧接最近更新，随后是专题和分类。手气不错与终端并排，其余格子占满行宽。格间距从 16px 收至 12px，内边距从 24px 收至 20px。

文章正文最宽 900px，外层阅读面另留 40px 内边距，手机为 20px。有目录的文章在 1280px 及以上使用 260px 右栏，目录与导航之间留出 16px 并随滚动吸顶。更窄时从目录按钮打开侧栏或底部面板。

## Elevation & Depth

纸纹平铺在页面底层。格子上沿有一道内高光，底部叠加柔和阴影。静止时使用 `--x-shadow-1`，允许悬停和动效时切换到 `--x-shadow-2` 并上移 2px。深色主题在阴影外加入细轮廓，悬停时轮廓带猫蓝。

| 令牌 | 浅色 | 深色 |
| --- | --- | --- |
| `--x-shadow-1` | `0 1px 1px rgba(20,30,50,.04), 0 2px 4px rgba(20,30,50,.04), 0 8px 24px -8px rgba(20,30,50,.10)` | `0 0 0 1px rgba(255,255,255,.06), 0 8px 24px -8px rgba(0,0,0,.5)` |
| `--x-shadow-2` | `0 1px 1px rgba(20,30,50,.04), 0 6px 12px rgba(20,30,50,.06), 0 20px 44px -12px rgba(20,30,50,.18)` | `0 0 0 1px rgba(147,187,232,.22), 0 20px 44px -12px rgba(0,0,0,.6)` |
| `--x-highlight` | `inset 0 1px 0 rgba(255,255,255,.75)` | `inset 0 1px 0 rgba(255,255,255,.05)` |

吸顶导航将页面底色混入 72%，增加 1.6 倍饱和度与 14px 背景模糊。浏览器缺少模糊支持或读者偏好减少透明时，导航使用不透明底色。

## Shapes

首页格子用 22px 圆角，内部代码块、搜索框和最近更新行用 14px。阅读面用 24px，目录面板用 20px。胶囊标签和起读按钮用 999px。作者与友链头像裁成正圆，友链小头像以内容面的颜色描边。

## Components

| 首页格子 | 内容与交互 |
| --- | --- |
| 作者 | 柔粉底配粉墨文字，展示原头像、「她和她的猫」、简介、GitHub 和 RSS。加载时头像旋转一圈，点击进入关于页。 |
| 推荐连载 | 猫蓝底分四个阶段列出九章。指针移入或键盘聚焦时，下方预览显示该章完整标题与日期。每章可直接打开，起读按钮指向第一章。手机上九章排成三列。 |
| 三个专题 | 白色内容面展示分类、篇数、最近发文日期、摘要及最多三篇文章标题。专题标题链接覆盖整格。深色模式使用深色内容面。 |
| 最近更新 | 最多五篇，以发文日期倒序选择不同主分类。每行显示日期、标题、分类，整行可进入文章。底部提供阅读分类入口。 |
| 分类 | 列出篇数最多的七个分类，以文字、等宽计数和相对篇数条并排对照，末尾可进入全部分类。 |
| 小入口 | 手气不错直接打开随机文章入口，终端按钮启动站内终端。终端不可用时，随机入口占据两个小格的位置。 |
| 项目与友链 | 项目格通向置顶仓库与贡献日历。友链格显示最多六个启用中的好友头像，标题链接进入友链页。 |

推荐、专题与阅读入口由 `data/home.yaml` 配置，章节顺序与阶段取自 `data/reading_series.json`。文章内的蓝色连载导航显示当前进度以及相邻章节。写作区另见 `workbench/DESIGN.md`。

**导航与输入**　站名旁是主题和搜索，主导航依次提供文章、分类、归档、项目、友链、关于、手气不错，末端放检查模式与终端。当前页有下划线。搜索框聚焦后加深边线。可交互元素的通用键盘焦点为 2px 轮廓，向外偏移 3px，蓝底格使用蓝底文字色。

**动效**　共用缓动 `--x-ease` 的值为 `cubic-bezier(.22, 1, .36, 1)`。快速反馈用 `--x-dur-1`（150ms），位移、阴影与下划线用 `--x-dur-2`（280ms），首页进场与跨页元素过渡用 `--x-dur-3`（450ms）。首页每次会话首次进入时，格子从下方 10px 依次上浮，相邻格延后 40ms。精细指针悬停时，格面跟随指针出现局部亮光与轻微倾斜。

支持原生跨页过渡的浏览器会把所选更新行或列表标题接到文章页。符合条件的站内链接采用 `moderate` 悬停预渲染，统计在页面正式进入后启动。系统要求减少动态效果时，格子与跨页动效停用，普通链接仍可直接访问。

**像素猫**　随站点打包的经典 oneko 跟随指针与键盘焦点，在格子上歇脚。页脚开关记住显示偏好。在全屏终端里，像素猫与字符猫共用左侧位置和气泡。作者写作区和减少动态效果状态隐藏像素猫。

## Do's and Don'ts

### 推荐

- 给每一章保留可直接打开的链接，让键盘焦点与悬停看到相同的标题和日期。
- 展示实际文章、分类计数和启用的友链头像，缺少内容时显示相应空状态。

### 避免

- 避免把首页的宽网格或格子倾斜效果带进文章正文。
- 避免在读者开启减少动态效果时播放进场动画、跨页动效或像素猫动画。
