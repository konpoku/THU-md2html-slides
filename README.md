# md2slides

将 Markdown 文件转换为清华紫风格 HTML 演示文稿。

## 快速开始

```bash
# 安装依赖（仅需一次）
npm install

# 转换
node md2slides.js input.md
node md2slides.js input.md output.html
```

生成的 HTML 文件可直接在浏览器中打开，无需服务器。

## 操作方式

| 操作 | 效果 |
|---|---|
| `→` / `↓` / 空格 / 点击右半屏 | 下一页 |
| `←` / `↑` / 点击左半屏 | 上一页 |
| 触摸左滑 / 右滑 | 翻页 |
| 浏览器打印 (⌘P) | 导出 PDF，每张幻灯片独占一页 |

## Markdown 语法约定

### Frontmatter

文件开头可选填写元数据，转换后写入 HTML `<title>` 和 `<meta>` 标签，`author` 还会显示在每张幻灯片左下角：

```markdown
---
title: 演讲标题
author: 作者姓名
---
```

### 幻灯片结构

```markdown
# 封面标题          ← 封面幻灯片（文件最前方，## 之前）
副标题文字          ← 显示为封面副标题

## 普通标题         ← 普通幻灯片
## Q&A 环节        ← Q&A 幻灯片（自动识别，标题含 Q&A 或"问答"）
```

### 文本样式

```markdown
**加粗文字**        → 清华紫高亮
~~划掉文字~~        → 灰色划掉（仅在列表项中生效）
`行内代码`          → 紫色背景标注
```

### 列表

```markdown
- **关键词**：说明文字
- 普通列表项
- ~~这条已过时~~
```

### 警告框

```markdown
> 重要提示内容，带左侧清华紫竖线。
```

### 表格卡片

3 列表格且表头含"类"或"级"时，自动转换为卡片组件：

```markdown
| A 类 | B 类 | C 类 |
|------|------|------|
| A | B | C |
```

### 代码块

````markdown
```python
def hello():
    print("Hello, World!")
```
````

### 图片

```markdown
![说明文字](path/to/image.png)
```

### 右侧图片面板

在幻灯片内容前添加指令，该页所有图片移至右侧面板，图片 alt 文字作为说明标注：

```markdown
<!-- images: right -->

左侧正文内容……

![标注文字](path/to/image.png)
```

## 文件结构

```
.
├── demo.html       ← 由 demo.md 转换生成的 HTML 演示文稿
├── demo.md         ← 演示文稿的 Markdown 源文件
├── md2slides.js    ← 转换脚本
├── package-lock.json
├── package.json
├── qrcode.png      ← 演示文稿中使用的图片资源
└── README.md       ← 本文件
```

## 依赖

- Node.js ≥ 16
- [marked](https://github.com/markedjs/marked) v9（`npm install` 自动安装）
