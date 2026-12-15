# 羽化对比

两侧同步回放、切换物种及雌雄、逐段定格。测试自有个体和示例个体。

## 维护文件

 - [pair11.css](./pair11.css)
 - [pair11.js](./pair11.js)

## 关联功能

[成长影像与羽化](../../src/emergence/) · [饲育分室与摄影棚](../../src/wings/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs pair
```

生成的独立分包在 `dist/packages/pair.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/pair.zip)
