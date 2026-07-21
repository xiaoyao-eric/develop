import { spawn } from 'node:child_process';

const MCP_CMD = '/Users/xiaoyao/open-design/apps/daemon/dist/cli.js';
const MCP_ARGS = ['mcp', '--daemon-url', 'http://127.0.0.1:7456'];
const PROMPT = process.argv[2] || 'Create a gorgeous 3D globe album page with particle effects, interactive rotation, and a sleek dark UI';

const child = spawn(MCP_CMD, MCP_ARGS, {
  stdio: ['pipe', 'pipe', 'inherit'],
  env: { ...process.env, PATH: '/opt/homebrew/opt/node@24/bin:' + process.env.PATH }
});

let buffer = '';
let callId = 0;
let pending = new Map();

function send(method, params = {}) {
  const id = ++callId;
  const msg = JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n';
  const p = new Promise((resolve) => pending.set(id, resolve));
  child.stdin.write(msg);
  return p;
}

child.stdout.on('data', (chunk) => {
  buffer += chunk.toString();
  const lines = buffer.split('\n');
  buffer = lines.pop() || '';
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const resp = JSON.parse(line);
      const resolve = pending.get(resp.id);
      if (resolve) { resolve(resp); pending.delete(resp.id); }
    } catch {}
  }
});

// Wait for the process to be ready
await new Promise(r => setTimeout(r, 500));

// Initialize
const init = await send('initialize', {
  protocolVersion: '0.1.0',
  capabilities: {},
  clientInfo: { name: 'test-client', version: '1.0.0' }
});
console.log('✅ MCP initialized:', init?.result?.serverInfo?.name);

// Send initialized notification
send('notifications/initialized');

// Wait a moment
await new Promise(r => setTimeout(r, 200));

// Step 1: Create a project
console.log('📁 Creating project...');
const createProj = await send('tools/call', {
  name: 'create_project',
  arguments: { name: 'globe-album-v2' }
});
const projectResult = createProj?.result?.content?.[0]?.text || JSON.stringify(createProj?.result);
console.log('Project result:', projectResult.substring(0, 200));

await new Promise(r => setTimeout(r, 500));

// Try to parse the project ID
let projectId = 'globe-album-v2';
try {
  const parsed = JSON.parse(createProj?.result?.content?.[0]?.text || '{}');
  if (parsed.id) projectId = parsed.id;
  if (parsed.project?.id) projectId = parsed.project.id;
} catch {}

console.log(`Using project ID: ${projectId}`);

// Step 2: List skills to find the right one
console.log('📋 Listing available skills...');
const skillsResult = await send('tools/call', {
  name: 'list_skills',
  arguments: {}
});
console.log('Skills loaded');

// Step 3: Start a design run
console.log('🎨 Starting design run...');
const runResult = await send('tools/call', {
  name: 'start_run',
  arguments: {
    project: projectId,
    prompt: PROMPT,
    skill: 'ui-ux-pro-max'
  }
});
console.log('Run result:', JSON.stringify(runResult?.result?.content?.[0] || runResult?.result).substring(0, 300));

// Step 4: Poll for completion
if (runResult?.result?.content?.[0]?.text) {
  let runInfo;
  try { runInfo = JSON.parse(runResult.result.content[0].text); } catch {}
  const runId = runInfo?.runId || runInfo?.id;

  if (runId) {
    console.log(`⏳ Run ID: ${runId}, polling...`);
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 10000)); // wait 10s

      const statusResult = await send('tools/call', {
        name: 'get_run',
        arguments: { runId }
      });

      const statusText = statusResult?.result?.content?.[0]?.text || '';
      console.log(`Poll ${i+1}: ${statusText.substring(0, 200)}`);

      if (statusText.includes('succeeded') || statusText.includes('failed') || statusText.includes('canceled')) {
        break;
      }
    }
  }
}

child.kill();
console.log('Done');
