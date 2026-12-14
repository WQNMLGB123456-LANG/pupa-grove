# 战斗特性触发

维护额外战斗加成、触发条件和位移效果。基础判定在对局模块中。

## 维护文件

 - [abilities.js](./abilities.js)

## 关联功能

[特性与融合](../../src/traits/) · [相扑对局与结算](../../src/arena/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs abilities
```

生成的独立分包在 `dist/packages/abilities.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/abilities.zip)
