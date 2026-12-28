# ይህ ስክሪፕት ጥገኞችን **አይቀይርም**። ሪፖርቱን ብቻ ያወጣል።
# ~/EyOS-Academy ውስጥ ይሠራል። ውጤቱ audit-summary.txt ውስጥ ይሆናል።
import json, subprocess, sys

raw = subprocess.run(['npm', 'audit', '--json'], capture_output=True, text=True)
try:
    data = json.loads(raw.stdout or '{}')
except json.JSONDecodeError:
    print('npm audit output is not JSON; run `npm audit` and send the output'); sys.exit(1)

vulns = data.get('vulnerabilities', {})
lines = [f'{len(vulns)} vulnerable packages\n']
for name, v in sorted(vulns.items(), key=lambda kv: (kv[1].get('severity') != 'high', kv[0])):
    fix = v.get('fixAvailable')
    if isinstance(fix, dict):
        fix_txt = f"{fix.get('name')}@{fix.get('version')}" + (' (MAJOR change)' if fix.get('isSemVerMajor') else '')
    elif fix is True:
        fix_txt = 'fix available (non-major)'
    else:
        fix_txt = 'no automatic fix'
    direct = 'direct' if v.get('isDirect') else 'transitive'
    lines.append(f"- {name} | {v.get('severity')} | {direct} | range: {v.get('range')} | {fix_txt}")
    # የማስረጃ ርዕሶች (advisories)
    for via in v.get('via', []):
        if isinstance(via, dict):
            lines.append(f"    · {via.get('title')} ({via.get('url')})")

open('audit-summary.txt', 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('\n'.join(lines))
print('\nsaved to audit-summary.txt')
