import sys, urllib.parse, re, html, subprocess, json
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
def search(q, n=8):
    url="https://html.duckduckgo.com/html/?q="+urllib.parse.quote(q)
    out=subprocess.run(["curl","-s","-m","30","-A",UA,url],capture_output=True,text=True).stdout
    res=[]
    for m in re.finditer(r'<a rel="nofollow" class="result__a" href="([^"]+)">(.*?)</a>',out,re.S):
        link=html.unescape(m.group(1)); title=re.sub('<[^>]+>','',html.unescape(m.group(2))).strip()
        res.append((title,link))
    snips=[re.sub('<[^>]+>','',html.unescape(s)).strip() for s in re.findall(r'<a class="result__snippet"[^>]*>(.*?)</a>',out,re.S)]
    return res[:n], snips[:n]
for q in sys.argv[1:]:
    r,s=search(q)
    print("\n#### Q:",q)
    for i,(t,l) in enumerate(r):
        sn=s[i] if i<len(s) else ""
        print(f"- {t}\n  {sn[:220]}\n  {l[:120]}")
