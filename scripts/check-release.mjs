import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {rendererVersion} from '../skills/flutter-lens/scripts/core.mjs';
const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const server=JSON.parse(await readFile(new URL('../server.json',import.meta.url),'utf8'));
assert.equal(pkg.mcpName,server.name);
assert.ok(server.description.length<=100);
assert.equal(pkg.version,server.version);
assert.equal(pkg.version,rendererVersion);
assert.equal(server.packages[0].identifier,pkg.name);
assert.equal(server.packages[0].version,pkg.version);
assert.equal(server.packages[0].transport.type,'stdio');
assert.equal(pkg.bin[pkg.name],pkg.bin['flutter-lens-mcp']);
assert.ok(pkg.files.includes('skills'));
assert.equal(pkg.publishConfig.tag,'next');
for(const file of ['skills/flutter-lens/SKILL.md','skills/flutter-lens/scripts/lens.mjs','skills/flutter-lens/scripts/mcp.mjs','skills/flutter-lens/scripts/swiftui.mjs','skills/flutter-lens/scripts/compose.mjs','skills/flutter-lens/scripts/png.mjs','skills/flutter-lens/scripts/artifacts.mjs','skills/flutter-lens/scripts/flutter-plan.mjs','skills/flutter-lens/scripts/review.mjs','skills/flutter-lens/scripts/constructor-args.mjs','skills/flutter-lens/scripts/animation.mjs','skills/flutter-lens/scripts/animation-times.mjs','skills/flutter-lens/scripts/project-lock.mjs','skills/flutter-lens/scripts/provenance.mjs','skills/flutter-lens/scripts/recovery.mjs',...Object.values(pkg.bin)])await access(new URL('../'+file,import.meta.url));
for(const file of ['scripts/demo.mjs','fixtures/demo/pubspec.yaml','fixtures/demo/lib/screen.dart']){
  await access(new URL('../skills/flutter-lens/'+file,import.meta.url));
}
console.log('Release package and MCP metadata agree:',pkg.name,pkg.version,server.name);
