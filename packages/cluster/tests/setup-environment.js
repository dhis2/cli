const test = require('tape-await')
const { makeEnvironment, resolveConfiguration } = require('../src/common.js')
const defaults = require('../src/defaults.js')

const cache = (obj) => ({
    read: () => JSON.stringify(obj),
    write: () => {},
})

test('build runtime environment based on defaults', async function (t) {
    t.plan(1)

    const argv = {
        name: '2.39.0',
        getCache: () => cache(null),
    }

    const cfg = await resolveConfiguration(argv)
    const actual = makeEnvironment(cfg)

    const expected = {
        DHIS2_HOME: '/opt/dhis2',
        DHIS2_CORE_NAME: '2.39.0',
        DHIS2_CORE_CONTEXT_PATH: '',
        DHIS2_CORE_IMAGE: 'dhis2/core:2.39.0',
        DHIS2_CORE_VERSION: '2.39.0',
        DHIS2_CORE_DB_VERSION: '2.39.0',
        DHIS2_CORE_PORT: defaults.port,
    }

    t.deepEqual(actual, expected, 'default environment')
})

test('build runtime environment for a version without the leading "2."', async function (t) {
    t.plan(1)

    const argv = {
        name: '43.3.0',
        getCache: () => cache(null),
    }

    const cfg = await resolveConfiguration(argv)
    const actual = makeEnvironment(cfg)

    const expected = {
        DHIS2_HOME: '/opt/dhis2',
        DHIS2_CORE_NAME: '43.3.0',
        DHIS2_CORE_CONTEXT_PATH: '',
        DHIS2_CORE_IMAGE: 'dhis2/core:43.3.0',
        DHIS2_CORE_VERSION: '43.3.0',
        DHIS2_CORE_DB_VERSION: '43.3.0',
        DHIS2_CORE_PORT: defaults.port,
    }

    t.deepEqual(actual, expected, 'environment for 43.3.0')
})

test('build runtime environment for a custom image, where the name is not a version', async function (t) {
    t.plan(1)

    // d2 cluster up superfly --image core:superfly --db-version dev
    const argv = {
        name: 'superfly',
        image: 'core:superfly',
        dbVersion: 'dev',
        getCache: () => cache(null),
    }

    const cfg = await resolveConfiguration(argv)
    const actual = makeEnvironment(cfg)

    const expected = {
        DHIS2_HOME: '/opt/dhis2',
        DHIS2_CORE_NAME: 'superfly',
        DHIS2_CORE_CONTEXT_PATH: '',
        DHIS2_CORE_IMAGE: 'core:superfly',
        DHIS2_CORE_VERSION: 'superfly',
        DHIS2_CORE_DB_VERSION: 'dev',
        DHIS2_CORE_PORT: defaults.port,
    }

    t.deepEqual(actual, expected, 'custom image environment')
})

test('build runtime environment based on args', async function (t) {
    t.plan(1)

    const argv = {
        name: 'dev',
        customContext: true,
        dhis2Version: '2.33',
        dbVersion: '2.32',
        channel: 'canary',
        variant: 'jetty-slackware',
        port: 8233,
        getCache: () => cache(null),
    }

    const cfg = await resolveConfiguration(argv)
    const actual = makeEnvironment(cfg)

    const expected = {
        DHIS2_HOME: '/DHIS2_home',
        DHIS2_CORE_NAME: 'dev',
        DHIS2_CORE_CONTEXT_PATH: '/dev',
        DHIS2_CORE_IMAGE: 'dhis2/core-canary:2.33-jetty-slackware',
        DHIS2_CORE_VERSION: '2.33',
        DHIS2_CORE_DB_VERSION: '2.32',
        DHIS2_CORE_PORT: 8233,
    }

    t.deepEqual(actual, expected, 'args environment')
})

test('build runtime environment based on mixed args and config', async function (t) {
    t.plan(1)

    const config = {
        dhis2Version: 'master',
        port: 8233,
        channel: 'dev',
        dbVersion: 'dev',
    }

    const argv = {
        name: 'mydev',
        customContext: true,
        cluster: config,
        getCache: () => cache(null),
    }

    const cfg = await resolveConfiguration(argv)
    const actual = makeEnvironment(cfg)

    const expected = {
        DHIS2_HOME: '/opt/dhis2',
        DHIS2_CORE_NAME: 'mydev',
        DHIS2_CORE_CONTEXT_PATH: '/mydev',
        DHIS2_CORE_IMAGE: 'dhis2/core-dev:latest',
        DHIS2_CORE_VERSION: 'master',
        DHIS2_CORE_DB_VERSION: 'dev',
        DHIS2_CORE_PORT: 8233,
    }

    t.deepEqual(actual, expected, 'args and config environment')
})

test('build runtime environment based on mixed args, cache, config and defaults', async function (t) {
    t.plan(1)

    const config = {
        port: 8233,
        dhis2Version: 'master',
    }

    const argv = {
        name: 'mydev',
        cluster: config,
        getCache: () =>
            cache({
                customContext: true,
                image: 'dhis2/core-canary:master-20190523',
            }),
    }

    const cfg = await resolveConfiguration(argv)
    const actual = makeEnvironment(cfg)

    const expected = {
        DHIS2_HOME: '/opt/dhis2',
        DHIS2_CORE_NAME: 'mydev',
        DHIS2_CORE_CONTEXT_PATH: '/mydev',
        DHIS2_CORE_IMAGE: 'dhis2/core-canary:master-20190523',
        DHIS2_CORE_VERSION: 'master',
        DHIS2_CORE_DB_VERSION: 'dev',
        DHIS2_CORE_PORT: 8233,
    }

    t.deepEqual(actual, expected, 'merged environment')
})

test('build runtime environment based on mixed args, cache, config, custom per-cluster config and defaults', async function (t) {
    t.plan(1)

    const config = {
        port: 8233,
        dhis2Version: 'master',
        dbVersion: 'dev',
        clusters: {
            2330: {
                port: 9999,
                dhis2Version: '2.38.2',
            },
        },
    }

    const argv = {
        name: '2330',
        cluster: config,
        getCache: () =>
            cache({
                customContext: true,
                image: 'dhis2/core-canary:master-20190523',
            }),
    }

    const cfg = await resolveConfiguration(argv)
    const actual = makeEnvironment(cfg)

    const expected = {
        DHIS2_HOME: '/opt/dhis2',
        DHIS2_CORE_NAME: '2330',
        DHIS2_CORE_CONTEXT_PATH: '/2330',
        DHIS2_CORE_IMAGE: 'dhis2/core-canary:master-20190523',
        DHIS2_CORE_VERSION: '2.38.2',
        DHIS2_CORE_DB_VERSION: 'dev',
        DHIS2_CORE_PORT: 9999,
    }

    t.deepEqual(actual, expected, 'merged environment')
})
