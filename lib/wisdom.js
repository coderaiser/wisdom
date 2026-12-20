import process from 'node:process';
import {readFile as _readFile} from 'node:fs/promises';
import {EventEmitter} from 'node:events';
import {changelog as _changelog} from 'changelog-io';
import {rendy} from 'rendy';
import minor from 'minor';
import {tryToCatch} from 'try-to-catch';
import {parseCommitType} from './parse-commit-type.js';
import {parse} from './parse-steps.js';
import {findInfo} from './find-info.js';
import {run as _run} from './run.js';
import {ask as _ask} from './prompts.js';

const Cmd = [
    'git add --all',
    'git commit -m "chore{{ commitType }} v{{ version }}"',
    'git pull --rebase',
    'git push origin {{ branch }}',
].join('&&');

const CmdTag = [
    'git tag v{{ version }}',
    'git push origin v{{ version }}',
].join('&&');

const getNextVersion = (version, info) => {
    if (version.startsWith('v'))
        return {
            type: `--v${version}`,
            nextVersion: version.slice(1),
        };
    
    if (/major|minor|patch/.test(version))
        return {
            type: `--${version}`,
            nextVersion: minor(version, info.version),
        };
    
    return {
        type: '--',
    };
};

export default (version, options, overrides = {}) => {
    const {dryRun, force} = options;
    const emitter = new EventEmitter();
    
    const {
        cwd = process.cwd(),
        env = process.env,
        readFile = _readFile,
        run = _run,
        ask = _ask,
        changelog = _changelog,
    } = overrides;
    
    const start = async () => {
        const {
            dir,
            info,
            ecosystem,
        } = await findInfo({
            cwd,
            readFile,
        });
        
        if (ecosystem.validate({version, emitter, info}))
            return;
        
        const {type, nextVersion} = getNextVersion(version, info);
        
        if (!force && version === 'major' && !await ask(info.name, nextVersion))
            return;
        
        const steps = parse(info, ecosystem.steps);
        
        if (dryRun) {
            emitter.emit('data', `${steps.join('\n')}\n`);
            return;
        }
        
        await run(steps, {
            type,
            changelog,
            cwd: dir,
            env,
            info,
            emitter,
            ecosystem,
            version: nextVersion,
            cmd: rendy(Cmd, {
                version: nextVersion,
                commitType: parseCommitType(info),
                branch: info.branch || 'master',
            }),
            cmdTag: rendy(CmdTag, {
                version: nextVersion,
            }),
        });
    };
    
    tryToCatch(start).then(([error]) => {
        if (error)
            emitter.emit('error', error);
        
        emitter.emit('exit');
    });
    
    return emitter;
};
