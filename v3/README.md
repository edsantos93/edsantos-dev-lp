# V3 da landing page edsantos.dev

Versão em português para brasileiros com empresas nos Estados Unidos. As versões anteriores permanecem na raiz e em `/v2/`.

## Experiência e conteúdo

- Oferta e preço inicial de US$ 400 visíveis na abertura, com destaque maior para o número.
- SMS e WhatsApp com ícones oficiais, presentes na abertura, no formulário e nos contatos da página.
- Formulário com serviço e nome obrigatórios; e-mail e detalhes opcionais. A mensagem é preparada para o canal escolhido e o visitante confirma o envio no aplicativo.
- Barra móvel de contato que não cobre o formulário ou o teclado.
- Portfólio HigiClean USA, sem atribuir resultados de campanha não medidos à nova página.
- Foto colorida, recortada, integrada à identificação e às especialidades aprovadas.
- Conteúdo estático, navegação sem JavaScript e contatos diretos como alternativa ao formulário.

## Implementação

HTML, um arquivo CSS e um script pequeno, sem framework ou dependências de produção. Fonte de sistema, imagens WebP responsivas e ícones SVG da Lucide 0.468.0 e Simple Icons. Licenças da Lucide em `../assets/lucide-LICENSE.txt` e do Simple Icons em `assets/SIMPLE-ICONS-LICENSE.md`. Os ícones são incorporados em um sprite no HTML.

O CSS usa `text-wrap: balance` para títulos e textos curtos e `text-wrap: pretty` para parágrafos. Foco visível, redução de movimento, legendas, formulário com rótulos e FAQ nativo fazem parte da implementação.

## Testes

O teste em `tests/qa.cjs` cobre 12 larguras de 320 a 1920 px, validação do formulário, mensagens codificadas, escolha do serviço, barra móvel, FAQ, privacidade e alternativa sem JavaScript. O envio por SMS é interceptado apenas no teste, e a abertura do WhatsApp é simulada. Nenhuma mensagem real é enviada. A entrega depende do dispositivo, do aplicativo e da operadora.

Uma auditoria automatizada de acessibilidade com axe não encontrou violações WCAG A/AA nos estados iniciais de desktop e celular avaliados. Isso não substitui uma auditoria manual integral ou testes com todos os leitores de tela.

Medição local do Lighthouse móvel em 9 de dezembro de 2026: desempenho 99, acessibilidade 100 e boas práticas 100. Os resultados de laboratório variam com dispositivo, rede e execução. Não equivalem a dados reais de visitantes, taxa de conversão ou garantia de posição no Google.

## Publicação de comparação

`noindex, follow` está ativo para evitar indexar uma alternativa de teste junto das versões anteriores. Por isso o Lighthouse aponta bloqueio de indexação na categoria SEO. Título, descrição, idioma, canonical da prévia, Open Graph, hierarquia e dados estruturados Person/Service estão definidos.

Ao escolher a versão final, ajustar domínio/canonical, metadados de compartilhamento e indexação para a URL definitiva. A V3 não altera o DNS de edsantos.dev.

## Medição e dados

`contact_intent`, `service_selected` e `quote_prepared` são eventos locais no `dataLayer`, sem conteúdo pessoal dos campos. A página não instala tags de anúncios ou analytics. Nenhum evento representa lead recebido. Medir recebimento exige integração posterior com o canal ou backend.

Dados digitados ficam no formulário até o visitante abrir o link para o aplicativo. Não são gravados em localStorage ou em um banco do site. Consulte `privacidade.html`.

## Número de contato

O número autorizado é +55 21 99811-4028. É brasileiro: SMS internacional pode envolver tarifas e precisa de suporte do aparelho/operadora. URLs de SMS são adaptadas ao separador usado por iOS e demais clientes. Um número americano pode ser adotado posteriormente, se fornecido pelo proprietário.
