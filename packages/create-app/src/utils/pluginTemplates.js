const path = require('path')

const templatesRoot = path.join(__dirname, '../../templates')

const pluginBaseTemplateDirectory = path.join(
    templatesRoot,
    'template-ts-plugin'
)

const pluginTypes = [
    {
        value: 'form-field',
        name: 'Capture: form field plugin',
        pluginType: 'CAPTURE_FORM_FIELD',
    },
    {
        value: 'enrollment',
        name: 'Capture: enrollment page plugin',
        pluginType: 'CAPTURE_TRACKER_ENROLLMENT',
    },
    {
        value: 'bulk-data-entry',
        name: 'Capture: bulk data entry plugin',
        pluginType: 'CAPTURE_TRACKER_BULK_DATA_ENTRY',
    },
    {
        value: 'dashboard',
        name: 'Dashboard plugin',
        pluginType: 'DASHBOARD',
    },
]

const defaultPluginType = 'form-field'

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

/**
 * Works out the template and plugin type from CLI args.
 * Passing --pluginType on its own implies --template plugin.
 */
const resolvePluginOptions = ({ template, pluginType }) => {
    if (pluginType !== undefined && template === undefined) {
        return { template: 'plugin', pluginType }
    }
    if (template === 'plugin') {
        return { template, pluginType: pluginType ?? defaultPluginType }
    }
    if (pluginType !== undefined) {
        throw new Error(
            `--pluginType can only be used with --template plugin (got --template ${template})`
        )
    }
    return { template, pluginType: undefined }
}

module.exports = {
    pluginBaseTemplateDirectory,
    pluginTypes,
    pluginTypeValues,
    defaultPluginType,
    isValidPluginType,
    getPluginOverlayDirectory,
    resolvePluginOptions,
}
