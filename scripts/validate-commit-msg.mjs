import fs from 'node:fs';

const messageFile = process.argv[2];
if (!messageFile) {
  process.exit(1);
}

const firstLine = fs.readFileSync(messageFile, 'utf8').split(/\r?\n/)[0].trim();

if (firstLine.startsWith('Merge ')) {
  process.exit(0);
}

const pattern =
  /^(feat|fix|refactor|style|test|docs|chore|build|ci|perf)\((dependientes|modulos|perfiles|beneficios|viajes|garantias|auditoria|permisos|segmentos|comunicaciones|reportes|dominio|repo)\): [a-z0-9][^\r\n]*$/;

if (!pattern.test(firstLine) || firstLine.endsWith('.') || firstLine.length > 72) {
  console.error(
    'Mensaje de commit invalido. Usa Conventional Commits: tipo(alcance): descripcion en minuscula, sin punto final y maximo 72 caracteres.'
  );
  process.exit(1);
}
