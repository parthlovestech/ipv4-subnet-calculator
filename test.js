'use strict';
const assert = require('node:assert/strict');
const server = require('./server');

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = `http://127.0.0.1:${server.address().port}`;
  try {
    const cases = [
      ['137.146.4.32', 22, ['137.146.4.0','137.146.4.1','137.146.7.254','137.146.7.255','255.255.252.0']],
      ['192.168.1.42', 24, ['192.168.1.0','192.168.1.1','192.168.1.254','192.168.1.255','255.255.255.0']],
      ['10.1.2.3', 32, ['10.1.2.3','10.1.2.3','10.1.2.3','10.1.2.3','255.255.255.255']],
      ['10.1.2.3', 31, ['10.1.2.2','10.1.2.2','10.1.2.3','10.1.2.3','255.255.255.254']],
      ['1.2.3.4', 0, ['0.0.0.0','0.0.0.1','255.255.255.254','255.255.255.255','0.0.0.0']],
    ];
    for (const [ip, preflen, values] of cases) {
      const params = new URLSearchParams({preflen: String(preflen)});
      ip.split('.').forEach((s,i) => params.set(`b${i+1}`, s));
      const r = await fetch(`${address}/prefcalc?${params}`);
      assert.equal(r.status, 200);
      const obj = await r.json();
      assert.deepEqual([obj.subnet,obj.first,obj.last,obj.broadcast,obj.netmask], values);
      assert.equal(obj.entered, ip);
      console.log('PASS:', ip + '/' + preflen);
    }
    const invalid = await fetch(`${address}/prefcalc?b1=300&b2=2&b3=3&b4=4&preflen=24`);
    assert.equal(invalid.status, 400);
    console.log('PASS: invalid input rejected');
    const unknown = await fetch(`${address}/notfound`);
    assert.equal(unknown.status, 404);
    console.log('PASS: unknown path returns 404');
    const page = await fetch(address);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /url: "\/prefcalc"/);
    console.log('PASS: webpage served');
  } finally { server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
