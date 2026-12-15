# 蛹 · 林间杯　Pupa Grove

从一枚卵开始养甲虫。到林子里辨认花色，记录幼虫增重，在蛹室守候羽化，再带着亲手养大的成虫参加林间杯。

## v16 RC1　角力本能

首页特写可以拖动转身，换一只甲虫再拿起近观。独角仙、彩虹锹、长戟大兜虫与中华扁锹各有新的头胸轮廓和甲面质感。日龄与出赛记录会影响甲壳上的磨痕。

![四种甲虫的同机位对照](docs/images/v16-profile.png)

相扑选招后可改选直推、挑举、侧拧。六足支撑、打滑、角颚夹持和重心移位参与回合判定。点「慢放回看 → 停在接触」查看着力点，也可以在「招式观摩」里尝试新的触点镜头。[操作、模拟方法与参考资料](docs/角力本能.md)

![晨光橡桩上的独角仙与彩虹锹](docs/images/v16-sumo.png)

## v15 版本记录　角力林场

先打开「相扑 → 招式观摩」，拖动进度条，看独角仙的头角如何从对手身下扫过，再向上挑。换成侧面看两只甲虫的落脚与腾空，也能俯视它们的侧移。想看个体细节，可从「3D 生态箱」选择「演示 · 独角仙」，拿起来，切换雌雄。

![同一造型与镜头下的独角仙对照](docs/images/v15-profile.png)

![晨光橡桩上的三维相扑](docs/images/v15-sumo.png)

六座三维擂台可在招式观摩中切换。自由切磋、林间杯与野采挑战沿用原有计分，交锋后可慢放回看。设备无法启用 WebGL 时自动切换至平面画面。[模型、战斗与参考资料](docs/独角仙与三维相扑.md)

## v14 延续的功能　掌中甲虫

[操作与三维模型说明](docs/三维饲育箱.md)　·　[构建说明](docs/开发指南.md)　·　[测试说明](tests/README.md)

在首页打开「3D 生态箱」，选彩虹锹形虫流萤。等它攀上斜枝，点背甲把它拿起来，拖动看看金属色的变化。点「腹面」观察三对足，换成侧面看看跗爪和颚齿，再「放回原处」。它会从拿起的位置继续爬。上方还能选择 26 种图鉴演示，切换雌雄。

![流萤攀附斜枝](docs/images/v14-forest.png)

![流萤的立体模型和掌中观察操作区](docs/images/v14-hand.png)

电脑用鼠标拖动、滚轮缩放和 Shift 加拖动平移。手机用单指转动，双指捏合缩放、同向拖动平移。若设备不支持 WebGL，游戏会自动进入平面观察。

本地构建使用 `node tools/build.cjs`，用浏览器打开 `dist/蛹·林间杯.html`。换版本前请从旧页面导出 JSON 并保留备份，在新页面手动导入。公开试玩和下载仍为 v11。

## v13 延续的功能　林下秘境

在「3D 生态箱」下方点「平面观察」即可回到原有场景。

![彩虹锹形虫抓住树皮上攀](docs/images/v13-forest.png)

1. 在平面观察中点击树枝、洞口或松土，也可以让成虫自己选择路线。切换「跟拍」看足部动作，记录观察或存一张照片。顶部可以选看 26 种成虫的演示，演示不会改动存档。[习性取材与底图](docs/生态箱美术与习性.md)
2. 打开「相处记忆」，留意它偏爱的招呼。第一次温和相处记为一个相伴日，每天只累计一次。第 2、4、7 天可观察回应变化。
3. 查看家族图谱。流萤和晚霞都是双携带者，配对前可以查看霜羽、星砂、双显与返祖的概率。每个物种分别追踪五项长期培育目标。

| 相处手记 | 三代家系示意（测试个体） |
|---|---|
| ![相处手记](docs/images/v13-bond.png) | ![家族图谱](docs/images/v13-family.png) |

## v12 延续的功能　生命感升级

![彩虹锹形虫流萤俯身取食，左侧可以记录六种行为](docs/images/v12-life.png)

打开流萤的饲育箱，先等它走到果冻边。口器开始开合时，点「记录 · 取食」。再送一阵轻风，观察触角如何回应。对另一只甲虫做同样的事，它可能会收足躲避，也可能抬起前身戒备。

- 每只成虫都有独立的观察簿。巡游、探触、取食、梳理、戒备和休憩各记一次，打开[观察簿示例](docs/images/v12-book.png)可查看收集方式。
- 10 种性情影响步调和去处，亲本和幼时的照料会留下痕迹。食物、昼夜、活力、温湿度也影响行动。
- 在个体档案、卡册和近看画面中可查看生命履历。成长、首次观察、相扑与亲子事件按游戏时间排列，另可写八则手记。

## 公开版 v11

