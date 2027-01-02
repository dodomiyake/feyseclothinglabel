# python3 sheet.py <dir> <out.jpg>  — contact sheet of t_*.jpg
import sys, glob
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + '/t_*.jpg'), key=lambda f: float(f.split('t_')[1][:-4]))
W, H = 640, 360; cols = 3; rows = (len(fs) + 2) // 3
out = Image.new('RGB', (cols * W + (cols + 1) * 8, rows * (H + 26) + 8), '#222'); d = ImageDraw.Draw(out)
for i, f in enumerate(fs):
    x = 8 + (i % cols) * (W + 8); y = 8 + (i // cols) * (H + 26)
    out.paste(Image.open(f).resize((W, H)), (x, y)); d.text((x + 6, y + H + 4), f.split('t_')[1][:-4] + ' s', fill='white')
out.save(sys.argv[2], quality=84)
