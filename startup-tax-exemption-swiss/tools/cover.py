"""Reel cover: the hook page (Recognition is not exemption.) + series line and EG mark. Key content inside y 240-1680."""
from PIL import Image, ImageDraw, ImageFont
im = Image.open('stills/cover/t_6.05.jpg').convert('RGB'); d = ImageDraw.Draw(im)
def AR(s, w):
    f = ImageFont.truetype('fonts/Archivo.ttf', s); f.set_variation_by_axes([w, 100]); return f
NAVY, MUTE = (14, 27, 71), (111, 113, 128)
d.rectangle((72, 1478, 1008, 1479), fill=(169, 166, 158))
d.text((72, 1500), 'Startup Tax Exemption · Section 140', font=AR(40, 700), fill=NAVY)
d.text((72, 1556), '100% deduction · 3 of 10 years · ₹300 cr limit', font=AR(30, 500), fill=MUTE)
mono = Image.open('brand/eg-monogram.png').convert('RGBA'); mono = mono.crop(mono.getbbox()); h = 96
mono = mono.resize((int(mono.width * h / mono.height), h), Image.LANCZOS); im.paste(mono, (1008 - mono.width, 1500), mono)
im.save('startup-tax-exemption-swiss-cover.png'); im.save('startup-tax-exemption-swiss-cover.jpg', quality=92)
im.crop((0, 240, 1080, 1680)).save('startup-tax-exemption-swiss-cover-grid-3x4.jpg', quality=92); print('ok')
