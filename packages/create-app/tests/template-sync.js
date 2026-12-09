const path = require('path')
const fs = require('fs-extra')
const test = require('tape')

/**
 * The basic and react-router templates are standalone, so each one can be
 * run in place, and so they repeat each other's config. These tests fail
 * when a change is made to one and not the other.
 */
const templatesRoot = path.join(__dirname, '../templates')
const basic = path.join(templatesRoot, 'template-ts-dataelements')
const reactRouter = path.join(
    templatesRoot,
    'template-ts-dataelements-react-router'
)

const sharedFiles = [
    '.gitignore',
    '.prettierrc.mjs',
    'eslint.config.mjs',
    'pnpm-workspace.yaml',
    'tsconfig.json',
    'types/global.d.ts',
    'types/modules.d.ts',
    'viteConfigExtensions.mts',
]

test('standalone templates share identical config files', (t) => {
    sharedFiles.forEach((file) => {
        t.equal(
            fs.readFileSync(path.join(reactRouter, file), 'utf8'),
            fs.readFileSync(path.join(basic, file), 'utf8'),
            `${file} is the same in basic and react-router`
        )
    })
    t.end()
})

test('standalone templates use the same versions of shared dependencies', (t) => {
    const basicPkg = fs.readJsonSync(path.join(basic, 'package.json'))
    const reactRouterPkg = fs.readJsonSync(
        path.join(reactRouter, 'package.json')
    )

    t.equal(
        reactRouterPkg.packageManager,
        basicPkg.packageManager,
        'packageManager matches'
    )
    t.deepEqual(reactRouterPkg.scripts, basicPkg.scripts, 'scripts match')
    ;['dependencies', 'devDependencies'].forEach((field) => {
        Object.entries(basicPkg[field] || {}).forEach(([name, version]) => {
            const other = (reactRouterPkg[field] || {})[name]
            if (other !== undefined) {
                t.equal(other, version, `${field}.${name} matches`)
            }
        })
    })
    t.end()
})
