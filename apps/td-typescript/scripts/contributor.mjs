import { environment } from './contributor-env.mjs';
import { doctor } from './doctor.mjs';
import { bootstrap } from './bootstrap.mjs';
import { build } from './build.mjs';
import { test } from './test.mjs';

const [step, ...args] = process.argv.slice(2);
const options = {
  plugins: args.includes('--plugins') || step === 'plugins',
  standalone: args.includes('--standalone'),
  cpu: args.includes('--cpu'),
  only: ['runtime', 'plugins'].includes(step) ? step : undefined,
};

try {
  if (options.plugins && options.standalone) throw Error('Choose either --standalone or --plugins.');
  if (step === 'doctor' || step === 'bootstrap') doctor(options);
  environment();
  if (step === 'start') {
    if (process.platform === 'darwin') await import('../run-mac.mjs');
    else test(options);
  } else if (step === 'bootstrap') bootstrap();
  else if (['build', 'runtime', 'plugins'].includes(step)) build(options);
  else if (step === 'test') test(options);
  else if (step !== 'doctor') throw Error('Unknown contributor command ' + step);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
