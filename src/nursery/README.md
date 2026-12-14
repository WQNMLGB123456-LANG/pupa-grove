# 同窝培育与成长曲线

维护同窝个体、成长记录、分组和养育策略。

## 维护文件

 - [nursery.css](./nursery.css)
 - [nursery.js](./nursery.js)

## 关联功能

[产房与孵化事件](../../src/hatch/) · [时间流逝与自动巡箱](../../src/clock/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs nursery
```

生成的独立分包在 `dist/packages/nursery.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/nursery.zip)
