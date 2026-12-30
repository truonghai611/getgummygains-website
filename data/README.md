---
license: cc-by-4.0
pretty_name: Creatine Gummy Lab Test Tracker
language:
- en
tags:
- supplements
- creatine
- dietary-supplements
- lab-testing
- label-accuracy
size_categories:
- n<1K
configs:
- config_name: default
  data_files: creatine-gummy-lab-results.csv
---

# Creatine Gummy Lab Test Tracker

Every publicly reported independent laboratory test of creatine gummy products in one table:
label claim, measured creatine, pass or fail against the label, creatinine findings, and an
NSF Certified for Sport registry cross-check.

- **Rows:** 28 (27 gummy product tests: 11 Pass, 16 Fail, plus one pooled row for the five powders tested in Round 2)
- **Sources:** NOW Foods HPLC round (2024), SuppCo ISO 17025 round (2025), James Smith / Eurofins round (July 2025). Every row carries its `source_url`.
- **Maintained by:** GummyGains (Henry Nguyen). Live table and methodology: https://getgummygains.com/creatine-gummies-lab-tested
- **DOI:** [10.5281/zenodo.24452622](https://doi.org/10.5281/zenodo.24452622)
- **License:** CC BY 4.0. Attribute as "GummyGains Creatine Gummy Lab Test Tracker" with a link to https://getgummygains.com/creatine-gummies-lab-tested. The measurements belong to the labs named on each row.

## Columns

| column | meaning |
|---|---|
| product, brand | product as named in the lab's report |
| round, lab, test_date | which public test round, which lab, when |
| label_claim, measured | creatine per serving (per gummy for Round 1) on the label and as measured, when the lab published it |
| creatinine_flagged | yes if the lab flagged high creatinine, a creatine breakdown product (Rounds 1 and 2), or listed a creatinine figure (Round 3) |
| result | Pass / Fail against the label claim. As reported by the lab where it gives one; Round 3 certificates report grams only, and we count a result within 10% of label as a pass |
| nsf_certified_for_sport_gummy_listings, nsf_checked_on | NSF Certified for Sport gummy listings for the brand on the check date |
| source_url | the lab's or publisher's own report |
| notes | caveats |

## Limits

A result applies to the lot that was tested. Formulations change; check the live tracker for newer rounds.

## Corrections

2026-12-30: Create in Round 3 (James Smith / Eurofins) changed from Pass to Fail. The certificate shown in the source video reads
3.25 g per serving against a 4.5 g label (72%). The total changed from 15 of 27 to 16 of 27. Added measured grams for all Round 3 rows.

2026-12-10: removed an unsourced Round 1 row ("Seventh failing brand"). NOW's results table lists 12 products,
6 below label, so the total changed from 16 of 28 to 15 of 27. Added NOW's per-gummy figures.

## Citation

GummyGains. *Creatine Gummy Lab Test Tracker*. https://getgummygains.com/creatine-gummies-lab-tested (CC BY 4.0).
