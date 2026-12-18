import {spawnSync} from 'node:child_process';

const args=process.versions.bun?['test','game.test.mjs']:['--test','game.test.mjs'];
const result=spawnSync(process.execPath,args,{stdio:'inherit'});
if(result.error)throw result.error;
process.exit(result.status ?? 1);
