from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1920
GOLD = (255, 190, 20)
WHITE = (255, 255, 255)
RED = (235, 60, 50)

def font(w, s):
    return ImageFont.truetype(os.path.join(R, "fonts", f"Poppins-{w}.ttf"), s)

def base(name):
    im = Image.open(os.path.join(R, "samples", name)).convert("RGB").resize((W, H), Image.LANCZOS)
    return im

def scrim(im, top=0.0, bot=0.0):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = ov.load()
    for y in range(H):
        a = 0
        if top and y < H * top:
            a = max(a, int(190 * (1 - y / (H * top))))
        if bot and y > H * (1 - bot):
            a = max(a, int(200 * ((y - H * (1 - bot)) / (H * bot))))
        for x in range(W):
            px[x, y] = (4, 8, 28, a)
    return Image.alpha_composite(im.convert("RGBA"), ov)

def centered(d, y, parts, f, shadow=True):
    # parts: list of (text, color); drawn on one line, centered
    total = sum(d.textlength(t, font=f) for t, _ in parts)
    x = (W - total) / 2
    for t, c in parts:
        if shadow:
            d.text((x + 3, y + 4), t, font=f, fill=(0, 0, 0, 170))
        d.text((x, y), t, font=f, fill=c)
        x += d.textlength(t, font=f)

def caption(d, parts):
    f = font("SemiBold", 44)
    total = sum(d.textlength(t, font=f) for t, _ in parts)
    x0 = (W - total) / 2
    d.rounded_rectangle((x0 - 30, 1560, x0 + total + 30, 1560 + 84), 22, fill=(6, 10, 32, 200))
    x = x0
    for t, c in parts:
        d.text((x, 1578), t, font=f, fill=c)
        x += d.textlength(t, font=f)

def chip(d, x, y, title, sub):
    ft, fs = font("Bold", 34), font("Medium", 26)
    w = max(d.textlength(title, font=ft), d.textlength(sub, font=fs)) + 44
    d.rounded_rectangle((x, y, x + w, y + 96), 20, fill=(6, 10, 32, 215), outline=GOLD + (255,), width=2)
    d.text((x + 22, y + 8), title, font=ft, fill=WHITE)
    d.text((x + 22, y + 54), sub, font=fs, fill=GOLD)

def save(im, name):
    im.convert("RGB").save(os.path.join(R, "samples", name), quality=95)

# 1 hook
im = scrim(base("base_hook.png"), top=0.22, bot=0.2)
d = ImageDraw.Draw(im)
centered(d, 92, [("FOOD BUSINESS?", GOLD)], font("Bold", 34), shadow=False)
centered(d, 150, [("Bakery. Cafe.", WHITE)], font("ExtraBold", 92))
centered(d, 262, [("Restaurant.", GOLD)], font("ExtraBold", 92))
caption(d, [("bakery, cafe ", WHITE), ("ya restaurant.", GOLD)])
save(im, "sample1_hook.jpg")

# 2 problem
im = scrim(base("base_problem.png"), top=0.24, bot=0.2)
d = ImageDraw.Draw(im)
centered(d, 100, [("Business par", WHITE)], font("Bold", 64))
centered(d, 190, [("LEGAL RISK", RED)], font("ExtraBold", 150))
caption(d, [("ek legal ", WHITE), ("risk hai.", GOLD)])
save(im, "sample2_problem.jpg")

# 3 pathways
im = scrim(base("base_paths.png"), top=0.2, bot=0.2)
d = ImageDraw.Draw(im)
centered(d, 92, [("TURNOVER KE HISAAB SE", GOLD)], font("Bold", 34), shadow=False)
centered(d, 150, [("Teen pathways", WHITE)], font("ExtraBold", 88))
chip(d, 60, 1190, "Basic Registration", "Turnover up to \u20b91.5 crore")
chip(d, 60, 930, "State Licence", "Above \u20b91.5 cr, up to \u20b950 cr")
chip(d, 60, 480, "Central Licence", "Turnover above \u20b950 crore")
caption(d, [("Basic Registration, ", WHITE), ("State Licence", GOLD)])
save(im, "sample3_paths.jpg")
print("ok")
