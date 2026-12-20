export const steps = [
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
