/** @type {import('@dhis2/cli-app-scripts').D2Config} */
const config = {
    type: 'app',

    entryPoints: {
        // Local development harness only (renders Plugin.tsx with mocked
        // props). Remove before release if you don't want an app entry.
        app: './src/App.tsx',
        plugin: './src/Plugin.tsx',
    },

    // Convention for Capture plugins: CAPTURE_<KIND>. The Capture app does not
    // read this value (plugins are wired up in the Tracker Plugin
    // Configurator); it describes the plugin in /api/apps and the App Hub.
    pluginType: 'CAPTURE_TRACKER_BULK_DATA_ENTRY',

    viteConfigExtensions: './viteConfigExtensions.mts',
}

module.exports = config
