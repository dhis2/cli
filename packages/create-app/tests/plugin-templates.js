const path = require('path')
const fs = require('fs-extra')
const test = require('tape')
const {
    pluginBaseTemplateDirectory,
    pluginTypes,
    pluginTypeValues,
    isValidPluginType,
    getPluginOverlayDirectory,
    resolvePluginOptions,
    assertPluginTypeChosen,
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

test('plugin base template has the shared project files', (t) => {
    const required = [
        'package.json',
        'tsconfig.json',
        'pnpm-lock.yaml',
        'pnpm-workspace.yaml',
        'viteConfigExtensions.mts',
        'src/App.test.tsx',
        'src/App.module.css',
    ]
    required.forEach((file) =>
        t.ok(
            fs.existsSync(path.join(pluginBaseTemplateDirectory, file)),
            `base has ${file}`
        )
    )
    t.notOk(
        fs.existsSync(path.join(pluginBaseTemplateDirectory, 'd2.config.js')),
        'd2.config.js comes from the overlay'
    )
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
