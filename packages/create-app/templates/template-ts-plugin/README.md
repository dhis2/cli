This DHIS2 plugin was bootstrapped with [DHIS2 Application Platform](https://github.com/dhis2/app-platform) using `pnpm create @dhis2/app --template plugin`.

## Project layout

| File                  | Purpose                                                                                                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/Plugin.tsx`      | The plugin itself. This is what the host app (Capture, Dashboard, …) renders inside an iframe. It receives its props from the host.                                                |
| `src/types/plugin.ts` | The props the host passes, typed from the host's source code.                                                                                                                      |
| `src/App.tsx`         | A **local development harness** that renders `Plugin.tsx` with mocked host props, so you can iterate with `pnpm start` without configuring a host. It is not used by the host app. |
| `d2.config.js`        | Declares the `plugin` entry point and the `pluginType`.                                                                                                                            |

## Available Scripts

### `pnpm start`

Runs the harness at [http://localhost:3000](http://localhost:3000) and the real plugin entry at [http://localhost:3000/plugin.html](http://localhost:3000/plugin.html).

### `pnpm test`

Runs the tests found in `/src`.

### `pnpm build`

Builds the app and plugin to `build/`. A deployable `.zip` can be found in `build/bundle`.

### `pnpm run deploy`

Deploys the built bundle to a DHIS2 instance (requires the App Management authority). Run `pnpm build` first. Note that `pnpm deploy` without `run` is a different, built-in pnpm command.

## Before releasing

The `app` entry point in `d2.config.js` only exists to run the local harness. If you don't want the harness to show up as an app in DHIS2, remove `entryPoints.app` (and `src/App.tsx`) before building for production.

## Learn More

-   [General plugin guide](https://developers.dhis2.org/docs/plugins/general-plugin-guide/)
-   [Capture plugins](https://developers.dhis2.org/docs/capture-plugins/developer/getting-started)
-   [Dashboard plugins](https://developers.dhis2.org/docs/dashboard-plugins/developer/getting-started)
-   [DHIS2 Application Platform](https://developers.dhis2.org/docs/app-platform/getting-started)
