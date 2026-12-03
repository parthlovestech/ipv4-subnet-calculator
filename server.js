'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT || 8080);
const HTML_FILE = path.join(__dirname, 'formnjs.html');
const CALCULATOR = path.join(__dirname, 'subnet_calculator.py');

function send(res, status, body, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(status, {'Content-Type': contentType, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store'});
  res.end(body);
}
function getInput(params) {
  const octets = ['b1','b2','b3','b4'].map(key => {
    const input = params.get(key);
    if (input === null || !/^\d{1,3}$/.test(input)) throw Error('Invalid IP address');
    const value = Number(input);
    if (value > 255) throw Error('Invalid IP address');
    return value;
  });
  const prefixText = params.get('preflen');
  if (prefixText === null || !/^\d{1,2}$/.test(prefixText)) throw Error('Invalid prefix length');
  const prefix = Number(prefixText);
  if (prefix > 32) throw Error('Invalid prefix length');
  return {ip: octets.join('.'), prefix};
}
function calculate(params, res) {
  let input;
  try { input = getInput(params); }
  catch (e) { return send(res, 400, e.message); }

  const child = spawn(process.env.PYTHON || 'python3', [CALCULATOR], {
    cwd: __dirname, shell: false, stdio: ['pipe','pipe','pipe']
  });
  let stdout = '', stderr = '', completed = false;
  const timer = setTimeout(() => child.kill('SIGKILL'), 5000);
  child.stdout.on('data', c => { stdout += c.toString(); if (stdout.length > 65536) child.kill(); });
  child.stderr.on('data', c => { stderr += c.toString(); if (stderr.length > 65536) child.kill(); });
  child.on('error', e => {
    if (completed) return;
    completed = true; clearTimeout(timer);
    console.error('Python launch error:', e.message);
    send(res, 500, 'Calculator could not start');
  });
  child.on('close', code => {
    if (completed) return;
    completed = true; clearTimeout(timer);
    if (code !== 0) {
      console.error('Python calculator failed:', stderr || code);
      return send(res, 500, 'Calculator failed');
    }
    // The unmodified Project 1 Python script prints labeled human-readable lines.
    // Extract their values and return the JSON keys required by the supplied HTML.
    const fields = {
      subnet: 'Subnet ID', first: 'First host', last: 'Last host',
      broadcast: 'Broadcast address', netmask: 'Subnet mask'
    };
    const results = {entered: input.ip};
    for (const [key, label] of Object.entries(fields)) {
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const match = stdout.match(new RegExp('^\\s*' + escaped + ':\\s*(\\d+\\.\\d+\\.\\d+\\.\\d+)\\s*$', 'm'));
      if (!match) {
        console.error('Unexpected output from Python calculator:', stdout);
        return send(res, 500, 'Calculator response was not recognized');
      }
      results[key] = match[1];
    }
    send(res, 200, JSON.stringify(results), 'application/json; charset=utf-8');
  });
  child.stdin.on('error', () => {});
  child.stdin.end(input.ip + '\n' + String(input.prefix) + '\n');
}
const server = http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, `http://${HOST}:${PORT}`); }
  catch { return send(res, 400, 'Bad Request'); }
  if (req.method !== 'GET') return send(res, 404, 'Page Not Found');
  if (url.pathname === '/' || url.pathname === '/formnjs.html') {
    fs.readFile(HTML_FILE, (err, data) => {
      if (err) return send(res, 500, 'Unable to serve the provided HTML');
      send(res, 200, data, 'text/html; charset=utf-8');
    });
    return;
  }
  if (url.pathname === '/prefcalc') return calculate(url.searchParams, res);

  send(res, 404, 'Page Not Found');
});
if (require.main === module) server.listen(PORT, HOST, () => console.log(`Open http://${HOST}:${PORT}/`));
module.exports = server;