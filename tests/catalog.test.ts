import type { Catalog, GitTreeEntry, ToolKind } from '../src/types.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { changes, compareSkill, blobHash } from '../scripts/lib.ts';
const blob=(path: string,sha: string): GitTreeEntry=>({path,sha,type:'blob'});
test('같은 저장소의 다른 스킬 변경은 업데이트로 표시하지 않는다',()=>{
 const result=compareSkill([blob('skills/a/SKILL.md','one'),blob('skills/b/SKILL.md','old')],[blob('skills/a/SKILL.md','one'),blob('skills/b/SKILL.md','new')],{paths:['skills/a']},{'SKILL.md':'one'});
 assert.equal(result.status,'current');assert.equal(result.personal,'same');
});
test('참조 파일 추가·삭제·수정과 로컬 개인 수정을 분리한다',()=>{
 const result=compareSkill([blob('a/SKILL.md','one'),blob('a/references/old.md','old')],[blob('a/SKILL.md','two'),blob('a/scripts/new.py','new')],{paths:['a']},{'SKILL.md':'personal','references/old.md':'old'});
 assert.equal(result.status,'changed');assert.equal(result.personal,'modified');assert.deepEqual(result.changes.map(c=>c.type),['modified','removed','added']);
});
test('플랫폼 사본을 이름만으로 선택하지 않는다',()=>{
 const result=compareSkill([blob('a/SKILL.md','one'),blob('b/SKILL.md','two')],[],{paths:['a','b']},{'SKILL.md':'other'});
 assert.equal(result.status,'unknown');
});
test('원본 경로가 없어지면 변경으로 감지한다',()=>{
 const result=compareSkill([blob('a/SKILL.md','one')],[],{paths:['a']},{'SKILL.md':'one'});
 assert.equal(result.status,'changed');assert.match(result.reason,/삭제/);
});
test('내용이 일치하는 플랫폼 사본을 선택한다',()=>{
 const result=compareSkill([blob('a/SKILL.md','one'),blob('b/SKILL.md','two')],[blob('a/SKILL.md','one'),blob('b/SKILL.md','two')],{paths:['a','b']},{'SKILL.md':'two'});
 assert.equal(result.path,'b');assert.equal(result.status,'current');
});
test('Git blob 해시와 파일 삭제 비교가 안정적이다',()=>{
 assert.equal(blobHash(Buffer.from('test content\n')),'d670460b4b4aece5915caf5c68d12f560a9fe3e4');
 assert.deepEqual(changes({'old':'x'},{}),[{path:'old',type:'removed'}]);
});
test('74개 항목에 실제 호출명·프롬프트·파일 근거가 있고 경로가 노출되지 않는다',async()=>{
 const raw=await readFile(new URL('../src/data/catalog.json',import.meta.url),'utf8');const catalog: Catalog=JSON.parse(raw);
 assert.equal(catalog.tools.length,74);assert.equal(new Set(catalog.tools.map(t=>t.id)).size,74);
 for(const kind of ['harness','custom','external'] as ToolKind[])assert.equal(catalog.tools.filter(t=>t.kind===kind).length,{harness:7,custom:14,external:53}[kind]);
 for(const t of catalog.tools){assert.ok(t.callName);assert.ok(t.prompt.startsWith('$'+t.callName));assert.ok(t.files['SKILL.md']);assert.ok(t.usage.length);assert.ok(t.source.repo);}
 assert.doesNotMatch(raw,/\/Users\/|ghp_|github_pat_/);
 assert.notEqual(catalog.tools.find(t=>t.id==='humanizer')!.callName,catalog.tools.find(t=>t.id==='korean-humanizer')!.callName);
 const newSkills=['enhanced-message-context','find-unwrapped-strings','lingui-best-practices','lingui-framework-setup','migrate-i18next-to-lingui','swc-plugin-compatibility','systematic-debugging','tdd','case-study-forge','career-portfolio','career-resume','interview-coach','localizing-software','mock-interview','oma-translation','reviewing-translations','system-design','translating-core'];
 for(const id of newSkills)assert.ok(catalog.tools.some(t=>t.id===id),id);
 assert.equal(catalog.tools.find(t=>t.id==='systematic-debugging')!.source.baseline,'22f0b463e7a5e579904dd6211a520321035526f7');
 assert.equal(catalog.tools.find(t=>t.id==='tdd')!.source.baseline,'fe3b143d813e0d9f0b22531e4e4c5f239745d643');
 const oma=catalog.tools.find(t=>t.id==='oma-translation')!;
 assert.deepEqual(oma.source.companions,[{path:'.agents/skills/_shared',local:'external/writing/oh-my-agent/_shared',prefix:'_shared'}]);
 assert.ok(Object.keys(oma.files).some(path=>path.startsWith('_shared/')));
 for(const w of catalog.workflows)for(const id of w.steps)assert.ok(catalog.tools.some(t=>t.id===id));
});
test('별도 공유 안내 파일의 변경도 해당 스킬의 업데이트로 잡는다',()=>{
 const result=compareSkill([blob('skills/oma/SKILL.md','skill'),blob('skills/_shared/core/context.md','before')],[blob('skills/oma/SKILL.md','skill'),blob('skills/_shared/core/context.md','after')],{paths:['skills/oma'],companions:[{path:'skills/_shared',prefix:'_shared'}]},{'SKILL.md':'skill','_shared/core/context.md':'before'});
 assert.equal(result.status,'changed');assert.deepEqual(result.changes,[{path:'_shared/core/context.md',type:'modified'}]);
});
test('동일 SKILL 해시라도 전체 파일이 일치하는 사본을 선택한다',()=>{
 const tree=[blob('a/SKILL.md','one'),blob('a/scripts/extra.py','x'),blob('b/SKILL.md','one')];
 const result=compareSkill(tree,tree,{paths:['a','b']},{'SKILL.md':'one'});
 assert.equal(result.path,'b');assert.equal(result.personal,'same');
});
test('동일한 플랫폼 사본은 출처를 임의로 확정하지 않는다',()=>{
 const tree=[blob('a/SKILL.md','one'),blob('b/SKILL.md','one')];
 assert.equal(compareSkill(tree,tree,{paths:['a','b']},{'SKILL.md':'one'}).status,'unknown');
});
test('루트 스킬의 README와 CI 변경은 설치 범위에서 제외한다',()=>{
 const result=compareSkill([blob('SKILL.md','one'),blob('README.md','old')],[blob('SKILL.md','one'),blob('README.md','new'),blob('.github/ci.yml','new')],{paths:[''],rootFiles:['SKILL.md','references/','scripts/','assets/']},{'SKILL.md':'one'});
 assert.equal(result.status,'current');assert.equal(result.personal,'same');
});
test('동일 baseline이라도 로컬 수정이 달라지면 snapshot 식별자가 달라진다',async()=>{
 const {snapshotHash}=await import('../scripts/lib.ts');const source={repo:'sample/skills',baseline:'abc'};
 assert.notEqual(snapshotHash(source,{'SKILL.md':'one'}),snapshotHash(source,{'SKILL.md':'two'}));
 assert.equal(snapshotHash(source,{b:'2',a:'1'}),snapshotHash(source,{a:'1',b:'2'}));
});
test('상황별 프롬프트는 호출명을 포함하고 도구별 사용 순서를 유지한다',async()=>{
 const {tools}: Catalog=JSON.parse(await readFile(new URL('../src/data/catalog.json',import.meta.url),'utf8'));
 for(const tool of tools){
  if(tool.kind!=='external')assert.ok(tool.usage.length>=3);
  for(const example of tool.promptExamples??[]){assert.ok(example.title);assert.ok(example.prompt.startsWith('$'+tool.callName+'로 '));}
 }
 const presentation=tools.find(t=>t.id==='universal-project-presentation');
 assert.ok(presentation!.promptExamples!.some(p=>p.prompt.includes('qna 모드')&&p.prompt.includes('본편과 백업 슬라이드는 새로 만들지 마')));
 for(const id of ['frontend','persona'])assert.ok(tools.find(t=>t.id===id)!.prompt.includes('원본 저장소 밖'));
});
test('writing-plans와 Token Optimizer의 설치 출처가 명시된 기준으로 연결된다',async()=>{
 const {externalSource}=await import('../scripts/sources.ts');
 const {tools}: Catalog=JSON.parse(await readFile(new URL('../src/data/catalog.json',import.meta.url),'utf8'));
 const writing=tools.find(t=>t.id==='writing-plans');
 assert.match(writing!.source.baseline!,/^[a-f0-9]{40}$/);
 assert.equal(writing!.source.baseline,tools.find(t=>t.id==='brainstorming')!.source.baseline);
 assert.deepEqual(externalSource('writing-plans').paths,['skills/writing-plans']);
 for(const id of ['fleet-auditor','resume-checkpoint','token-coach','token-dashboard','token-optimizer'])assert.deepEqual(externalSource(id).paths,[`plugins/token-optimizer/skills/${id}`]);
});
test('코드 품질 외부 스킬 네 종은 각 원본 경로와 설치 기록으로 연결된다',async()=>{
 const {externalSource}=await import('../scripts/sources.ts');
 const {tools}: Catalog=JSON.parse(await readFile(new URL('../src/data/catalog.json',import.meta.url),'utf8'));
 const expected=[
  {id:'verification-before-completion',repo:'obra/superpowers',path:'skills/verification-before-completion',local:'external/development/verification-before-completion'},
  {id:'karpathy-guidelines',repo:'multica-ai/andrej-karpathy-skills',path:'skills/karpathy-guidelines',local:'external/development/karpathy-guidelines'},
  {id:'attention-kind',repo:'alexgreensh/attention-span',path:'plugins/attention-span/skills/attention-kind',local:'external/writing/attention-kind'},
  {id:'install-anti-slop',repo:'dmmulroy/anti-slop',path:'skills/install-anti-slop',local:'external/development/install-anti-slop'},
 ];
 for(const {id,repo,path,local} of expected){
  assert.deepEqual(externalSource(id),{repo,paths:[path],local});
  const tool=tools.find(t=>t.id===id)!;
  assert.equal(tool.kind,'external');assert.equal(tool.callName,id);
  assert.equal(tool.source.repo,repo);assert.deepEqual(tool.source.paths,[path]);assert.equal(tool.source.local,local);
  assert.match(tool.source.baseline!,/^[a-f0-9]{40}$/);
  assert.ok(tool.usage.length>=3);assert.ok(tool.promptExamples?.length);
 }
 assert.equal(tools.find(t=>t.id==='verification-before-completion')!.source.baseline,tools.find(t=>t.id==='brainstorming')!.source.baseline);
 const anti=tools.find(t=>t.id==='install-anti-slop')!;
 for(const file of ['scripts/install.mjs','references/update.md'])assert.ok(anti.files[file]);
});
test('통합 워크플로는 커스텀 스킬로 등록하고 구현 가이드에서 한 번 선택한다',async()=>{
 const catalog: Catalog=JSON.parse(await readFile(new URL('../src/data/catalog.json',import.meta.url),'utf8'));
 const tool=catalog.tools.find(t=>t.id==='code-quality-workflow')!;
 assert.equal(tool.kind,'custom');assert.equal(tool.callName,'code-quality-workflow');
 assert.equal(tool.source.repo,'LeeTheY/agent-skills');assert.equal(tool.source.local,'custom/skills/code-quality-workflow');
 assert.ok(tool.promptExamples?.length);assert.ok(tool.usage.length>=3);
 const build=catalog.workflows.find(w=>w.id==='build')!;
 assert.equal(build.steps.filter(id=>id==='code-quality-workflow').length,1);
 for(const id of ['ponytail','karpathy-guidelines','verification-before-completion','pre-pr-verification','attention-kind','install-anti-slop'])assert.ok(!build.steps.includes(id));
 assert.ok(!catalog.pendingSources?.some(path=>path.endsWith('/code-quality-workflow')||path.endsWith('/attention-kind')||path.endsWith('/install-anti-slop')||path.endsWith('/karpathy-guidelines')||path.endsWith('/verification-before-completion')));
});

test('Code Quality 호출 스킬과 구현 증거를 연결하고 통합 흐름에서 중복 실행하지 않는다',async()=>{
 const catalog: Catalog=JSON.parse(await readFile(new URL('../src/data/catalog.json',import.meta.url),'utf8'));
 const tool=catalog.tools.find(t=>t.id==='code-quality')!;
 assert.equal(tool.kind,'harness');assert.equal(tool.callName,'code-quality-harness');
 assert.equal(tool.source.repo,'LeeTheY/agent-harnesses');
 assert.equal(tool.source.local,'skills/code-quality-harness');
 assert.match(tool.source.baseline!,/^[a-f0-9]{40}$/);
 for(const file of ['SKILL.md','scripts/run.ts','engine/src/runner.ts','engine/src/process.ts','engine/src/comparison.ts'])assert.match(tool.files[file],/^[a-f0-9]{40}$/);
 assert.ok(tool.commands.some(command=>command==='node scripts/harness.ts setup code-quality'));
 assert.ok(tool.promptExamples!.length>=3);
 assert.ok(!catalog.pendingSources?.includes('harnesses/skills/code-quality-harness'));
 assert.ok(!catalog.workflows.find(w=>w.id==='build')!.steps.includes('code-quality'));
});
