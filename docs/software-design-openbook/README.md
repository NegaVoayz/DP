# 软件设计开卷资料集模块

本模块把 2026 年软件设计课程资料整理为按原子考点拆分的纸面打印母版。每个考点独立起页，前置总索引、题型索引和关键词索引只负责定位，不重复正文。

## 职责

- 维护考点页的统一结构与稳定编号。
- 记录今年官方范围、同学资料和去年补充资料的来源差异。
- 生成可打印、可叠放检索的 PDF。

## 源文件组织

- `print/main.tex`：打印母版入口。
- `print/preamble.tex`：版式、页眉、答题盒和索引命令。
- `index/`：总索引、考纲映射、题型索引、关键词索引、来源冲突。
- `topics/`：原子考点页。
- `cases/`：物业报修主案例。
- `appendix/`：通用模板、UML、非核心模式和旧资料迁移。

## 构建

在 `print/` 目录运行两次 XeLaTeX，以解析交叉引用：

```powershell
xelatex -interaction=nonstopmode -halt-on-error main.tex
xelatex -interaction=nonstopmode -halt-on-error main.tex
xelatex -interaction=nonstopmode -halt-on-error main.tex
```

## 校验

在仓库根目录运行：

```powershell
node docs/software-design-openbook/tools/validate.mjs
```

校验输入文件、稳定 label、交叉链接、文件行数和代码行宽。最终打印文件为 `print/main.pdf`，版式按黑白打印设计。
## 契约与不变量

- 2026《考试内容》是范围与分值的最高准据。
- 今年课件决定概念与图示；今年 Lab 决定领域模型案例。
- 去年资料只能补模板，必须标年份，不能覆盖今年定义。
- 每个核心考点有且只有一个稳定 label；索引不手工维护页码。
- 考点页独立起页，便于纸面叠放后按编号或自标页码定位。

```mermaid
flowchart LR
    E[2026 考试说明] --> I[索引与来源裁决]
    C[2026 课件] --> T[原子考点页]
    L[2026 物业报修 Lab] --> K[案例页]
    M[2026 同学资料] --> T
    O[2025 旧资料] --> A[附录]
    I --> P[打印母版]
    T --> P
    K --> P
    A --> P
    P --> PDF[PDF]
```

