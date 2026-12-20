import {test, stub} from 'supertape';
import {choose, ask} from './prompts.js';

test('wisdom: prompts: choose', async (t) => {
    const chooseCLI = stub().resolves('minor');
    
    const result = await choose({
        chooseCLI,
        initKeypressListen: stub(),
    });
    
    t.equal(result, 'minor');
    t.end();
});

test('wisdom: prompts: choose: choices', async (t) => {
    const chooseCLI = stub().resolves('minor');
    
    await choose({
        chooseCLI,
        initKeypressListen: stub(),
    });
    const args = [
        'What type of changes are you going to publish 🎁 ?',
        ['patch', 'minor', 'major'],
    ];
    
    t.calledWith(chooseCLI, args);
    t.end();
});

test('wisdom: prompts: choose: init keypress', async (t) => {
    const initKeypressListen = stub();
    
    await choose({
        chooseCLI: stub(),
        initKeypressListen,
    });
    
    t.calledOnce(initKeypressListen);
    t.end();
});

test('wisdom: prompts: choose: default', async (t) => {
    const result = await choose({
        chooseCLI: stub().resolves('patch'),
    });
    
    t.equal(result, 'patch');
    t.end();
});

test('wisdom: prompts: ask', async (t) => {
    class Confirm {
        run() {
            return true;
        }
    }
    const result = await ask('hello', '2.0.0', {
        Confirm,
        initKeypressListen: stub(),
    });
    
    t.ok(result);
    t.end();
});

test('wisdom: prompts: ask: message', async (t) => {
    const options = [];
    
    class Confirm {
        constructor(a) {
            options.push(a);
        }
        
        run() {
            return true;
        }
    }
    await ask('hello', '2.0.0', {
        Confirm,
        initKeypressListen: stub(),
    });
    const result = options;
    
    const expected = [{
        name: 'question',
        message: `Are you sure that you want to publish major version of 'hello': v2.0.0?`,
    }];
    
    t.deepEqual(result, expected);
    t.end();
});

test('wisdom: prompts: ask: canceled', async (t) => {
    class Confirm {
        run() {
            throw Error('canceled');
        }
    }
    const result = await ask('hello', '2.0.0', {
        Confirm,
        initKeypressListen: stub(),
    });
    
    t.notOk(result);
    t.end();
});

test('wisdom: prompts: ask: default init keypress', async (t) => {
    class Confirm {
        run() {
            return false;
        }
    }
    const result = await ask('hello', '2.0.0', {
        Confirm,
    });
    
    t.notOk(result);
    t.end();
});
