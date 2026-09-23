const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const kingPath = path.join(__dirname, '../assets/old-man/king-wish.png')

test('国王图与林肯图统一为 512px，保留 8-bit RGBA 透明 PNG', () => {
  for (const filename of ['king-wish.png', 'lincoln-watching-512.png']) {
    const png = fs.readFileSync(path.join(__dirname, '../assets/old-man', filename))
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', filename)
    assert.equal(png.toString('ascii', 12, 16), 'IHDR', filename)
    assert.equal(png.readUInt32BE(16), 512, filename + ' width')
    assert.equal(png.readUInt32BE(20), 512, filename + ' height')
    assert.equal(png[24], 8, filename + ' channel depth')
    assert.equal(png[25], 6, filename + ' RGBA color type')
  }
})

test('国王 PNG 不超过 400 KiB，防止高分辨率原图重新挤占主包', () => {
  assert.ok(fs.statSync(kingPath).size <= 400 * 1024, 'king-wish.png exceeds 400 KiB')
})
