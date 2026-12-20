import process from 'node:process';

export default (version, env = process.env) => {
    return Object.assign(env, {
        wisdom_version: version,
        WISDOM_VERSION: version,
    });
};
