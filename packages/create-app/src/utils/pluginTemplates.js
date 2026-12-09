const path = require('path')
const fs = require('fs-extra')

const templatesRoot = path.join(__dirname, '../../templates')

/**
 * A plugin project is built in three layers:
 *   1. the basic template, for package.json, lockfile, tsconfig, lint and
 *      build config, minus the app's own code, config and docs
 *   2. the plugin base: README, i18n, styles and the harness test
 *   3. the overlay for one plugin type: d2.config.js, App, Plugin and types
 * so dependency bumps and config changes are made once, in the basic template.
 */
const basicTemplateDirectory = path.join(
    templatesRoot,
    'template-ts-dataelements'
)

const pluginBaseTemplateDirectory = path.join(
    templatesRoot,
    'template-ts-plugin'
)

// Top-level entries of the basic template that belong to the basic app only
const basicOnlyEntries = ['src', 'd2.config.js', 'README.md', 'i18n']

const isSharedWithPlugin = (src) => {
    const [topLevel] = path
        .relative(basicTemplateDirectory, src)
        .split(path.sep)
    // build output and installs, in case the template was run in place
    const localOnly = ['node_modules', '.d2', 'build']
    return ![...basicOnlyEntries, ...localOnly].includes(topLevel)
}

const pluginTypes = [
    {
        value: 'form-field',
        name: 'Capture: form field plugin',
        pluginType: 'CAPTURE_FORM_FIELD',
    },
    {
        value: 'enrollment',
        name: 'Capture: enrollment page plugin',
        pluginType: 'CAPTURE_ENROLLMENT',
    },
    {
        value: 'bulk-data-entry',
        name: 'Bulk data entry plugin',
        pluginType: 'TRACKER_BULK_DATA_ENTRY',
    },
    {
        value: 'dashboard',
        name: 'Dashboard plugin',
        pluginType: 'DASHBOARD',
    },
]

const pluginTypeValues = pluginTypes.map(({ value }) => value)

const isValidPluginType = (value) => pluginTypeValues.includes(value)

const getPluginOverlayDirectory = (value) => {
    if (!isValidPluginType(value)) {
        throw new Error(
            `Unknown plugin type "${value}". Valid plugin types: ${pluginTypeValues.join(
                ', '
            )}`
        )
    }
    return path.join(templatesRoot, 'plugin-types', value)
}

/** Copies the three layers of a plugin project into `destination`. */
const copyPluginTemplate = (pluginType, destination) => {
    const overlay = getPluginOverlayDirectory(pluginType)
    fs.copySync(basicTemplateDirectory, destination, {
        filter: isSharedWithPlugin,
    })
    fs.copySync(pluginBaseTemplateDirectory, destination, { overwrite: true })
    fs.copySync(overlay, destination, { overwrite: true })
}

/**
 * Works out the template and plugin type from CLI args.
 * Passing --pluginType on its own implies --template plugin.
 */
const resolvePluginOptions = ({ template, pluginType }) => {
    if (pluginType !== undefined && template === undefined) {
        return { template: 'plugin', pluginType }
    }
    if (template === 'plugin') {
        return { template, pluginType }
    }
    if (pluginType !== undefined) {
        throw new Error(
            `--pluginType can only be used with --template plugin (got --template ${template})`
        )
    }
    return { template, pluginType: undefined }
}

/**
 * Throws if the plugin template was chosen without a plugin type, e.g.
 * `--template plugin --yes`, where there is no prompt to ask for one.
 */
const assertPluginTypeChosen = ({ template, pluginType }) => {
    if (template === 'plugin' && pluginType === undefined) {
        throw new Error(
            `--pluginType is required with --template plugin. Choose one of: ${pluginTypeValues.join(
                ', '
            )}`
        )
    }
}

/**
 * Throws if JavaScript was asked for with the plugin template. Plugins are
 * TypeScript-only for now: the host prop types are most of what the template
 * offers, and they don't survive the JS conversion.
 */
const assertPluginLanguage = ({ template, typeScript }) => {
    if (template === 'plugin' && typeScript === false) {
        throw new Error(
            'The plugin template only supports TypeScript for now. Remove --no-typescript to continue.'
        )
    }
}

module.exports = {
    assertPluginLanguage,
    basicTemplateDirectory,
    basicOnlyEntries,
    pluginBaseTemplateDirectory,
    copyPluginTemplate,
    pluginTypes,
    pluginTypeValues,
    isValidPluginType,
    getPluginOverlayDirectory,
    resolvePluginOptions,
    assertPluginTypeChosen,
}