**[在线试玩](https://wqnmlgb123456-lang.github.io/pupa-grove/)**　·　[下载离线版](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/latest/download/Pupa-Grove-v11.html)　·　[全部版本与资源](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases)　·　[按功能查看源码](docs/模块索引.md)　·　[反馈体验](https://github.com/WQNMLGB123456-LANG/pupa-grove/issues)

![晨光饲育室，七只处于不同生长阶段的甲虫](docs/images/room.png)

## 第一次进饲育室

1. **看一只甲虫羽化**　点全景下方的「小满 · 守候羽化」，注意蛹皮裂开后，足和大颚是怎样逐渐抽出的。
2. **挑一只想带回家的甲虫**　去野采，在六处场景里找虫、观察体形与花色。稀有个体要赢下相扑才愿意跟你走。
3. **试着养出自己的血统**　配对、照卵、比较同窝幼虫的成长曲线。每只成虫都有独立卡片、特性、寿命和战绩。
4. **上一回擂台**　进入「相扑 → 招式观摩」看专属动作，练习后再去挑战九站巡回赛。战力、选招、场地、特性和操作都会影响比赛。
5. **经营饲育室**　可以扩建分室、整理备用架、参加拍卖与收藏委托。游戏内交易都使用虚拟虫币。

## 观察同一时刻的两种甲虫

在全景左上角点房间名，进入「羽化对比」。两侧可独立选择品种和雌雄，拖动一根进度条，同时观察两个个体。

| 破壳时看角与大颚 | 展翅时看翅脉和翼形 |
|---|---|
| ![抬角与松颚](docs/images/early.png) | ![两种翼形](docs/images/wings.png) |

[26 种成虫图录](docs/images/atlas.png)　·　[绒毛、尖刺和跗爪微距](docs/images/detail.png)　·　[成长影像短片](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/growth.webm)

## 公开版 v11 的林间杯交锋

![相扑招式观摩](docs/images/moves.png)

均势时抓两次时机，领先时封堵，落后时闪避，靠近场边时预判挑角。第 2、6、10 回合在未到场边时进入爆发连打，电脑用 F、J 或空格，手机可用双拇指。

[七种招式短片](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/moves.webm)　·　[连打实战画面](docs/images/duel.png)

## 公开版 v11 试玩与存档

| 平台 | 打开方式 |
|---|---|
| 电脑和手机 | [直接打开网页版](https://wqnmlgb123456-lang.github.io/pupa-grove/)，首次加载约 23 MB |
| 电脑离线 | [单文件 HTML](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/Pupa-Grove-v11.html)，保存到本地后双击 |
| Windows | [安装程序](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/Pupa-Grove-Windows-v11.exe) |
| 手机浏览器 | [手机网页](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/Pupa-Grove-Mobile-v11.html)，本地脚本支持取决于浏览器 |
| 鸿蒙 NEXT | 可在线试玩，也可在 Windows 上运行[扫码工具](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/Pupa-Grove-QR-v11.exe)，通过同一可信 Wi-Fi 打开手机浏览器版 |

游戏自动保存在本机浏览器。**更换地址、使用新版本或清理浏览器前，请先在设置中导出 JSON 存档**，然后到目标版本导入。电脑和手机各自保存。大型存档要等「正在保存」结束再关页。两份 Windows 程序均未签名，鸿蒙工程需要开发者自行签名。

[完整试玩说明](docs/试玩说明.txt)　·　[手机扫码指南](docs/手机扫码指南.txt)　·　[寿命参数说明](docs/成虫寿命参考.md)

## 修改与分包

本分支分为 93 个模块。见[中文模块地图](docs/模块索引.md)。运行下方第三个命令后，解压本地生成的 `dist/pupa-grove-modules.zip`，打开 `index.html` 即可搜索功能名、模块名和文件名。候选分包适用于当前版本源码。

使用 Node.js 22.16 或更高版本，在项目根目录执行下面的命令。网页构建与分包只使用内置模块。

```sh
node tools/build.cjs
node tools/pack.cjs horn chitin limbs orbit optics vivarium ecology ringart wrestle sumo arena attack
node tools/check.cjs
```

第一个命令生成 `dist/蛹·林间杯.html`。第二个命令选出与本轮建模、近观和战斗相关的十二个模块。第三个命令重建网页和全部分包，核对文件、路径与校验值。

[公开版 v11 源码 ZIP](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/pupa-grove-source.zip)　·　[开发和更新指南](docs/开发指南.md)　·　[浏览器测试](tests/README.md)

## 关于这个项目

这是一款还在迭代的中文单机游戏。甲虫和羽化动作由程序分层绘制，部分静态场景使用 AI 辅助生成。特效、特别色、遗传概率、时间和寿命均经过游戏化处理。真实饲育请另行查阅专业资料。

欢迎在 [Issues](https://github.com/WQNMLGB123456-LANG/pupa-grove/issues) 留下你的观察。你最喜欢哪一种甲虫？哪一刻让你愿意再养一窝？如果玩得开心，也欢迎点一颗 Star。