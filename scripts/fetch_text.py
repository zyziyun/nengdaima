"""Fetch an official page and save readable text. Usage: fetch_text.py URL OUTNAME"""
import sys, re, html, subprocess
url, out = sys.argv[1], sys.argv[2]
raw = subprocess.run(["curl","-sL","-A","curl/8","--max-time","40",url],capture_output=True).stdout.decode("utf-8","ignore")
m = re.search(r'<main.*?</main>', raw, re.S)
body = m.group(0) if m else raw
body = re.sub(r'<(script|style|nav|footer)[^>]*>.*?</\1>','',body,flags=re.S)
links = sorted(set(re.findall(r'href="([^"#]+)"', body)))
body = re.sub(r'<(br|/p|/li|/h\d|/tr|/div)[^>]*>','\n',body)
body = re.sub(r'<li[^>]*>','\n- ',body)
txt = html.unescape(re.sub(r'<[^>]+>','',body))
txt = re.sub(r'\n\s*\n+','\n\n',re.sub(r'[ \t\xa0]+',' ',txt)).strip()
open(out+".txt","w").write(url+"\n\n"+txt+"\n\nLINKS:\n"+"\n".join(links))
print(out, len(txt))
