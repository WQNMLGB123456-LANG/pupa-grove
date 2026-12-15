# 饲育架整理

处理多选、备用架收放、换位和批量处置。测试受保护个体及取消确认。

## 维护文件

 - [rackOffice.css](./rackOffice.css)
 - [rackOffice.js](./rackOffice.js)

## 关联功能

[饲育房扩建与分页](../../src/rooms/) · [个体出售](../../src/selling/) · [拍卖行](../../src/auction/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs rack
```

生成的独立分包在 `dist/packages/rack.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/rack.zip)
