import {EventEmitter} from 'node:events';
import {test, stub} from 'supertape';
import {cli, help} from './index.js';
import info from '../../package.json' with {
    type: 'json',
};

const createWisdom = (fn) => stub(() => {
    const emitter = new EventEmitter();
    
    queueMicrotask(() => fn(emitter));
    
    return emitter;
});

test('wisdom: cli: --version', async (t) => {
    const log = stub();
    
    const code = await cli({
        argv: ['--version'],
        log,
    });
    
    const result = [code, log.args[0]];
    const expected = [0, [`v${info.version}`]];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: cli: -v', async (t) => {
    const code = await cli({
        argv: ['-v'],
        log: stub(),
    });
    
    t.equal(code, 0);
    t.end();
});

test('wisdom: cli: --help', async (t) => {
    const log = stub();
    
    const code = await cli({
        argv: ['--help'],
        log,
    });
    
    const result = [code, log.args[0]];
    
    const expected = [0, [
        help(),
    ]];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: cli: help: text', (t) => {
    const [usage, options, dryRun] = help().split('\n');
    const result = [usage, options, dryRun];
    
    const expected = [
        `Usage: ${info.name} [patch|minor|major]`,
        'Options:',
        '  --dry-run       show tasks to run without actually running',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: cli: unknown', async (t) => {
    const logError = stub();
    
    const code = await cli({
        argv: ['hello'],
        logError,
    });
    
    const result = [code, logError.args[0]];
    const expected = [1, [`'hello' is not a wisdom option. See 'wisdom --help'`]];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: cli: choose', async (t) => {
    const wisdom = createWisdom((emitter) => emitter.emit('exit'));
    const choose = stub().resolves('patch');
    
    const code = await cli({
        argv: [],
        choose,
        wisdom,
    });
    
    const result = [code, wisdom.args[0][0]];
    const expected = [0, 'patch'];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: cli: choose: canceled', async (t) => {
    const code = await cli({
        argv: [],
        choose: stub().resolves(''),
    });
    
    t.equal(code, 1);
    t.end();
});

test('wisdom: cli: --dry-run', async (t) => {
    const wisdom = createWisdom((emitter) => emitter.emit('exit'));
    
    await cli({
        argv: ['--dry-run'],
        choose: stub().resolves('minor'),
        wisdom,
    });
    
    t.deepEqual(wisdom.args[0], ['minor', {
        dryRun: true,
        force: false,
    }]);
    t.end();
});

test('wisdom: cli: --force', async (t) => {
    const wisdom = createWisdom((emitter) => emitter.emit('exit'));
    
    await cli({
        argv: ['major', '--force'],
        wisdom,
    });
    
    t.deepEqual(wisdom.args[0], ['major', {
        dryRun: false,
        force: true,
    }]);
    t.end();
});

test('wisdom: cli: data', async (t) => {
    const write = stub();
    const wisdom = createWisdom((emitter) => {
        emitter.emit('data', 'hello');
        emitter.emit('exit');
    });
    
    await cli({
        argv: ['patch'],
        wisdom,
        write,
    });
    
    t.calledWith(write, ['hello']);
    t.end();
});

test('wisdom: cli: error: exit code 1', async (t) => {
    const writeError = stub();
    const wisdom = createWisdom((emitter) => {
        emitter.emit('error', Error('xxx'));
    });
    
    const code = await cli({
        argv: ['patch'],
        wisdom,
        writeError,
    });
    
    const result = [code, writeError.args[0]];
    
    const expected = [
        1,
        ['xxx\n'],
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: cli: default writers', async (t) => {
    const wisdom = createWisdom((emitter) => emitter.emit('exit'));
    
    const code = await cli({
        argv: ['patch'],
        wisdom,
    });
    
    t.equal(code, 0);
    t.end();
});

test('wisdom: cli: default wisdom: dry-run', async (t) => {
    const write = stub();
    
    const code = await cli({
        argv: ['patch', '--dry-run'],
        write,
    });
    
    t.equal(code, 0);
    t.end();
});
