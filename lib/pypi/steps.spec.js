import {test} from 'supertape';
import {parse} from '../parse-steps.js';
import {steps} from './steps.js';

test('wisdom: pypi: steps', (t) => {
    const result = parse({}, steps);
    const expected = [
        'changelog',
        ':version',
        ':commit',
        'tag',
        ':release',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: pypi: steps: scripts', (t) => {
    const result = parse({
        scripts: {
            'wisdom': 'redrun release:check',
            'wisdom:build': 'uv build',
            'wisdom:done': 'echo done',
        },
    }, steps);
    
    const expected = [
        '^scripts.wisdom',
        'changelog',
        ':version',
        '^scripts.wisdom:build',
        ':commit',
        'tag',
        ':release',
        '^scripts.wisdom:done',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: pypi: steps: never publish to npm', (t) => {
    const result = parse({}, steps);
    
    t.notOk(result.includes('-private'));
    t.end();
});
