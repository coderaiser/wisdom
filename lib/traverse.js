const VISITORS = {
    '^scripts.wisdom': 'wisdom',
    '^scripts.wisdom:type': 'type',
    'changelog': 'changelog',
    '!changelog': '!changelog',
    ':version': 'version',
    '^scripts.wisdom:build': 'build',
    ':commit': 'commit',
    'tag': 'tag',
    '!tag': '!tag',
    ':release': 'release',
    '-private': 'publish',
    '^scripts.wisdom:done': 'done',
};

export const traverse = async (paths, visitors) => {
    for (const path of paths) {
        const name = VISITORS[path];
        
        if (!name)
            continue;
        
        await visitors[name]();
    }
};
