import {execSync as _execSync} from 'node:child_process';
import getEnv from '../get-env.js';

const stdio = [
    0,
    1,
    2,
    'pipe',
];

export const publish = ({cwd, version, env, execSync = _execSync}) => {
    execSync('npm publish --tag latest', {
        env: getEnv(version, env),
        cwd,
        stdio,
    });
};
