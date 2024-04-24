#!/usr/bin/env python3
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET

# Should be in this directory, named template_{name}.svg
TEMPLATES = ('capacity', 'circle',)
# Maps file names to colors
COLORS = {
    'grey': '#555',
    'yellow': '#FE0', 
    'red': '#E00', 
    'green': '#0E0',
}
# Height of the final PNGs in px
PNG_SIZE = 64

ICONS_DIR = Path('operator_icons')

SVG_OUTPUT_DIR = Path('generated_svg')
SVG_OUTPUT_DIR.mkdir(exist_ok=True)
PNG_OUTPUT_DIR = Path('generated_png')
PNG_OUTPUT_DIR.mkdir(exist_ok=True)

def generate_svg(input_file, operator, icon_type, icon_file, color):
    tree = ET.parse(input_file)
    root = tree.getroot()
    
    innerImg = root.find('.//*[@id="innerImage"]')
    innerImg.set('xlink:href', str('..' / icon_file))
    
    outerCircle = root.find('.//*[@id="outerCircle"]')
    outerCircle.set('fill', color)
    
    tree.write(SVG_OUTPUT_DIR / f'{operator}_{icon_type}_{color}.svg')

def svg_to_png(size):
    cmdline = [
        'inkscape',
        #'-w', '32',
        '-h', str(size),
        '--export-type=png',
    ] + [str(svg_file) for svg_file in SVG_OUTPUT_DIR.glob('*.svg')]
    
    proc = subprocess.Popen(cmdline, stderr=subprocess.PIPE)
    proc.wait()

    cmdline = ['mv'] + [str(svg_file.with_suffix('.png')) for svg_file in SVG_OUTPUT_DIR.glob('*.png')] + [str(PNG_OUTPUT_DIR)]
    proc2 = subprocess.Popen(cmdline)
    proc2.wait()


print("Preparing templates...")
for template in TEMPLATES:
    cmdline = [
        'scour',
        '-i', f'template_{template}.svg',
        '-o', f'template_{template}_optimized.svg',
    ]
    proc = subprocess.Popen(cmdline)
    proc.wait()

print("Generating SVGs...")

for icon_file in ICONS_DIR.glob('*'):
    operator = icon_file.stem
    print(f'\tOperator: {operator}')

    for icon_type in TEMPLATES:
        print(f'\t\tIcon type: {icon_type}')
        input_file = f'template_{icon_type}_optimized.svg'
        
        for color in COLORS:
            print(f'\t\t\tColor: {color}')
            generate_svg(input_file, operator, icon_type, icon_file, color)

print("Converting SVGs to PNGs...")
svg_to_png(PNG_SIZE)

print("Cleaning up...")
for template in TEMPLATES:
    (Path.cwd() / f'template_{template}_optimized.svg').unlink()