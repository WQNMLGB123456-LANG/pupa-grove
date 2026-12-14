# 日常照料与环境

负责喂食、湿度、温度、称重和羽化入口。检查照料消耗和幼虫阶段。

## 维护文件

 - [care.js](./care.js)
 - [climate.js](./climate.js)
 - [growth.js](./growth.js)
 - [husbandry.js](./husbandry.js)

## 关联功能

[时间流逝与自动巡箱](../../src/clock/) · [成长影像与羽化](../../src/emergence/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs care
```

生成的独立分包在 `dist/packages/care.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/care.zip)
