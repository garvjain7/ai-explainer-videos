"""Reel cover: the certificate opening into a gateway + headline. Key content inside y 240–1680 (3:4 grid crop)."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
im = Image.open('stills/cover/c_12.95.jpg').convert('RGB')
# warm light through the opening
glow = Image.new('L', im.size, 0); g = ImageDraw.Draw(glow); g.ellipse((480, 1000, 660, 1420), fill=150); glow = glow.filter(ImageFilter.GaussianBlur(70))
im = Image.composite(Image.new('RGB', im.size, (255, 214, 110)), im, glow.point(lambda x: int(x * .55)))
d = ImageDraw.Draw(im); P = lambda w, s: ImageFont.truetype(f'fonts/Poppins-{w}.ttf', s)
NAVY, YEL, MUTE = (14, 27, 71), (245, 184, 0), (107, 115, 144)
d.text((72, 262), 'MSME Udyam', font=P('ExtraBold', 92), fill=NAVY)
d.text((72, 372), 'Not just a certificate.', font=P('SemiBold', 50), fill=NAVY)
tw = d.textlength('A gateway.', font=P('ExtraBold', 50)); d.rounded_rectangle((60, 440, 60 + tw + 30, 515), 18, fill=YEL); d.text((75, 446), 'A gateway.', font=P('ExtraBold', 50), fill=NAVY)
mono = Image.open('brand/eg-monogram.png').convert('RGBA'); mono = mono.crop(mono.getbbox()); h = 88
mono = mono.resize((int(mono.width * h / mono.height), h), Image.LANCZOS)
d.rounded_rectangle((60, 1530, 1020, 1650), 26, fill=(255, 255, 255)); im.paste(mono, (84, 1546), mono)
d.text((84 + mono.width + 24, 1550), 'Loans · Credit guarantee · Incentives · Tenders', font=P('SemiBold', 30), fill=NAVY)
d.text((84 + mono.width + 24, 1594), 'Revised MSME limits from 1 April 2025', font=P('Medium', 26), fill=MUTE)
im.save('msme-udyam-cover.png'); im.save('msme-udyam-cover.jpg', quality=92); im.crop((0, 240, 1080, 1680)).save('msme-udyam-cover-grid-3x4.jpg', quality=92); print('ok')
