# 拍卖行

维护竞买人、挂牌、竞价、每周特邀个体和结算。

## 维护文件

 - [auction10.css](./auction10.css)
 - [auction10.js](./auction10.js)

## 关联功能

[个体出售](../../src/selling/) · [饲育架整理](../../src/rack/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs auction
```

生成的独立分包在 `dist/packages/auction.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/auction.zip)
