import json,urllib.request,urllib.error,concurrent.futures,socket
svc=json.load(open('svc.json'))
UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'}
names="scamcheck.org scamcheck.dev scamcheck.me scamcheck.blog scamcheck.tips scamcheck.today scamcheck.zone scamcheck.place scamcheck.tools".split()
def q(n):
    tld=n.rsplit('.',1)[1]; base=svc.get(tld)
    try:
        r=urllib.request.urlopen(urllib.request.Request(base.rstrip('/')+'/domain/'+n,headers=UA),timeout=25)
        d=json.loads(r.read()); ev={e.get('eventAction'):e.get('eventDate','')[:10] for e in d.get('events',[])}
        return n,'REGISTERED',f"reg={ev.get('registration')} exp={ev.get('expiration')}"
    except urllib.error.HTTPError as e:
        return n,('AVAILABLE' if e.code==404 else f'HTTP{e.code}'),''
    except Exception as e: return n,'ERR',str(e)[:60]
with concurrent.futures.ThreadPoolExecutor(6) as ex:
    for n,s,d in ex.map(q,names): print(f"{n:20s} {s:11s} {d}")
for n in ['scamcheck.co','scamcheck.org']:
    try: print(n,'DNS',socket.gethostbyname(n))
    except Exception as e: print(n,'DNS-ERR',e)
