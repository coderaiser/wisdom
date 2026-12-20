import {join} from 'node:path';
import {tryToCatch} from 'try-to-catch';
import parentDirectories from 'parent-directories';
import * as npm from './npm/index.js';
import * as pypi from './pypi/index.js';

const ECOSYSTEMS = [npm, pypi];

const read = async (path, ecosystem, readFile) => {
    const [error, text] = await tryToCatch(readFile, path, 'utf8');
    
    if (error && error.code === 'ENOENT')
        return null;
    
    if (error) {
        error.message = `${path}: ${error.message}`;
        throw error;
    }
    
    return ecosystem.read(text, path);
};

export const findInfo = async ({cwd, readFile}) => {
    for (const dir of parentDirectories(cwd)) {
        for (const ecosystem of ECOSYSTEMS) {
            const info = await read(join(dir, ecosystem.file), ecosystem, readFile);
            
            if (info)
                return {
                    dir,
                    info,
                    ecosystem,
                };
        }
    }
    
    throw Error(`Cannot find 'package.json' or 'pyproject.toml' in '${cwd}' or its parents`);
};
