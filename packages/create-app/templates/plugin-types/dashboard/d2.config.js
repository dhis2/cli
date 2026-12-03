/** @type {import('@dhis2/cli-app-scripts').D2Config} */
const config = {
    type: 'app',

    entryPoints: {
        // Local development harness only (renders Plugin.tsx with mocked
        // props). Remove before release if you don't want an app entry.
        app: './src/App.tsx',
        plugin: './src/Plugin.tsx',
    },

    // Required: DHIS2 core only lists plugins with pluginType DASHBOARD
    // (or no pluginType) in the Dashboard app's item selector.
    pluginType: 'DASHBOARD',

    viteConfigExtensions: './viteConfigExtensions.mts',
}

module.exports = config
