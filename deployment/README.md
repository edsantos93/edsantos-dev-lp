# Produção em edsantos.dev

V3 publicada na Hostinger em 9 de dezembro de 2026. A instalação nova de WordPress foi removida sem backup, por solicitação do proprietário. Não restaram tabelas WordPress no banco desse site; as rotas de administração e login retornam 404.

## Gerar os arquivos

Execute `build-production.py` a partir do ambiente Python com Pillow utilizado no projeto. A saída está em `tools/production/` e o pacote em `tools/edsantos-production.tar.gz`. O script substitui apenas essa pasta gerada, depois de verificar seu caminho.

O pacote contém a versão de produção com URLs próprias, canonical, indexação habilitada, sitemap, robots.txt, metadados sociais e schemas Person, Service, WebSite, WebPage e FAQPage. Não inclui credenciais ou o WordPress. O HTML recebe CSS embutido para eliminar uma requisição crítica, enquanto a página de privacidade usa CSS versionado. Scripts e imagens possuem nomes com hash, cache longo e compressão no servidor. Textos pequenos usam azul escuro complementar para manter contraste; os destaques visuais preservam #0091e0.

As prévias do GitHub Pages continuam separadas e com `noindex`. A produção não exibe links de comparação. A política de privacidade identifica a Hostinger como hospedagem.

## Publicação e cache

Ao transferir os arquivos, diretórios públicos devem manter permissão 755 e arquivos 644. Não copiar para o domínio o modo 700 de uma pasta temporária. Não publicar a pasta `tools/`, testes, relatórios internos ou documentos de manutenção.

Depois de substituir o site, limpar a CDN no hPanel e verificar a raiz sem parâmetros: durante esta publicação o CDN ainda servia HTML antigo do WordPress para alguns navegadores, até o proprietário limpar o cache. Um sinal LiteSpeed isolado não limpou essa cópia do HCDN.

## Validação

No domínio final, passaram os testes funcionais em 12 larguras de 320 a 1920 px: imagens, navegação, FAQ, formulário, e-mail opcional, seleção de serviço, SMS, WhatsApp, iOS, barra móvel e alternativa sem JavaScript. Aberturas de aplicativos foram interceptadas no teste; nenhuma mensagem real foi enviada.

Robots, sitemap e privacidade retornam 200. HTTP e www redirecionam para https://edsantos.dev/. Rotas WordPress e páginas inexistentes retornam 404. O sitemap anuncia a página principal, e a privacidade mantém `noindex`.

Auditoria Lighthouse mobile da URL definitiva: 100 em desempenho, acessibilidade, boas práticas e SEO. São notas de laboratório da execução registrada, não garantia de posição, conversão ou resultados idênticos em toda execução. Os relatórios foram entregues no diretório `output` do workspace.

SMS e WhatsApp usam o número brasileiro autorizado +55 21 99811-4028. SMS pode ter tarifa internacional. O visitante confirma o envio no aplicativo. Não há tags de anúncios ou analytics instaladas sem IDs fornecidos; eventos de intenção no dataLayer não equivalem a leads recebidos.
