# 物种动作与招式观摩

维护各物种动作、关节变换、慢放和演示。

## 维护文件

 - [attack11.css](./attack11.css)
 - [attack11.js](./attack11.js)

## 关联功能

[战斗特效与音效](../../src/motion/) · [成虫结构与关节](../../src/adult/) · [甲壳与附肢材质](../../src/cuticle/) · [骰子与六个赛场](../../src/venues/) · [三维相扑镜头](../../src/sumo/) · [三维角力动作](../../src/wrestle/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs attack
```

生成的独立分包在 `dist/packages/attack.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/attack.zip)
