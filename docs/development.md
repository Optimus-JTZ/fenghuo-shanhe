# 开发指南

## 发行版结构

应用使用 Electron 39.2.7、Three.js r170 与 cannon-es 0.20.0。启动入口在 [desktop.cjs](../src/desktop.cjs)，浏览器渲染进程由 [main.js](../src/main.js) 引导。[build.cjs](../build.cjs) 把渲染代码打成单一脚本，并将这份脚本、HTML、应用配置、主进程、预加载脚本及 276 项游戏资源写入 `resources/app.asar`。

发行 ZIP 中的启动程序带有原版图标。公开构建流程直接使用官方 Electron 运行库并重命名可执行文件，图标和许可证文件布局可能与原包不同。核心内容以 ASAR 的校验值为准。

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `SIHANG_ASSET_DIR` | `assets` | 从发行版提取的素材目录 |
| `SIHANG_OUTPUT_DIR` | `dist/Windows-x64` | 选择一个不存在或为空的目录 |
| `SIHANG_CACHE_DIR` | `.cache` | 保存经过验证的 ZIP 和 ASAR |
| `SIHANG_ELECTRON_DIR` | `node_modules/electron/dist` | 已解压的同版本 Windows x64 运行库 |
| `SIHANG_ASAR_PATH` | npm 依赖 `@electron/asar` | 可选的本地 ASAR 模块入口 |

`package.json` 中的 `private` 防止把整个应用意外发布到 npm，不影响 GitHub 上的公开访问。

## 开发入口

- [战役配置](../src/chapters16.js) 与 [任务推进](../src/salient15.js) 负责四行仓库之外的战役。四行仓库另有 [主线控制器](../src/campaign.js)。
- [街区构建](../src/district19.js)、[碰撞与步行边界](../src/spatial19.js) 和 [路线规划](../src/route19.js) 共用场景坐标。修改布局后，请复查旧存档中的构件编号，特别是新增建筑和室外物件的分配次序。
- [地图交接点](../src/handover33.js) 包含八字桥、塔山与平津的任务坐标。[纸船与移交簿](../src/boatDesk33.js) 中可以查看方向输入和完成判定。
- [音频](../src/audio.js)、[角色动作](../src/performance.js)、[后处理](../src/post.js) 分别管理声音、动画和画面输出。

## 检查与烘焙

`npm test` 不依赖发行资源，检查渲染脚本能否打包、任务章节是否齐备，以及章节图片能否在清单中逐一找到。安装完资源后还可以运行以下命令。

```powershell
node tools/census19.cjs bridge hai22
npm run bake -- verify
```

第一条会生成本地的 `tools/census19.json`。第二条检查光照缓存和当前场景签名。0.33 的光照文件覆盖 37 个陆地区域、621 栋可进入建筑，使用 28,089,106 个采样点。四行仓库和独立江上航行段不计入这组建筑统计。

若自行修改房间、灯具或遮挡物，先备份游戏资源，再运行 `npm run bake`。脚本复用未变化的房间数据，同时更新 `tools/lighting33.json` 和素材目录下的 `districtLight33.mesh`。全量重算耗时较长。发布自定义版本时，需要为变更过的资源同步更新清单中的文件大小与 SHA-256。不要把修改后的素材与官方校验值混用。

## Blender 制作工具

当前仓库包含 45 份 Blender Python 脚本，涵盖多代道具和场景制作。建议用 Blender 4.3.2，在单独工作副本里生成模型，避免覆盖原发行素材。以下示例生成海河与北平的道具。

```powershell
New-Item -ItemType Directory -Force assets
blender --background --factory-startup --python-exit-code 2 --python tools/atelier33.py -- ping
```

`atelier33.py` 的最后一个参数与 `model_名称33.py` 对应。例如 `ping` 对应 [model_ping33.py](../tools/model_ping33.py)，`liao` 对应 [model_liao33.py](../tools/model_liao33.py)。模型会输出到工程目录的 Blender 文件和 `assets` 中的运行网格。

这套脚本不能重新生成所有美术和音频。发行资源、原始动作数据和私人音色模型的范围见 [第三方许可与致谢](../THIRD_PARTY.md)。
