# 健康

[English](README.md)

## 概述 {#overview}

私密对照 Polar Flow 和 Google Health 的睡眠、运动记录，查看体重趋势。

**连接前请先确认**允许工作区主机读取哪些指标，仅供个人回顾。读数和计算结果只在获准的工作区设备上临时显示，关闭报告即丢弃。主机会保留连接，直至你主动断开。技能和模型均无权查看记录，请勿将读数发送到对话中。

## 功能 {#features}

- 在“编辑小组件”中预览 Polar Flow 和 Google Health 的小、中、大三种尺寸。睡眠和体重示例均为虚构数据，预览不会读取个人记录。
- 将近 7 天、近 30 天或自定的 1 至 90 天与前一等长区间对照。选定主来源后统计总量，另一个来源可并排查看。重叠记录不会跨来源相加。
- Polar 睡眠按来源归属日展示，Google 穿戴设备按当地醒来日展示。换夏令时时可核对起止时刻的时区偏移。即使已知整段时间，睡着时长仍可能未知。
- 按次查看 Polar 训练时长和有记录的距离。可主动选择显示本次训练平均心率，单位为次/分。Google 运动按包含暂停的实际经过时间计。Fitbit 和 Pixel Watch 通过 Google Health 接入，无法识别具体型号时只标注 Google 穿戴设备。
- 体重按体重秤或手填筛选，支持千克与磅切换。同日多次测量在明细中分别列出，均不会标为手表测量。区间均值先按日求平均，再对有记录的各天求平均。

## 开始使用 {#getting-started}

1. 在领域中启用“健康”，分别选择 Polar Flow、Google Health 或两者。逐项核对工作区和账户。请先在 Google Health 手机应用中用同一个个人账户建立档案。
2. 可先只选择睡眠权限。阅读数据用途说明，开启“允许显示所选健康数据”，完成服务登录。在领域中选定该连接，仅开启睡眠读取操作，在“允许在此领域显示以下健康指标”下打开“读取睡眠记录”，用途只选原生展示。
3. 打开“Polar Flow 回顾”或“Google Health 回顾”，选择“健康回顾”，依次选择“睡眠”“主账户”和“7 天”。区间包含截至日期。若两个来源都已允许睡眠，可选择“并列查看”。点“生成报告”并核对“上次同步”。点“刷新”重新读取，或点“清除”丢弃结果。
4. 新增指标时单独授权，启用对应操作并打开领域中对应的指标开关。要暂停访问，可在领域中停用相应来源。登录过期后，请重连原账户并复核所选资源。
5. 在同一领域添加小组件，为这条连接只启用一个对应页面。默认隐藏读数。点“显示单项指标”并选择已授权的指标，即可查看近 7 天日均值、有效天数和更新时间，最多显示 1 分钟。体重用千克，睡眠和运动显示时长。点“隐藏读数”清除摘要，或打开对应页面回到同一账户。滚动离开、窗口失焦或授权失效时也会清除。小组件不保存读数，也不会自动刷新。

若报告为空，检查日期、指标和账户。部分结果表示某些日期仍未核实。数据量过大时缩短区间，超时后先检查网络，被限流时等待提示的时间再试。某来源不可用时请检查接入审批，另一来源可单独使用。

## 示例 {#examples}

问技能“近七晚比前七晚睡得久吗？”它会引导你在私密报告中查看。举例来说，一周有五晚共睡 35 小时，两晚缺测，平均值是 7 小时。请分别核对两期的“有效”夜数、“缺测”和“未知”。“均值变化”比较两期每个有效夜晚的平均睡着时长。未知或区间重叠的夜晚不计入均值。展开“逐日明细”确认具体日期。

核对多次称重时，选择 Google Health、体重和日期，切换手填与体重秤，核对各次测量时间，按需切换单位。报告只供个人回顾，不提供诊断、治疗或训练处方。

## 使用条件 {#requirements}

使用 Aides 0.8.6 或更高版本。客户端与服务端须支持 service 1、ecosystemServices 2、serviceGroups 1、widgetPresentation 1 及原生健康报告。组件不附带服务注册资格，宿主缺少已审核配置时登录不可用。组件不会代为购买服务。

- **Polar Flow** 需要获准使用的 Flow 账户、[AccessLink v4](https://www.polar.com/polar-api-v4/)、用户同意及已审核的机密令牌交换服务。启用前，运营方须核对 [Polar 许可](https://www.polar.com/en/legal/polar-api-agreement)、用途和署名要求。衍生展示保留 Polar 署名。
- **Google Health** 需要[独立 OAuth 客户端和已关联的个人档案](https://developers.google.com/health/setup)。测试期仅使用列名测试账户。公开开放前须完成[受限权限验证和年度安全评估](https://developers.google.com/health/app-verification)，运营方可能需支付第三方评估费。无法沿用 Gmail 或云端硬盘的连接。

## 权限 {#permissions}

只允许用户主动发起的原生只读查询。工作区主机将获准查询发送给所选服务，并在返回结果前核权。读数不持久保存，不用于后台同步、通知、模型输入、训练、索引、记忆、普通日志、自动化或导出。衍生结果也受 [Google Health 数据政策](https://developers.google.com/health/policies/health-api-developer-user-data-policy)约束。

| 来源 | 资源 | 权限 |
| --- | --- | --- |
| Polar Flow | `sleep` | `sleep:read` |
| Polar Flow | `training` | `training_sessions:read` |
| Google Health | `sleep` | `googlehealth.sleep.readonly` |
| Google Health | `activity` | `googlehealth.activity_and_fitness.readonly` |
| Google Health | `weight` | `googlehealth.health_metrics_and_measurements.readonly` |

Google [权限名称](https://developers.google.com/health/data-types)的完整前缀为 `https://www.googleapis.com/auth/`。身体指标权限仅用于查询体重。

在“管理来源…”中关掉本领域的某项指标并关闭对应操作，即可停止本地读取。要删除连接，请在“设置 → 账户”中断开对应账户，并在服务方撤销授权。若要在 Google 侧撤回体重权限，先撤销 Google Health 授权，再仅用需保留的指标重新连接。断开连接不改变服务方原始记录和其他账户。

## 开发 {#development}

使用 Node.js 24.12 或更高版本。本次未发布的源码需要支持 `connectors/` 和 `widgetPresentation` v1 的本地开发工具。工作流的[固定版本工具](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020)仅支持旧目录。将 AIDES_COMPONENT_CLI 设为本地开发工具中 cli/index.mts 的绝对路径，CLI 和 SDK 使用同一版本。按[英文开发步骤](README.md#development)运行检查。安装前核对 `inspect` 的 hostRequirements，并确认两端均能协商 service v1、ecosystemServices v2、serviceGroups v1 和 widgetPresentation v1。

在隔离调试工作区用合成数据测试安装、分别启用、同时启用、拒绝、读取途中撤权和卸载。服务请求按当地日期包含起始日、排除结束日，每次至多 90 天。组件契约测试检查结构和调用方，OAuth、运行时策略、时序和撤销须在宿主另行验证。

## 贡献 {#contributing}

请遵循[贡献指南](CONTRIBUTING.md)。测试、问题报告和截图中均不得包含真实账户或健康记录。对用户可见的变化请记入[更新日志](CHANGELOG.zh-Hans.md)。

## 许可 {#license}

组件代码采用 [MIT 许可](LICENSE)，服务访问和数据仍受供应商条款约束。
