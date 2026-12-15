# 浏览器冒烟测试

更新模块并生成网页后，在仓库根目录运行这组检查。测试默认读取 `dist/甲虫物语·林间杯.html`，从新的 Chromium 上下文打开本地文件，禁用网络。临时存档随浏览器关闭一起清理，测试不使用玩家的浏览器配置。

## 执行

需要 Node.js 和 Playwright 的 Chromium 浏览器。若开发环境还没有这两个测试依赖，先在仓库根目录执行以下命令。首次安装需要联网。

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
```

生成游戏网页后执行测试。

```sh
node tests/smoke.cjs
node tests/life.cjs
node tests/ecology.cjs
node tests/bond.cjs
node tests/pedigree.cjs
node tests/terrain3d.cjs
node tests/viewer3d.cjs
node tests/morph15.cjs
node tests/sumo3d.cjs
node tests/contact16.cjs
node tests/home16.cjs
node tests/atlas17.cjs
node tests/macro18.cjs
node tests/life19.cjs
```

每组检查成功会输出 `PASS`。失败时脚本打印出错位置并以非零状态退出。测试不写入仓库文件。

## 更换测试目标

| 可选环境变量 | 用途 |
| --- | --- |
| `V18_GAME` | 让 `life.cjs` 检查 v18 存档迁移，为 `tools/seasons.cjs old` 提供旧版。 |
| `V17_GAME` | 让 `life.cjs` 检查 v17 存档迁移，供 `tools/micrograph.cjs old` 拍摄同机位的旧模型。 |
| `V16_GAME` | 让 `life.cjs` 检查 v16 存档迁移，供 `tools/atlas.cjs old` 生成原版对照图。 |
| `V15_GAME` | 让 `life.cjs` 从 v15 网页导出含观察和子代的进度，检查导入和重载。 |
| `V14_GAME` | 给 `life.cjs` 提供 v14 网页，验证同一套旧档数据导出、导入及重载。 |
| `V13_GAME` | 给 `life.cjs` 提供 v13 网页，检查观察、相伴日、培育目标与真实子代的导出、导入和重载。 |
| `V12_GAME` | 给 `life.cjs` 提供 v12 网页，以实际导出、导入和重载检查行为日期和手记。 |
| `V11_GAME` | 给 `life.cjs` 指定 v11 单文件网页，自动打开旧版导出 JSON，再导入目标网页。留空则检查新开局。 |
| `GAMEPATH` | 要测试的本地游戏网页路径。相对路径从运行命令的目录解析。 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` | 已有 Chromium 可执行文件的路径。留空则使用 Playwright 配套的 Chromium。 |

例如在 PowerShell 的临时会话内检查另存的网页。

```powershell
$env:GAMEPATH = 'dist/候选版本.html'
node tests/smoke.cjs
node tests/life.cjs
node tests/ecology.cjs
node tests/bond.cjs
node tests/pedigree.cjs
node tests/terrain3d.cjs
node tests/viewer3d.cjs
node tests/morph15.cjs
node tests/sumo3d.cjs
node tests/contact16.cjs
node tests/home16.cjs
node tests/atlas17.cjs
node tests/macro18.cjs
node tests/life19.cjs
```

## 检查内容

- `contact16.cjs` 覆盖 26 种雌雄、六块场地共 312 组轨迹，检查落足、碰撞、夹持、挣脱、发力改变胜负和出界回看。另用临界分数触发一次正式结算，核对活力与胜场。
- `home16.cjs` 检查首页摄像机、切换、触屏拿起、资源释放、照料对象隔离和无 WebGL 回退。

- `morph15.cjs` 量取独角仙前胸、鞘翅和腹板的高度，检查九档角长的闭合性、末端分叉与头胸父节点，采样两侧获胜的战斗姿态。
- `sumo3d.cjs` 观察双方实际 WebGL 绘制矩阵，检查拖动、切镜、六种场地选项、触控、回合推进、慢放、重开、资源释放和无 WebGL 的兼容显示。

- `terrain3d.cjs` 使用实际网页中的模型、路径和关节，检查 26 种雌雄成虫、190 条路径、土层遮蔽、树洞出入、枝条贴合、水面换气和关节矩阵。
- `viewer3d.cjs` 在离线 Chromium 中渲染场景，从相机投影定位甲虫，检查鼠标和触屏拾取、环绕、翻面、缩放、平移、暂停后放回、保存照片、切换演示与 WebGL 不可用时的平面观察。无头环境使用 SwiftShader 进行功能验证，测试结果不代表手机帧率。

