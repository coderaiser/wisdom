import {join} from 'node:path';
import {statSync} from 'node:fs';
import {tryCatch} from 'try-catch';
import {
    getName,
    getRepository,
    getScripts,
    getTool,
    getVersion,
} from 'pyproject';

export {steps} from './steps.js';
export {validate} from './validate.js';
export const file = 'pyproject.toml';

const run = (name, args) => {
    if (args)
        return `redrun ${name} -- ${args}`;
    
    return `redrun ${name}`;
};

export const read = (text) => {
    const url = getRepository(text);
    
    return {
        name: getName(text),
        version: getVersion(text),
        scripts: getScripts(text, {
            run,
        }),
        ...url && {
            repository: {
                url,
            },
        },
        ...getTool(text, 'wisdom'),
    };
};

export const createEnv = ({dir, env, stat = statSync}) => {
    const venv = join(dir, '.venv', 'bin');
    const [error] = tryCatch(stat, venv);
    
    if (error)
        return {
            PATH: env.PATH,
        };
    
    return {
        PATH: `${venv}:${env.PATH}`,
    };
};

export const changelogOptions = (info) => ({
    readPackageUpSync: () => ({
        packageJson: info,
    }),
});
