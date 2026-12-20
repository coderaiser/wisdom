export const validate = ({info, version, emitter}) => {
    if (!info.repository)
        return emitter.emit('data', `'project.urls.Repository' should be defined`);
    
    if (!version)
        return emitter.emit('data', `publish <version>\n` + `package: ${info.name} ${info.version}\n`);
};
