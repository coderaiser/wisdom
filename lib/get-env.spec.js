import process from 'node:process';
import {test} from 'supertape';
import getEnv from './get-env.js';

test('wisdom: get-env', (t) => {
    const {wisdom_version, WISDOM_VERSION} = getEnv('1.0.0');
    
    const result = [wisdom_version, WISDOM_VERSION];
    const expected = [
        '1.0.0',
        '1.0.0',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: get-env: process.env', (t) => {
    const env = getEnv('2.0.0');
    
    t.equal(env, process.env);
    t.end();
});

test('wisdom: get-env: env', (t) => {
    const result = getEnv('1.0.0', {
        PATH: '/bin',
    });
    
    const expected = {
        PATH: '/bin',
        wisdom_version: '1.0.0',
        WISDOM_VERSION: '1.0.0',
    };
    
    t.deepEqual(result, expected);
    t.end();
});
