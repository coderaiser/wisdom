import {test, stub} from 'supertape';
import {run} from './run.js';

const createParams = (overrides = {}) => ({
    info: {
        name: 'hello',
        version: '1.0.0',
    },
    emitter: {
        emit: stub(),
    },
    version: '1.1.0',
    cmd: 'git commit',
    cmdTag: 'git tag',
    type: '--minor',
    cwd: '/hello',
    env: {
        PATH: '/bin',
    },
    ecosystem: {
        changelogOptions: stub().returns({}),
        publish: stub(),
    },
    changelog: stub().returns('2026.12.20, v1.1.0\n\nfeature: hello\n'),
    ...overrides,
});

test('wisdom: run: error', async (t) => {
    const error = Error('xxx');
    const params = createParams();
    
    await run([':version'], params, {
        updateVersion: stub().rejects(error),
    });
    
    t.deepEqual(params.emitter.emit.args[0], ['error', error]);
    t.end();
});

test('wisdom: run: wisdom', async (t) => {
    const params = createParams();
    const runWisdom = stub();
    
    await run(['^scripts.wisdom'], params, {
        runWisdom,
    });
    
    const [{name, type}] = runWisdom.args[0];
    const result = [name, type];
    
    const expected = [
        'wisdom',
        '',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: run: wisdom:type', async (t) => {
    const params = createParams();
    const runWisdom = stub();
    
    await run(['^scripts.wisdom:type'], params, {
        runWisdom,
    });
    
    const [{name, type}] = runWisdom.args[0];
    const result = [name, type];
    
    const expected = [
        'wisdom:type',
        '--minor',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: run: wisdom:build', async (t) => {
    const params = createParams();
    const runWisdom = stub();
    
    await run(['^scripts.wisdom:build'], params, {
        runWisdom,
    });
    
    const [{name}] = runWisdom.args[0];
    
    t.equal(name, 'wisdom:build');
    t.end();
});

test('wisdom: run: wisdom:done: params', async (t) => {
    const params = createParams();
    const runWisdom = stub();
    
    await run(['^scripts.wisdom:done'], params, {
        runWisdom,
    });
    
    const [result] = runWisdom.args[0];
    
    const expected = {
        name: 'wisdom:done',
        type: '',
        version: '1.1.0',
        info: params.info,
        emitter: params.emitter,
        ecosystem: params.ecosystem,
        cwd: '/hello',
        dir: '/hello',
        env: params.env,
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: run: changelog: prepend', async (t) => {
    const params = createParams();
    const prepend = stub();
    
    await run(['changelog'], params, {
        prepend,
    });
    
    t.calledWith(prepend, [
        '/hello/ChangeLog',
        '2026.12.20, v1.1.0\n\nfeature: hello\n',
    ]);
    t.end();
});

test('wisdom: run: changelog: options of ecosystem', async (t) => {
    const params = createParams();
    
    await run(['changelog'], params, {
        prepend: stub(),
    });
    const args = ['1.1.0', {}];
    
    t.calledWith(params.changelog, args);
    t.end();
});

test('wisdom: run: changelog: error', async (t) => {
    const params = createParams({
        changelog: stub().throws(Error('git failed')),
    });
    
    await run(['changelog'], params, {
        prepend: stub(),
    });
    
    const [, error] = params.emitter.emit.args[0];
    
    t.equal(error.message, 'git failed\n');
    t.end();
});

test('wisdom: run: !changelog', async (t) => {
    const params = createParams();
    
    await run(['!changelog'], params);
    
    t.deepEqual(params.emitter.emit.args[0], [
        'data',
        'changelog: false\n',
    ]);
    t.end();
});

test('wisdom: run: version', async (t) => {
    const params = createParams();
    const updateVersion = stub();
    
    await run([':version'], params, {
        updateVersion,
    });
    
    t.calledWith(updateVersion, ['1.1.0']);
    t.end();
});

test('wisdom: run: commit', async (t) => {
    const params = createParams();
    const execSync = stub();
    
    await run([':commit'], params, {
        execSync,
    });
    
    const [cmd, options] = execSync.args[0];
    const result = [cmd, options.cwd, options.env.WISDOM_VERSION];
    
    const expected = [
        'git commit',
        '/hello',
        '1.1.0',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: run: tag', async (t) => {
    const params = createParams();
    const execSync = stub();
    
    await run(['tag'], params, {
        execSync,
    });
    
    const [cmd] = execSync.args[0];
    
    t.equal(cmd, 'git tag');
    t.end();
});

test('wisdom: run: !tag', async (t) => {
    const params = createParams();
    
    await run(['!tag'], params);
    
    t.deepEqual(params.emitter.emit.args[0], ['data', 'tag: false\n']);
    t.end();
});

test('wisdom: run: release: chlog', async (t) => {
    const params = createParams();
    const release = stub();
    
    await run(['changelog', ':release'], params, {
        prepend: stub(),
        release,
    });
    
    const [{chlog}] = release.args[0];
    const result = chlog();
    const expected = 'feature: hello\n';
    
    t.equal(result, expected);
    t.end();
});

test('wisdom: run: release: count', async (t) => {
    const params = createParams();
    const release = stub();
    
    await run([':release'], params, {
        release,
    });
    
    const [{count}] = release.args[0];
    
    t.equal(count, 10);
    t.end();
});

test('wisdom: run: release: releaseTriesCount', async (t) => {
    const params = createParams({
        info: {
            releaseTriesCount: 3,
        },
    });
    
    const release = stub();
    
    await run([':release'], params, {
        release,
    });
    
    const [{count}] = release.args[0];
    
    t.equal(count, 3);
    t.end();
});

test('wisdom: run: publish', async (t) => {
    const params = createParams();
    
    await run(['-private'], params);
    const args = [{
        cwd: '/hello',
        version: '1.1.0',
        env: params.env,
    }];
    
    t.calledWith(params.ecosystem.publish, args);
    t.end();
});
