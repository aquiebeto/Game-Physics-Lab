"""Gera dist/index.html: um único arquivo com todo o CSS e JS embutidos.
Responsável: Josiany Alves.   Uso:  python3 build.py
Arquivos que ainda não existem no projeto são ignorados."""
import pathlib, re
root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text(encoding='utf-8')

def css(m):
    p = root / m.group(1)
    return f'<style>\n{p.read_text(encoding="utf-8")}\n</style>' if p.exists() else ''

def js(m):
    p = root / m.group(1)
    return f'<script>\n{p.read_text(encoding="utf-8")}\n</script>' if p.exists() else ''

html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)
html = re.sub(r'<script src="([^"]+)"></script>(\s*<!--[^>]*-->)?', js, html)
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'index.html').write_text(html, encoding='utf-8')
print('dist/index.html gerado:', len(html), 'bytes')
