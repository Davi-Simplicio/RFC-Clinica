# Gera previews PNG/HTML dos SVGs de design. Execute a partir de docs/design:
#   cd docs/design && python render_previews.py

import os
import subprocess
import xml.etree.ElementTree as ET

os.makedirs('previews', exist_ok=True)
edge_path = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'

for f in sorted(os.listdir('.')):
    if f.endswith('.svg'):
        tree = ET.parse(f)
        root = tree.getroot()
        w = int(float(root.attrib.get('width', '1440')))
        h = int(float(root.attrib.get('height', '900')))
        
        safe_name = f.replace('.svg', '').replace('—', '-').replace(' ', '_').replace('(', '').replace(')', '').replace('ç', 'c').replace('ã', 'a').replace('é', 'e')
        html_file = os.path.abspath(f'previews/{safe_name}.html')
        svg_abs = os.path.abspath(f).replace('\\', '/')
        with open(html_file, 'w', encoding='utf-8') as hf:
            hf.write(f'''<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<style>
* {{ margin: 0; padding: 0; box-sizing: border-box; overflow: hidden; }}
body {{ width: {w}px; height: {h}px; background: transparent; }}
img {{ width: {w}px; height: {h}px; display: block; }}
</style>
</head>
<body>
<img src="file:///{svg_abs}" />
</body>
</html>''')
        
        out_png = os.path.abspath(f'previews/{safe_name}.png')
        cmd = [
            edge_path,
            '--headless=new',
            f'--window-size={w},{h}',
            '--hide-scrollbars',
            f'--screenshot={out_png}',
            f'file:///{html_file.replace(os.sep, "/")}'
        ]
        print(f'Rendering {f} ({w}x{h}) -> {safe_name}.png...')
        res = subprocess.run(cmd, capture_output=True, text=True)
        print(f'Done {safe_name}: exists={os.path.exists(out_png)}, size={os.path.getsize(out_png) if os.path.exists(out_png) else 0}')
