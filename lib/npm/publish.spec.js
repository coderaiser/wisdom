import {test, stub} from 'supertape';
import {publish} from './publish.js';

test('wisdom: publish: latest', (t) => {
    const execSync = stub();
    
    publish({
        version: '1.0.0',
        cwd: '/hello',
        env: {
            PATH: '/bin',
        },
        execSync,
    });
    
    const [cmd] = execSync.args[0];
    
    t.equal(cmd, 'npm publish --tag latest');
    t.end();
});

test('wisdom: publish: options', (t) => {
    const execSync = stub();
    
    publish({
        version: '1.0.0',
        cwd: '/hello',
        env: {
            PATH: '/bin',
        },
        execSync,
    });
    
    const [, options] = execSync.args[0];
    const result = options;
    
    const expected = {
        env: {
            PATH: '/bin',
            wisdom_version: '1.0.0',
            WISDOM_VERSION: '1.0.0',
        },
        cwd: '/hello',
        stdio: [
            0,
            1,
            2,
            'pipe',
        ],
    };
    
    t.deepEqual(result, expected);
    t.end();
});
