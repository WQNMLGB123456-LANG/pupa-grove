# 近看与活动姿态

负责近看动画、进食姿态、时间及画面特效。

## 维护文件

 - [scene.js](./scene.js)

## 关联功能

[箱内栖息地与食物](../../src/habitat/) · [成虫结构与关节](../../src/adult/) · [卵、幼虫与蛹](../../src/young/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs scene
```

生成的独立分包在 `dist/packages/scene.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/scene.zip)
