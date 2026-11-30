import json,urllib.request,urllib.error,concurrent.futures,socket
svc=json.load(open('svc.json'))
UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'}
names="priceatlas.com streetprice.com pricepolice.com noscam.com scamalert.com fairprices.com priceguard.com honestprice.com trueprice.com realprice.com pricewise.com tripwise.com scamcheck.guide scamcheck.wiki".split()
def q(n):
    tld=n.rsplit('.',1)[1]; base=svc.get(tld)
    try:
        r=urllib.request.urlopen(urllib.request.Request(base.rstrip('/')+'/domain/'+n,headers=UA),timeout=25)
        d=json.loads(r.read()); ev={e.get('eventAction'):e.get('eventDate','')[:10] for e in d.get('events',[])}
        return n,'REGISTERED',f"exp={ev.get('expiration')}"
    except urllib.error.HTTPError as e:
        return n,('AVAILABLE' if e.code==404 else f'HTTP{e.code}'),''
    except Exception as e: return n,'ERR',str(e)[:50]
with concurrent.futures.ThreadPoolExecutor(8) as ex:
    for n,s,d in ex.map(q,names):
        dns=''
        try: dns='dns='+socket.gethostbyname(n)
        except Exception: dns='NXDOMAIN'
        print(f"{n:22s} {s:11s} {d:12s} {dns}")
