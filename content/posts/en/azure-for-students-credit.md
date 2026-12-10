---
{
  "title": "Azure for Students: claim $100 and know what happens when it runs out",
  "slug": "azure-for-students-credit",
  "description": "Check Azure for Students eligibility, claim $100 without a credit card, find your balance, renew after a year, and understand disabled subscriptions and VM charges.",
  "publishedAt": "2026-12-10T01:38:27.141Z",
  "categories": ["工具分享", "建站"],
  "cover": "/article/azure-for-students-credit/images/cover.webp",
  "faq": [
    {
      "question": "Does Azure for Students require a credit card or charge me automatically?",
      "answer": "No credit card is required at signup. When the $100 credit runs out, Azure disables an unupgraded subscription and its services. Continuing requires an explicit upgrade to pay-as-you-go. An already upgraded subscription follows its paid billing terms."
    },
    {
      "question": "Does GitHub student verification automatically qualify me for Azure?",
      "answer": "Azure has separate requirements. The offer requires you to be at least 18, a full-time student at an accredited, degree-granting two-year or four-year institution, and able to verify academic status through your institution's email address. The offer must also be available in your location."
    },
    {
      "question": "Can I renew Azure for Students next year or immediately after spending the credit?",
      "answer": "Eligible students can renew after one year by signing up again through the official offer. Microsoft sends a reminder before the anniversary. If you exhaust the credit early, the documented way to keep using services is to upgrade to pay-as-you-go. The offer is limited to one student subscription per eligible customer."
    },
    {
      "question": "Why does a stopped Azure virtual machine still consume credit?",
      "answer": "A VM in Stopped (Allocated) state still incurs compute charges. Confirm Stopped (Deallocated) to stop instance compute billing. Disks and some networking resources can still incur charges after deallocation."
    },
    {
      "question": "Does an Azure for Students invoice mean I owe money?",
      "answer": "Microsoft says student subscriptions can receive an invoice showing the previous month's usage covered by student credit, with no separate payment required. Check which subscription and plan the invoice belongs to; upgraded or other paid subscriptions follow their own billing terms."
    }
  ]
}
---

Azure for Students gives eligible university students $100 in cloud credit to use within 12 months, with no credit card required at signup. When the credit runs out, Azure disables an unupgraded subscription.

