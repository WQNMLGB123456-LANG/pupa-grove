# 个体出售

管理报价、出售和回收。批量操作在饲育架模块。

## 维护文件

 - [selling.js](./selling.js)

## 关联功能

[饲育架整理](../../src/rack/) · [个体与世界状态](../../src/engine/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs selling
```

生成的独立分包在 `dist/packages/selling.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/selling.zip)
