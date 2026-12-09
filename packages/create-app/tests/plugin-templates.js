const os = require('os')
const path = require('path')
const fg = require('fast-glob')
const fs = require('fs-extra')
const test = require('tape')
const {
    basicTemplateDirectory,
    basicOnlyEntries,
    copyPluginTemplate,
    pluginBaseTemplateDirectory,
    pluginTypes,
    pluginTypeValues,
    isValidPluginType,
    getPluginOverlayDirectory,
    resolvePluginOptions,
    assertPluginTypeChosen,
    assertPluginLanguage,
} = require('../src/utils/pluginTemplates')

test('resolvePluginOptions', (t) => {
    t.deepEqual(
        resolvePluginOptions({ template: 'plugin', pluginType: undefined }),
        { template: 'plugin', pluginType: undefined },
        'plugin type is left for the prompt when not passed'
    )
    t.deepEqual(
        resolvePluginOptions({ template: 'plugin', pluginType: 'dashboard' }),
        { template: 'plugin', pluginType: 'dashboard' },
        'explicit plugin type is kept'
    )
    t.deepEqual(
        resolvePluginOptions({ template: undefined, pluginType: 'enrollment' }),
        { template: 'plugin', pluginType: 'enrollment' },
        '--pluginType on its own implies the plugin template'
    )
    t.deepEqual(
        resolvePluginOptions({ template: 'basic', pluginType: undefined }),
        { template: 'basic', pluginType: undefined },
        'non-plugin templates have no plugin type'
    )
    t.deepEqual(
        resolvePluginOptions({ template: undefined, pluginType: undefined }),
        { template: undefined, pluginType: undefined },
        'nothing passed leaves both undecided'
    )
    t.throws(
        () =>
            resolvePluginOptions({
                template: 'basic',
                pluginType: 'dashboard',
            }),
        /--pluginType can only be used with --template plugin/,
        '--pluginType with a non-plugin template is rejected'
    )
    t.end()
})

test('plugin type validation', (t) => {
    t.deepEqual(pluginTypeValues, [
        'form-field',
        'enrollment',
        'bulk-data-entry',
        'dashboard',
    ])
    t.ok(isValidPluginType('dashboard'), 'dashboard is valid')
    t.notOk(isValidPluginType('tracker'), 'unknown type is invalid')
    t.throws(
        () => getPluginOverlayDirectory('tracker'),
        /Unknown plugin type "tracker"/,
        'unknown overlay throws'
    )
    t.end()
})

test('plugin project is assembled from basic template, plugin base and overlay', (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'create-app-plugin-'))
    t.teardown(() => fs.removeSync(tmp))

    pluginTypeValues.forEach((value) => {
        const dest = path.join(tmp, value)
        copyPluginTemplate(value, dest)

        // from the basic template
        ;[
            'package.json',
            'pnpm-lock.yaml',
            'pnpm-workspace.yaml',
            'tsconfig.json',
            'eslint.config.mjs',
            'viteConfigExtensions.mts',
            'types/global.d.ts',
        ].forEach((file) =>
            t.ok(fs.existsSync(path.join(dest, file)), `${value} has ${file}`)
        )
        // from the plugin base and the overlay
        ;[
            'README.md',
            'i18n/en.pot',
            'src/App.test.tsx',
            'src/App.module.css',
            'd2.config.js',
            'src/App.tsx',
            'src/Plugin.tsx',
            'src/types/plugin.ts',
        ].forEach((file) =>
            t.ok(fs.existsSync(path.join(dest, file)), `${value} has ${file}`)
        )
        t.notOk(
            fs.existsSync(path.join(dest, 'src/components')),
            `${value} has none of the basic app's code`
        )
        t.equal(
            fs.readFileSync(path.join(dest, 'README.md'), 'utf8'),
            fs.readFileSync(
                path.join(pluginBaseTemplateDirectory, 'README.md'),
                'utf8'
            ),
            `${value} gets the plugin README`
        )
        t.equal(
            fs.readFileSync(path.join(dest, 'd2.config.js'), 'utf8'),
            fs.readFileSync(
                path.join(getPluginOverlayDirectory(value), 'd2.config.js'),
                'utf8'
            ),
            `${value} gets the overlay's d2.config.js`
        )
    })
    t.end()
})

test('plugin base does not copy files from the basic template', (t) => {
    const files = fg.sync('**/*', {
        cwd: pluginBaseTemplateDirectory,
        dot: true,
        ignore: ['node_modules/**', '.d2/**'],
    })
    files.forEach((file) => {
        const basicFile = path.join(basicTemplateDirectory, file)
        const topLevel = file.split('/')[0]
        // a file the basic layer also provides would be a second copy to keep in sync
        t.ok(
            !fs.existsSync(basicFile) || basicOnlyEntries.includes(topLevel),
            `${file} is plugin-specific (or replaces a basic-only file)`
        )
    })
    t.end()
})

test('each plugin overlay has the files it needs', (t) => {
    pluginTypes.forEach(({ value, pluginType }) => {
        const dir = getPluginOverlayDirectory(value)
        ;[
            'd2.config.js',
            'src/App.tsx',
            'src/Plugin.tsx',
            'src/types/plugin.ts',
        ].forEach((file) =>
            t.ok(fs.existsSync(path.join(dir, file)), `${value} has ${file}`)
        )

        const config = require(path.join(dir, 'd2.config.js'))
        t.equal(config.type, 'app', `${value} is an app`)
        t.equal(
            config.entryPoints.plugin,
            './src/Plugin.tsx',
            `${value} declares the plugin entry point`
        )
        t.equal(
            config.pluginType,
            pluginType,
            `${value} uses pluginType ${pluginType}`
        )
        t.ok(
            /^[A-Z0-9-_]+$/.test(config.pluginType),
            `${value} pluginType passes app-platform validation`
        )
    })
    t.end()
})

test('assertPluginTypeChosen', (t) => {
    t.throws(
        () =>
            assertPluginTypeChosen({
                template: 'plugin',
                pluginType: undefined,
            }),
        /--pluginType is required with --template plugin/,
        'plugin template without a plugin type throws'
    )
    t.doesNotThrow(
        () =>
            assertPluginTypeChosen({
                template: 'plugin',
                pluginType: 'dashboard',
            }),
        'plugin template with a plugin type is accepted'
    )
    t.doesNotThrow(
        () =>
            assertPluginTypeChosen({
                template: 'basic',
                pluginType: undefined,
            }),
        'non-plugin templates do not need a plugin type'
    )
    t.end()
})

test('assertPluginLanguage', (t) => {
    t.throws(
        () => assertPluginLanguage({ template: 'plugin', typeScript: false }),
        /only supports TypeScript/,
        'plugin template with JavaScript throws'
    )
    t.doesNotThrow(
        () => assertPluginLanguage({ template: 'plugin', typeScript: true }),
        'plugin template with TypeScript is accepted'
    )
    t.doesNotThrow(
        () => assertPluginLanguage({ template: 'basic', typeScript: false }),
        'other templates can still use JavaScript'
    )
    t.end()
})
