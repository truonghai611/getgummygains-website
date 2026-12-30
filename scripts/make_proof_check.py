#!/usr/bin/env python3
"""Build /creatine-gummies-third-party-tested from data/creatine-gummy-proof-check.json.

Header and footer come from methodology.html so the nav stays in sync. Re-run after the JSON changes:
  python3 scripts/make_proof_check.py
"""
import csv, html, json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://getgummygains.com"
SLUG = "creatine-gummies-third-party-tested"
D = json.loads((ROOT / "data/creatine-gummy-proof-check.json").read_text(encoding="utf-8"))
ROWS, N = D["rows"], {int(k): v for k, v in D["counts"].items()}
Y, M, DD = map(int, D["checked_on"].split("-"))
DAY = date(Y, M, DD).strftime("%B ") + f"{DD}, {Y}"
TOTAL, CLAIM, CHECK = len(ROWS), N[1] + N[2] + N[3], N[1] + N[2]
assert (TOTAL, CLAIM, CHECK, N[3], N[4]) == (50, 38, 23, 15, 12), "copy below states these numbers; update the text"
e = lambda s: html.escape(str(s), quote=True)
num = lambda x: f"{x:g}"
money = lambda x: "&mdash;" if x is None else f"${x:.2f}"
priced = sorted((r for r in ROWS if r["price_per_5g_usd"]), key=lambda r: r["price_per_5g_usd"])
rank = [r["brand"] for r in priced].index("Create") + 1
FIELDS = "brand proof_level proof_label creatine_g_per_serving gummies_per_serving gummies_per_pack gummies_for_5g price_usd price_per_5g_usd price_note directory directory_url measured_by_report report_source report_url independent_rounds claim_quote note product_url checked_on".split()
with open(ROOT / "data/creatine-gummy-proof-check.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, FIELDS, extrasaction="ignore", lineterminator="\n"); w.writeheader(); w.writerows(ROWS)


def link(u, t):
    return f'<a href="{e(u)}" rel="noopener nofollow" target="_blank">{t}</a>'


def name(r):
    # Create is our affiliate partner: link our review, not an untagged product link
    return '<a href="/create-creatine-gummies-review">Create</a>' if r["brand"] == "Create" else link(r["product_url"], e(r["brand"]))


def check(r):
    o = []
    if r["directory"]: o.append(link(r["directory_url"], e(r["directory"])))
    if r["measured_by_report"]: o.append(f'{link(r["report_url"], "Report")}: {e(r["measured_by_report"])} ({e(r["report_source"])})')
    if r["proof_level"] == 3: o.append(f'Page says: &ldquo;{e(r["claim_quote"])}&rdquo;')
    if r["note"]: o.append(f'<span class="mut">{e(r["note"])}</span>')
    return "<br>".join(o) or '<span class="mut">Nothing about testing on the page</span>'


def table(level):
    rs = sorted((r for r in ROWS if r["proof_level"] == level), key=lambda r: (r["price_per_5g_usd"] is None, r["price_per_5g_usd"] or 0))
    head = "<tr><th>Brand</th><th>What you can check</th><th>Label dose</th><th>Price per 5&nbsp;g</th><th>Independent rounds</th></tr>"
    body = "".join(
        f'<tr><td><strong>{name(r)}</strong></td><td style="min-width:230px">{check(r)}</td>'
        f'<td>{num(r["creatine_g_per_serving"])}&nbsp;g in {num(r["gummies_per_serving"])}</td>'
        f'<td>{money(r["price_per_5g_usd"])}' + (f'<br><span class="xs mut">{e(r["price_note"])}</span>' if r["price_note"] else "") + "</td>"
        f'<td>{e(r["independent_rounds"]) or "&mdash;"}</td></tr>' for r in rs)
    return f'<p class="scrollhint">&larr; swipe the table &rarr;</p><div class="tw"><table><thead>{head}</thead><tbody>{body}</tbody></table></div>'


TITLE = "50 Creatine Gummies Checked: Who Can Prove the Lab Test?"
DESC = f"We checked 50 creatine gummies on {DAY}. 38 say tested; 23 give you a report or directory listing to check. Full table, price per 5 g, CSV."
ANSWER = (f"On {DAY}, 38 of 50 creatine gummy brands we checked said their product was tested or published a result. "
          "23 gave us something to check: 12 were listed in a certifier's public directory and 11 more published a lab result. "
          "The other 15 made a testing claim, and we found no public report or listing behind it.")
FAQ = [
    ("Which creatine gummies are third-party tested?", ANSWER),
    ("Does \"third-party tested\" mean certified?", "No. A brand can write \"third-party tested\" without naming the lab or showing the result. A certification can be looked up in the certifier's own directory. NSF Certified for Sport and NSF Contents Certified both check label claims; Informed Sport screens for banned substances."),
    ("Does a missing report mean the gummies failed?", "No. It means we found no report or directory listing on the day we looked. Ask the brand for a certificate of analysis for your lot, with measured creatine per serving and the lab's name."),
]
ld = {"@context": "https://schema.org", "@graph": [
    {"@type": "Article", "@id": f"{SITE}/{SLUG}#article", "headline": TITLE, "description": DESC, "datePublished": D["checked_on"], "dateModified": D["checked_on"],
     "author": {"@type": "Person", "@id": f"{SITE}/#person-henry-nguyen", "name": "Henry Nguyen", "url": f"{SITE}/about"}, "publisher": {"@type": "Organization", "@id": f"{SITE}/#org", "name": "GummyGains", "url": f"{SITE}/"},
     "mainEntityOfPage": f"{SITE}/{SLUG}", "inLanguage": "en-US", "image": f"{SITE}/og-image.jpg"},
    {"@type": "Dataset", "@id": f"{SITE}/{SLUG}#dataset", "name": "Creatine gummy proof check, 50 brands", "description": "For 50 creatine gummy brands: label dose, price per 5 g, testing claim quoted from the product page, certifier directory listing and published lab result.",
     "url": f"{SITE}/{SLUG}", "creator": {"@id": f"{SITE}/#org"}, "license": "https://creativecommons.org/licenses/by/4.0/", "isAccessibleForFree": True, "dateModified": D["checked_on"],
     "distribution": [{"@type": "DataDownload", "encodingFormat": "text/csv", "contentUrl": f"{SITE}/data/creatine-gummy-proof-check.csv"}, {"@type": "DataDownload", "encodingFormat": "application/json", "contentUrl": f"{SITE}/data/creatine-gummy-proof-check.json"}]},
    {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"}, {"@type": "ListItem", "position": 2, "name": "Creatine gummies: who can prove the test", "item": f"{SITE}/{SLUG}"}]},
    {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}]}

tpl = (ROOT / "methodology.html").read_text(encoding="utf-8")
css = tpl[tpl.index('<link rel="preload"'):tpl.index('<script type="application/ld+json">')]
header, footer = tpl[tpl.index("<body>"):tpl.index("<main>") + 6], tpl[tpl.index("</main>"):]
head = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(TITLE)}</title>
<meta name="description" content="{e(DESC)}">
<link rel="canonical" href="{SITE}/{SLUG}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta property="og:type" content="article">
<meta property="og:site_name" content="GummyGains">
<meta property="og:title" content="{e(TITLE)}">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:url" content="{SITE}/{SLUG}">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="{SITE}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}/og-image.jpg">
<meta name="theme-color" content="#0B1020">
{css}<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>
<script src="https://analytics.ahrefs.com/analytics.js" data-key="R212cedNzcwgKewmSc9jag" async></script>
</head>
'''
best = "".join(f'<li><strong>{e(r["brand"])}</strong>: {money(r["price_per_5g_usd"])} per 5&nbsp;g, {e(r["proof_label"].lower())}</li>' for r in [x for x in priced if x["proof_level"] <= 2][:6])
faq = "".join(f'<details><summary>{e(q)}</summary><div class="ans"><p>{e(a)}</p></div></details>' for q, a in FAQ)
body = f'''
<section class="hero"><div class="wrap hero-in"><span class="eyebrow">50 brands checked {DAY}</span>
<h1>We checked 50 creatine gummies. Who can prove the lab test?</h1>
<p class="lede">38 say they are tested or publish a result. 23 give you something to check. For 15, we found only the claim.</p></div></section>
<div class="wrap narrow"><p class="byline-top">By <a href="/about">Henry Nguyen</a> · Updated {DAY} · <a href="/methodology">How we evaluate</a></p></div>
<section class="sec"><div class="wrap narrow">
<div class="disc"><p><strong>Disclosure:</strong> one brand in this table, Create, pays us a commission. It got the same check as the rest, and this page has no paid links. Our <a href="/create-creatine-gummies-review">Create review</a> does. <a href="/disclosure">How we make money</a>.</p></div>
<div class="call call-pass"><p><strong>Short answer:</strong> {e(ANSWER)} A missing report does not mean a gummy failed. It means we found no public report or listing from the brand.</p></div>
<p>Prefer to watch? <a href="https://youtu.be/KAbJQvRNRcQ" rel="noopener" target="_blank">The 4-minute video version</a> covers the same table, with an AI voice.</p>
<div class="stats">
<div class="stat p"><b>{N[1]}</b><span>listed in a certifier&rsquo;s public directory</span></div>
<div class="stat p"><b>{N[2]}</b><span>more publish a lab result</span></div>
<div class="stat f"><b>{N[3]}</b><span>say tested; we found no brand report or listing</span></div>
<div class="stat"><b>{N[4]}</b><span>no creatine testing claim on the product page</span></div>
</div>
<h2>Cheapest gummies with something to check</h2>
<p>Price for 5&nbsp;g of creatine at the label dose, one-time price on the day we read the page. Force Factor is a Walmart price and Legion a GNC price; Legion&rsquo;s own site may charge more:</p>
<ul>{best}</ul>
<p>Create, the brand that pays us, is near the expensive end at list price: ${priced[rank - 1]["price_per_5g_usd"]:.2f} per 5&nbsp;g, number {rank} of the {len(priced)} brands with a price. Sales and subscriptions lower that; see <a href="/cheapest-way-to-buy-create-creatine">our dated cart checks</a>. Plain powder is cheaper than every gummy here (<a href="/creatine-gummies-vs-powder">comparison</a>).</p>
</div></section>
<section class="sec sec-alt" id="directory"><div class="wrap"><div class="narrow"><h2 style="margin-top:0">1. Listed in a certifier&rsquo;s directory ({N[1]})</h2>
<p>You can look these gummies up yourself. NSF Certified for Sport and NSF Contents Certified (NSF/ANSI 173) both check that the contents match the label. Informed Sport screens for banned substances, so it answers a different question.</p></div>{table(1)}</div></section>
<section class="sec" id="reports"><div class="wrap"><div class="narrow"><h2 style="margin-top:0">2. Publishes a lab result ({N[2]})</h2>
<p>These brands show a measured amount of creatine. The brand chose and paid for the test, and a result covers one lot. A certificate that names the lab and the lot is stronger than a summary graphic.</p></div>{table(2)}</div></section>
<section class="sec sec-alt" id="claim-only"><div class="wrap"><div class="narrow"><h2 style="margin-top:0">3. Says tested, but we found no report or listing ({N[3]})</h2>
<p>The test may well exist. We found no report, lab name with a result, or directory listing for the gummy. If you like one of these, ask for a certificate of analysis for your lot.</p></div>{table(3)}</div></section>
<section class="sec" id="no-claim"><div class="wrap"><div class="narrow"><h2 style="margin-top:0">4. No creatine testing claim on the product page ({N[4]})</h2>
<p>We saw no statement about third-party testing or creatine testing for this gummy in the page text or images. Where the brand makes a general promise elsewhere on its site, we say so.</p></div>{table(4)}</div></section>
<section class="sec sec-alt" id="method"><div class="wrap narrow"><h2 style="margin-top:0">How we did it, and what this cannot tell you</h2>
<ul>
<li><strong>Which 50:</strong> creatine gummies with a US store page that we could find on {DAY}. It is not a random sample or a sales ranking. Chewable tablets were left out.</li>
<li><strong>Where we read:</strong> the brand&rsquo;s own product page and product images. Beam, NeoCell and Cybergenics were read on a retailer page. Legion&rsquo;s site blocks our reader, so its label dose and price come from a GNC listing. We then searched each brand&rsquo;s site for lab-result pages.</li>
<li><strong>Directories:</strong> <a href="https://www.nsfsport.com/certified-products/" rel="noopener" target="_blank">NSF Certified for Sport</a>, <a href="https://info.nsf.org/Certified/Dietary/" rel="noopener" target="_blank">NSF dietary supplements</a> and <a href="https://sport.wetestyoutrust.com/supplement-search" rel="noopener" target="_blank">Informed Sport</a>. For Informed Sport we used its December 2026 certified products list.</li>
<li><strong>Not included:</strong> Optimum Nutrition, whose site blocked our reader, and Push, which showed us a New Zealand store. Push does publish two <a href="https://pushgummies.com/pages/testing" rel="noopener nofollow" target="_blank">Eurofins reports</a> on its site.</li>
<li><strong>We tested nothing.</strong> The &ldquo;independent rounds&rdquo; column comes from our <a href="/creatine-gummies-lab-tested">lab test tracker</a>, where each result links to its source.</li>
<li><strong>Prices</strong> are one-time prices before tax and shipping. Some products were sold out.</li>
</ul>
<div class="call call-info"><p><strong>Listings change.</strong> Happyummmm measured 0.005&nbsp;g against a 5&nbsp;g label in SuppCo&rsquo;s 2025 round. On {DAY} its gummies were listed in NSF&rsquo;s dietary supplement directory. We don&rsquo;t know whether the tested lot and the listed products share a formula. Check the date on any result, ours included.</p></div>
<h2>Are you a brand on this list?</h2>
<p>Send a link to the report or directory entry to <a href="mailto:hello@getgummygains.com">hello@getgummygains.com</a>. We will check it, update the row and note the date. No brand can pay to move.</p>
<h2>Use the data</h2>
<p>Download the <a href="/data/creatine-gummy-proof-check.csv">CSV</a> or <a href="/data/creatine-gummy-proof-check.json">JSON</a> (CC BY 4.0). Cite as: GummyGains, <em>Creatine gummy proof check, 50 brands</em>, {DAY}, {SITE}/{SLUG}.</p>
<h2>Questions</h2>
<div class="faq">{faq}</div>
<p class="src">Next: <a href="/creatine-gummies-lab-tested">which gummies passed independent lab rounds</a> · <a href="/nsf-certified-creatine-gummies">how to read an NSF listing</a> · <a href="/best-creatine-gummies-2026">our ranking</a></p>
</div></section>
'''
(ROOT / f"{SLUG}.html").write_text(head + header + body + footer, encoding="utf-8", newline="\n")
print("ok", TOTAL, N, "Create rank", rank, "/", len(priced))
