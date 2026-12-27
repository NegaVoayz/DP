# 软件设计开卷资料集模块

本模块将 2026 年软件设计课程资料整理为按专题和考点编排的纸面打印母版。封面、总索引、题型索引和关键词索引提供纸面页码。

## 职责

- 维护考点页的统一结构与稳定编号。
- 记录今年官方范围、同学资料和去年补充资料的来源差异。
- 生成带封面速查、分区页眉和页码索引的 PDF。

## 源文件组织

- `print/main.tex`：打印母版入口。
- `print/preamble.tex`：版式、页眉、答题盒和索引命令。
- `index/`：总索引、考纲映射、题型索引、关键词索引、来源冲突。
- `topics/`：原子考点页。
- `cases/`：物业报修基准模型、操作契约、场景验证和审图练习。
- `appendix/`：通用模板、UML、非核心模式和旧资料迁移。

## 构建

在 `print/` 目录运行 XeLaTeX，直到交叉引用稳定：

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

脚本检查主文件引用的输入、重复标签、部分交叉引用及考点标记。打印前另核对索引页码和图表排版。最终打印文件为 `print/main.pdf`，版式按黑白打印设计。

## 契约与不变量

- 2026《考试内容》是范围与分值的最高准据。
- 今年课件决定概念与图示；今年 Lab 决定领域模型案例。
- 去年资料只能补模板，必须标年份，不能覆盖今年定义。
- 每个核心考点有且只有一个稳定 label；索引不手工维护页码。
- 印刷页码由交叉引用生成。专题区块单独起页，区内通过标题和索引定位。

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

