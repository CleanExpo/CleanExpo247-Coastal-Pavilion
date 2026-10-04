import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const providers=Object.freeze({blender:['scene-still','scene-walk'],ffmpeg:['assemble'],comfyui:['image','video'],artlist:['image','video','voice','music'],higgsfield:['image','video']});
const fields=['id','kind','provider','brief','sceneSha256','references','model','workflowSha256','rights','budgetCredits'];
const hash=v=>createHash('sha256').update(v).digest('hex');
function relativeAsset(p){return typeof p==='string'&&p.length<260&&!p.includes('\\')&&!p.includes(':')&&!p.startsWith('/')&&!p.split('/').some(s=>!s||s==='.'||s==='..'||s.startsWith('.'))&&/^(models|docs|work)\//.test(p)&&/\.(png|jpg|jpeg|webp|glb|blend|wav|mp3|mp4|webm)$/i.test(p);}
export function planMediaJob(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!fields.includes(k)))throw Error('INVALID_JOB_FIELDS');
 const {id,kind,provider,brief,sceneSha256,references=[],model=null,workflowSha256=null,rights,budgetCredits=0}=input;
 if(typeof id!=='string'||!/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)||!providers[provider]?.includes(kind))throw Error('UNSUPPORTED_MEDIA_JOB');
 if(typeof brief!=='string'||brief.trim().length<12||brief.length>4000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(brief))throw Error('INVALID_BRIEF');
 if(typeof sceneSha256!=='string'||!/^[a-f0-9]{64}$/.test(sceneSha256))throw Error('SCENE_HASH_REQUIRED');
 if(!Array.isArray(references)||references.length>8||references.some(r=>!r||Object.keys(r).some(k=>!['path','sha256'].includes(k))||!relativeAsset(r.path)||typeof r.sha256!=='string'||!/^[a-f0-9]{64}$/.test(r.sha256)))throw Error('INVALID_REFERENCE');
 if(!['owned','verified-licensed','needs-review'].includes(rights))throw Error('RIGHTS_STATUS_REQUIRED');
 if(!Number.isFinite(budgetCredits)||budgetCredits<0||budgetCredits>100000)throw Error('INVALID_BUDGET');
 if(model!==null&&(typeof model!=='string'||!/^[a-zA-Z0-9_./:-]{1,160}$/.test(model)))throw Error('INVALID_MODEL');
 if(workflowSha256!==null&&(typeof workflowSha256!=='string'||!/^[a-f0-9]{64}$/.test(workflowSha256)))throw Error('INVALID_WORKFLOW_HASH');
 const remote=['artlist','higgsfield'].includes(provider),generative=['comfyui','artlist','higgsfield'].includes(provider);
 const gates=[];
 if(rights==='needs-review')gates.push('Verify input rights and provenance');
 if(generative&&!model)gates.push('Discover and pin a supported model/configuration');
 if(provider==='comfyui'){gates.push('Validate hardware and model/node licences');if(!workflowSha256)gates.push('Pin reviewed local workflow hash');}
 if(remote)gates.push('Confirm account access, model limits and explicit submission budget','Review uploads and provider-specific quote side effects');
 const normalized={id,kind,provider,brief:brief.trim(),sceneSha256,references,model,workflowSha256,rights,budgetCredits};
 return {schema:'coastal-media-plan-v1',status:'planned-not-executed',planSha256:hash(JSON.stringify(normalized)),job:normalized,gates,stages:['verify inputs and scene revision','prepare shot or workflow','render or generate','validate output and record hashes/licence','assemble, caption and resize','review actual output','register approved asset'],paidFallback:false,submissionAuthorized:false,scope:'Planning only. No network, model loading, uploads, execution, credentials, payment or publication.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const input=JSON.parse(readFileSync(0,'utf8'));console.log(JSON.stringify(planMediaJob(input),null,2));}catch(e){console.error(e.message);process.exitCode=1}}