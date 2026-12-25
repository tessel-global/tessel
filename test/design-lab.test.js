const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')

let lab
let base

before(async () => {
    const { start } = await import('../design/lab/server.mjs')
    lab = await start()
    base = lab.base
})

after(() => {
    lab.server.close()
    lab.server.closeAllConnections()
})

// fetch() resolves ".." before it sends, so the raw path goes through http.
function rawStatus(rawPath, headers = {}) {
    return new Promise((resolve, reject) => {
        http.get(base, { path: rawPath, headers }, (res) => {
            res.resume()
            resolve(res.statusCode)
        }).on('error', reject)
    })
}

test('every design page draws, and every file it names exists', async () => {
    const registry = await (await fetch(`${base}/lab/registry.json`)).json()
    const urls = registry.flatMap((c) => c.items.flatMap((i) => Object.values(i.urls)))
    assert.ok(urls.length > 0)
    const files = new Set()
    for (const url of urls) {
        const res = await fetch(base + url)
        assert.equal(res.status, 200, url)
        const html = await res.text()
        for (const [, ref] of html.matchAll(/(?:src|href)="(\/[^"#]+)"/g)) {
            files.add(ref)
        }
    }
    for (const file of files) {
        assert.equal((await fetch(base + file)).status, 200, file)
    }
})

test('the app pages run the shipped renderer code', async () => {
    const html = await (await fetch(`${base}/lab/d/1-current/filled-2x2.html`)).text()
    for (const file of ['css/style.css', 'js/index.js', 'js/select.js', 'js/cell-preview.js']) {
        assert.ok(html.includes(`"/product/app/${file}"`), file)
    }
})

test('the lab serves nothing outside its folders', async () => {
    for (const path of [
        '/../package.json',
        '/..%2fpackage.json',
        '/product/app/../../package.json',
        '/product/app/..%2f..%2fpackage.json',
        '/product/icons/%2e%2e/%2e%2e/main.js',
        '/product/app//etc/hosts',
        '/package.json',
        '/%',
    ]) {
        const status = await rawStatus(path)
        assert.ok(status === 404 || status === 400, `${path}: ${status}`)
    }
})

test('the lab answers only to its local names', async () => {
    const { port } = lab.server.address()
    assert.equal(await rawStatus('/lab/', { host: `localhost:${port}` }), 200)
    assert.equal(await rawStatus('/lab/', { host: 'evil.example' }), 403)
    assert.equal(await rawStatus('/lab/', { host: '127.0.0.1.evil.example' }), 403)
})
