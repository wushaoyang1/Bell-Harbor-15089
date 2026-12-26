# 铃港拳台 · Bell Harbor

一套可拆分发题的 Phaser 3 横版格斗开发题。玩家操作红色机器人“红栓”，用走位、轻重拳和举盾与“靛锚”争夺两局胜利。

![落日码头的擂台](evidence/cover.png)

## 开始游戏

完整解压，使用桌面 Chrome 或 Edge 打开 [参考成品](reference/index.html)。可断网游玩。页面自带 Phaser 3.90.0，不需要账号、网络服务、安装包或管理员权限。声音在操作后启用，不含背景音乐。若本机策略禁止 file 页面脚本，可在解压根目录执行 `python -m http.server 8080 --bind 127.0.0.1`，打开本机 8080 端口的 reference/。

- 第一次建议按 T 进入练习。静止靶在 200 个世界单位外。按 J 打轻拳，稍等，再按 K 试试更远的重拳。对方后退以后要前进才能打到。
- 按 Q 换成定时出拳的陪练。按 F 进入逐帧模式，按 R 在第 0 帧重新开始。此时按 B 显示判定框。按 F 42 次，按住 L 再推进 5 帧，重拳会被精准格挡。按 P 回到实时比赛。
- 在入口按 Enter 开始擂台赛。长按一个攻击键只出一拳。靠近后松开再按。不要始终只出同一招，对手会尝试针对已经看见的重复动作举盾。抬盾会阻止同时出拳，先松开再反击。
- 每局 45 秒，先赢两局获胜。超时比较耐久，完全持平或同帧双方倒下重赛。结算按 V 可用刚才的按键重新打一次。回看不重复计入胜场。

| 操作 | 键盘 | 画面 |
| --- | --- | --- |
| 主界面 | Enter 对战，T 练习，X 切换标准 / 高手 | 画面下方相应按钮 |
| 走位 | A / D 或左右方向键 | 左下后退 / 前进 |
| 进攻 | J 轻拳，K 重拳 | 右下两个拳键 |
| 防守 | L 举盾。刚举盾的前 5 个动作帧为精准窗口，冷却 36 个动作帧 | 按住举盾，松开后再出拳 |
| 分析 | B 开关判定框，F 单步，Q 切换练习对手 | 练习场顶部按钮 |
| 暂停 | P 或 Esc。比赛中先暂停再按 F，P 恢复 | 暂停面板 |
| 其他 | R 重开，M 入口，H 说明，S 音效，V 结算回看 | 入口、暂停和结算面板 |

横屏推荐 1280×720 或更宽。竖屏页面下方另有较大的触摸键和数值栏。胜场与音效偏好保存在本浏览器，禁用存储仍能游玩。按键回看只保留在本页面当前会话，刷新后不会恢复上一局。

## 给开发者发放起点

只复制 `original/`、`starter/`、`shared/`、`vendor/` 和 `RIGHTS.md`，保留相对目录。打开 [起始工程](starter/index.html)，按 ← → 或画面按钮可切换五种架势，空格暂停预览。参考逻辑、完整对战数据和测试均放在发题子集以外。题面见 [开发任务](original/brief.md)。

## 复验环境与步骤

实测 Windows、Node.js 24.19.0、npm 11.17.0、Chromium 156.0.8078.4 和 Phaser 3.90.0。以下命令从项目根目录运行。规则、回放、策略对照和文件核验仅使用 Node 内置模块。

```sh
node tests/verify-files.cjs
npm test
npm run test:replay
npm run test:balance
```

浏览器自动化另需 playwright-core 1.58.2 与本机 Chromium。首次安装可用 npm 网络源或本地缓存，游戏本身始终离线运行。以 PowerShell 为例，路径按本机浏览器位置调整。

```powershell
npm ci --ignore-scripts
$env:CHROME_BIN = Join-Path -Path $env:ProgramFiles -ChildPath 'Google/Chrome/Application/chrome.exe'
npm run test:browser
```

输出写入 test-output，随包基线在 evidence。程序会实际回看 1,349 帧的比赛，需要等待约 23 秒并留出操作、截图及启动时间。未安装浏览器时可按 [Agent 试玩表](PLAYTEST.md)在兼容环境人工检查。评分依据详见 [验收对照](VERIFICATION.md)。[迭代记录](DESIGN.md)说明玩法选择和测试修正。[来源说明与许可](RIGHTS.md)含运行库许可及素材授权。

## 代码入口

| 路径 | 职责 |
| --- | --- |
| shared/ | draw 基础画笔、pose 关节姿势、bot 机体、quay 背景、stage 场景和缩放 |
| reference/src/combat.js | 时序、护盾、碰撞、硬直和同帧交换 |
| reference/src/opponent.js | 有限的对手观察、节奏与挑战种子 |
| reference/src/match.js | 回合、计时、稀疏输入和确定性回看 |
| reference/src/lobby.js、arena.js | 首页、擂台、手册、判定框和结算 |
| reference/src/controller.js | Phaser 操作、固定步长、音效和浏览器状态 |
| tests/ | 规则和动作测试、逐帧对照、策略比较与浏览器复验 |
