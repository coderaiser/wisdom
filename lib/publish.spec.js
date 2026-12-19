import {test, stub} from 'supertape';
import {publish, _execute} from './publish.js';

test('wisdom: publish: latest', (t) => {
    const execute = stub();
    const version = '1.0.0';
    
    const cwd = '.';
    
    publish({
        version,
        cwd,
        execute,
    });
    
    const args = ['npm publish --tag latest', version, cwd];
    
    t.calledWith(execute, args);
    t.end();
});

test('wisdom: publish: _execute', (t) => {
    const exec = stub();
    const version = '1.0.0';
    const cwd = '.';
    
    _execute('npm publish --tag latest', version, cwd, {
        exec,
    });
    
    const [cmd, options] = exec.args[0];
    
    const result = [
        cmd,
        options.cwd,
        options.env.wisdom_version,
        options.stdio,
    ];
    
    const expected = [
        'npm publish --tag latest',
        cwd,
        version,
        [
            0,
            1,
            2,
            'pipe',
        ],
    ];
    
    t.deepEqual(result, expected);
    t.end();
});
