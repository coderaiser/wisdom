import {test} from 'supertape';
import {tryCatch} from 'try-catch';
import * as npm from './index.js';

const enoent = () => {
    const error = Error('not found');
    
    error.code = 'ENOENT';
    
    return error;
};

test('wisdom: npm: file', (t) => {
    t.equal(npm.file, 'package.json');
    t.end();
});

test('wisdom: npm: read', (t) => {
    const result = npm.read('{"name": "wisdom"}', '/hello/package.json');
    const expected = {
        name: 'wisdom',
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: npm: read: not valid', (t) => {
    const [error] = tryCatch(npm.read, '{bad', '/hello/package.json');
    
    t.match(error.message, /^\/hello\/package.json: /);
    t.end();
});

test('wisdom: npm: createEnv: node_modules', (t) => {
    const stat = (path) => {
        if (path !== '/hello/node_modules')
            throw enoent();
    };
    
    const {PATH} = npm.createEnv({
        cwd: '/hello/lib',
        env: {
            PATH: '/bin',
        },
        info: {},
        stat,
    });
    
    t.equal(PATH, '/hello/node_modules/.bin:/bin');
    t.end();
});

test('wisdom: npm: createEnv: no node_modules', (t) => {
    const {PATH} = npm.createEnv({
        cwd: '/hello',
        env: {
            PATH: '/bin',
        },
        info: {},
        stat: () => {
            throw enoent();
        },
    });
    
    t.equal(PATH, '/hello/node_modules/.bin:/bin');
    t.end();
});

test('wisdom: npm: createEnv: default stat', (t) => {
    const {PATH} = npm.createEnv({
        cwd: import.meta.dirname,
        env: {
            PATH: '/bin',
        },
        info: {},
    });
    
    t.match(PATH, /node_modules\/\.bin:\/bin$/);
    t.end();
});

test('wisdom: npm: changelogOptions', (t) => {
    const result = npm.changelogOptions();
    const expected = {};
    
    t.deepEqual(result, expected);
    t.end();
});
