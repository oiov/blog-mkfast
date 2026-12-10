---
{
  "title": "Azure 学生账户怎么领 100 美元，用完以后怎么办",
  "slug": "azure-for-students-credit",
  "description": "Azure 学生账户提供免绑卡的 100 美元云额度，怎么领、谁能申请、到期怎么续？从申请入口到余额查询，讲清免费服务、停用、按量付费和虚拟机关机后的计费。",
  "publishedAt": "2026-12-10T01:38:27.141Z",
  "categories": ["工具分享", "建站"],
  "cover": "/article/azure-for-students-credit/images/cover.webp",
  "faq": [
    {
      "question": "Azure 学生账户需要信用卡吗？100 美元用完会自动扣费吗？",
      "answer": "Azure for Students 注册无需信用卡。100 美元额度耗尽后，未升级的订阅及服务会被停用；继续使用需要主动升级为按量付费。已经升级的订阅按新方案计费，不能再套用学生账户的停用规则。"
    },
    {
      "question": "GitHub 学生认证通过，就一定能领 Azure 的 100 美元吗？",
      "answer": "Azure 有自己的资格要求：年满 18 岁，在受认可、授予学位的两年制或四年制高校全日制就读，并通过学校邮箱验证学籍。GitHub 的认证结果不能代替 Azure 的资格审核，申请还要核对所在地是否支持该优惠。"
    },
    {
      "question": "Azure for Students 第二年还能续吗？提前用完能马上续领吗？",
      "answer": "仍符合学生资格时，可以在满一年时通过官方学生入口重新申请续期，微软会在周年日前发送提醒。提前耗尽额度时，官方给出的继续使用路线是升级按量付费；每位符合资格的使用者限一个学生订阅。"
    },
    {
      "question": "Azure 虚拟机关机后还会消耗额度吗？",
      "answer": "在系统里关机后，如果 Azure 显示 Stopped（已分配），计算资源仍计费。需要停止计算计费时，确认状态为 Stopped (Deallocated)，即已停止并解除分配；磁盘和部分网络资源仍可能继续计费。"
    },
    {
      "question": "收到 Azure for Students 发票，是不是产生欠费了？",
      "answer": "微软的教育 FAQ 说明，学生订阅可能收到展示上月用量的发票，该用量由学生额度覆盖，无需另付。先核对发票对应的订阅和当前方案；已升级为按量付费或使用其他付费订阅时，要按相应账单处理。"
    }
  ]
}
---

Azure 学生账户提供 100 美元云额度，12 个月内使用，注册免绑信用卡；额度耗尽后，未升级的订阅会停用。

