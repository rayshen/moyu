"""Bundle all the app assets for offline use from a single local HTML file."""
from base64 import b64encode
from pathlib import Path
from re import sub

web = Path(__file__).resolve().parent.parent / 'web'
html = (web / 'index.html').read_text()
# Only the downloadable single-file edition embeds its own scripts.
html = html.replace("script-src 'self'", "script-src 'unsafe-inline'")
html = html.replace('<link rel="stylesheet" href="style.css">',
                    '<style>' + (web / 'style.css').read_text() + '</style>')
html = sub(r'<script src="(\w+\.js)"></script>',
           lambda m: '<script>\n' + (web / m[1]).read_text() + '\n</script>', html)
for name in ['icon.png','plush.webp', 'acorn.webp','grove.webp', 'meadow.webp', 'square.webp']:
    data = b64encode((web / name).read_bytes()).decode('ascii')
    html = html.replace(name, 'data:image/' + name.split('.')[-1] + ';base64,' + data)
(web.parent.parent / 'Moyu-forest.html').write_text(html)
