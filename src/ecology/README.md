# 生态饲育箱

选择观察地点、切换个体、跟踪行动和收集生态记录。

## 维护文件

 - [ecology.css](./ecology.css)
 - [ecology.js](./ecology.js)

## 关联功能

[栖地与行动路线](../../src/terrain/) · [生态箱光影](../../src/biotope/) · [熟悉与互动记忆](../../src/bond/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs ecology
```

生成的独立分包在 `dist/packages/ecology.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/ecology.zip)