The [official student offer](https://azure.microsoft.com/en-us/free/students/) is useful for deploying a course API, learning how a database connects to an application, or trying a cloud deployment from start to finish. I would claim it with one specific experiment in mind, including time to export the data and clean up afterward.

## Check eligibility before applying

The [offer terms](https://azure.microsoft.com/en-us/pricing/offers/ms-azr-0170p/) require you to:

- Be **18 or older**.
- Attend an accredited, degree-granting two-year or four-year institution as a full-time student.
- Verify academic status using your institution's email address.

MOOCs and professional training from for-profit organizations are excluded. Each eligible customer is limited to one student subscription, and the benefit is personal and nontransferable.

The terms describe availability in more than 140 countries where Azure is commercially available, with sovereign-cloud exclusions. Use your real location and check availability during registration.

GitHub Education has its own eligibility rules. Being verified there does not replace Azure's checks. My [GitHub Student Developer Pack guide, in Chinese](/blog/github-student-developer-pack), covers that broader starting point.

The offer has no single published campaign closing date, although the terms say activations are limited. Once activated, record your own 12-month expiration date.

## Separate the $100 credit from free service allowances

The **$100 is a total credit for the 12-month period**. It can offset eligible Azure usage; it cannot be withdrawn or transferred to another subscription.

The student account also includes specified free service quantities. Some are available for 12 months to new Azure customers; others have ongoing monthly free allowances. Check the exact service, tier, region, eligibility, and included quantity before creating a resource.

Usage within a qualifying free allowance follows that service's free rules. Eligible usage beyond the allowance consumes credit. A free service listing does not make every configuration of that product free.

The [exclusions](https://azure.microsoft.com/en-us/pricing/offers/ms-azr-0170p/) include Azure Marketplace offers, third-party branded products, support plans, and Visual Studio subscriptions. Check a Marketplace product's own price and trial terms before using it.

The [Education Hub FAQ](https://learn.microsoft.com/en-us/azure/education-hub/azure-dev-tools-teaching/program-faq#azure-for-students) limits the offer to education, teaching, noncommercial research, and designing, developing, testing, and demonstrating applications for those purposes. Choose a subscription appropriate to the intended use for a commercial project.

**Azure for Students Starter** is a separate offer with access to a limited set of free service tiers. The ordinary Azure free account also has different trial and payment conditions. For the credit discussed here, choose **Azure for Students**.

## Apply, then verify the subscription

Open the [official Azure for Students page](https://azure.microsoft.com/en-us/free/students/) and select **Start free**.

1. Sign in with your own Microsoft account and prepare an institution email address that can receive mail.
2. Complete the identity, location, and academic verification requested by the signup page.
3. Review and accept the student offer terms.
4. In the [Azure portal](https://portal.azure.com/), search for **Subscriptions** and confirm the new subscription is Azure for Students.
5. Record the credit expiration date, and select this subscription when creating your first resource.

Student signup requires no credit card. If a page asks for one, check whether you entered the ordinary free account flow or an upgrade flow. For unresolved academic verification problems, use [Azure support](https://azure.microsoft.com/en-us/support/).

## Find the balance and the services consuming it

Sign in to [Microsoft Azure Sponsorships](https://www.microsoftazuresponsorships.com/) with the account used for the student subscription.

Microsoft's [disabled student subscription guide](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/azurestudents-subscription-disabled) describes the relevant views:

- **Balance** shows used and remaining credit, with the expiration date below the chart.
- **Usage** lets you select the student subscription and inspect service names, units, and credit consumption in USD.

Check Usage after your first experiment. It is easier to identify an unexpected resource while you still remember what you created.

For a small experiment, I would keep its resources in a dedicated group such as `student-api-lab`. Before deleting the group, export the files, database, and configuration you want to retain. **Deleting a resource group also deletes its resources**, so check that it contains only the experiment you intend to remove.

## Credit exhaustion, renewal, and paid upgrades

The [Education Hub FAQ](https://learn.microsoft.com/en-us/azure/education-hub/azure-dev-tools-teaching/program-faq#azure-for-students) and [subscription guide](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/azurestudents-subscription-disabled) describe these cases:

| Your situation | What happens next |
| --- | --- |
| Credit runs out before the anniversary | An unupgraded subscription and its services are disabled; continued use requires a pay-as-you-go upgrade |
| One year is approaching and you remain eligible | Watch for the renewal email and sign up again through the official student offer |
| Twelve months end without renewal or upgrade | Credit expires and the subscription is disabled |
| You explicitly upgrade to pay-as-you-go | Paid terms apply; check any remaining free service eligibility, quantities, and original expiry dates |

**Spending the student credit does not automatically enroll you in pay-as-you-go.** Once you have explicitly upgraded, the paid plan's billing rules apply.

Renewal is available after a year for eligible students. For early exhaustion, Microsoft's documented continuation route is an upgrade. You can also pause cloud experiments and keep developing locally.

Export important data before expiry. The FAQ mentions a 90-day window to upgrade after the free subscription ends, while also saying deployed products are decommissioned and inaccessible. Complete backups while you can still access the services.

If you choose a paid upgrade, review budget alerts too. Microsoft's [budget documentation](https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets) says a threshold triggers notifications while resources keep consuming. An email alert does not stop a VM or delete resources.

## Finish a VM experiment by checking its state

Shutting down inside a VM can leave Azure showing **Stopped (Allocated)**. Instance compute is still billed in that state.

To stop instance compute billing, stop and deallocate the VM in Azure, then confirm **Stopped (Deallocated)**. Disks and some networking resources can still incur charges after deallocation. The [VM states and billing reference](https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing) documents both cases.

Before deploying, use the [Azure pricing calculator](https://azure.microsoft.com/en-us/pricing/calculator/) with the intended region, size, running time, and supporting resources. Spread over a year, $100 is roughly $8.33 per month; that is a useful scale for deciding what should stay running.

If you only need a portfolio or a browser-based utility, my [Cloudflare Workers static tool guide](/en/blog/cloudflare-workers-free-tool) offers another starting point. Save the student credit for cloud features you want to learn.

Deploy one small application, inspect its usage, export what matters, and clean up the resources. That complete loop is a useful result to take away from the credit.
