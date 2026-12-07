---
title: Create a new app
sidebar_label: Create new app
id: create-app
slug: '/cli/create-app'
---

# @dhis2/create-app

This package publishes a package that follows the convention of [npm create](https://docs.npmjs.com/cli/v11/commands/npm-init#synopsis).

This allows users to create a new DHIS2 web application by running the command:

```sh
# with pnpm
pnpm create @dhis2/app project-name --yes
#
```

```sh
# with npm
npx @dhis2/create-app --yes
# or npm create @dhis2/app -- --yes
```

By passing `--yes` argument, this will create a new DHIS2 web application using the default options without prompting (using `pnpm` as a package manager, `TypeScript` as the language, and the default `basic` template, without git hooks or CI workflows).

If you omit the `--yes` argument (`pnpm create @dhis2/app project-name`), then you will be prompted and guided through a wizard to choose your options.

You can run the commands in `debug` mode to get more verbose logs by passing the `--debug` option (`pnpm create @dhis2/app project-name --debug`).

# CLI options

Instead of going through the wizard, you can pass arguments to specify the options to use when creating a new app.

You can run `pnpm create @dhis2/app@alpha --help` for the list of options available:

```sh
--yes, -y                                 Skips interactive setup questions,
                                            using default options to create the
                                            new app (TypeScript, pnpm, basic
                                            template) [boolean] [default: false]
  --typescript, --ts, --typeScript          Use TypeScript or JS       [boolean]
  --template                                Which template to use (basic,
                                            react-router, plugin, or GitHub
                                            template specifier)         [string]
  --pluginType, --plugin-type               Which kind of plugin to scaffold
                                            when using the plugin template
                                            (implies --template plugin)
     [string] [choices: "form-field", "enrollment", "bulk-data-entry", "dashboard"]
  --packageManager, --package,              Package Manager
  --packagemanager                                                      [string]
  --gitHooks, --git-hooks, --githooks       Set up git hooks: husky +
                                            lint-staged on pre-commit and
                                            commitlint on commit-msg (built-in
                                            templates only)            [boolean]
  --ci                                      Add GitHub Actions workflows using
                                            dhis2/workflows-platform (built-in
                                            templates with pnpm only)  [boolean]
```

## Git hooks and CI

The built-in templates come with two optional parts. Both are opt-in: pass the flag, or answer yes when the wizard asks.

-   **Git hooks** (`--git-hooks`): a [husky](https://typicode.github.io/husky/) pre-commit hook that runs ESLint and Prettier on staged files with [lint-staged](https://github.com/lint-staged/lint-staged), and a commit-msg hook that checks commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) using `@dhis2/config-commitlint`. The CLI initialises a git repository for the app (unless it is created inside an existing one) so the hooks are installed straight away.
-   **CI workflows** (`--ci`): GitHub Actions workflows in `.github/workflows` that lint commit messages, lint and test the app on every push, and lint pull request titles, using the shared [dhis2/workflows-platform](https://github.com/dhis2/workflows-platform) reusable workflows. A job that publishes releases to the [App Hub](https://apps.dhis2.org) is included but commented out. These workflows require pnpm, so they are only added to pnpm apps.

For example, to create an app with both:

```sh
pnpm create @dhis2/app project-name --yes --git-hooks --ci
```

## Plugin template

`--template plugin` scaffolds a [DHIS2 plugin](https://developers.dhis2.org/docs/plugins/general-plugin-guide/) in TypeScript. JavaScript is not supported for plugins yet, so `--no-typescript` with `--template plugin` is an error. Pick the kind of plugin with `--pluginType`. You are prompted for it if you don't pass it, and it is required when using `--yes`:

| `--pluginType`    | Host app                                     | `pluginType` in `d2.config.js` |
| ----------------- | -------------------------------------------- | ------------------------------ |
| `form-field`      | Capture: a field in an event/enrollment form | `CAPTURE_FORM_FIELD`           |
| `enrollment`      | Capture: enrollment dashboard / event pages  | `CAPTURE_ENROLLMENT`           |
| `bulk-data-entry` | Bulk data entry from working lists           | `TRACKER_BULK_DATA_ENTRY`      |
| `dashboard`       | Dashboard app: a dashboard item              | `DASHBOARD`                    |

The generated project contains:

-   `src/Plugin.tsx`: the plugin component, exposed as the `plugin` entry point
-   `src/types/plugin.ts`: TypeScript types for the props the host app passes
-   `src/App.tsx`: a local development harness that renders the plugin with mocked props, so `pnpm start` works without a host app. Remove `entryPoints.app` from `d2.config.js` before release if you don't want it installed as an app.

The Capture app does not read `pluginType`; the other values are a naming convention that describes the plugin in `/api/apps` and the App Hub. Dashboard plugins must use `DASHBOARD`.

## Community templates

The CLI also supports installing templates developed by the community using a GitHub repository URL or `owner/repo` specifier. These templates are maintained outside the CLI, so you should review the source code before using them in your project.

Here are some of the available community templates:

### Tailwind + React Router

React Router DHIS2 app template with Tailwind CSS.

Repository: [https://github.com/derrick-nuby/dhis2-ts-tailwind-react-router](https://github.com/derrick-nuby/dhis2-ts-tailwind-react-router)

```sh
pnpm create @dhis2/app my-app --template https://github.com/derrick-nuby/dhis2-ts-tailwind-react-router
```

Main components: Tailwind CSS, React Router
Organisation: HISP Rwanda
Developed by: [Derrick Iradukunda](https://github.com/derrick-nuby)

If you would like to promote your own community template, you can open a PR for the [CLI docs](https://github.com/dhis2/cli/blob/master/docs/commands/create-app.md) including template URL and installation steps, and any other relevant information.

## Examples

Here are some examples of how you can use the CLI

```sh
# create a new app using the default settings (pnpm, TypeScript, basic template)
pnpm create @dhis2/app my-app --yes

# use the default settings but override the template
pnpm create @dhis2/app my-app --yes --template react-router

# scaffold a Capture form field plugin
pnpm create @dhis2/app my-plugin --template plugin --pluginType form-field

# scaffold a Dashboard plugin with the other defaults (--pluginType implies --template plugin)
pnpm create @dhis2/app my-plugin --yes --pluginType dashboard

# use a custom template from GitHub (owner/repo)
pnpm create @dhis2/app my-app --template owner/repo

# use a custom template from GitHub with a branch/tag/commit
pnpm create @dhis2/app my-app --template owner/repo#main

# use a full GitHub URL
pnpm create @dhis2/app my-app --template https://github.com/owner/repo

# use yarn as a package manager (and prompt for other settings)
pnpm create @dhis2/app my-app --packageManager yarn

# use yarn, JavaScript and the react-router template
pnpm create @dhis2/app my-app --packageManager yarn --no-typescript --template react-router

# run in debug mode
pnpm create @dhis2/app my-app --debug
```
