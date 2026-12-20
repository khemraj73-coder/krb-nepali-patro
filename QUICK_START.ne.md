# छिटो सुरु गर्ने तरिका

Python 3.12 वा सोभन्दा नयाँ संस्करण स्थापना गरी परियोजना फोल्डरमा:

```bash
python -m pip install -e .
python -m krb_nepali_patro --help
```

## Desktop एप
```bash
python -m pip install -e ".[desktop]"
python -m krb_nepali_patro desktop
```

## अफलाइन वेब पात्रो (PWA)
```bash
python -m krb_nepali_patro web
```
ब्राउजरमा `http://127.0.0.1:8765` खोल्नुहोस्। पहिलोपटक लोड भएपछि पात्रोको JSON स्थानीय क्यासमा राखिन्छ।

## सानो Widget
```bash
python -m krb_nepali_patro widget
```

## उपयोगी आदेशहरू
- आजको नेपाली मिति: `krb-patro today`
- वि.सं. बाट ई.सं.: `krb-patro convert --bs 2083-01-01`
- ई.सं. बाट वि.सं.: `krb-patro convert --ad 2026-04-14`
- महिनाको पात्रो: `krb-patro month 2083 1`
- महिनाको HTML निर्यात: `krb-patro export-month 2083 1 --output month.html`
- मितिमा दिन थप्न: `krb-patro add-days --bs 2083-01-01 --days 17`
- व्यक्तिगत कार्यक्रम: `krb-patro event-add --title "परिवार" --bs 2083-02-10 --reminder 30`
- कार्यक्रम सूची: `krb-patro events`
- ICS निर्यात: `krb-patro export ics --output events.ics`
- CSV निर्यात: `krb-patro export csv --output events.csv`

PDF/PNG निर्यातका लागि `python -m pip install -e ".[export]"` स्थापना गर्नुहोस्।

हाल वि.सं. २०८३ को प्रमाणित तथ्याङ्क मात्र उपलब्ध छ। अन्य वर्षका मिति अनुमान गरेर निकालिँदैनन्।
