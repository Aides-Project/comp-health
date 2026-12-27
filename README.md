# Health

[简体中文](README.zh-Hans.md)

## Overview

Compare sleep and exercise from Polar Flow and Google Health and review weight trends privately.

**Before connecting**, choose which metrics the workspace host may read for your own review. Readings and calculated results appear temporarily on the authorized workspace device. Close the report to discard them. The host retains the connection until you disconnect it. Neither the Skill nor a model may see your records. Keep readings out of chat.

## Features

- Preview the Polar Flow and Google Health widgets in small, medium or large sizes under **Edit widgets**. The sleep and weight examples use fictional data. Previewing them never reads your records.
- Compare the last 7 days, 30 days or a custom period of 1 to 90 days with the previous period of equal length. Choose the primary source for totals. Check a second source alongside it without adding overlapping sessions.
- Review Polar sleep by its assigned date and Google wearable sleep by local wake date. Check the time offsets when clocks change. Time asleep can be unknown even when the full interval is known.
- Open individual Polar workouts to review duration, available distance and, if selected, average heart rate in beats per minute. Google exercise uses elapsed time including pauses. Fitbit and Pixel Watch records come through Google Health. Unidentified watches remain labeled Google wearable.
- Filter weight readings by scale or manual entry and choose kg or lb. Measurements on the same day stay separate in the details. For the period average, each measured day contributes its own daily average once. Weight readings are never labeled as watch readings.

## Getting started

1. In an Area, enable Health. Choose Polar Flow, Google Health or both. Check the selected workspace and account for each source. Google Health needs a profile set up with the same personal account in the mobile app first.
2. Start with sleep only. Select the sleep permission, read the disclosure, enable **Allow display of the selected health data** and complete the service sign-in. Select that connection in the Area. Enable only the sleep operation. Under **Allow these health metrics in this Area**, enable **Read sleep records**. Choose only native display.
3. Open **Polar Flow review** or **Google Health review** and select **Review health**. Choose **Sleep**, **Primary account** and **7 days**. The end date is included. If both sources are authorized for sleep, use **Compare separately**. Select **Run report** and check **Last sync**. Use **Refresh** for a new read or **Clear** to discard the result.
4. To add another metric, authorize it separately, enable its operation and turn on the matching metric in the Area. To pause access, disable that source in the Area. If a login expires, reconnect the intended account and review the selected resources again.
5. Add a widget in the same Area with one matching View enabled for that connection. Readings are hidden by default. Choose **Show one metric** and select a permitted metric to see its seven-day average, measured days and update time for up to a minute. Weight is in kg. Sleep and exercise use durations. Select **Hide reading** to clear it or **Open view** to return to the same account. Scrolling away, losing focus or losing access also clears the result. There is no automatic read or saved reading.

If the report is empty, check the selected dates, metric and account. A partial response leaves some dates unverified. Shorten the period if the request is too large. After a timeout, check connectivity before trying again. If rate limited, wait for the indicated delay. If a source is unavailable, check its approval status and keep using the other source independently.

## Examples

Ask the Skill “Did I sleep longer over the last seven nights than the previous seven?” It guides you to the private report. In a sample week with 35 hours across five recorded nights and two missing nights, the average is 7 hours. Check **Measured**, **Missing** and **Unknown** for both periods. **Change in average** compares the measured nights in each period. Unknown or overlapping sleep stays out of the average. Open **Daily details** to see which nights contributed.

To check several weigh-ins, choose Google Health, Weight and the dates. Switch between manual entries and scale readings, check the time of each measurement and repeat in your preferred unit. The report supports personal review only. It gives no diagnosis or treatment or training instructions.

## Requirements

Use Aides 0.8.6 or later with compatible client and server support for service 1, ecosystemServices 2, serviceGroups 1, widgetPresentation 1 and native health reports. This source checkout provides no provider registration. A login stays unavailable until the host has a reviewed configuration. The component makes no purchases.

- **Polar Flow** requires an authorized Flow account, [AccessLink v4](https://www.polar.com/polar-api-v4/), consent and an approved confidential token exchange. The operator must check the [Polar agreement](https://www.polar.com/en/legal/polar-api-agreement), intended use and attribution before enabling it. Keep Polar attribution on derived displays.
- **Google Health** requires a dedicated [OAuth client and linked personal profile](https://developers.google.com/health/setup). Use a listed test account during testing. Public access requires [restricted-scope verification and an annual security assessment](https://developers.google.com/health/app-verification), which can involve third-party fees for the operator. A Gmail or Drive connection cannot authorize this source.

## Permissions

Only user-requested native reads are supported. The workspace host sends the authorized query to the selected service and checks access before returning results. No persistent readings, background sync, notifications, model input, training, indexing, memory, ordinary log content, automation or export are supported. [Google Health data policies](https://developers.google.com/health/policies/health-api-developer-user-data-policy) apply to derived results too.

| Source | Resource | Permission |
| --- | --- | --- |
| Polar Flow | `sleep` | `sleep:read` |
| Polar Flow | `training` | `training_sessions:read` |
| Google Health | `sleep` | `googlehealth.sleep.readonly` |
| Google Health | `activity` | `googlehealth.activity_and_fitness.readonly` |
| Google Health | `weight` | `googlehealth.health_metrics_and_measurements.readonly` |

The Google [scope names](https://developers.google.com/health/data-types) use the prefix `https://www.googleapis.com/auth/`. Only weight is queried with the measurements permission.

In **Manage sources…**, turn off a metric in the Area and disable its operation to stop local access to it. To remove the connection, disconnect that account under **Settings → Accounts**. Revoke the grant at the provider too. To withdraw weight remotely, revoke the Google Health grant and reconnect with only the other desired metrics. Disconnecting leaves the original records at the service and other accounts untouched.

## Development

Use Node.js 24.12 or later. For this unreleased source, use local tools that support `connectors/` and `widgetPresentation` v1. The [pinned workflow tools](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020) support only the previous directory name. Set AIDES_COMPONENT_CLI to the absolute path of cli/index.mts in your local tools checkout. Use the CLI and SDK from that same revision. Before installation, check that `inspect` lists service v1, ecosystemServices v2, serviceGroups v1 and widgetPresentation v1 under hostRequirements.

~~~sh
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.0.0
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/health-1.0.0.zip dist/health-1.0.0.zip.sha256
~~~

In a disposable debug workspace, test installation, one source at a time, both together, denied access, revocation during a request and removal. Use synthetic data. Service requests use local dates with an inclusive start and exclusive end, up to 90 days per request. View-only fixtures check the package shapes and callers. Verify OAuth, runtime policy, timing and revocation independently in the host.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md). Never include real account details or health records in tests, issues or screenshots. Document user-facing changes in the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE) covers the component code. Provider terms still apply to access and data.
