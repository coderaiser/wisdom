import {test} from 'supertape';
import * as pypi from './index.js';

const enoent = () => {
    const error = Error('not found');
    
    error.code = 'ENOENT';
    
    return error;
};

const text = `[project]
name = "splin"
version = "0.5.5"

[project.urls]
Repository = "https://github.com/coderaiser/splin"

[tool.poe.tasks]
"wisdom" = ["lint", "test"]
lint = "ruff check ."
test = "pytest"
"wisdom:build" = "uv build"

[tool.wisdom]
release = true
commitType = "paren"
`;

test('wisdom: pypi: file', (t) => {
    t.equal(pypi.file, 'pyproject.toml');
    t.end();
});

test('wisdom: pypi: read: name, version', (t) => {
    const {name, version} = pypi.read(text);
    const result = [name, version];
    
    const expected = [
        'splin',
        '0.5.5',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: pypi: read: repository', (t) => {
    const {repository} = pypi.read(text);
    const result = repository;
    
    const expected = {
        url: 'https://github.com/coderaiser/splin',
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: pypi: read: no repository', (t) => {
    const info = pypi.read('[project]\nname = "splin"\n');
    
    t.notOk(info.repository);
    t.end();
});

test('wisdom: pypi: read: scripts', (t) => {
    const {scripts} = pypi.read(text);
    const result = scripts;
    
    const expected = {
        'wisdom': 'redrun lint && redrun test',
        'lint': 'ruff check .',
        'test': 'pytest',
        'wisdom:build': 'uv build',
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: pypi: read: scripts: ref with args', (t) => {
    const {scripts} = pypi.read(`[tool.poe.tasks]
a = [{ref = "b c"}]
b = "echo"
`);
    
    t.equal(scripts.a, 'redrun b -- c');
    t.end();
});

test('wisdom: pypi: read: tool.wisdom', (t) => {
    const {release, commitType} = pypi.read(text);
    const result = [release, commitType];
    const expected = [true, 'paren'];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: pypi: createEnv: .venv/bin', (t) => {
    const stat = (path) => {
        if (path !== '/hello/.venv/bin')
            throw enoent();
    };
    
    const {PATH} = pypi.createEnv({
        dir: '/hello',
        env: {
            PATH: '/bin',
        },
        stat,
    });
    
    t.equal(PATH, '/hello/.venv/bin:/bin');
    t.end();
});

test('wisdom: pypi: createEnv: no .venv', (t) => {
    const {PATH} = pypi.createEnv({
        dir: '/hello',
        env: {
            PATH: '/bin',
        },
        stat: () => {
            throw enoent();
        },
    });
    
    t.equal(PATH, '/bin');
    t.end();
});

test('wisdom: pypi: createEnv: default stat', (t) => {
    const {PATH} = pypi.createEnv({
        dir: '/nowhere',
        env: {
            PATH: '/bin',
        },
    });
    
    t.equal(PATH, '/bin');
    t.end();
});

test('wisdom: pypi: changelogOptions', (t) => {
    const info = {
        version: '1.0.0',
    };
    
    const {readPackageUpSync} = pypi.changelogOptions(info);
    const result = readPackageUpSync();
    
    const expected = {
        packageJson: info,
    };
    
    t.deepEqual(result, expected);
    t.end();
});
