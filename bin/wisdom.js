#!/usr/bin/env node

import process from 'node:process';
import {cli} from '../lib/cli/index.js';

process.exitCode = await cli({
    argv: process.argv.slice(2),
});
