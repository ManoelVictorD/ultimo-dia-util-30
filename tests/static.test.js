import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ler = (p) => readFileSync(join(process.cwd(), p), 'utf8');
const arquivosApp = () => ['src/main.js', 'src/ui.js', ...readdirSync('src/lib').map((f) => `src/lib/${f}`)];

describe('trava estática do nascimento', () => {
  it('nenhum innerHTML/outerHTML/document.write no código do app', () => {
    for (const arquivo of arquivosApp()) {
      const codigo = ler(arquivo);
      expect(codigo, arquivo).not.toMatch(/\.innerHTML|\.outerHTML|document\.write|insertAdjacentHTML/);
    }
  });

  it('CSP sem frame-ancestors e sem unsafe-inline (A39)', () => {
    const html = ler('index.html');
    const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
    expect(csp).not.toContain('frame-ancestors');
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain("default-src 'self'");
  });

  it('identidade própria: folha de calendário verde, paleta Armadaine ausente', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('--papel: #f4f1e6');
    expect(css).toContain('--tinta: #1d2a22');
    expect(css).toContain('--verde: #123524');
    expect(css).toContain('--terracota: #a63d1f');
    expect(css).toContain('--folha: #1d6b3c');
    expect(css.toLowerCase()).not.toContain('#0a1628');
    expect(css.toLowerCase()).not.toContain('#00d4b8');
    expect(css.toLowerCase()).not.toContain('#ffb020');
    expect(css).toContain('.folha-calendario');
    expect(css).toContain('.dia-30');
    expect(css).toContain('.trilho-datas');
    expect(css).not.toContain('.etiqueta');
    expect(css).not.toContain('.folha da virada');
  });

  it('arquivos de UI dentro do limite de linhas (A88: até 800, ideal até 500)', () => {
    for (const arquivo of ['src/main.js', 'src/ui.js', 'src/styles.css', 'index.html']) {
      expect(ler(arquivo).split('\n').length, arquivo).toBeLessThanOrEqual(800);
    }
  });

  it('sem resíduo do projeto-modelo', () => {
    const proibidos = ['troca-sem-briga', 'Troca Sem Briga', 'arrependimento', 'vale-troca', 'etiqueta de presente', 'loja física não é obrigada', 'camiseta tamanho'];
    for (const arquivo of ['index.html', 'README.md', 'src/main.js', 'src/ui.js', 'src/styles.css', ...arquivosApp()]) {
      const texto = ler(arquivo);
      for (const termo of proibidos) expect(texto, `${arquivo}: ${termo}`).not.toContain(termo);
    }
  });

  it('sem travessão em nenhum material do app', () => {
    for (const arquivo of ['index.html', 'README.md', 'THREAT-MODEL.md', ...arquivosApp()]) {
      expect(ler(arquivo), arquivo).not.toContain('\u2014');
    }
  });

  it('a página nunca pede senha ou CPF e declara que não é oficial', () => {
    const html = ler('index.html');
    expect(html).toContain('nunca pede senha, CPF ou cartão');
    expect(html).toContain('sem vínculo com banco, Febraban ou governo');
    expect(html).not.toMatch(/type="password"/);
  });

  it('canário A49 presente no README e no THREAT-MODEL (sem acessar)', () => {
    const padrao = /https:\/\/(?:[a-z0-9]+\.)?canarytokens\.com\/[^\s)]+/;
    expect(ler('README.md')).toMatch(padrao);
    expect(ler('THREAT-MODEL.md')).toMatch(padrao);
  });
});

describe('regressão: nascimento 22/12/2026', () => {
  it('service worker: isShell exato (sem endsWith vazio), shell network-first, cache próprio', () => {
    const sw = ler('public/sw.js');
    expect(sw).not.toContain("endsWith(p.replace('./', ''))");
    expect(sw).toContain("rel === p.replace('./', '')");
    expect(sw).toContain('ultimo-dia-util-30-v1');
    expect(sw).toContain('./observabilidade-ui.js');
    expect(sw).toContain('network-first');
  });

  it('frescor com workflow agendado real (não só no push)', () => {
    const wf = ler('.github/workflows/frescor-dados.yml');
    expect(wf).toContain('schedule:');
    expect(wf).toContain('cron:');
    expect(wf).toContain('npm run check:frescor');
    expect(ler('package.json')).toContain('"check:frescor"');
    expect(ler('.github/workflows/actions.lock')).toContain('frescor-dados.yml');
  });

  it('nenhum parâmetro de URL muda regra, prazo ou veredito', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/get\('hoje'\)|get\('prazo'\)|get\('veredito'\)/);
    }
  });

  it('o app nunca acessa a rede com dado do usuário (sem fetch/XHR)', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon/);
    }
  });

  it('actions.lock tem workflows e dependencies, gitleaks com extend', () => {
    const lock = ler('.github/workflows/actions.lock');
    expect(lock).toContain('workflows:');
    expect(lock).toContain('dependencies:');
    const gitleaks = ler('.gitleaks.toml');
    expect(gitleaks).toContain('[extend]');
    expect(gitleaks).toContain('useDefault = true');
  });
});

describe('regressão nascimento 30/12/2026: folha de calendário, sem esqueleto genérico', () => {
  it('topo desenha folha de calendário com dias 30, 31 e 04', () => {
    const html = ler('index.html');
    expect(html).toContain('class="folha-calendario"');
    expect(html).toContain('folha-mes');
    expect(html.match(/class="dia /g)).toHaveLength(3);
    expect(html).toContain('dia dia-30');
    expect(html).toContain('dia dia-31');
    expect(html).toContain('dia dia-04');
    expect(html).not.toContain('etiqueta');
    expect(html).not.toContain('cabecalho-interno');
  });

  it('formulário é trilha numerada e resultado é folha da virada', () => {
    const html = ler('index.html');
    expect(html).toContain('class="trilha-passos"');
    expect(html.match(/class="passo-num"/g)).toHaveLength(9);
    const css = ler('src/styles.css');
    expect(css).toContain('.folha-virada');
    expect(css).toContain('.marcos-datas');
    expect(css).not.toContain('.grade-campos');
  });

  it('regras declaradas na página com fonte e data', () => {
    const html = ler('index.html');
    expect(html).toContain('Febraban');
    expect(html).toContain('dezembro/2026');
    expect(html).toContain('tributo não segue');
    expect(html).toContain('consumidor.gov.br');
  });
});
