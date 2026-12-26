# 铃港拳台的来源与许可

《铃港拳台》为本单独立制作的一道 Phaser 3 横版格斗开发题。全部角色、港区和对战设定为本题虚构。项目由制作方使用 Codex 辅助完成设计、代码、迭代和自动化验证。未引入商业游戏角色、他人的关卡、外部音乐或现成动作素材。

| 范围 | 来源 |
| --- | --- |
| original/ 与说明文档 | 基于横版格斗开发题要求自行编写的规格、操作和验收说明 |
| shared/ | 程序化绘制港区、机械臂、拳套、机器人和头像的矢量路径，含独立姿态及 Phaser 显示层 |
| starter/ | 独立的素材浏览起点。可切换待机、起手、伸展、举盾和受击姿势 |
| reference/ | 参考成品，固定时间步、攻防、对手与按键回看。Web Audio 在用户操作后产生短促效果音，不含配乐 |
| tests/ 与 evidence/ | 本地规则、逐帧输入样本、自动对战、浏览器脚本和实测结果。样本为机器生成并复跑，未声称来自真人 |
| manifest.json | 由本项目文件路径、字节数和 SHA-256 生成，不含自身 |

按本单所约定的交付和结算条件，制作方在有权许可的范围内允许本单客户复制、运行、评测、改写和加工以上自制材料，包括用于 AI 模型训练与评测。交付复核期间可运行、检查及复验。本说明不限制第三方许可证已有的权利，不转让第三方权利。游戏无需账号或联网，不包含真实生产记录、个人隐私、有效凭证或第三方客户材料。

## 随包第三方文件

| 文件 | 来源 | 许可证与核验 |
|---|---|---|
| vendor/phaser.min.js | [Phaser 3.90.0 的 npm 发行包](https://registry.npmjs.org/phaser/-/phaser-3.90.0.tgz) 内的 package/dist/phaser.min.js，按原文件复制 | [MIT 原文](vendor/Phaser-LICENSE.md) |
| vendor/Matter-LICENSE.txt | 同一 Phaser 发行包内的 src/physics/matter-js/lib/license.js | [Matter MIT 原文](vendor/Matter-LICENSE.txt) |
| vendor/EventEmitter3-LICENSE.txt | [EventEmitter3 5.0.4 发行包](https://registry.npmjs.org/eventemitter3/-/eventemitter3-5.0.4.tgz) 的许可文本。Phaser 声明该依赖的版本范围为 ^5.0.1 | [MIT 原文](vendor/EventEmitter3-LICENSE.txt) |
| vendor/Phaser-Bundled-Notices.txt | Phaser 源文件中的 Mapbox、Vladimir Agafonkin 等版权与许可声明 | [ISC、BSD 及版权声明](vendor/Phaser-Bundled-Notices.txt) |

引擎文件的 SHA-256 为 `e92ddef111ba42e92d316979c732311757093688ea1810591cb7aa2858eba7a7`。可以独立取回上述同版本发行包，比较其中 dist/phaser.min.js 的二进制内容，也可在交付目录运行 `node tests/verify-files.cjs` 对照清单。再分发相关组件时保留其版权、许可和免责文本。

## 外部验证工具

Node.js、npm、浏览器及测试依赖不作为游戏素材交付。可选的浏览器自动化测试使用 [playwright-core 1.58.2](https://registry.npmjs.org/playwright-core/-/playwright-core-1.58.2.tgz)，遵循 Apache-2.0，版本和完整性值在 package-lock.json 中。应用只按名称引用系统本地字体，无随附字体文件。没有要求用户使用特定账号或输入访问凭据的功能。
