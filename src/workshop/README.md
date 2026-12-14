# 设备与工坊

维护设备购买、升级与管理入口。

## 维护文件

 - [workshop.css](./workshop.css)
 - [workshop.js](./workshop.js)

## 关联功能

[幼虫市集与收藏委托](../../src/contracts/) · [饲育房扩建与分页](../../src/rooms/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs workshop
```

生成的独立分包在 `dist/packages/workshop.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/workshop.zip)
