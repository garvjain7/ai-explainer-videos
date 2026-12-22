"""User-supplied word timings (seconds) → vo/words.json as [start, end, roman]. No transcription was run."""
import json, re, os
RAW = """0.08-0.34 Cloud 0.40-0.74 kitchen, 1.06-1.52 bakery, 1.70-2.12 cafe 2.20-2.32 ya 2.38-2.88 restaurant. 3.32-3.54 Bina 3.62-3.92 sahi 4.08-4.76 FSSAI 4.80-5.50 registration 5.56-5.66 ya 5.72-6.12 licence 6.18-6.30 ke 6.38-6.56 food 6.60-6.86 business 6.92-7.08 shuru 7.16-7.44 karna 7.80-8.00 ek 8.10-8.38 legal 8.44-8.68 risk 8.70-9.34 hai.
9.40-9.66 Galat 9.72-10.06 licence 10.12-10.60 category 10.70-10.92 ya 10.98-11.50 incomplete 11.56-12.22 documentation 12.28-12.36 ki 12.40-12.64 wajah 12.72-12.88 se 13.22-13.76 application 13.80-13.92 mein 14.00-14.54 queries 14.60-14.72 aur 14.80-15.12 delays 15.16-15.22 aa 15.28-15.52 sakte 15.58-15.78 hain.
16.20-16.54 Business 16.58-16.66 ki 16.76-17.24 category, 17.54-17.82 annual 17.90-18.36 turnover 18.52-18.66 aur 18.74-19.16 operating 19.26-19.48 scale 19.54-19.60 ke 19.64-19.98 hisaab 20.08-20.20 se 20.62-20.90 Basic 20.96-21.56 Registration, 21.96-22.18 State 22.26-22.66 Licence 22.92-23.04 ya 23.12-23.44 Central 23.52-23.84 Licence 23.90-23.96 ki 24.00-24.48 requirement 24.52-24.72 hoti 24.80-25.40 hai.
25.44-25.70 Elbow 25.78-26.00 Grease 26.08-26.34 Business 26.40-26.92 Solutions 27.08-27.34 aapke 27.38-27.52 liye 27.66-28.14 complete 28.34-28.94 FSSAI 29.00-29.64 registration 29.76-29.86 aur 29.94-30.40 licensing 30.46-30.84 process 30.90-31.16 handle 31.24-31.46 karta 31.54-32.10 hai —
32.20-32.38 sahi 32.46-32.82 category 32.88-33.24 selection 33.32-33.40 se 33.46-33.76 lekar 34.10-34.84 documentation, 35.10-35.48 filing 35.62-35.76 aur 35.84-36.22 licence 36.32-36.58 prapt 36.64-36.86 karne 36.94-37.50 tak.
37.58-37.86 Naya 38.02-38.62 FSSAI 38.66-39.00 licence 39.06-39.44 banwana 39.50-39.62 ho, 39.88-39.96 ya 40.04-40.48 existing 40.54-40.90 licence 41.00-41.34 renew 41.42-41.56 ya 41.62-41.94 upgrade 42.00-42.36 karwana 42.40-42.50 ho — 42.88-43.14 humse 43.18-43.42 connect 43.48-44.06 karein.
44.12-44.40 Apne 44.48-44.66 food 44.72-45.04 business 45.12-45.30 ki 45.44-46.06 FSSAI 46.10-46.80 registration 46.86-46.96 aur 47.02-47.50 licensing 47.56-47.64 ke 47.68-47.86 liye 48.18-48.48 neeche 48.52-48.80 comment 48.86-49.10 karein 49.46-50.38 “FSSAI”."""
T = RAW.split()
W = []
i = 0
while i < len(T):
    a, b = map(float, T[i].split('-')); i += 1
    s = []
    while i < len(T) and not re.match(r'^\d+\.\d+-\d+\.\d+$', T[i]): s.append(T[i]); i += 1
    W.append([a, b, ' '.join(s)])
json.dump(W, open(os.path.join(os.path.dirname(__file__), '..', 'vo', 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(len(W), 'words')
