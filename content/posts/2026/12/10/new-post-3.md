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

对照源码和渲染结果，查看 CommonMark、GFM 和本站支持的 HTML 写法。文末也列了几种常见扩展的源码。

## 标题

```markdown
# 一级标题
## 二级标题 ##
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

## 二级标题 ##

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

***

___
```

普通换行的第一行，
第二行仍属于同一段。

行末有两个空格。  
这一行从下一行开始。

行末有一个反斜杠。\
这一行也从下一行开始。

---

***

___

## 强调与删除线

```markdown
*斜体*、_斜体_、**粗体**、__粗体__、***粗斜体***、~~删除线~~、~删除线~。
```

*斜体*、_斜体_、**粗体**、__粗体__、***粗斜体***、~~删除线~~、~删除线~。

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

+ 加号列表

* 星号列表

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

+ 加号列表

* 星号列表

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

~~~text
波浪线围栏也能围住代码。
~~~

    缩进四个空格也能创建代码块。
````

`console.log("Markdown")` 和 `` `代码里的反引号` ``。

```ts
const title: string = "Markdown 语法预览";
console.log(title);
```

~~~text
波浪线围栏也能围住代码。
~~~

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

- [内联链接](https://commonmark.org/ "CommonMark 官网")
- [页内链接](#表格)
- [完整引用][commonmark]、[CommonMark][]、[CommonMark]
- <https://example.com>、<markdown@example.com>
- https://example.com
- www.example.com
- markdown@example.com

[commonmark]: https://commonmark.org/ "CommonMark 官网"

## 图片

第二张图用引用式图片语法，点它可以返回首页。

```markdown
![站点图标](/favicon.ico "站点图标")

[![站点图标][site-icon]](/ "返回首页")

[site-icon]: /favicon.ico "站点图标"
```

![站点图标](/favicon.ico "站点图标")

[![站点图标][site-icon]](/ "返回首页")

[site-icon]: /favicon.ico "站点图标"

## 表格

冒号控制列的对齐方向。单元格里的 `\|` 会显示成竖线。

```markdown
| 默认对齐 | 左对齐 | 居中 | 右对齐 |
| --- | :--- | :---: | ---: |
| 文本 | **粗体** | `a\|b` | 42 |
| 链接 | [回到标题](#标题) | ~~删除~~ | 7 |
```

| 默认对齐 | 左对齐 | 居中 | 右对齐 |
| --- | :--- | :---: | ---: |
| 文本 | **粗体** | `a\|b` | 42 |
| 链接 | [回到标题](#标题) | ~~删除~~ | 7 |

## 脚注

```markdown
正文可以引用脚注[^origin]，也可以再次引用它[^origin]。

[^origin]: 这条补充说明会出现在文末。
```

正文可以引用脚注[^origin]，也可以再次引用它[^origin]。

[^origin]: 这条补充说明会出现在文末。

## 转义、字符实体和智能标点

```markdown
\*保留星号\*、\[保留方括号\]、&amp;、&copy;、&#169;、&#xA9;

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
