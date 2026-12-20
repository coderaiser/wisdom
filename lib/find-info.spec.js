import {test, stub} from 'supertape';
import {tryToCatch} from 'try-to-catch';
import {findInfo} from './find-info.js';
import * as npm from './npm/index.js';
import * as pypi from './pypi/index.js';

const enoent = () => {
    const error = Error('not found');
    
    error.code = 'ENOENT';
    
    return error;
};

test('wisdom: findInfo: package.json', async (t) => {
    const readFile = async (path) => {
        if (path === '/hello/package.json')
            return '{"name": "hello"}';
        
        throw enoent();
    };
    
    const {
        dir,
        info,
        ecosystem,
    } = await findInfo({
        cwd: '/hello/lib',
        readFile,
    });
    
    const result = {
        dir,
        info,
        ecosystem,
    };
    
    const expected = {
        dir: '/hello',
        info: {
            name: 'hello',
        },
        ecosystem: npm,
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: findInfo: pyproject.toml', async (t) => {
    const readFile = async (path) => {
        if (path === '/hello/pyproject.toml')
            return '[project]\nname = "splin"\n';
        
        throw enoent();
    };
    
    const {ecosystem, info} = await findInfo({
        cwd: '/hello',
        readFile,
    });
    
    const result = [ecosystem, info.name];
    const expected = [pypi, 'splin'];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: findInfo: package.json wins', async (t) => {
    const readFile = (path) => {
        if (path.endsWith('.json'))
            return '{"name": "hello"}';
        
        return '[project]\nname = "splin"\n';
    };
    
    const {ecosystem} = await findInfo({
        cwd: '/hello',
        readFile,
    });
    
    t.equal(ecosystem, npm);
    t.end();
});

test('wisdom: findInfo: not found', async (t) => {
    const readFile = stub().rejects(enoent());
    
    const [error] = await tryToCatch(findInfo, {
        cwd: '/hello',
        readFile,
    });
    
    t.equal(error.message, `Cannot find 'package.json' or 'pyproject.toml' in '/hello' or its parents`);
    t.end();
});

test('wisdom: findInfo: read error: file name', async (t) => {
    const readFile = stub().rejects(Error('EACCES'));
    
    const [error] = await tryToCatch(findInfo, {
        cwd: '/hello',
        readFile,
    });
    
    t.equal(error.message, '/hello/package.json: EACCES');
    t.end();
});
