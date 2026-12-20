import {test, stub} from 'supertape';
import runWisdom from './run-wisdom.js';

const createParams = (overrides = {}) => ({
    name: 'wisdom',
    type: '',
    version: '1.0.0',
    info: {
        version: '0.9.0',
        scripts: {
            wisdom: 'echo hello',
        },
    },
    emitter: {
        emit: stub(),
    },
    ecosystem: {
        createEnv: stub().returns({
            PATH: '/hello/node_modules/.bin:/bin',
        }),
    },
    cwd: '/hello',
    dir: '/hello',
    env: {
        PATH: '/bin',
    },
    ...overrides,
});

test('wisdom: run-wisdom: redrun', async (t) => {
    const redrun = stub().resolves('echo hello');
    const params = createParams();
    
    await runWisdom(params, {
        redrun,
        execSync: stub(),
    });
    
    t.calledWith(redrun, ['wisdom', params.info.scripts]);
    t.end();
});

test('wisdom: run-wisdom: emit', async (t) => {
    const params = createParams();
    
    await runWisdom(params, {
        redrun: stub().resolves('echo hello'),
        execSync: stub(),
    });
    
    t.calledWith(params.emitter.emit, ['data', '> echo hello\n']);
    t.end();
});

test('wisdom: run-wisdom: type', async (t) => {
    const execSync = stub();
    
    await runWisdom(createParams({
        name: 'wisdom:type',
        type: '--patch',
    }), {
        redrun: stub().resolves('echo hello'),
        execSync,
    });
    
    const [cmd] = execSync.args[0];
    
    t.equal(cmd, 'echo hello --patch');
    t.end();
});

test('wisdom: run-wisdom: env', async (t) => {
    const execSync = stub();
    
    await runWisdom(createParams(), {
        redrun: stub().resolves('echo hello'),
        execSync,
    });
    const expected = {
        PATH: '/hello/node_modules/.bin:/bin',
        wisdom_version: '1.0.0',
        WISDOM_VERSION: '1.0.0',
        npm_package_version: '0.9.0',
    };
    
    const [, options] = execSync.args[0];
    
    t.deepEqual(options.env, expected);
    t.end();
});

test('wisdom: run-wisdom: stdio', async (t) => {
    const execSync = stub();
    
    await runWisdom(createParams(), {
        redrun: stub().resolves('echo hello'),
        execSync,
    });
    const expected = [
        0,
        1,
        2,
        'pipe',
    ];
    
    const [, options] = execSync.args[0];
    
    t.deepEqual(options.stdio, expected);
    t.end();
});

test('wisdom: run-wisdom: stat is passed to ecosystem', async (t) => {
    const stat = stub();
    const params = createParams();
    
    await runWisdom(params, {
        stat,
        redrun: stub().resolves('echo hello'),
        execSync: stub(),
    });
    
    const [{stat: result}] = params.ecosystem.createEnv.args[0];
    
    t.equal(result, stat);
    t.end();
});
