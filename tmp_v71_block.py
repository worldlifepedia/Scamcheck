# ---- v7.1 static page helpers -------------------------------------------
# Approximate KRW rates for the SEO landing pages. The app converts with live
# FX; these pages are static, so they carry a dated reference rate and say so.
KRW_PER = {
    "KRW": 1, "JPY": 9.1, "THB": 42, "VND": 0.054, "IDR": 0.086, "TWD": 43,
    "SGD": 1_070, "USD": 1_380, "EUR": 1_600, "GBP": 1_850, "AED": 376,
    "MAD": 150, "TRY": 33, "MXN": 75, "EGP": 28, "INR": 16, "CZK": 66, "HUF": 4.2,
}
FX_NOTE = {"ko": "원화 환산은 2026-11-30 기준 참고 환율입니다. 실제 결제 금액은 카드사 환율에 따라 다릅니다.",
           "en": "KRW figures use a reference rate as of 2026-11-30; card rates differ."}


def won(v, cur):
    r = float(v) * KRW_PER.get(cur, 1)
    if r >= 100000:
        return int(round(r / 1000.0) * 1000)
    if r >= 10000:
        return int(round(r / 100.0) * 100)
    if r >= 1000:
        return int(round(r / 10.0) * 10)
    return int(round(r))


def won_range(it, c):
    if it["f"][0] <= 0:
        return ""
    a, b = won(it["f"][0], c["cur"]), won(it["f"][1], c["cur"])
    return f"약 {a:,}원" if a == b else f"약 {a:,}~{b:,}원"


UNIT_RE = re.compile(r"(\d+(?:\.\d+)?\s?(?:kg|g|ml|L|l|개|장|병|잔|인분|인|명|팩|봉|미|입|벌|세트|송이|통|컵|회|일|시간|분|km|마리|꼬치|관|정|캔|접시|그릇|대|척))")
UNIT_BAD = re.compile(r"현지가|정찰|기념품 기본|점심 기준|카페 기준|흥정|미터|교통카드|정가|앱|타기 전|가격표|공식|무시|정식|전액|총액|^편도$|^왕복$|^카드$")
CAT_UNIT = {"taxi": ["편도", "One way"], "fruit": ["1개", "Each"], "dining": ["1인분", "Per person"],
            "gift": ["1개", "Each"], "ticket": ["1인", "Per person"]}


def unit_of(it, c, lang=0):
    """A real unit: from the item name first, then the unit field, then category."""
    m = UNIT_RE.findall(it["n"][0])
    if m:
        return m[-1].strip().replace(" ", "")
    t = ((it.get("tg") or ["", ""])[lang] or "").strip()
    if t and len(t) <= 12 and not UNIT_BAD.search(t) and not re.search(r"\d[\d,]*\s*(밧|엔|원|동|루피|리라|디르함|파운드|달러|유로|페소|바트)", t):
        return t
    return CAT_UNIT[it["c"]][lang]


GENERIC_TIP = {
    "공식 요금·앱 견적 기준", "관광지 기준, 2배까지 부른다", "현지인 표준가, 흥정 가능",
    "시장·상점가 기준", "메뉴판·현지 표준가", "공항 기준, 2배",
}


def tip_of(it, lang=0):
    tp = ((it.get("tp") or ["", ""])[lang] or "").strip()
    if not tp or tp in GENERIC_TIP:
        return ""
    return tp


TOUT_RE = re.compile(r"호객|tout|taxi\?|미터 고장|정액을 부르|바가지로 부르|사설 차량", re.I)


def price_kind(it):
    """official (one listed price) / range (fair band) / tout (what a tout asks)."""
    if TOUT_RE.search(it["n"][0] + " " + it["n"][1]) or it.get("scam") or it.get("tout"):
        return "tout"
    if it["f"][0] == it["f"][1] and not it.get("ng"):
        return "official"
    return "range"


