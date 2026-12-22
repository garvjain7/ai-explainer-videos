open('TREATMENT.md', 'a', encoding='utf-8').write('''
## Version 2 (after review)

One startup runs through the film: hook pin, blocked growth, funded stages, assessment, proposal, running business.
Rules that came out of the review: visuals must show cause and effect (a barrier has to stop something); no money count-ups;
each figure gets its own structure (₹20,000 quarterly cycles, ₹10 lakh 70/30, ₹15 lakh 50/50 on milestones,
₹50 lakh dashed range with a fixed end); never tick eligibility as if confirmed; scene changes must not lag the caption.
v1: up-startup-policy-final.mp4 (src/main-v1.js). v2: up-startup-policy-final-v2.mp4 (src/main.js).
''')
p = '../LEMO_CONTEXT.md'; s = open(p, encoding='utf-8').read()
a = '`up-startup-policy/up-startup-policy-final.mp4` (41.5 s). Delivered; **verdict not yet given**.'
assert a in s
open(p, 'w', encoding='utf-8', newline='\n').write(s.replace(a, '`up-startup-policy/up-startup-policy-final-v2.mp4` (41.5 s). v1 needed changes (weak cause and effect, arbitrary charts, caption lag, auto-ticked eligibility);\nv2 delivered, **verdict not yet given**.'))
