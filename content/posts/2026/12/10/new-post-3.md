---
title: new post 3
author: Yuhiri
date: 2026-12-10
authorLink: https://yuhiri.me
category:
description:
keywords:
tags:
cover: https://gcore.jsdelivr.net/gh/yuhiri/cdn@latest/images/wallhaven-72o6ze.webp
draft: false
comment: true
---

<!-- prettier-ignore -->
对照源码和渲染结果，查看 CommonMark、GFM 和本站支持的 HTML 写法。文末也列了几种常见扩展的源码。

## 标题

```markdown
# 一级标题

## 二级标题

### 三级标题

#### 四级标题

##### 五级标题

###### 六级标题

下划线式一级标题
================

下划线式二级标题
----------------
```

# 一级标题

## 二级标题

### 三级标题

#### 四级标题

##### 五级标题

###### 六级标题

下划线式一级标题
================

下划线式二级标题
----------------

## 段落、换行和分隔线

空行分隔段落。行末加两个空格或一个反斜杠，可以在同一段中换行。

```markdown
普通换行的第一行，
第二行仍属于同一段。

行末有两个空格。  
这一行从下一行开始。

行末有一个反斜杠。\
这一行也从下一行开始。

---

---

---
```

普通换行的第一行，
第二行仍属于同一段。

行末有两个空格。
这一行从下一行开始。

行末有一个反斜杠。
这一行也从下一行开始。

---

---

---

## 强调与删除线

```markdown
_斜体_、_斜体_、**粗体**、**粗体**、_**粗斜体**_、~~删除线~~、~删除线~。
```

_斜体_、_斜体_、**粗体**、**粗体**、_**粗斜体**_、~~删除线~~、~删除线~。

## 引用

```markdown
> 第一层引用。
>
> > 第二层引用。
>
> - 引用中的列表项
```

> 第一层引用。
>
> > 第二层引用。
>
> - 引用中的列表项

## 列表

```markdown
- 无序列表
    - 嵌套项

* 加号列表

- 星号列表

3. 从第三项开始
    1. 嵌套的有序项
4. 第四项

1) 右括号编号
2) 下一项

- [x] 已完成
- [ ] 待完成
    - [ ] 子任务
```

- 无序列表
    - 嵌套项

* 加号列表

- 星号列表

3. 从第三项开始
    1. 嵌套的有序项
4. 第四项

1) 右括号编号
2) 下一项

- [x] 已完成
- [ ] 待完成
    - [ ] 子任务

## 行内代码与代码块

````markdown
`console.log("Markdown")` 和 `` `代码里的反引号` ``。

```ts
const title: string = "Markdown 语法预览";
console.log(title);
```

```text
波浪线围栏也能围住代码。
```

    缩进四个空格也能创建代码块。
````

`console.log("Markdown")` 和 `` `代码里的反引号` ``。

```ts
const title: string = "Markdown 语法预览";
console.log(title);
```

```text
波浪线围栏也能围住代码。
```

    缩进四个空格也能创建代码块。

## 链接与自动链接

```markdown
[内联链接](https://commonmark.org/ "CommonMark 官网")
[页内链接](#表格)

[完整引用][commonmark]
[CommonMark][]
[CommonMark]

[commonmark]: https://commonmark.org/ "CommonMark 官网"

<https://example.com>
<markdown@example.com>

https://example.com
www.example.com
markdown@example.com
```

[commonmark]: https://commonmark.org/ "CommonMark 官网"