- `ecology.cjs` 覆盖 26 个物种、95 条可选路线、遮挡和换气连续性、演示隔离以及观察记录回读。
- `bond.cjs` 检查相处次数、熟悉节点、静候取消和受扰后恢复。
- `pedigree.cjs` 检查 81 种亲本基因组合及各自 16 种等概率传递结果，也检查翅纹、家谱、目标和真实配对。

| 函数 | 检查点 |
| --- | --- |
| `roomAndSave` | 暂停首页计时，检查初始甲虫和导航。实际下载 JSON 备份，检查余额不足时禁用购买，在测试存档里增资并连续扩建两次。重载检查容量、余额和甲虫，再导入原始备份核对初始状态。 |
| `comparison` | 对比长戟大兜虫和长颈鹿锯锹的破壳提示与展翅画面，检查 360 像素宽时对比面板能否完整放下。 |
| `demonstration` | 核对招式选单的品种数量，切换到蛙腿叶甲，比较拖动进度条前后的画面，检查雌雄切换。 |
| `training` | 用键盘和鼠标逐一完成双重交锋、封堵退路、闪身反制、挑角翻身、爆发连打。检查得分范围、挑角分项和连打重复按键过滤。 |

`life.cjs` 检查性格、三种观察互动、取食、记录去重和生命履历，核对暂停时钟时的资源变化、存档回读以及窄屏布局。

冒烟测试最后检查训练是否改变虫币、容量或甲虫状态，并检查页面未捕获的脚本异常。此测试覆盖桌面 Chromium 和窄屏布局，鸿蒙真机操作、画面质感、长期平衡和安装流程需要另外验证。

调整开局配置、扩建价格、游戏按键或界面命名后，请同步检查对应函数里的预期值。训练使用真实时间，运行期间请勿挂起计算机。

## 甲虫图鉴

`node tests/atlas17.cjs` 检查三种接触变招的轨迹、翻身回正和跌出场地，核对个体擦痕是否落到模型表面、重开是否取消结算、触屏操作和重载是否只记录一次。`contact16.cjs` 另测 312 组不同物种、性别与场地的交锋。

要重做 v17 的离线图册，先在 v17 源码中构建该版页面，把环境变量 `V16_GAME` 指向 v16 的离线 HTML，在能运行 WebGL 的 Chromium 上依次执行以下命令。

```sh
node tools/atlas.cjs old
node tools/atlas.cjs new
node tools/gallery.cjs
```

两次采图使用相同的成年样本、光照和相机方向，并按轮廓调整距离。旧版取雄虫斜视，新版另取雄虫背、侧面和雌虫斜视，共 130 张。图册从三份形态核对文档读取逐种说明，输出到 dist。馆藏和论文图片不参与构建。

## 微观林境

`node tests/macro18.cjs` 核对 26 种甲虫的雌雄和三档体型、六个赛场的起伏、前足借力、实体网格、窄屏触屏操作和存档保护。微距图册另行生成。切换到 v18 的源码并构建 v18，将环境变量 `V17_GAME` 指向 v17 的离线 HTML，依次运行下面的命令。

```sh
node tools/micrograph.cjs new
node tools/micrograph.cjs old
node tools/lens.cjs
```

第一步在 `dist/macro-frames` 中保存 v18 的图像、个体记录和拍摄参数。第二步在 v17 中复用记录和机位。第三步把 26 种甲虫的 286 张游戏渲染图和资料索引嵌入一个可离线打开的 HTML。按「复眼」「甲面」「跗爪」「全身」查看同机位的雄虫对照，按「体型」「雌雄」查看 v18 模型。同机位的四组照片支持滑动对比。体型和雌雄模式按个体轮廓重新取景，金线按本组的体长比例绘制。

## 生命质感

`node tests/life19.cjs` 在独立的 Chromium 环境检查 208 组雌雄和年龄状态、轻敲和空碟反馈、三类角力、首次入册、触摸留影、照片上限、卡片与履历、导入和归档。设置 `PHOTO19` 为已有的临时目录可额外导出界面截图。`tests/life.cjs` 可通过 `V11_GAME` 至 `V18_GAME` 验证各版迁移。

生成独立图册时，先构建 v19，并将 `V18_GAME` 指向 v18 离线游戏文件。依次执行以下命令。

```sh
node tools/seasons.cjs new
node tools/seasons.cjs old
node tools/life-atlas.cjs
```

新旧模型使用相同成年样本和机位，覆盖 26 个物种。另为 v19 拍摄同一演示雄虫的初羽、久战和暮年状态。合计 364 张游戏渲染图，外部参考链接取自仓库原有三份形态核对文档。
