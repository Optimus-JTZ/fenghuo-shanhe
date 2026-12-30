# 《烽火山河》许可范围与第三方致谢

仓库根目录的 [MIT 许可证](LICENSE) 适用于本项目的原创程序代码、构建脚本和配套技术文档。复制或分发这些内容时，请保留版权声明与许可全文。

游戏资源、第三方代码和数据各有自己的许可范围。判断一项内容能否复用时，请看它的来源和适用条款。文件存放位置、扩展名，以及是否随游戏打包，都不会改变其许可。

## 游戏素材与实机截图

本项目的美术、模型、角色肖像、贴图、封面、字标、剧情文本、合成对白、音乐、音效、环境声、章节画面与实机截图均不在根目录 MIT 授权范围内。除下文已列明独立许可的素材外，这些内容保留原有权利。资源包与 Windows 发行包也适用这一区分。

- 角色头部和场景道具使用 Blender 等工具制作。部分虚构人物肖像、表面纹理、天空、烟火、票据和封面使用 ImageGen 生成。
- 游戏使用 Sound 生成的合成语音、环境与动作声、主题音乐，并在游戏内混音。音频文件不包含生成这些语音所用的私有声线模型。
- 章节图和项目展示图片取自游戏引擎，包含画面中的美术素材。公开展示截图不代表单独授权提取或再发布其中的素材。

若要将这些内容用于其他项目、单独发布资源包或分发修改后的游戏，请先核对相应授权。没有相应许可时，可换用自行制作或已获授权的资源。项目的制作记录与史料索引见[《先读我》](先读我.txt)。

## 运行库

| 组件 | 用途 | 许可与署名 |
| --- | --- | --- |
| [Three.js r170](vendor/three.module.js) | 3D 渲染 | three.js authors，保留 [MIT 许可](vendor/LICENSE-three.txt) |
| [cannon-es](vendor/cannon-es.js) | 部分场景的刚体模拟 | cannon.js Authors，保留 [MIT 许可](vendor/LICENSE-cannon-es.txt) |
| Electron 39.2.7 | Windows 桌面运行环境 | Electron contributors 与 GitHub Inc.，发行目录中的 `LICENSE` 为 Electron 的 MIT 许可。Chromium 及相关组件的声明见同目录 `LICENSES.chromium.html` |

重新打包桌面版时，请保留所用运行库随附的版权和许可文件。构建工具及其依赖按各自发布包中的许可提供。

## 人体动作与角色头模

**真人动作数据。** [`src/motion08_data.js`](src/motion08_data.js) 包含来自 [卡内基梅隆大学图形学实验室动作捕捉数据库](https://mocap.cs.cmu.edu/) 的重定向动作通道。数据库由 NSF EIA-0196217 资助，Bruce Hahne（cgspeed）转换为 BVH。项目使用 Blender 采样和重定向，并将动作曲线与程序动画、逆向运动学结合。游戏不附带原始 BVH 文件。

按项目留存的[动作许可与试次清单](vendor/LICENSE-mocap08.txt)，这些数据可以在商业产品中使用，但不得把动作数据作为独立产品转售，包括转换后的数据。该限制适用于上述派生动作数据。项目的原创动画控制代码适用根目录 MIT 许可。

**角色头部网格。** 角色面部使用 MediaPipe Authors 的 [Canonical Face Model](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/modules/face_geometry/data/canonical_face_model.obj)，适用 [Apache License 2.0 及随附声明](vendor/LICENSE-mediapipe.txt)。项目基于原始面部拓扑重新拟合并细分网格，扩展了颅骨、眼口和表情结构。再分发相关衍生内容时，请保留适用的许可、原有署名和修改说明。

## 字体

随游戏提供的三款字体为定制子集，均适用 SIL Open Font License 1.1。相应许可包含版权声明及适用的保留字体名称条款。游戏可调用玩家电脑上的其他系统字体，发行包不包含这些系统字体文件。

| 资源文件 | 子集名称 | 来源与许可 | 字体文件内的署名 |
| --- | --- | --- | --- |
| `interface.ttf` | SihangInterface | [Noto Sans SC](vendor/LICENSE-notosanssc.txt) | © 2014–2021 Adobe，保留字体名称 Source |
| `chapter.ttf` | SihangChapter | [Noto Serif SC](vendor/LICENSE-notoserifsc.txt) | © 2017–2024 Adobe |
| `figures.ttf` | SihangFigures | [Barlow Semi Condensed](vendor/LICENSE-barlowsemicondensed.txt) | © 2017 The Barlow Project Authors |

## Poly Haven 材质

以下九组原始材质由 Poly Haven 以 CC0 提供。表中前缀对应游戏资源里的漫反射、法线和粗糙度贴图。其他同类贴图请分别核对来源。

| 文件名前缀 | 原始材质 |
| --- | --- |
| `brick_` | [Brick Wall 02](https://polyhaven.com/a/brick_wall_02) |
| `floor_` | [Hangar Concrete Floor](https://polyhaven.com/a/hangar_concrete_floor) |
| `jute_` | [Hessian 380](https://polyhaven.com/a/hessian_380) |
| `patina_` | [Rusty Iron 02](https://polyhaven.com/a/rusty_iron_02) |
| `plaster_` | [Worn Plaster Wall](https://polyhaven.com/a/worn_plaster_wall) |
| `rubble_` | [Rubble](https://polyhaven.com/a/rubble) |
| `twill_` | [Denim Fabric 04](https://polyhaven.com/a/denim_fabric_04) |
| `wall_` | [Wood Textured Concrete](https://polyhaven.com/a/wood_textured_concrete) |
| `wood_` | [Rough Wood](https://polyhaven.com/a/rough_wood) |
