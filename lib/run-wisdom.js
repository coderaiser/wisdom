import {execSync as _execSync} from 'node:child_process';
import _redrun from 'redrun';
import getEnv from './get-env.js';

const stdio = [
    0,
    1,
    2,
    'pipe',
];

export default async (params, overrides = {}) => {
    const {
        name,
        type,
        version,
        info,
        emitter,
        ecosystem,
        cwd,
        dir,
        env,
    } = params;
    
    const {
        redrun = _redrun,
        execSync = _execSync,
        stat,
    } = overrides;
    
    const versionType = !type ? '' : ` ${type}`;
    const cmd = await redrun(name, info.scripts) + versionType;
    
    emitter.emit('data', `> ${cmd}\n`);
    
    execSync(cmd, {
        env: {
            ...getEnv(version, env),
            npm_package_version: info.version,
            ...ecosystem.createEnv({
                cwd,
                dir,
                env,
                info,
                stat,
            }),
        },
        stdio,
    });
};
