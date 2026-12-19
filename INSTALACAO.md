# KRYPCON — Profile README

O pacote não publicou nem alterou nada no GitHub.

## Abrir a prévia

Abra o arquivo KRYPCON-PREVIEW.html baixado separadamente ou, nesta pasta, execute:

```bash
npm ci
npm run preview -- --serve
```

Acesse http://127.0.0.1:4173 no navegador.

## Criar seu repositório de perfil

1. Acesse https://github.com/new e crie um repositório público chamado exatamente **Krypcon** (não Mersinexe). Marque Add a README file.
2. Clone o repositório para seu computador:

```bash
git clone https://github.com/Krypcon/Krypcon.git
cd Krypcon
```

3. Copie **o conteúdo** da pasta extraída deste ZIP para a pasta Krypcon clonada, incluindo o diretório oculto .github e o arquivo .gitignore.
4. Confira se README.md, profile/, package.json, package-lock.json e .github/workflows/profile-cards.yml estão na raiz. Não copie node_modules.
5. Opcionalmente, use Node.js 22 ou mais novo para rodar:

```bash
npm ci
npm run render
npm test
```

6. Publique apenas quando estiver satisfeito:

```bash
git add .
git commit -m "feat: animated Krypcon profile"
git push
```

Se já existir um perfil README, faça uma cópia antes de substituir.

## Ativar dados reais

- Abra Actions → Profile cards → Run workflow, caso o primeiro push não dispare automaticamente.
- O workflow usa o GITHUB_TOKEN que o GitHub Actions fornece. Não cole tokens no config.json.
- Se houver erro de permissão ao enviar o commit, habilite Settings → Actions → General → Workflow permissions → Read and write permissions.
- Os dados de demonstração identificados como Sample data desaparecem quando a consulta GraphQL tem sucesso. Commits, PRs e issues são dos últimos 12 meses; estrelas e linguagens são dos repositórios públicos próprios, que não são forks.
- As contribuições visíveis dependem das configurações de privacidade do perfil e da permissão do token.
- Os cards são regenerados diariamente às 07:17 UTC (04:17 no horário de Brasília), ou manualmente.
- Não há tokens ou senhas no pacote. O workflow não foi executado na conta real.

## Alterações

Antes de editar: git pull. Edite profile/config.json (nome de até oito letras ASCII, stack, mensagens, links e projetos), ou troque a foto em profile/avatar.jpg e ajuste avatarCrop para a nova imagem. Execute npm run render ou envie as mudanças para acionar o workflow.

Os dois temas são selecionados automaticamente pelo navegador. Sem movimento, os cards exibem a composição estática. Se o GitHub ou um navegador não executar animações SVG, o conteúdo permanece legível.

Por enquanto foram usados somente o repositório Mersinexe e os links GitHub/Instagram confirmados. As áreas de atuação são baseadas na bio pública; a lista de ferramentas foi sugerida a partir dos projetos e pode ser editada.