- [内联链接](https://commonmark.org/ "CommonMark 官网")
- [页内链接](#表格)
- [完整引用][commonmark]、[CommonMark][CommonMark]、[CommonMark][CommonMark]
- [https://example.com](https://example.com)、<markdown@example.com>
- https://example.com
- www.example.com
- markdown@example.com

[commonmark]: https://commonmark.org/

## 图片

第二张图用引用式图片语法，点它可以返回首页。

```markdown
![站点图标](/favicon.ico "站点图标")

[![站点图标][site-icon]](/ "返回首页")

[site-icon]: /favicon.ico "站点图标"
```

![站点图标](/favicon.ico "站点图标")

[![站点图标][site-icon]](/ "返回首页")

[site-icon]: /favicon.ico

## 表格

冒号控制列的对齐方向。单元格里的 `\|` 会显示成竖线。

```markdown
| 默认对齐 | 左对齐            |   居中   | 右对齐 |
| -------- | :---------------- | :------: | -----: |
| 文本     | **粗体**          |  `a\|b`  |     42 |
| 链接     | [回到标题](#标题) | ~~删除~~ |      7 |
```

| 默认对齐 | 左对齐            |   居中   | 右对齐 |
| -------- | :---------------- | :------: | -----: |
| 文本     | **粗体**          |  `a\|b`  |     42 |
| 链接     | [回到标题](#标题) | ~~删除~~ |      7 |

## 脚注

```markdown
正文可以引用脚注[^origin]，也可以再次引用它[^origin]。

[^origin]: 这条补充说明会出现在文末。
```

正文可以引用脚注[^origin]，也可以再次引用它[^origin]。

[^origin]: 这条补充说明会出现在文末。

## 转义、字符实体和智能标点

```markdown
\*保留星号\*、\[保留方括号\]、&、©、©、©

"直引号" -- ... 🌱
```

\*保留星号\*、\[保留方括号\]、&amp;、&copy;、&#169;、&#xA9;

"直引号" -- ... 🌱

## 原生 HTML

```markdown
<kbd>⌘</kbd> + <kbd>S</kbd>、<mark>高亮</mark>、H<sub>2</sub>O、2<sup>10</sup>

<details>
<summary>展开查看</summary>

折叠内容也能用 **Markdown**。

</details>

<!-- 这条注释可以在源码中看到。 -->
```

<kbd>⌘</kbd> + <kbd>S</kbd>、<mark>高亮</mark>、H<sub>2</sub>O、2<sup>10</sup>

<details>
<summary>展开查看</summary>

折叠内容也能用 **Markdown**。

</details>

<!-- 这条注释可以在源码中看到。 -->

## YAML 元数据

Astro 从文件开头的 YAML 读取文章标题、日期和标签。

```yaml
---
title: Markdown 语法预览
date: 2026-12-10
tags:
    - Markdown
---
```

## 常见扩展写法

公式、Mermaid、提示块和以下扩展写法各自需要渲染器支持。这里展示源码。

````markdown
行内公式 $E = mc^2$。

$$
a^2 + b^2 = c^2
$$

```mermaid
flowchart LR
  Source[Markdown 源码] --> Page[页面预览]
```

> [!NOTE]
> GitHub 提示块。

术语
: 定义列表中的解释。

### 自定义标题 {#custom-heading}

==高亮==、H~2~O、2^10^、:smile:、[[Wiki 链接]]
````

行内公式 $E = mc^2$。

$$
a^2 + b^2 = c^2
$$

```mermaid
flowchart LR
  Source[Markdown 源码] --> Page[页面预览]
```

> [!NOTE]
> GitHub 提示块。

术语
: 定义列表中的解释。

### 自定义标题

==高亮==、H~2~O、2^10^、:smile:、[[Wiki 链接]]

## 渲染 ANSI 转义序列

```ansi
[1;4mStandard ANSI colors:[0m
- Dimmed:     [2;30m Black [2;31m Red [2;32m Green [2;33m Yellow [2;34m Blue [2;35m Magenta [2;36m Cyan [2;37m White [0m
- Foreground: [30m Black [31m Red [32m Green [33m Yellow [34m Blue [35m Magenta [36m Cyan [37m White [0m
- Background: [40m Black [41m Red [42m Green [43m Yellow [44m Blue [45m Magenta [46m Cyan [47m White [0m
- Reversed:   [7;30m Black [7;31m Red [7;32m Green [7;33m Yellow [7;34m Blue [7;35m Magenta [7;36m Cyan [7;37m White [0m

[1;4m8-bit colors (showing colors 160-171 as an example):[0m
- Dimmed:     [2;38;5;160m 160 [2;38;5;161m 161 [2;38;5;162m 162 [2;38;5;163m 163 [2;38;5;164m 164 [2;38;5;165m 165 [2;38;5;166m 166 [2;38;5;167m 167 [2;38;5;168m 168 [2;38;5;169m 169 [2;38;5;170m 170 [2;38;5;171m 171 [0m
- Foreground: [38;5;160m 160 [38;5;161m 161 [38;5;162m 162 [38;5;163m 163 [38;5;164m 164 [38;5;165m 165 [38;5;166m 166 [38;5;167m 167 [38;5;168m 168 [38;5;169m 169 [38;5;170m 170 [38;5;171m 171 [0m
- Background: [48;5;160m 160 [48;5;161m 161 [48;5;162m 162 [48;5;163m 163 [48;5;164m 164 [48;5;165m 165 [48;5;166m 166 [48;5;167m 167 [48;5;168m 168 [48;5;169m 169 [48;5;170m 170 [48;5;171m 171 [0m
- Reversed:   [7;38;5;160m 160 [7;38;5;161m 161 [7;38;5;162m 162 [7;38;5;163m 163 [7;38;5;164m 164 [7;38;5;165m 165 [7;38;5;166m 166 [7;38;5;167m 167 [7;38;5;168m 168 [7;38;5;169m 169 [7;38;5;170m 170 [7;38;5;171m 171 [0m

[1;4m24-bit colors (full RGB):[0m
- Dimmed:     [2;38;2;34;139;34m ForestGreen - RGB(34,139,34) [2;38;2;102;51;153m RebeccaPurple - RGB(102,51,153) [0m
- Foreground: [38;2;34;139;34m ForestGreen - RGB(34,139,34) [38;2;102;51;153m RebeccaPurple - RGB(102,51,153) [0m
- Background: [48;2;34;139;34m ForestGreen - RGB(34,139,34) [48;2;102;51;153m RebeccaPurple - RGB(102,51,153) [0m
- Reversed:   [7;38;2;34;139;34m ForestGreen - RGB(34,139,34) [7;38;2;102;51;153m RebeccaPurple - RGB(102,51,153) [0m

[1;4mFont styles:[0m
- Default
- [1mBold[0m
- [2mDimmed[0m
- [3mItalic[0m
- [4mUnderline[0m
- [7mReversed[0m
- [9mStrikethrough[0m
```

## Code editor frames 编辑器代码框

```js title="my-test-file.js"
console.log("Title attribute example");
```

```html
<!-- src/content/index.html -->
<div>File name comment example</div>
```

## Terminal frames 终端机代码框

```bash
echo "This terminal frame has no title"
```

```powershell title="PowerShell terminal example"
Write-Output "This one has a title!"
```

## Overriding frame types 覆盖框架类型

If you want to override the automatic frame type detection for some code blocks, you can add the frame="..." attribute to the opening code fence.

如果您想要为某些代码块覆盖自动框架类型检测，可以在代码围栏的起始处添加 frame="..." 属性。

The supported values for this attribute are code, terminal, none and auto. The default value is auto.

此属性支持的值为 code、terminal、none 和 auto。默认值为 auto。

```sh frame="none"
echo "Look ma, no frame!"
```

```ps frame="code" title="PowerShell Profile.ps1"
# Without overriding, this would be a terminal frame
function Watch-Tail { Get-Content -Tail 20 -Wait $args }
New-Alias tail Watch-Tail
```

---

```js {1, 4, 7-8}
// Line 1 - targeted by line number
// Line 2
// Line 3
// Line 4 - targeted by line number
// Line 5
// Line 6
// Line 7 - targeted by range "7-8"
// Line 8 - targeted by range "7-8"
```

```js title="line-markers.js" del={2} ins={3-4} {6}
function demo() {
  console.log('this line is marked as deleted')
  // This line and the next one are marked as inserted
  console.log('this is the second inserted line')

  return 'this line uses the neutral default marker type'
}
```

```jsx {"1":5} del={"2":7-8} ins={"3":10-12}
// labeled-line-markers.jsx
<button
	role="button"
	{...props}
	value={value}
	className={buttonClassName}
	disabled={disabled}
	active={active}
>
	{children && !active && (typeof children === "string" ? <span>{children}</span> : children)}
</button>
```

<!-- prettier-ignore -->
```jsx {"1. Provide the value prop here:":5-6} del={"2. Remove the disabled and active states:":8-10} ins={"3. Add this to render the children inside the button:":12-15}
// labeled-line-markers.jsx
<button
	role="button"
	{...props}

	value={value}
	className={buttonClassName}

	disabled={disabled}
	active={active}
>
	
	{children && !active && (typeof children === "string" ? <span>{children}</span> : children)}
</button>
```

```diff
+this line will be marked as inserted
-this line will be marked as deleted
this is a regular line
```

```diff
--- a/README.md
+++ b/README.md
@@ -1,3 +1,4 @@
+this is an actual diff file
-all contents will remain unmodified
 no whitespace will be removed either
```

```diff lang="js"
  function thisIsJavaScript() {
    // This entire block gets highlighted as JavaScript,
    // and we can still add diff markers to it!
-   console.log('Old code to be removed')
+   console.log('New and shiny code!')
  }
```

```js "given text"
function demo() {
	// Mark any given text inside lines
	return "Multiple matches of the given text are supported";
}
```

```js wrap
// Example with wrap
function getLongString() {
	return "This is a very long string that will most probably not fit into the available space unless the container is extremely wide";
}
```

```js wrap=false
// Example with wrap=false
function getLongString() {
	return "This is a very long string that will most probably not fit into the available space unless the container is extremely wide";
}
```
