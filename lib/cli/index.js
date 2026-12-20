import process from 'node:process';
import _wisdom from '../wisdom.js';
import {choose as _choose} from '../prompts.js';
import bin from '../../json/bin.json' with {
    type: 'json',
};
import info from '../../package.json' with {
    type: 'json',
};

const formatDate = (name) => `  ${name} ${bin[name]}`;
const isVersion = (a) => /^(-v|--version)$/.test(a);
const isHelp = (a) => /^(-h|--help)$/.test(a);
const isType = (a) => /^(patch|minor|major)$/.test(a);

export const help = () => {
    const lines = Object
        .keys(bin)
        .map(formatDate);
    
    return [
        `Usage: ${info.name} [patch|minor|major]`,
        'Options:',
        ...lines,
    ].join('\n');
};

export const cli = async ({argv, wisdom = _wisdom, choose = _choose, log = console.log, logError = console.error, write = process.stdout.write.bind(process.stdout), writeError = process.stderr.write.bind(process.stderr)}) => {
    let [arg, option] = argv;
    
    if (arg === '--dry-run') {
        arg = '';
        option = '--dry-run';
    }
    
    if (!arg) {
        arg = await choose();
        
        if (!arg)
            return 1;
    }
    
    if (isVersion(arg)) {
        log(`v${info.version}`);
        return 0;
    }
    
    if (isHelp(arg)) {
        log(help());
        return 0;
    }
    
    if (!isType(arg)) {
        logError(`'${arg}' is not a wisdom option. See 'wisdom --help'`);
        return 1;
    }
    
    const emitter = wisdom(arg, {
        dryRun: option === '--dry-run',
        force: option === '--force',
    });
    
    return await new Promise((resolve) => {
        let code = 0;
        
        emitter.on('data', write);
        emitter.on('error', (error) => {
            writeError(`${error.message}\n`);
            code = 1;
            resolve(code);
        });
        emitter.on('exit', () => resolve(code));
    });
};
