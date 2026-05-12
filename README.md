# AmerX Preqin Integration — Salesforce LWC

A Lightning Web Component that renders a Preqin-style investor intelligence panel alongside a legacy subscriptions table. Built as a mock integration demo for Financial Services Cloud (FSC) environments.

## What's Included

- **`amerxPreqinIntegration`** — Full LWC with:
  - Left panel: paginated contact/subscription table with asset class indicator dots (PE, VC, RE, HF, INF, NR, PD, SEC)
  - Right panel: Preqin-branded accordion with investor details (AUM, allocations, asset class breakdowns)
  - Asset class filter, name/location search, Previous/Next pagination
  - All data is hardcoded mock data — no Apex, no wire adapters, no org data required

## Deploy

```bash
sf project deploy start \
  --source-dir force-app/main/default/lwc/amerxPreqinIntegration \
  --target-org <your-org-alias>
```

Then add `amerxPreqinIntegration` to any Account record page via Lightning App Builder.

## Requirements

- Salesforce CLI (`sf`)
- API version 66.0+

## Mock Data

The component ships with 10 fictional contacts based on the CalPERS public pension fund profile. Swap the `MOCK_CONTACTS` and `PREQIN_DATA` constants in `amerxPreqinIntegration.js` to match your demo account.
