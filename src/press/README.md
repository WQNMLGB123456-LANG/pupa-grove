# 角力 · 爆发连打

管理首击计时、多指输入、连打蓄力和额外推进。

## 维护文件

 - [press11.css](./press11.css)
 - [press11.js](./press11.js)

## 关联功能

[小游戏调度与训练](../../src/trials/) · [相扑对局与结算](../../src/arena/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs press
```

生成的独立分包在 `dist/packages/press.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/press.zip)
