const { execSync } = require('child_process')
const path = require('path')
const { reporter, exec, chalk } = require('@dhis2/cli-helpers-engine')
const { confirm, input, select } = require('@inquirer/prompts')
const fg = require('fast-glob')
const fs = require('fs-extra')
const { default: getPackageManager } = require('./utils/getPackageManager')
const {
    copyPluginTemplate,
    pluginTypes,
    pluginTypeValues,
    resolvePluginOptions,
    assertPluginTypeChosen,
    assertPluginLanguage,
} = require('./utils/pluginTemplates')
const resolveExternalTemplateSource = require('./utils/resolveExternalTemplateSource')

process.on('uncaughtException', (error) => {
    if (error instanceof Error && error.name === 'ExitPromptError') {
        console.log('👋 until next time!')
    } else {
        // Rethrow unknown errors
        throw error
    }
})

const templates = {
    templateRoot: path.join(__dirname, '../templates'),
    templateWithList: path.join(
        __dirname,
        '../templates/template-ts-dataelements'
    ),

    templateWithReactRouter: path.join(
        __dirname,
        '../templates/template-ts-dataelements-react-router'
    ),
}

const commandHandler = {
    command: '*', // default command
    description: 'Initialize a new DHIS2 web application',
    builder: {
        yes: {
            description:
                'Skips interactive setup questions, using default options to create the new app (TypeScript, pnpm, basic template, no git hooks or CI workflows)',
            type: 'boolean',
            default: false,
            alias: 'y',
        },
        typescript: {
            description: 'Use TypeScript or JS',
            type: 'boolean',
            alias: ['ts', 'typeScript'],
        },
        template: {
            description:
                'Which template to use (basic, react-router, plugin, or GitHub template specifier)',
            type: 'string',
        },
        pluginType: {
            description:
                'Which kind of plugin to scaffold (implies --template plugin). Required with --template plugin when using --yes',
            type: 'string',
            choices: pluginTypeValues,
            alias: ['plugin-type', 'plugintype'],
        },
        packageManager: {
            description: 'Package Manager',
            type: 'string',
            alias: ['package', 'packagemanager'],
        },
        gitHooks: {
            description:
                'Set up git hooks: husky + lint-staged on pre-commit and commitlint on commit-msg (built-in templates only)',
            type: 'boolean',
            alias: ['git-hooks', 'githooks'],
        },
        ci: {
            description:
                'Add GitHub Actions workflows using dhis2/workflows-platform (built-in templates with pnpm only)',
            type: 'boolean',
        },
    },
}

// Files that only belong in the generated app when the matching option is enabled
const gitHooksFiles = ['.husky', 'commitlint.config.mjs']
const gitHooksDevDependencies = [
    'husky',
    'lint-staged',
    '@commitlint/cli',
    '@dhis2/config-commitlint',
]
const ciFiles = ['.github']

// Build output that testing a template locally leaves behind (the entries in the
// templates' .gitignore files), removed before a template is copied
const templateBuildOutput = ['node_modules', '.d2', 'build', 'src/locales']

// A git work tree has a .git directory (or, for worktrees and submodules, a .git file)
// in the directory itself or one of its parents. Checked on disk rather than by running
// git, so it needs no external command.
const isInsideGitRepo = (dir) => {
    let current = path.resolve(dir)
    let parent = path.dirname(current)
    while (!fs.existsSync(path.join(current, '.git'))) {
        if (parent === current) {
            return false
        }
        current = parent
        parent = path.dirname(current)
    }
    return true
}

const getBuiltInTemplateDirectory = (templateName) => {
    if (templateName === 'basic') {
        return templates.templateWithList
    }

    if (templateName === 'react-router') {
        return templates.templateWithReactRouter
    }

    return null
}

