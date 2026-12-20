import {test, stub} from 'supertape';
import {validate} from './validate.js';

test('wisdom: pypi: validate: no repository', (t) => {
    const emit = stub();
    
    validate({
        emitter: {
            emit,
        },
        info: {},
        version: '1.0.0',
    });
    
    t.calledWith(emit, ['data', `'project.urls.Repository' should be defined`]);
    t.end();
});

test('wisdom: pypi: validate: no version', (t) => {
    const emit = stub();
    
    validate({
        emitter: {
            emit,
        },
        info: {
            name: 'splin',
            version: '0.5.5',
            repository: {
                url: 'https://github.com/coderaiser/splin',
            },
        },
    });
    
    t.calledWith(emit, ['data', `publish <version>\npackage: splin 0.5.5\n`]);
    t.end();
});

test('wisdom: pypi: validate: ok', (t) => {
    const emit = stub();
    
    validate({
        emitter: {
            emit,
        },
        info: {
            repository: {
                url: 'https://github.com/coderaiser/splin',
            },
        },
        version: 'patch',
    });
    
    t.notCalled(emit);
    t.end();
});
