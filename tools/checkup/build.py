#!/usr/bin/env python3
"""Risk testinin brauzer versiyasını yaradır: site/assets/risk-engine.js

Mənbə: tools/checkup/engine.js + questions.json (komandanın təsdiqlədiyi paket).
Əvvəl `node tools/checkup/test.js` keçməlidir. Suallar və ya qaydalar dəyişəndə
bu skripti yenidən işə salın: python3 tools/checkup/build.py
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'risk-engine.js')

data = json.load(open(os.path.join(HERE, 'questions.json'), encoding='utf-8'))
src = open(os.path.join(HERE, 'engine.js'), encoding='utf-8').read()

src = src.replace("'use strict'\n", '', 1)
src, n1 = re.subn(r"const data = require\('\./questions\.json'\)",
                  'const data = ' + json.dumps(data, ensure_ascii=False), src)
src, n2 = re.subn(r'module\.exports\s*=', 'window.tnRisk =', src)
assert n1 == 1 and n2 == 1, 'engine.js formatı dəyişib'

out = ("/* TaxNotes.az — vergi risk testi (brauzer versiyası). AVTOMATİK YARADILIR:\n"
       "   tools/checkup/build.py. Əl ilə dəyişməyin. Cavablar brauzerdən çıxmır. */\n"
       "(function(){'use strict'\n"
       "if(!Object.hasOwn)Object.hasOwn=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)}\n"
       + src.strip() + "\nwindow.tnRisk.data=data\n})();\n")
open(OUT, 'w', encoding='utf-8').write(out)
print('yazıldı:', os.path.relpath(OUT), len(out), 'bayt')
