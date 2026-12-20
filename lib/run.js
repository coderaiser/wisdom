import path from 'node:path';
import {execSync as _execSync} from 'node:child_process';
import {tryCatch} from 'try-catch';
import {tryToCatch} from 'try-to-catch';
import {prepend as _prepend} from 'prepend';
import {updateVersion as _updateVersion} from 'version-io';
import getEnv from './get-env.js';
import {release as _release} from './release.js';
import _runWisdom from './run-wisdom.js';
import {traverse} from './traverse.js';

const stdio = [
    0,
    1,
    2,
    'pipe',
];

const rmLines = (str, count) => str
    .split('\n')
    .slice(count)
    .join('\n');

export const run = async (paths, params, overrides = {}) => {
    const {
        info,
        emitter,
        version,
        cmd,
        cmdTag,
        type,
        cwd,
        env,
        ecosystem,
        changelog,
    } = params;
    
    const {
        execSync = _execSync,
        prepend = _prepend,
        updateVersion = _updateVersion,
        release = _release,
        runWisdom = _runWisdom,
    } = overrides;
    
    let chlog = '';
    
    const execute = (cmd) => execSync(cmd, {
        env: getEnv(version, env),
        cwd,
        stdio,
    });
    
    const runHook = (name, type = '') => runWisdom({
        name,
        type,
        version,
        info,
        emitter,
        ecosystem,
        cwd,
        dir: cwd,
        env,
    }, overrides);
    
    const [error] = await tryToCatch(traverse, paths, {
        'wisdom': () => runHook('wisdom'),
        'type': () => runHook('wisdom:type', type),
        'changelog': async () => {
            const [error, data] = tryCatch(changelog, version, ecosystem.changelogOptions(info));
            
            if (error) {
                error.message += '\n';
                throw error;
            }
            
            await prepend(path.join(cwd, 'ChangeLog'), data);
            
            chlog = rmLines(data, 2);
        },
        '!changelog': () => {
            emitter.emit('data', 'changelog: false\n');
        },
        'version': async () => {
            await updateVersion(version);
        },
        'build': () => runHook('wisdom:build'),
        'commit': () => {
            execute(cmd);
        },
        'tag': () => {
            execute(cmdTag);
        },
        '!tag': () => {
            emitter.emit('data', 'tag: false\n');
        },
        'release': async () => {
            await release({
                version,
                info,
                chlog: () => chlog,
                emitter,
                count: info.releaseTriesCount || 10,
            });
        },
        'publish': () => {
            ecosystem.publish({
                cwd,
                version,
                env,
            });
        },
        'done': () => runHook('wisdom:done'),
    });
    
    if (error)
        emitter.emit('error', error);
};
