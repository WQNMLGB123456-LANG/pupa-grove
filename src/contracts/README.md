# 幼虫市集与收藏委托

维护幼体买卖、委托匹配、交付条件和回报。

## 维护文件

 - [contracts.css](./contracts.css)
 - [contracts.js](./contracts.js)
 - [orders.js](./orders.js)

## 关联功能

[设备与工坊](../../src/workshop/) · [赛季与赛事事件](../../src/league/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs contracts
```

生成的独立分包在 `dist/packages/contracts.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/contracts.zip)
