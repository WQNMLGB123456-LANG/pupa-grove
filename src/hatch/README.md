# 产房与孵化事件

提供照卵、窝内差异和孵化揭晓。核对保存后事件结果不重抽。

## 维护文件

 - [hatch10.css](./hatch10.css)
 - [hatch10.js](./hatch10.js)

## 关联功能

[遗传与子代抽取](../../src/genetics/) · [同窝培育与成长曲线](../../src/nursery/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs hatch
```

生成的独立分包在 `dist/packages/hatch.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/hatch.zip)
