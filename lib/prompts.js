import enquirer from 'enquirer';
import {tryToCatch} from 'try-to-catch';
import {choose as _chooseCLI} from '@putout/cli-choose';
import {initKeypressListen as _initKeypressListen} from '@putout/cli-choose/keypress';

const {Confirm: _Confirm} = enquirer;

export const choose = async (overrides = {}) => {
    const {
        chooseCLI = _chooseCLI,
        initKeypressListen = _initKeypressListen,
    } = overrides;
    
    initKeypressListen();
    
    const choices = [
        'patch',
        'minor',
        'major',
    ];
    
    return await chooseCLI('What type of changes are you going to publish 🎁 ?', choices);
};

export const ask = async (name, version, overrides = {}) => {
    const {
        Confirm = _Confirm,
        initKeypressListen = _initKeypressListen,
    } = overrides;
    
    initKeypressListen();
    
    const prompt = new Confirm({
        name: 'question',
        message: `Are you sure that you want to publish major version of '${name}': v${version}?`,
    });
    
    const [, answer] = await tryToCatch(prompt.run.bind(prompt));
    
    return answer;
};
