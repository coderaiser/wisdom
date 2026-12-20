import {join} from 'node:path';
import {statSync} from 'node:fs';
import envir from 'envir';
import parentDirectories from 'parent-directories';
import {tryCatch} from 'try-catch';

export {steps} from './steps.js';
export {validate} from './validate.js';
export {publish} from './publish.js';
export const file = 'package.json';

export const read = (text, path) => {
    const [error, info] = tryCatch(JSON.parse, text);
    
    if (!error)
        return info;
    
    error.message = `${path}: ${error.message}`;
    
    throw error;
};

const findNodeModules = ({cwd, stat}) => {
    for (const dir of parentDirectories(cwd)) {
        const [error] = tryCatch(stat, join(dir, 'node_modules'));
        
        if (!error)
            return dir;
    }
    
    return cwd;
};

export const createEnv = ({cwd, env, info, stat = statSync}) => {
    const nodeModules = findNodeModules({
        cwd,
        stat,
    });
    
    return envir(env.PATH, nodeModules, info);
};

export const changelogOptions = () => ({});
