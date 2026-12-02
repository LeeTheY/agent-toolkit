import type { ExternalSource } from '../src/types.ts';

const linguiSkills = [
  'enhanced-message-context',
  'find-unwrapped-strings',
  'lingui-best-practices',
  'lingui-framework-setup',
  'migrate-i18next-to-lingui',
  'swc-plugin-compatibility',
];
const translationSkills = ['localizing-software', 'reviewing-translations', 'translating-core'];
const moaiCareerSkills = ['career-resume', 'career-portfolio'];
const tokenOptimizerSkills = ['fleet-auditor', 'resume-checkpoint', 'token-coach', 'token-dashboard', 'token-optimizer'];

export function externalSource(id: string): ExternalSource {
  if (['pdf', 'docx', 'pptx', 'xlsx', 'frontend-design'].includes(id)) return {repo: 'anthropics/skills', paths: [`skills/${id}`], local: `external/${id === 'frontend-design' ? 'frontend' : 'document'}/${id}`};
  if (['brainstorming', 'writing-plans', 'verification-before-completion'].includes(id)) return {repo: 'obra/superpowers', paths: [`skills/${id}`], local: `external/development/${id}`};
  if (id === 'systematic-debugging') return {repo: 'obra/superpowers', manifestKey: 'obra/superpowers (systematic-debugging)', paths: [`skills/${id}`], local: `external/development/${id}`};
  if (id === 'tdd') return {repo: 'mattpocock/skills', manifestKey: 'mattpocock/skills (tdd)', paths: ['skills/engineering/tdd'], local: 'external/development/tdd'};
  if (id === 'karpathy-guidelines') return {repo: 'multica-ai/andrej-karpathy-skills', paths: [`skills/${id}`], local: `external/development/${id}`};
  if (id === 'attention-kind') return {repo: 'alexgreensh/attention-span', paths: [`plugins/attention-span/skills/${id}`], local: `external/writing/${id}`};
  if (id === 'install-anti-slop') return {repo: 'dmmulroy/anti-slop', paths: [`skills/${id}`], local: `external/development/${id}`};
  if (['grill-me', 'grilling'].includes(id)) return {repo: 'mattpocock/skills', paths: [`skills/productivity/${id}`], local: `external/development/${id}`};
  if (id.startsWith('ponytail')) return {repo: 'DietrichGebert/ponytail', paths: [`skills/${id}`], local: `external/development/${id}`};
  if (id === 'taste') return {repo: 'Leonxlnx/taste-skill', paths: ['skills/taste-skill', 'skills/design-taste-frontend'], local: 'external/frontend/taste'};
  if (id === 'humanizer') return {repo: 'blader/humanizer', paths: ['skills/humanizer', ''], rootFiles: ['SKILL.md', 'references/', 'scripts/', 'assets/'], local: 'external/writing/humanizer'};
  if (id.startsWith('korean-')) return {repo: 'DaleSeo/korean-skills', paths: [`skills/${id.slice(7)}`], local: `external/writing/korean-skills/${id.slice(7)}`};
  if (id.startsWith('caveman')) return {repo: 'JuliusBrussee/caveman', paths: [`skills/${id}`], local: `external/writing/${id}`};
  if (tokenOptimizerSkills.includes(id)) return {repo: 'alexgreensh/token-optimizer', paths: [`plugins/token-optimizer/skills/${id}`], local: `external/development/${id}`};
  if (linguiSkills.includes(id)) return {repo: 'lingui/skills', paths: [`skills/${id}`], local: `external/development/lingui/${id}`};
  if (translationSkills.includes(id)) return {repo: 'BrunoMiguens/translating-products-skill', paths: [`skills/${id}`], local: `external/writing/${id}`};
  if (moaiCareerSkills.includes(id)) return {repo: 'modu-ai/moai-cowork', paths: [`plugins/moai-career/skills/${id}`], local: `external/writing/${id}`};
  if (id === 'oma-translation') return {repo: 'first-fluke/oh-my-agent', paths: ['.agents/skills/oma-translation'], local: 'external/writing/oh-my-agent/oma-translation', companions: [{path: '.agents/skills/_shared', local: 'external/writing/oh-my-agent/_shared', prefix: '_shared'}]};
  if (id === 'interview-coach') return {repo: 'noamseg/interview-coach-skill', paths: [''], rootFiles: ['SKILL.md', 'LICENSE', 'references/'], local: 'external/writing/interview-coach'};
  if (id === 'case-study-forge') return {repo: 'zkblk/case-study-forge', paths: [''], rootFiles: ['SKILL.md', 'LICENSE', 'agents/', 'assets/', 'references/'], local: 'external/document/case-study-forge'};
  if (id === 'mock-interview') return {repo: 'empathetech/mock-interview', paths: [''], rootFiles: ['SKILL.md', 'assets/', 'references/', 'scripts/'], local: 'external/writing/mock-interview'};
  if (id === 'system-design') return {repo: 'ftvision/system-design-skill', paths: ['.agents/skills/system-design'], local: 'external/writing/system-design'};
  throw new Error(`Unknown external skill source: ${id}`);
}
