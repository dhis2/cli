/** @type {import('@dhis2/cli-app-scripts').D2Config} */
const config = {
    type: 'app',
    title: '{{template-name}}',
    minDHIS2Version: '2.40',
    // id: '<App Hub app ID>', // required to publish to the App Hub (https://apps.dhis2.org)

    entryPoints: {
        app: './src/AppWrapper.tsx',
    },

    viteConfigExtensions: './viteConfigExtensions.mts',
}

module.exports = config
