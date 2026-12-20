import {test, stub} from 'supertape';
import {traverse} from './traverse.js';

const createEntry = (calls) => (name) => [
    name,
    () => {
        calls.push(name);
    },
];

const names = [
    'wisdom',
    'type',
    'changelog',
    '!changelog',
    'version',
    'build',
    'commit',
    'tag',
    '!tag',
    'release',
    'publish',
    'done',
];

const paths = [
    '^scripts.wisdom',
    '^scripts.wisdom:type',
    'changelog',
    '!changelog',
    ':version',
    '^scripts.wisdom:build',
    ':commit',
    'tag',
    '!tag',
    ':release',
    '-private',
    '^scripts.wisdom:done',
];

test('wisdom: traverse: visitors', async (t) => {
    const calls = [];
    const visitors = Object.fromEntries(names.map(createEntry(calls)));
    
    await traverse(paths, visitors);
    
    t.deepEqual(calls, names);
    t.end();
});

test('wisdom: traverse: unknown path', async (t) => {
    const visitors = {
        changelog: stub(),
    };
    
    await traverse(['unknown', 'changelog'], visitors);
    
    t.calledOnce(visitors.changelog);
    t.end();
});

test('wisdom: traverse: wait for visitor', async (t) => {
    const calls = [];
    const visitors = {
        changelog: () => {
            calls.push('changelog');
        },
        version: () => {
            calls.push('version');
        },
    };
    
    await traverse(['changelog', ':version'], visitors);
    const result = calls;
    
    const expected = [
        'changelog',
        'version',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});