def taxi_rank(it):
    """Airport into town first, then airport buses/rails, city transit, taxis, lounge last."""
    t = it["n"][0] + " " + it["n"][1]
    if re.search(r"라운지|lounge|짐 보관|locker", t, re.I):
        return 9
    airport = re.search(r"공항|airport|나리타|하네다|인천|김포|수완나품|돈므앙|깜란|노이바이|탄손녓|타오위안|스키폴|샤를|오를리|히스로|JFK|게트윅|엘프|말펜사|프라트|쿠타이시|사비하|메나라|모하메드|카이로|부다페스트 공항|바츠|리스본 공항|푸켓 공항", t, re.I)
    into_town = re.search(r"→|->|시내|다운타운|신주쿠|시부야|파야타이|하카타|텐진|1군|메디나|중심가|역", t, re.I)
    if airport and into_town:
        return 0
    if re.search(r"공항버스|공항철도|리무진|에어포트|에어로버스|airport bus|airport rail|airport express|\bARL\b|모노레일|셔틀|shuttle", t, re.I):
        return 1
    if re.search(r"지하철|메트로|metro|subway|BTS|MRT|트램|tram|버스|bus|1일권|24시간|교통권|패스|day pass|JR|전철|기차|페리|ferry|보트|boat", t, re.I):
        return 2
    if re.search(r"택시|taxi|툭툭|tuk|그랩|grab|우버|uber|볼트|bolt|바이크|bike|오토바이", t, re.I):
        return 3
    return 5


def sentence(txt):
    """Turn a stray field into a sentence so it never ends a FAQ with 'T2는 게이트 7, T3는 B5'."""
    t = (txt or "").strip().rstrip(".")
    if not t:
        return ""
    if t.endswith("?"):
        return t
    if re.search(r"(다|요|까|죠|세요|습니다|합니다|십시오)$", t):
        return t + "."
    return "참고: " + t + "."


def faq_for(c, lang):
    """Four numeric Q&A per city — airport transport, a dish, money, and scams."""
    ko = lang == "ko"
    taxis = sorted([i for i in c["items"] if i["c"] == "taxi"], key=lambda i: (taxi_rank(i), -i["f"][1]))
    t = next((i for i in taxis if taxi_rank(i) == 0 and price_kind(i) != "tout"), None) or (taxis[0] if taxis else None)
    food = (next((i for i in c["items"] if i["c"] == "dining" and i.get("top")), None)
            or next((i for i in c["items"] if i["c"] == "fruit" and price_kind(i) != "tout"), None)
            or next((i for i in c["items"] if i["c"] == "dining"), None))
    q = []
    if t:
        kind = price_kind(t)
        if ko:
            head = f"{t['n'][0]} 정상 요금은 얼마인가요?"
            if kind == "official":
                body = f"{t['n'][0]}은 공식 정가 {money(t,c,'ko')}({won_range(t,c)})입니다. {sentence(tip_of(t,0))}"
            else:
                body = (f"{t['n'][0]}의 정상 범위는 {money(t,c,'ko')}({won_range(t,c)})입니다. "
                        f"🟡 흥정선 {c['sym']}{fmt(t['cau'],c['cur'])}, 🔴 바가지선 {c['sym']}{fmt(t['rip'],c['cur'])}을 기준으로 보세요. {sentence(tip_of(t,0))}")
        else:
            head = f"How much is {t['n'][1].lower()} in {c['name'][1]}?"
            if kind == "official":
                body = f"{t['n'][1]}: official price {money(t,c,'en')} ({won_range(t,c)}). {sentence(tip_of(t,1))}"
            else:
                body = (f"{t['n'][1]}: normal range {money(t,c,'en')} ({won_range(t,c)}). "
                        f"Above {c['sym']}{fmt(t['cau'],c['cur'])} it is negotiable; above {c['sym']}{fmt(t['rip'],c['cur'])} it is overcharging. {sentence(tip_of(t,1))}")
        q.append((head, body.strip()))
    if food:
        if ko:
            body = (f"{food['n'][0]}은 {money(food,c,'ko')}({won_range(food,c)}) 정도가 정상입니다. "
                    f"{c['sym']}{fmt(food['rip'],c['cur'])}을 넘으면 관광객 가격입니다. {sentence(tip_of(food,0))}")
            q.append((f"{food['n'][0]} 얼마예요?", body.strip()))
        else:
            body = (f"{food['n'][1]} runs {money(food,c,'en')} ({won_range(food,c)}). "
                    f"Above {c['sym']}{fmt(food['rip'],c['cur'])} is tourist pricing. {sentence(tip_of(food,1))}")
            q.append((f"How much is {food['n'][1].lower()}?", body.strip()))
    g = c.get("guide") or {}
    if ko:
        cash = (g.get("cash") or ["", ""])[0]
        tip = (g.get("tip") or ["", ""])[0]
        if cash or tip:
            q.append((f"{c['name'][0]}에서 카드와 팁은 어떻게 하나요?", sentence(" ".join(x for x in (cash, tip) if x))))
    else:
        cash = (g.get("cash") or ["", ""])[1]
        tip = (g.get("tip") or ["", ""])[1]
        if cash or tip:
            q.append((f"How do cards and tipping work in {c['name'][1]}?", sentence(" ".join(x for x in (cash, tip) if x))))
    q.append((f"{c['name'][0]}에서 조심할 것은?" if ko else f"What should I watch out for in {c['name'][1]}?", c["warn"][0 if ko else 1]))
    return q


