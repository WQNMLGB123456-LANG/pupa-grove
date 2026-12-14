# 饲育房扩建与分页

管理购买、房号、容量和分页。修改价格时同步检查商店与野采满架入口。

## 维护文件

 - [space11.css](./space11.css)
 - [space11.js](./space11.js)

## 关联功能

[饲育架整理](../../src/rack/) · [虫铺与购买](../../src/shop/) · [稀有挑战与收服](../../src/capture/) · [存档与设置](../../src/saves/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs rooms
```

生成的独立分包在 `dist/packages/rooms.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/rooms.zip)
