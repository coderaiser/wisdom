import {execSync} from 'node:child_process';
import getEnv from './get-env.js';

export const publish = ({cwd, version, execute = _execute}) => {
    execute(`npm publish --tag latest`, version, cwd);
};

export function _execute(cmd, version, cwd, {exec = execSync} = {}) {
    const stdio = [
        0,
        1,
        2,
        'pipe',
    ];
    
    exec(cmd, {
        env: getEnv(version),
        cwd,
        stdio,
    });
}
