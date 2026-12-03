import {renderStudies} from './capture.mjs';
import {ids} from './plates.mjs';
await renderStudies(new URL('plates.mjs',import.meta.url),ids,process.argv.slice(2));
