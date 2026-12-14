# 成长影像与羽化

管理七个羽化时刻、分物种动作、膜翅折叠、单帧及视频导出。

## 维护文件

 - [metamorph.css](./metamorph.css)
 - [metamorph.js](./metamorph.js)

## 关联功能

[成虫结构与关节](../../src/adult/) · [甲壳与附肢材质](../../src/cuticle/) · [羽化对比](../../src/pair/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs emergence
```

生成的独立分包在 `dist/packages/emergence.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/emergence.zip)
