# छिटो सुरु गर्ने तरिका

Python 3.12 वा सोभन्दा नयाँ संस्करण स्थापना गर्नुहोस्। परियोजना फोल्डरमा:

```bash
python -m pip install -e .
python -m krb_nepali_patro --help
```

## डेस्कटप एप

```bash
python -m pip install -e ".[desktop]"
python -m krb_nepali_patro desktop
```

## उपयोगी आदेशहरू

- आजको नेपाली मिति: `python -m krb_nepali_patro today`
- वि.सं. बाट ई.सं.: `python -m krb_nepali_patro convert --bs 2083-01-01`
- ई.सं. बाट वि.सं.: `python -m krb_nepali_patro convert --ad 2026-04-14`
- महिनाको पात्रो: `python -m krb_nepali_patro month 2083 1`
- महिनाका बिदाहरू: `python -m krb_nepali_patro holidays 2083 1`
- मितिमा दिन थप्न: `python -m krb_nepali_patro add-days --bs 2083-01-01 --days 17`
- दुई वि.सं. मितिबीच उमेर: `python -m krb_nepali_patro age --birth 2083-01-15 --as-of 2083-02-16`

हाल वि.सं. २०८३ को प्रमाणित तथ्याङ्क उपलब्ध छ। अन्य वर्षको प्रमाणित तथ्याङ्क थपिएपछि मात्र ती वर्षका मिति रूपान्तरण उपलब्ध हुनेछन्। सरकारले घोषणा गर्न बाँकी बिदाहरूलाई अनुमानित मिति दिइँदैन।