def guide_block(c, lang):
    """v7.0 city guide, summarised for the static landing page."""
    ko = lang == 0
    g = c.get("guide") or {}
    tp = c.get("tips") or {}

    def L(x):
        if isinstance(x, list) and len(x) == 2 and all(isinstance(v, str) for v in x):
            return x[0 if ko else 1]
        return ""

    def take(key, n):
        v = tp.get(key) or []
        if not isinstance(v, list):
            return []
        return [L(x) for x in v[:n] if L(x)]

    groups = [
        ("도착 직후" if ko else "On arrival", [L(g.get("air")), L(g.get("fx"))] + take("arrive", 2)),
        ("입국·출국" if ko else "Entry & departure", take("prep", 2) + take("depart", 2)),
        ("응급·안전" if ko else "Safety & emergencies", take("emergency", 3)),
        ("동네·숙소" if ko else "Neighbourhoods & stays", take("stay", 3)),
        ("결제·팁" if ko else "Paying & tipping", [L(g.get("cash")), L(g.get("tip")), L(g.get("trap"))]),
    ]
    out = ""
    for title, rows in groups:
        rows = [r for r in rows if r]
        if not rows:
            continue
        out += (f'<div class="d-ggroup"><h3>{esc(title)}</h3><ul class="d-list">'
                + "".join(f"<li>{esc(r)}</li>" for r in rows) + "</ul></div>")
    if not out:
        return ""
    note = ("2026년 12월 확인 기준입니다. 규정·요금은 바뀔 수 있으니 출발 전 공식 사이트에서 한 번 더 확인하세요."
            if ko else "Checked December 2026. Rules and fares change — confirm on the official site before you fly.")
    return (f'<section class="d-sec"><h2>{"여행 가이드" if ko else "Travel guide"}</h2>'
            f'<p class="d-small">{"도착·입국·응급·동네·결제까지 한눈에" if ko else "Arrival, entry, emergencies, areas and payment at a glance"}</p>'
            f'<div class="d-guide">{out}</div><p class="d-small">{esc(note)}</p></section>')