const command = {
    command: '[app]',
    builder: (yargs) => {
        yargs.command(commandHandler)
    },
    handler: async (argv) => {
        let name = argv._[0] || argv.name

        const useDefauls = argv.yes

        if (!name) {
            name = await input({
                type: 'input',
                name: 'name',
                message: 'What is the name of the project?',
                required: true,
            })
            reporter.log(`name of project: ${name}`)
        }

        let resolvedPluginOptions
        try {
            resolvedPluginOptions = resolvePluginOptions({
                template: argv.template,
                pluginType: argv.pluginType,
            })
        } catch (error) {
            reporter.error(error.message)
            process.exit(1)
        }

        const selectedOptions = {
            typeScript: argv.typescript ?? true,
            packageManager:
                argv.packageManager ?? getPackageManager() ?? 'pnpm',
            templateSource: resolvedPluginOptions.template ?? 'basic',
            pluginType: resolvedPluginOptions.pluginType,
        }

        if (!useDefauls) {
            if (resolvedPluginOptions.template === undefined) {
                const template = await select({
                    message: 'Select a template',
                    default: 'basic',
                    choices: [
                        { name: 'Basic Template', value: 'basic' },
                        {
                            name: 'Template with React Router',
                            value: 'react-router',
                        },
                        {
                            name: 'Plugin (Capture or Dashboard)',
                            value: 'plugin',
                        },
                        {
                            name: 'Custom template from Git',
                            value: 'custom-git',
                        },
                    ],
                })

                if (template === 'custom-git') {
                    selectedOptions.templateSource = await input({
                        message:
                            'Enter GitHub template specifier (e.g. owner/repo#main)',
                        required: true,
                    })
                } else {
                    selectedOptions.templateSource = template
                }
            }

            if (
                selectedOptions.templateSource === 'plugin' &&
                argv.pluginType === undefined
            ) {
                selectedOptions.pluginType = await select({
                    message: 'Which kind of plugin?',
                    choices: pluginTypes.map(({ name, value }) => ({
                        name,
                        value,
                    })),
                })
            }

            // plugins are TypeScript-only, so don't ask
            if (
                argv.typeScript === undefined &&
                selectedOptions.templateSource !== 'plugin'
            ) {
                const language = await select({
                    message: 'Select a language',
                    default: 'ts',
                    choices: [
                        { name: 'JavaScript', value: 'js' },
                        { name: 'TypeScript', value: 'ts' },
                    ],
                })

                selectedOptions.typeScript = language === 'ts'
            }
        }

        // With --yes there is no prompt, so --pluginType must be passed
        try {
            assertPluginTypeChosen({
                template: selectedOptions.templateSource,
                pluginType: selectedOptions.pluginType,
            })
            assertPluginLanguage({
                template: selectedOptions.templateSource,
                typeScript: selectedOptions.typeScript,
            })
        } catch (error) {
            reporter.error(error.message)
            process.exit(1)
        }

        // git hooks and CI only apply to the built-in templates; a custom template
        // ships whatever its author included
        const builtInTemplate =
            getBuiltInTemplateDirectory(selectedOptions.templateSource) !== null
        // the dhis2/workflows-platform@v2 reusable workflows are pnpm-only
        const ciSupported =
            builtInTemplate && selectedOptions.packageManager === 'pnpm'

        if (argv.ci && !ciSupported) {
            reporter.warn(
                'CI workflows are only available for the built-in templates with pnpm - skipping them.'
            )
        }

        // both are opt-in: off unless passed as a flag or confirmed in the wizard
        selectedOptions.gitHooks = builtInTemplate && (argv.gitHooks ?? false)
        selectedOptions.ci = ciSupported && (argv.ci ?? false)

        if (!useDefauls) {
            if (builtInTemplate && argv.gitHooks === undefined) {
                selectedOptions.gitHooks = await confirm({
                    message:
                        'Set up git hooks (lint and format staged files, check commit messages)?',
                    default: false,
                })
            }

            if (ciSupported && argv.ci === undefined) {
                selectedOptions.ci = await confirm({
                    message:
                        'Add GitHub Actions workflows (lint, test, commit and PR title checks)?',
                    default: false,
                })
            }
        }

        reporter.info(
            `Initialising a new project using "${selectedOptions.packageManager}" as a package manager.`
        )

        if (selectedOptions.packageManager === 'yarn') {
            reporter.warn(
                'We recommend using "pnpm" as a package manager for new projects. Yarn 1 will be deprecated in future versions of the CLI.'
            )
        }
        // create the folder where the template will be generated
        let cwd = process.cwd()
        cwd = path.join(cwd, name)

        if (fs.existsSync(cwd)) {
            reporter.error(
                `The folder "${name}" already exists. Please either delete it, or choose a different name.`
            )
            process.exit(1)
        }

        reporter.info(`${chalk.cyan('Selected options:')}`)
        for (const [x, y] of Object.entries(selectedOptions)) {
            if (y !== undefined) {
                reporter.info(`    ${x}: ${y}`)
            }
        }

        try {
            // In local development, building or testing a template leaves build output
            // (node_modules, .d2, build, src/locales) in its folder; remove it so it isn't
            // copied into the new app. Only in the dhis2/cli checkout itself (its root has
            // .git), not in an installed copy of the CLI.
            const cliRoot = path.resolve(__dirname, '../../..')
            if (fs.existsSync(path.join(cliRoot, '.git'))) {
                const templateFolders = fs
                    .readdirSync(templates.templateRoot, {
                        withFileTypes: true,
                    })
                    .filter((entry) => entry.isDirectory())
                templateFolders.forEach((folder) => {
                    templateBuildOutput.forEach((output) =>
                        fs.removeSync(
                            path.join(
                                templates.templateRoot,
                                folder.name,
                                output
                            )
                        )
                    )
                })
                reporter.debug('Removed build output from the templates')
            }
        } catch (err) {
            reporter.debug(err)
        }

        reporter.info('Copying template files')
        let resolvedExternalTemplate
        try {
            const builtInTemplatePath = getBuiltInTemplateDirectory(
                selectedOptions.templateSource
            )

            if (selectedOptions.templateSource === 'plugin') {
                copyPluginTemplate(selectedOptions.pluginType, cwd)
            } else if (builtInTemplatePath) {
                fs.copySync(builtInTemplatePath, cwd)
            } else {
                resolvedExternalTemplate = await resolveExternalTemplateSource(
                    selectedOptions.templateSource
                )
                fs.copySync(resolvedExternalTemplate.templatePath, cwd)
            }
        } catch (error) {
            reporter.error(
                error instanceof Error ? error.message : String(error)
            )
            process.exit(1)
        } finally {
            if (resolvedExternalTemplate) {
                await resolvedExternalTemplate.cleanup()
            }
        }

        const paths = {
            base: cwd,
            package: path.join(cwd, 'package.json'),
            config: path.join(cwd, 'd2.config.js'),
            pnpmLock: path.join(cwd, 'pnpm-lock.yaml'),
            pnpmWorkspace: path.join(cwd, 'pnpm-workspace.yaml'),
            appRootFile: path.join(cwd, 'src/App.tsx'),
            appRootWrapperFile: path.join(cwd, 'src/AppWrapper.tsx'),
            initYarnLock: path.join(__dirname, '../templates/yarn.lock'),
            initNpmLock: path.join(__dirname, '../templates/package-lock.json'),
            initGitIgnore: path.join(__dirname, '../templates/gitignore'),
            initPrettierIgnore: path.join(
                __dirname,
                '../templates/prettierignore'
            ),
            readme: path.join(cwd, 'README.md'),
            huskyPreCommit: path.join(cwd, '.husky/pre-commit'),
        }

        // .gitignore file seems to be removed from the published npm package, so copying it separately here
        fs.copyFileSync(paths.initGitIgnore, path.join(cwd, '.gitignore'))
        // Without this, `format` rewrites the lockfile in Prettier's style, the next install
        // writes it back, and `lint` (prettier -c) fails. Custom templates may bring their own.
        const prettierIgnore = path.join(cwd, '.prettierignore')
        if (!fs.existsSync(prettierIgnore)) {
            fs.copyFileSync(paths.initPrettierIgnore, prettierIgnore)
        }

        const pnpm = selectedOptions.packageManager === 'pnpm'
        const npm = selectedOptions.packageManager === 'npm'
        const yarn = selectedOptions.packageManager === 'yarn'
        const pkgManager = selectedOptions.packageManager
        const typeScript = selectedOptions.typeScript

        // Default template is with PNPM with TypeScript - some modifications here for yarn/npm/JS
        const templateModifications = [
            [paths.package, true, (f) => f.replace('{{template-name}}', name)],
            [
                paths.appRootWrapperFile,
                true,
                (f) => f.replace('{{template-name}}', name),
            ],
            [paths.config, true, (f) => f.replace('{{template-name}}', name)],
            [
                paths.huskyPreCommit,
                !pnpm,
                (f) => f.replace(/pnpm/gm, npm ? 'npx' : pkgManager),
            ],
            [
                paths.readme,
                !pnpm,
                (f) =>
                    f
                        // the pnpm badge doesn't apply to yarn/npm projects
                        .replace(/^\[!\[pnpm\].*\n\n/m, '')
                        .replace(/pnpm/gm, pkgManager),
            ],
            [
                paths.package,
                yarn,
                (f) => f.replace(/"pnpm@.+"/gm, '"yarn@1.22.22"'),
            ],
            [
                paths.package,
                npm,
                (f) => f.replace(/"pnpm@.+"/gm, '"npm@10.8.2"'),
            ],
            [paths.package, !pnpm, (f) => f.replace(/pnpm/gm, pkgManager)],
            [paths.config, !typeScript, (f) => f.replace(/\.tsx/gm, '.jsx')],
            [
                paths.appRootFile,
                !typeScript,
                (f) => f.replace(/with TypeScript/gm, 'with JavaScript'),
            ],
        ]
        templateModifications.forEach(([filePath, condition, replaceFunc]) => {
            const fileExists = fs.existsSync(filePath)

            if (!condition || !fileExists) {
                if (!fileExists) {
                    reporter.debug(
                        `File "${filePath}" specified in the template does not exist. This is likely a problem with the CLI and should be reported to the core team.`
                    )
                }
                return
            }
            let fileContent = fs.readFileSync(filePath, {
                encoding: 'utf8',
            })

            fileContent = replaceFunc(fileContent)

            fs.writeFileSync(filePath, fileContent)
        })

        // strip the optional parts of the built-in templates that weren't selected
        if (builtInTemplate && !selectedOptions.ci) {
            ciFiles.forEach((file) => fs.removeSync(path.join(cwd, file)))
        }
        if (builtInTemplate && !selectedOptions.gitHooks) {
            gitHooksFiles.forEach((file) => fs.removeSync(path.join(cwd, file)))

            const packageJson = fs.readJsonSync(paths.package)
            delete packageJson.scripts?.prepare
            delete packageJson['lint-staged']
            gitHooksDevDependencies.forEach(
                (dependency) => delete packageJson.devDependencies?.[dependency]
            )
            fs.writeJsonSync(paths.package, packageJson, { spaces: 4 })
        }

        // copy correct lock file for npm/yarn
        if (!pnpm) {
            // ? copying yarn.lock or package-lock speeds installation a bit
            // ? but we could also just run "yarn install" and generate the lock file
            if (fs.existsSync(paths.pnpmLock)) {
                fs.removeSync(paths.pnpmLock)
            }
            if (fs.existsSync(paths.pnpmWorkspace)) {
                fs.removeSync(paths.pnpmWorkspace)
            }

            if (npm) {
                fs.copyFileSync(
                    paths.initNpmLock,
                    path.join(paths.base, 'package-lock.json')
                )
            } else {
                fs.copyFileSync(
                    paths.initYarnLock,
                    path.join(paths.base, 'yarn.lock')
                )
            }
        }

        // convert to JS
        if (!typeScript) {
            reporter.info('Preparing JavaScript template')
            reporter.info(`    Running '${pkgManager} install'`)

            await exec({
                cmd: pkgManager,
                args: ['install'],
                cwd: paths.base,
            })
            reporter.info('    Converting template to JS with tsc')
            await exec({
                cmd: 'npx',
                args: [
                    'tsc',
                    // 'node_modules/.bin/tsc',
                    '--project',
                    path.join(paths.base, 'tsconfig.json'),
                    '--noEmit',
                    false,
                    '--jsx',
                    'preserve',
                ],

                cwd: paths.base,
                pipe: argv.debug,
            })

            reporter.debug('    Deleting TS files')
            const filePathsToRemove = path.join(
                paths.base,
                '/src/**/*.{ts,tsx}'
            )
            const filesToRemove = await fg.glob(filePathsToRemove)

            filesToRemove.forEach((file) => {
                fs.removeSync(file)
            })

            if (fs.existsSync(path.join(paths.base, 'types'))) {
                fs.removeSync(path.join(paths.base, 'types'))
            }

            if (fs.existsSync(path.join(paths.base, 'tsconfig.json'))) {
                fs.removeSync(path.join(paths.base, 'tsconfig.json'))
            }

            reporter.info('Finished preparing JavaScript template')
        }

        // Initialise a git repository before installing, so that husky's "prepare"
        // script can install the git hooks. Skip if neither git hooks nor CI were
        // selected, if the app is created inside an existing repository (e.g. a
        // monorepo), or if git isn't available.
        const wantsGitRepo = selectedOptions.gitHooks || selectedOptions.ci
        if (wantsGitRepo && !isInsideGitRepo(paths.base)) {
            try {
                // Runs the user's own git from PATH: there is no fixed location to call
                // it from, and the command and its arguments are constant.
                const gitInitOptions = { cwd: paths.base, stdio: 'ignore' }
                execSync('git init --quiet', gitInitOptions) // NOSONAR
                reporter.info('Initialised a git repository')
            } catch (err) {
                reporter.warn(
                    'Could not initialise a git repository - git hooks (husky) will be set up the next time dependencies are installed inside a git repository.'
                )
                reporter.debug(err)
            }
        }

        reporter.info(`Running '${pkgManager} install'`)

        await exec({
            cmd: pkgManager,
            args: ['install'],
            cwd: paths.base,
            pipe: argv.debug,
        })

        // ToDo: setup the formatting on CLI project properly and avoid running it on scaffolding
        reporter.debug(`Running '${pkgManager} format' (prettier)`)
        await exec({
            cmd: pkgManager,
            args: npm ? ['run', 'format'] : ['format'],
            cwd: paths.base,
            pipe: argv.debug,
        })

        reporter.info(`${chalk.greenBright('Done!')}`)

        const cdCmd = name != '.' ? `cd ${name} && ` : ''
        reporter.print(
            `Run ${chalk.bold(
                `${cdCmd}${pkgManager} start`
            )} to launch your new DHIS2 application`
        )

        reporter.print(
            `${chalk.gray(
                `You can also run the web application with ${chalk.bold(
                    `${pkgManager} start --proxy https://YOUR_DHIS2_INSTANCE_URL`
                )} to create a proxy on localhost to a remote DHIS2 instance. Check https://developers.dhis2.org/docs/quickstart/quickstart-web#connecting-your-web-app-to-dhis2 for more information.`
            )}`
        )

        return
    },
}

module.exports = command
