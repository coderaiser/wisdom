import {once} from 'node:events';
import {setImmediate} from 'node:timers/promises';
import {test, stub} from 'supertape';
import wisdom from './wisdom.js';

const enoent = () => {
    const error = Error('not found');
    
    error.code = 'ENOENT';
    
    return error;
};

const packageJson = JSON.stringify({
    name: 'hello',
    version: '1.0.0',
    repository: {
        url: 'https://github.com/coderaiser/hello',
    },
    private: true,
});

const pyproject = `[project]
name = "splin"
version = "0.5.5"

[project.urls]
Repository = "https://github.com/coderaiser/splin"

[tool.poe.tasks]
"wisdom:build" = "uv build"
`;

const readPackage = async (path) => {
    if (path === '/hello/package.json')
        return packageJson;
    
    throw enoent();
};

const readPyproject = async (path) => {
    if (path === '/hello/pyproject.toml')
        return pyproject;
    
    throw enoent();
};

const flush = () => setImmediate();

test('wisdom: wisdom: package.json: steps', async (t) => {
    const calls = [];
    const run = (steps, params) => {
        calls.push([steps, params]);
    };
    
    const emitter = wisdom('minor', {}, {
        run,
        cwd: '/hello',
        env: {},
        readFile: readPackage,
    });
    
    await once(emitter, 'exit');
    const expected = [
        'changelog',
        ':version',
        ':commit',
        'tag',
        ':release',
    ];
    
    const [[result]] = calls;
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: wisdom: package.json: version, type, cwd', async (t) => {
    const calls = [];
    const run = (steps, params) => {
        calls.push(params);
    };
    
    const emitter = wisdom('minor', {}, {
        run,
        cwd: '/hello/lib',
        env: {},
        readFile: readPackage,
    });
    
    await once(emitter, 'exit');
    
    const [{
        version,
        type,
        cwd,
    }] = calls;
    
    const result = [version, type, cwd];
    
    const expected = [
        '1.1.0',
        '--minor',
        '/hello',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: wisdom: commands', async (t) => {
    const calls = [];
    const run = (steps, params) => {
        calls.push(params);
    };
    
    const emitter = wisdom('patch', {}, {
        run,
        cwd: '/hello',
        env: {},
        readFile: readPackage,
    });
    
    await once(emitter, 'exit');
    
    const [{
        cmd,
        cmdTag,
    }] = calls;
    
    const result = [cmd, cmdTag];
    
    const expected = [
        'git add --all&&git commit -m "chore: hello: v1.0.1"&&git pull --rebase&&git push origin master',
        'git tag v1.0.1&&git push origin v1.0.1',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: wisdom: commands: paren, branch', async (t) => {
    const calls = [];
    const run = (steps, params) => {
        calls.push(params);
    };
    
    const emitter = wisdom('patch', {}, {
        run,
        cwd: '/hello',
        env: {},
        readFile: async () => JSON.stringify({
            name: 'hello',
            version: '1.0.0',
            commitType: 'paren',
            branch: 'main',
            repository: {
                url: 'https://github.com/coderaiser/hello',
            },
        }),
    });
    
    await once(emitter, 'exit');
    
    const [{cmd}] = calls;
    
    t.match(cmd, 'git commit -m "chore(hello) v1.0.1"&&git pull --rebase&&git push origin main');
    t.end();
});

test('wisdom: wisdom: v version', async (t) => {
    const calls = [];
    const run = (steps, params) => {
        calls.push(params);
    };
    
    const emitter = wisdom('v2.0.0', {}, {
        run,
        cwd: '/hello',
        env: {},
        readFile: readPackage,
    });
    
    await once(emitter, 'exit');
    
    const [{
        version,
        type,
    }] = calls;
    
    const result = [version, type];
    
    const expected = [
        '2.0.0',
        '--vv2.0.0',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: wisdom: unknown version', async (t) => {
    const calls = [];
    const run = (steps, params) => {
        calls.push(params);
    };
    
    const emitter = wisdom('hello', {}, {
        run,
        cwd: '/hello',
        env: {},
        readFile: readPackage,
    });
    
    await once(emitter, 'exit');
    
    const [{
        version,
        type,
    }] = calls;
    
    const result = [version, type];
    const expected = [undefined, '--'];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: wisdom: pyproject.toml: steps', async (t) => {
    const calls = [];
    const run = (steps) => {
        calls.push(steps);
    };
    
    const emitter = wisdom('minor', {}, {
        run,
        cwd: '/hello',
        env: {},
        readFile: readPyproject,
    });
    
    await once(emitter, 'exit');
    const result = calls;
    
    const expected = [
        [
            'changelog',
            ':version',
            '^scripts.wisdom:build',
            ':commit',
            'tag',
            ':release',
        ],
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: wisdom: pyproject.toml: version', async (t) => {
    const calls = [];
    const run = (steps, params) => {
        calls.push(params.version);
    };
    
    const emitter = wisdom('minor', {}, {
        run,
        cwd: '/hello',
        env: {},
        readFile: readPyproject,
    });
    
    await once(emitter, 'exit');
    const result = calls;
    const expected = ['0.6.0'];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: wisdom: dry run', async (t) => {
    const run = stub();
    
    const emitter = wisdom('minor', {
        dryRun: true,
    }, {
        run,
        cwd: '/hello',
        env: {},
        readFile: readPackage,
    });
    
    const [data] = await once(emitter, 'data');
    
    t.equal(data, 'changelog\n:version\n:commit\ntag\n:release\n');
    t.end();
});

test('wisdom: wisdom: dry run: no run', async (t) => {
    const run = stub();
    
    const emitter = wisdom('minor', {
        dryRun: true,
    }, {
        run,
        cwd: '/hello',
        env: {},
        readFile: readPackage,
    });
    
    await once(emitter, 'data');
    
    t.notCalled(run);
    t.end();
});

test('wisdom: wisdom: validate', async (t) => {
    const emitter = wisdom('minor', {}, {
        cwd: '/hello',
        env: {},
        readFile: async () => JSON.stringify({
            name: 'hello',
        }),
    });
    
    const [data] = await once(emitter, 'data');
    
    t.equal(data, `'repository.url' should be defined`);
    t.end();
});

test('wisdom: wisdom: validate: no run', async (t) => {
    const run = stub();
    
    const emitter = wisdom('minor', {}, {
        run,
        cwd: '/hello',
        env: {},
        readFile: async () => JSON.stringify({
            name: 'hello',
        }),
    });
    
    await once(emitter, 'data');
    await flush();
    
    t.notCalled(run);
    t.end();
});

test('wisdom: wisdom: major: ask', async (t) => {
    const ask = stub().resolves(true);
    const run = stub().resolves();
    
    const emitter = wisdom('major', {}, {
        ask,
        run,
        cwd: '/hello',
        env: {},
        readFile: readPackage,
    });
    
    await once(emitter, 'exit');
    
    t.calledWith(ask, ['hello', '2.0.0']);
    t.end();
});

test('wisdom: wisdom: major: not confirmed', async (t) => {
    const run = stub();
    
    wisdom('major', {}, {
        run,
        ask: stub().resolves(false),
        cwd: '/hello',
        env: {},
        readFile: readPackage,
    });
    
    await flush();
    await flush();
    
    t.notCalled(run);
    t.end();
});

test('wisdom: wisdom: major: force', async (t) => {
    const ask = stub();
    const run = stub().resolves();
    
    const emitter = wisdom('major', {
        force: true,
    }, {
        ask,
        run,
        cwd: '/hello',
        env: {},
        readFile: readPackage,
    });
    
    await once(emitter, 'exit');
    
    t.notCalled(ask);
    t.end();
});

test('wisdom: wisdom: error', async (t) => {
    const emitter = wisdom('minor', {}, {
        cwd: '/hello',
        env: {},
        readFile: stub().rejects(enoent()),
    });
    
    const [error] = await once(emitter, 'error');
    
    t.match(error.message, `Cannot find 'package.json' or 'pyproject.toml'`);
    t.end();
});

test('wisdom: wisdom: defaults', async (t) => {
    const emitter = wisdom('minor', {
        dryRun: true,
    }, {
        cwd: import.meta.dirname,
    });
    
    const [data] = await once(emitter, 'data');
    
    t.match(data, ':version');
    t.end();
});