def city_page(c, lang, cities, meta):
    other = "en" if lang == "ko" else "ko"
    path = f"{lang}/{c['countrySlug']}/{c['slug']}/"
    rel = "../../../"
    canonical = f"{SITE}/{path}"
    hre = {"ko": f"{SITE}/ko/{c['countrySlug']}/{c['slug']}/", "en": f"{SITE}/en/{c['countrySlug']}/{c['slug']}/", "x-default": f"{SITE}/en/{c['countrySlug']}/{c['slug']}/"}
    name = c["name"][lang == "en"]
    country = c["country"][lang == "en"]
    ko = lang == "ko"
    title = (f"{name} 물가·택시비 2026 — 정상 가격과 바가지 기준" if ko
             else f"{name} prices & taxi fares 2026 — what is normal, what is a scam")
    taxis = sorted([i for i in c["items"] if i["c"] == "taxi"], key=lambda i: (taxi_rank(i), -i["f"][1]))
    hero = next((i for i in taxis if taxi_rank(i) == 0 and price_kind(i) != "tout"), None)
    if not hero:
        hero = sorted(c["items"], key=lambda i: (i.get("top", 9), -i["f"][1]))[0]
    desc = (f"{name} {len(c['items'])}개 품목 2026 시세. "
            + (f"{hero['n'][0]} {money(hero,c,lang)} ({won_range(hero,c)}). " if hero else "")
            + c["warn"][lang == "en"]) if ko else (
        f"{name} 2026 prices for {len(c['items'])} items. "
        + (f"{hero['n'][1]} {money(hero,c,lang)} ({won_range(hero,c)}). " if hero else "")
        + c["warn"][1])

    def price_cell(it):
        p = esc(money(it, c, lang))
        w = esc(won_range(it, c))
        kind = price_kind(it)
        if kind == "tout":
            label = "호객이 부르는 값 — 정상 시세 아님" if ko else "tout price — not the normal price"
            return (f'<span class="d-tout">{p}</span><br><span class="d-sub">{w}</span>'
                    f'<br><span class="d-kind bad">⚠ {esc(label)}</span>')
        if kind == "official":
            label = "공식 정가" if ko else "official price"
            return f'<b>{p}</b><br><span class="d-sub">{w}</span><br><span class="d-kind ok">✓ {esc(label)}</span>'
        cau = f'{c["sym"]}{fmt(it["cau"], c["cur"])}'
        rip = f'{c["sym"]}{fmt(it["rip"], c["cur"])}'
        return (f'<b>{p}</b><br><span class="d-sub">{w}</span>'
                f'<br><span class="d-kind">🟡 {esc(cau)} · 🔴 {esc(rip)}</span>')

    def rows(cat):
        items = [i for i in c["items"] if i["c"] == cat]
        if cat == "taxi":
            items.sort(key=lambda i: (taxi_rank(i), i.get("top", 9), -i["f"][1]))
        else:
            items.sort(key=lambda i: (i.get("top", 9), -i["f"][1]))
        out = []
        for i in items:
            sub = i["s"][lang == "en"]
            # the venue label ("대중교통", "택시") is already the section heading
            if sub in ("대중교통", "택시", "관광지", "투어·입장권", "상점·기념품", "Public transport", "Taxi", "At the sights", "Tour / ticket", "Shop / souvenir"):
                sub = ""
            unit = unit_of(i, c, lang == "en")
            tip = tip_of(i, lang == "en")
            nm = esc(i['n'][lang == 'en'])
            extra = ('<br><span class="d-sub">' + esc(sub) + '</span>') if sub else ''
            out.append('<tr><td><b>' + nm + '</b>' + extra + '</td>'
                       '<td class="d-price">' + price_cell(i) + '</td>'
                       '<td class="d-unit">' + esc(unit) + '</td>'
                       '<td class="d-tipcell">' + esc(tip) + '</td></tr>')
        return "".join(out)

    tables = ""
    if ko:
        tables += ('<section class="d-leg"><h2>3초 판정 기준</h2>'
                   '<div class="d-lg"><span>🟢</span><div><b>정상 범위 안</b> = 정가, 그대로 내면 됩니다.</div></div>'
                   '<div class="d-lg"><span>🟡</span><div><b>흥정선</b> = 상한을 넘었지만 협상 여지가 있습니다. 흥정선 아래면 정상의 1.5배 안팎.</div></div>'
                   '<div class="d-lg"><span>🔴</span><div><b>바가지선</b> = 넘으면 바가지입니다. 아래 현지어 문장을 보여주세요.</div></div>'
                   '<div class="d-lg"><span>✓</span><div><b>공식 정가</b> = 매표소·요금표에 적힌 한 가지 값(입장료·정찰제).</div></div>'
                   '<div class="d-lg"><span>⚠</span><div><b>호객가</b> = 상인이 부르는 값이라 정상 시세가 아닙니다. 참고만 하세요.</div></div>'
                   f'<p class="d-small">{FX_NOTE["ko"]}</p></section>')
    else:
        tables += ('<section class="d-leg"><h2>How the 3-step verdict works</h2>'
                   '<div class="d-lg"><span>🟢</span><div><b>Inside the range</b> = fair, pay it.</div></div>'
                   '<div class="d-lg"><span>🟡</span><div><b>Negotiable</b> = above the top of the range, with room to bargain.</div></div>'
                   '<div class="d-lg"><span>🔴</span><div><b>Overcharging</b> = past the red line. Show the local phrase below.</div></div>'
                   '<div class="d-lg"><span>✓</span><div><b>Official price</b> = a single listed price (tickets, fixed-price shops).</div></div>'
                   '<div class="d-lg"><span>⚠</span><div><b>Tout price</b> = what a tout asks; not the normal price.</div></div>'
                   f'<p class="d-small">{FX_NOTE["en"]}</p></section>')
    for cat in CATS:
        body = rows(cat)
        if not body:
            continue
        head = ("품목", "정상 시세", "단위", "핵심 팁") if ko else ("Item", "Fair price", "Unit", "Tip")
        tables += (f'<section class="d-sec"><h2>{CAT_LABEL[cat][lang=="en"]}</h2>'
                   f'<table class="d-table"><thead><tr><th>{head[0]}</th><th>{head[1]}</th><th>{head[2]}</th><th>{head[3]}</th></tr></thead>'
                   f'<tbody>{body}</tbody></table></section>')

    methods = "".join(f'<li><b>{esc(m["t"][lang=="en"])}</b> — {esc(m["h"][lang=="en"])} → {esc(m["f"][lang=="en"])}</li>' for m in c["safety"]["methods"])
    phr_note = c.get("phr_note") or []
    phrases = "".join(
        f'<div class="d-phrase"><div class="d-loc">{esc(p["loc"])}</div>'
        f'<div class="d-kr">{"한글 발음 · " + esc(p["kr"]) if (ko and p.get("kr")) else esc(p["rom"])}</div>'
        f'<div class="d-mean">{esc(p["ko" if ko else "en"])}</div></div>'
        for p in c["phr"][:6])
    if phr_note:
        phrases += f'<p class="d-small">{esc(phr_note[0 if ko else 1])}</p>'
    srcs = "".join(f'<li>{esc(s["t"])} ({esc(s["d"])}) <a href="{esc(s["u"])}" rel="nofollow noopener">{esc(s["u"].split("/")[2])}</a></li>' for s in c["src"])
    faqs = faq_for(c, lang)
    faq_html = "".join(f'<details class="d-faq"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faqs)
    quick = hero
    if price_kind(quick) == "official":
        quick_txt = (f"{quick['n'][0]} 공식 정가는 {money(quick,c,'ko')}({won_range(quick,c)}). 매표소·요금표 값 그대로입니다."
                     if ko else f"{quick['n'][1]} is a fixed {money(quick,c,'en')} ({won_range(quick,c)}) at the official counter.")
    else:
        quick_txt = (f"{quick['n'][0]} 정상 시세는 {money(quick,c,'ko')}({won_range(quick,c)}). {c['sym']}{fmt(quick['cau'],c['cur'])} 넘으면 흥정, {c['sym']}{fmt(quick['rip'],c['cur'])} 넘으면 바가지입니다."
                     if ko else
                     f"A normal {quick['n'][1].lower()} is {money(quick,c,'en')} ({won_range(quick,c)}). Above {c['sym']}{fmt(quick['cau'],c['cur'])} it is negotiable; above {c['sym']}{fmt(quick['rip'],c['cur'])} it is overcharging.")

    others = [x for x in cities if x["slug"] != c["slug"] and x["region"] == c["region"]][:6]
    links = "".join(f'<a class="d-chip" href="{rel}{lang}/{x["countrySlug"]}/{x["slug"]}/">{esc(x["name"][lang=="en"])}</a>' for x in others)
    cta = (f"{name} 전체 {len(c['items'])}개 품목 판정기로 보기" if ko else f"Open the {name} price checker")
    lang2 = "en" if ko else "ko"
    lang_label = "Read in English" if ko else "한국어로 보기"
    body = f"""<main class="doc-main">
<nav class="d-crumb"><a href="{rel}{lang}/">{"도시" if ko else "Cities"}</a> / <a href="{rel}{lang}/">{esc(country)}</a> / <span>{esc(name)}</span></nav>
<h1>{esc(name)} {esc("물가·택시비" if ko else "prices & taxi fares")} 2026</h1>
<p class="d-quick"><b>{esc(quick_txt)}</b></p>
<p class="d-warn">⚠️ {esc(c["warn"][lang=="en"])}</p>
<p><a class="d-cta" href="{rel}#/{lang}/{c['slug']}">{esc(cta)} →</a> <a class="d-alt" href="{rel}{lang2}/{c['countrySlug']}/{c['slug']}/">{lang_label}</a></p>
{tables}
{guide_block(c, lang==1)}
<section class="d-sec"><h2>{"현지어로 말하기" if ko else "Say it in the local language"}</h2><div class="d-phrases">{phrases}</div></section>
<section class="d-sec"><h2>{"조심할 수법" if ko else "Scams to know"}</h2><p>{esc(c["safety"]["note"][lang=="en"])}</p><ul class="d-list">{methods}</ul></section>
<section class="d-sec"><h2>{"자주 묻는 질문" if ko else "FAQ"}</h2>{faq_html}</section>
<section class="d-sec"><h2>{"출처·검증" if ko else "Sources"}</h2><ul class="d-list">{srcs}</ul>
<p class="d-small">{"가격은 2026년 공개 요금표·현지 물가 자료를 교차해 만든 범위입니다. 현장에서 달라질 수 있고, Numbeo 같은 크라우드 자료는 참고용으로만 씁니다." if ko else "Ranges cross-check official 2026 fares and published local price guides. Crowd data such as Numbeo is a reference only; prices on the ground can differ."}</p></section>
<section class="d-sec"><h2>{"근처 도시" if ko else "Nearby cities"}</h2><div class="d-chips">{links}</div></section>
</main>"""

    faq_json = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang,
                           "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}, ensure_ascii=False)
    crumb_json = json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Cities" if lang == "en" else "도시", "item": f"{SITE}/{lang}/"},
        {"@type": "ListItem", "position": 2, "name": country},
        {"@type": "ListItem", "position": 3, "name": name, "item": canonical}]}, ensure_ascii=False)
    jsonld = f'<script type="application/ld+json">{faq_json}</script><script type="application/ld+json">{crumb_json}</script>'
    outdir = os.path.join(ROOT, path)
    os.makedirs(outdir, exist_ok=True)
    open(os.path.join(outdir, "index.html"), "w", encoding="utf-8").write(
        page_shell(lang, title, desc, rel, canonical, body, jsonld, hre))
    return path

