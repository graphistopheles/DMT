/* Build de publicación: igual que npm run build, pero se detiene si quedan datos provisorios (XXXX) en negocio.yaml. */
import { spawnSync } from 'node:child_process';
const r = spawnSync('npm', ['run', 'build'], { stdio: 'inherit', shell: true, env: { ...process.env, DEMETER_PUBLICAR: '1' } });
process.exit(r.status ?? 1);
