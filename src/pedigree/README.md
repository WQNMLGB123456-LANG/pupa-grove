# 血统与返祖

隐性遗传、家族图谱、表现型、配对预测和长期培育。

## 维护文件

 - [pedigree.css](./pedigree.css)
 - [pedigree.js](./pedigree.js)

## 关联功能

[遗传与子代抽取](../../src/genetics/) · [配对与繁育方案](../../src/breeding/) · [成虫结构与关节](../../src/adult/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs pedigree
```

生成的独立分包在 `dist/packages/pedigree.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/pedigree.zip)
