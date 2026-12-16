const { existsSync } = require('fs')
const path = require('path')
const { reporter } = require('@dhis2/cli-helpers-engine')
const semanticRelease = require('semantic-release').default
const getWorkspacePackages = require('../support/getWorkspacePackages')

const packageIsPublishable = (pkgJsonPath) => {
    try {
        const pkgJson = require(pkgJsonPath)
        return !!pkgJson.name && !pkgJson.private
    } catch (e) {
        return false
    }
}

function publisher(target = '', packages) {
    switch (target.toLowerCase()) {
        case 'npm': {
            return packages.filter(packageIsPublishable).map((pkgJsonPath) => {
                return [
                    '@semantic-release/npm',
                    {
                        pkgRoot: path.dirname(pkgJsonPath),
                    },
                ]
            })
        }

        default: {
            return packages.map((pkgJsonPath) => {
                return [
                    '@semantic-release/npm',
                    {
                        pkgRoot: path.dirname(pkgJsonPath),
                    },
                ]
            })
        }
    }
}

const handler = async ({ publish }) => {
    // set up the plugins and filter out any undefined elements
    const rootPackageFile = path.join(process.cwd(), 'package.json')
    const isPnpm = existsSync(path.join(process.cwd(), 'pnpm-lock.yaml'))
    const lockFile = isPnpm ? 'pnpm-lock.yaml' : 'yarn.lock'

    const packages = [
        rootPackageFile,
        ...(await getWorkspacePackages(rootPackageFile)),
    ]

    const updateDepsPlugin =
        packages.length > 1
            ? [
                  require('../support/semantic-release-update-deps'),
                  {
                      exact: true,
                      packages,
                  },
              ]
            : undefined

    const changelogPlugin = [
        '@semantic-release/changelog',
        {
            changelogFile: 'CHANGELOG.md',
        },
    ]

    const gitPlugin = [
        '@semantic-release/git',
        {
            assets: [
                'CHANGELOG.md',
                packages.map((pkgJsonPath) =>
                    path.relative(process.cwd(), pkgJsonPath)
                ),
                packages
                    .map((pkgJsonPath) =>
                        path.join(path.dirname(pkgJsonPath), lockFile)
                    )
                    .filter(existsSync)
                    .map((pkgJsonPath) =>
                        path.relative(process.cwd(), pkgJsonPath)
                    ),
            ],
            message:
                'chore(release): cut ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}',
        },
    ]

    reporter.info('isPnpm:', isPnpm)
    if (isPnpm) {
        reporter.info('isPnpm:', isPnpm)
    }

    // Update the lockfile for the new versions in the prepare step, so the git plugin
    // includes it in the release commit (the root lockfile is one of its assets).
    // This works before publishing because pnpm-workspace.yaml links the workspace
    // packages instead of resolving them from the registry.
    const updateLockFile = isPnpm
        ? [
              '@semantic-release/exec',
              {
                  prepareCmd: 'pnpm install --lockfile-only',
              },
          ]
        : undefined

    const deferPlugin = require('../support/semantic-release-defer-release')

    // Order matters here!
    const plugins = [
        deferPlugin,
        '@semantic-release/commit-analyzer',
        '@semantic-release/release-notes-generator',
        updateDepsPlugin,
        changelogPlugin,
        ...publisher(publish, packages),
        updateLockFile,
        gitPlugin,
        '@semantic-release/github',
    ]

    /* rely on defaults for configuration, except for plugins as they
     * need to be custom.
     *
     * https://github.com/semantic-release/semantic-release/blob/master/docs/usage/configuration.md
     */
    const options = {
        plugins: plugins.filter((n) => !!n),
    }

    const config = {
        env: {
            ...process.env,
            NPM_CONFIG_ALLOW_SAME_VERSION: 'true', // Ensure we still publish even though we've already updated the package versions
        },
    }

    try {
        const result = await semanticRelease(options, config)

        if (result) {
            const { lastRelease, commits, nextRelease, releases } = result

            if (nextRelease) {
                reporter.info(
                    `Published ${nextRelease.type} release version ${nextRelease.version} containing ${commits.length} commits.`
                )
            }

            if (lastRelease) {
                reporter.info(`The last release was "${lastRelease.version}".`)
            }

            for (const release of releases) {
                reporter.info(
                    `The release was published with plugin "${release.pluginName}".`
                )
            }
        } else {
            reporter.info('No release published.')
        }
    } catch (err) {
        reporter.error(`The automated release failed with ${err}`)
        process.exit(1)
    }
}

module.exports = {
    command: 'release',
    desc: 'Execute the release process',
    aliases: 'r',
    handler,
    builder: {
        publish: {
            type: 'string',
            aliases: 'p',
        },
    },
}
