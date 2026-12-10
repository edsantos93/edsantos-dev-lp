from pathlib import Path
import hashlib,json,re,shutil,tarfile
p=Path(__file__).resolve().parents[1]
out=p/'tools/production'
assert out.resolve()==(p/'tools'/'production').resolve() and out.resolve().is_relative_to((p/'tools').resolve())
if out.exists():shutil.rmtree(out)
out.mkdir(exist_ok=True)
assets=out/'assets';assets.mkdir(exist_ok=True)
for f in (p/'v3/assets').iterdir():
 if f.is_file():shutil.copyfile(f,assets/f.name)
for name in ['favicon.svg','ed-santos.webp','higiclean-preview.webp','lucide-LICENSE.txt']:
 shutil.copyfile(p/'assets'/name,assets/name)
favicon=assets/'favicon.svg'
favicon.write_text(favicon.read_text().replace('#c5f568','#0091e0'),encoding='utf-8')
html=(p/'v3/index.html').read_text(encoding='utf-8')
privacy=(p/'v3/privacidade.html').read_text(encoding='utf-8')
css=(p/'v3/style.css').read_text(encoding='utf-8')+'\n.eyebrow,.privacy-page .eyebrow{color:#00689e}nav a:hover,.text-action:hover,.hero-followup>a:hover,.inline-contacts a:hover,.footer-bottom a:hover{color:#00689e}\n'
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
for old,new in [('https://edsantos93.github.io/edsantos-dev-lp/v3/','https://edsantos.dev/'),('https://edsantos93.github.io/edsantos-dev-lp/assets/','https://edsantos.dev/assets/'),('../assets/','assets/')]:
 html=html.replace(old,new);privacy=privacy.replace(old,new)
html=html.replace('content="noindex, follow"','content="index, follow, max-image-preview:large"')
html=html.replace('Apresente seus serviços com profissionalismo e facilite o próximo pedido de orçamento. Um site pensado para os clientes que você quer alcançar nos Estados Unidos.','Crio sites institucionais e landing pages para apresentar sua empresa nos EUA com profissionalismo e facilitar pedidos de orçamento. Uma página pensada para os clientes que você quer alcançar.')
html=html.replace('Seu site tem um trabalho a fazer.<br><span>Vamos definir qual.</span>','Sites institucionais e landing pages.<br><span>O formato certo para sua empresa.</span>')
html=re.sub(r'<span class="version-label">Compare:</span>.*?<span aria-current="page">V3</span>','',html)
privacy=privacy.replace('A página está hospedada no GitHub Pages.','A página está hospedada na Hostinger.').replace('Esta versão não instala ferramentas','Este site não instala ferramentas').replace('nesta versão.','neste site.')
schema=json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',html,re.S).group(1))
schema['@graph'][0]['jobTitle']='Especialista em Sites Institucionais, Landing Pages e Google Ads'
schema['@graph'][1].update({'@id':'https://edsantos.dev/#servico','url':'https://edsantos.dev/','offers':{'@type':'Offer','url':'https://edsantos.dev/#orcamento','priceSpecification':{'@type':'PriceSpecification','minPrice':400,'priceCurrency':'USD'},'description':'Projetos a partir de US$ 400, com investimento final definido por escopo.'}})
schema['@graph'].extend([
 {'@type':'WebSite','@id':'https://edsantos.dev/#website','url':'https://edsantos.dev/','name':'edsantos.dev','inLanguage':'pt-BR','publisher':{'@id':'https://edsantos.dev/#ed'}},
 {'@type':'WebPage','@id':'https://edsantos.dev/#pagina','url':'https://edsantos.dev/','name':'Sites e landing pages para empresas nos EUA | Ed Santos','inLanguage':'pt-BR','isPartOf':{'@id':'https://edsantos.dev/#website'},'mainEntity':{'@id':'https://edsantos.dev/#servico'}},
 {'@type':'FAQPage','@id':'https://edsantos.dev/#duvidas','mainEntity':[{'@type':'Question','name':re.sub('<.*?>','',q).strip(),'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in re.findall(r'<details><summary>(.*?)<svg.*?</svg></summary><p>(.*?)</p></details>',html,re.S)]}
])
assert len(schema['@graph'][-1]['mainEntity'])==8
html=re.sub(r'(<script type="application/ld\+json">).*?(</script>)',lambda m:m[1]+json.dumps(schema,ensure_ascii=False,separators=(',',':'))+m[2],html,flags=re.S)
for f in list(assets.glob('*.webp')):
 digest=hashlib.sha256(f.read_bytes()).hexdigest()[:10]
 new=f'{f.stem}.{digest}{f.suffix}'
 html=html.replace('assets/'+f.name,'assets/'+new)
 f.rename(assets/new)
for source in ['style.css','script.js']:
 data=css.encode('utf-8') if source=='style.css' else (p/'v3'/source).read_bytes();digest=hashlib.sha256(data).hexdigest()[:10]
 stem,extension=source.rsplit('.',1);name=f'{stem}.{digest}.{extension}'
 (out/name).write_bytes(data)
 html=html.replace('"'+source+'"','"'+name+'"');privacy=privacy.replace('"'+source+'"','"'+name+'"')
(out/'index.html').write_text(html,encoding='utf-8')
(out/'privacidade.html').write_text(privacy,encoding='utf-8')
(out/'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: https://edsantos.dev/sitemap.xml\n',encoding='utf-8')
(out/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://edsantos.dev/</loc></url></urlset>\n',encoding='utf-8')
(out/'404.html').write_text('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Página não encontrada | Ed Santos</title><meta name="robots" content="noindex"><main><h1>Página não encontrada</h1><p><a href="/">Voltar para edsantos.dev</a></p></main></html>',encoding='utf-8')
(out/'.htaccess').write_text('''DirectoryIndex index.html
Options -Indexes
ErrorDocument 404 /404.html
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} !^edsantos\\.dev$ [NC]
RewriteRule ^ https://edsantos.dev%{REQUEST_URI} [R=301,L,NE]
RewriteRule ^\\.private(?:/|$) - [F,L]
</IfModule>
<IfModule mod_headers.c>
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
Header set X-Frame-Options "SAMEORIGIN"
<FilesMatch "\\.(html|xml|txt)$">
Header set Cache-Control "public, max-age=0, must-revalidate"
</FilesMatch>
<FilesMatch "\\.(webp|svg|css|js)$">
Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
</IfModule>
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript application/json application/xml text/xml image/svg+xml text/plain
</IfModule>
''',encoding='utf-8')
assert 'github.io' not in html
assert 'noindex' not in html
assert '../assets/' not in html
archive=p/'tools/edsantos-production.tar.gz'
with tarfile.open(archive,'w:gz') as tar:
 for f in sorted(out.iterdir()):tar.add(f,arcname=f.name)
print(json.dumps({'archive':str(archive),'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'bytes':archive.stat().st_size,'schemas':[x['@type'] for x in schema['@graph']]}))
