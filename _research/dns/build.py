import json,urllib.request
b=json.load(urllib.request.urlopen("https://data.iana.org/rdap/dns.json",timeout=30))
svc={}
for tlds,urls in b['services']:
    for t in tlds: svc[t]=urls[0]
json.dump(svc,open('svc.json','w'))
print("ok",len(svc))