如果你正在学云部署，想把课程接口、数据库或一个演示项目搬到云上，可以看看 [Azure for Students](https://azure.microsoft.com/en-us/free/students/)。这笔额度适合拿来试清楚资源怎么创建、服务怎么连接、费用怎么算。

我会带着一个具体实验去领：比如把课程项目部署好，记下配置，再完整收尾。云控制台里可点的东西太多，100 美元也经不起一路“下一步”。

## 先看资格：学校邮箱只是其中一项

[Azure for Students 优惠条款](https://azure.microsoft.com/en-us/pricing/offers/ms-azr-0170p/)要求申请人：

- **年满 18 岁。**
- 在受认可、授予学位的两年制或四年制高校全日制就读。
- 使用学校的组织邮箱验证当前学籍。

MOOC 网课和营利机构的职业培训不在这份优惠的适用范围内。每位符合资格的使用者限一个学生订阅，权益属于本人。

所在地也要一起核对。条款写的是 Azure 商业可用的 140 多个国家和地区，并有独立云环境的排除项；从下方国际站入口申请时，按真实所在地检查国家／地区选项和学校验证结果。

之前写的 [GitHub 学生开发者礼包](/blog/github-student-developer-pack)申请门槛更宽。拿到 GitHub 学生认证后，仍要满足 Azure 自己的年龄、学籍和地区要求。

这是一项常规学生优惠，官方未列统一的活动截止日期；条款同时注明激活名额有限。领取后，自己的 **12 个月使用期**才是需要记住的日期。

## 100 美元额度和免费服务，分别怎么算

**100 美元是 12 个月内可用的一笔总额度。** 它用来抵扣符合条件的 Azure 服务用量，不能当现金提取或转给其他订阅。

学生账户还附带指定服务的免费用量。官网将其分为新 Azure 客户可用的部分服务 12 个月免费量，以及持续提供的部分服务月度免费量。创建资源时，要看具体产品、规格、地区和包含量。

比如某项服务有免费用量，符合条件且未超过包含量的部分按免费规则处理；超出后，符合抵扣范围的消耗会从 100 美元中扣。**看到“免费服务”四个字，接下来还要看用的是哪个档位。**

这笔额度也有明确的排除项：Azure Marketplace 产品、第三方品牌产品、支持计划、Visual Studio 订阅等不能用它购买，完整清单见[优惠条款的 Exclusions](https://azure.microsoft.com/en-us/pricing/offers/ms-azr-0170p/)。要试一个 Marketplace 里的软件，先单独看它的价格和试用条件。

[教育 FAQ](https://learn.microsoft.com/en-us/azure/education-hub/azure-dev-tools-teaching/program-faq#azure-for-students)将这份方案的用途限定为教育教学、非商业研究，以及为这些目的设计、开发、测试和演示软件。课程项目和部署练习可以按这个方向安排；商业项目另选适合其用途的订阅。

同名附近的方案也值得认清：**Azure for Students Starter** 是另一项只开放有限服务免费层的学生方案；普通 Azure 免费账户则有自己的试用和付款条件。要领这里的 100 美元，认准 **Azure for Students**。

## 从哪里申请，通过后先检查什么

直接打开 [Azure for Students 官方入口](https://azure.microsoft.com/en-us/free/students/)，点击 **Start free / 免费开始使用**，按页面提示完成账号登录和学籍验证。

1. 准备自己使用的 Microsoft 账号，以及能正常收信的学校邮箱。
2. 填写真实身份和所在地信息，用学校邮箱完成页面要求的验证。
3. 阅读并接受对应的学生优惠条款，完成注册。
4. 进入 [Azure Portal](https://portal.azure.com/)，搜索 **Subscriptions / 订阅**，确认这次开通的订阅名称和方案是 Azure for Students。
5. 查看额度到期日，记进日历；创建第一个资源时，在表单里选中这份学生订阅。

免费学生方案在注册时无需信用卡。如果页面要求绑卡，先检查自己是否进了普通免费账户、其他优惠或付费升级流程。

学校邮箱无法验证时，先核对学校域名、当前学籍和账号使用的邮箱，再从 [Azure 支持入口](https://azure.microsoft.com/en-us/support/)查询处理方式。资格验证没有完成之前，先把项目留在本地，等订阅开通后再创建云资源。

如果你还缺本地开发工具，可以一起看看 [JetBrains 学生包的申请与续期](/blog/jetbrains-student-pack)。IDE 授权和云额度各有各的期限，用到哪项再开哪项。

## 余额去这里查，顺手看一下谁在消耗

剩余额度可以到 [Microsoft Azure Sponsorships](https://www.microsoftazuresponsorships.com/)查看，用开通学生订阅的账号登录。

微软的[学生订阅停用说明](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/azurestudents-subscription-disabled)给出了查询方法：

- **Balance** 页面展示已用和剩余额度，额度图表下方有到期日。
- **Usage** 页面选择对应的 Azure for Students 订阅，查看服务名称、计量单位和消耗的美元额度。

做完第一个实验，就回来看一次 Usage。如果只创建了一个小接口，却出现没印象的服务消耗，从这里顺着资源查，比等额度见底再回忆要省事。

我建议给一次实验单独建一个资源组，例如 `student-api-lab`，把相关资源放进去。准备结束实验时，打开资源组逐项检查，导出要留的数据库、文件和配置，再删除这一组实验资源。**删除资源组会连同其中资源一起删除，先确认里面没有其他项目。**

## 提前用完、满一年和主动升级，是三种情况

继续使用的路线可以按下面这张表判断。依据是微软的[教育 FAQ](https://learn.microsoft.com/en-us/azure/education-hub/azure-dev-tools-teaching/program-faq#azure-for-students)和[学生订阅停用说明](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/azurestudents-subscription-disabled)。

| 当前情况 | 接下来怎么处理 |
| --- | --- |
| 未满一年，100 美元已经用完 | 未升级的订阅及服务会停用；要继续使用，按官方流程升级按量付费 |
| 快满一年，仍符合学生资格 | 留意周年日前的提醒邮件，通过官方学生入口重新申请续期 |
| 满一年，未续期也未升级 | 额度到期，订阅会停用，已部署的服务无法继续访问 |
| 主动升级为按量付费 | 按新方案和各资源价格计费，免费服务的原有期限与包含量另行核对 |

**免费学生订阅不会在额度耗尽时自动替你开通按量付费。** 已经主动升级过的账户，之后就按付费方案处理。

续期要在满一年时按学生资格重新申请。提前把额度用光，官方提供的继续使用办法是升级；可以把下一次云实验留到续期后，或者先在本地把代码写好。

到期前先把要保留的数据导出来。FAQ 提到免费订阅结束后有 90 天可升级的窗口，同时明确已部署的产品会停用、无法访问；项目备份要在服务还能访问时完成。

如果决定升级，再看 Cost Management 里的预算提醒。[微软的预算文档](https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets)写得很清楚：**预算阈值触发通知，资源仍会继续消耗。** 仅设置一封超额提醒邮件，不能代替资源停机和清理。

## 让额度耐用一点：虚拟机收工要看状态

练 Linux、网络和部署时，虚拟机很直观。用完之后，去 Azure 控制台看一眼它的最终状态。

在虚拟机系统里执行关机，Azure 可能显示 **Stopped / 已停止（已分配）**。这时底层计算资源仍分配给你，**计算用量仍会计费**。

需要停止计算计费时，在 Azure 中停止并解除分配，确认状态变成 **Stopped (Deallocated) / 已停止（已解除分配）**。即使已经解除分配，磁盘和部分网络资源仍可能继续消耗额度。这两种状态的区别见[虚拟机状态与计费文档](https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing)。

准备创建资源时，可以先用 [Azure 价格计算器](https://azure.microsoft.com/en-us/pricing/calculator/)按地区、规格、运行时间和附属资源估算一次。100 美元均摊 12 个月，大约每月 8.33 美元；用这个量级看实验计划，比较容易发现哪些资源不适合一直开着。

只想放一个作品集或纯前端小工具的话，还可以看看之前那篇 [Cloudflare Workers 免费托管时间戳工具](/blog/cloudflare-workers-free-tool)。按项目需要挑服务，学生额度留给真正想学的云功能。

先挑一个小目标：把课程 API 部署上去、完成一次数据库连接，再查一遍用量，最后导出数据并清理资源。走完这一圈，100 美元带来的收获会比多开几台闲置虚拟机扎实得多。
