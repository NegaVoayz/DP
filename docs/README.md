# 项目文档

本仓库文档按模块组织。

| 模块 | 职责 | 入口 |
|---|---|---|
| `software-design-openbook` | 将软件设计课程资料整理为可按考点检索的打印资料集 | [README](software-design-openbook/README.md) |

```mermaid
flowchart LR
    R[reference 课程资料] --> O[software-design-openbook]
    O --> P[打印 PDF]
```
