# KRB NEPALI-PATRO

**सिर्जना तथा मर्मतसम्भार: खेमराज भट्टराई।**

नेपाली विक्रम संवत् पात्रोका लागि स्थानीय रूपमा चल्ने Python पुस्तकालय, डेस्कटप एप, सानो Widget, व्यक्तिगत सम्झना, मिति निर्यात र इन्टरनेट नभएको अवस्थामा पनि चल्ने वेब एप।

## मुख्य सुविधाहरू
- प्रमाणित वर्षका लागि मात्र वि.सं.–ई.सं. मिति रूपान्तरण।
- राष्ट्रिय, क्षेत्रीय, समुदायगत र सीमित समूहका सरकारी बिदा।
- नेपाली प्राथमिक भाषा र अंग्रेजी विकल्प।
- Desktop पात्रो, सधैँ माथि देखिने सानो Widget, वैकल्पिक System Tray र Windows Startup Shortcut।
- SQLite मा स्थानीय रूपमा सुरक्षित हुने व्यक्तिगत कार्यक्रम, वि.सं. अनुसार वार्षिक पुनरावृत्ति र नेपाल समयका सम्झना।
- CSV तथा iCalendar निर्यात; वैकल्पिक PDF र PNG निर्यात।
- Install गर्न मिल्ने र अफलाइन चल्ने PWA; ब्राउजरमै सुरक्षित कार्यक्रम र एप खुला हुँदा सूचना।
- खाता, विज्ञापन, Analytics, Telemetry वा टाढाको सर्भरमा व्यक्तिगत डेटा पठाउने सुविधा छैन।

## प्रमाणित पात्रो
हाल वि.सं. २०८३ (१४ अप्रिल २०२६ देखि १३ अप्रिल २०२७) को तथ्याङ्क मात्र प्रमाणित छ। महिनागत दिन सङ्ख्या नेपाल सरकारको आधिकारिक राजपत्रमा प्रकाशित शनिबार बिदाको तालिकाबाट गणितीय रूपमा निकालिएको र नेपाली दूतावास, प्रिटोरियाको आधिकारिक सूचनासँग जाँच गरिएको हो। स्रोत विवरण [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md) मा छ।

सरकारी सूचना नै बिदाको अन्तिम आधार हो। सरकारले मिति घोषणा नगरेका बिदालाई अनुमान गरेर मिति दिइएको छैन। अन्य वर्षको तथ्याङ्क प्रमाणित नभएसम्म ती वर्षका रूपान्तरण उपलब्ध हुँदैनन्।

## स्थापना

Python 3.12 वा सोभन्दा नयाँ संस्करण:

```bash
python -m pip install -e .
python -m krb_nepali_patro --help
```

Desktop एप:

```bash
python -m pip install -e ".[desktop]"
python -m krb_nepali_patro desktop
```

अफलाइन PWA चलाउन:

```bash
python -m krb_nepali_patro web
```

त्यसपछि ब्राउजरमा `http://127.0.0.1:8765` खोल्नुहोस्। पहिलोपटक खोल्दा एपका फाइल र पात्रो तथ्याङ्क क्यास भएपछि अफलाइन पनि पात्रो खुल्छ।

## व्यक्तिगत कार्यक्रम र निर्यात

```bash
krb-patro event-add --title "परिवारको दिन" --bs 2083-02-10 --time 09:00 --recurrence yearly_bs --reminder 30
krb-patro events
krb-patro reminders
krb-patro export ics --output family-events.ics
krb-patro export csv --output family-events.csv
```

PDF र PNG का लागि:

```bash
python -m pip install -e ".[export]"
krb-patro export-pdf 2083 1 --output baisakh.pdf
krb-patro export-image 2083 1 --output baisakh.png
```

वैकल्पिक सुविधाका लागि मात्र सम्बन्धित निर्भरता स्थापना हुन्छ; मुख्य पात्रो पुस्तकालयमा बाह्य runtime dependency छैन।

## Windows मा निर्माण
PowerShell मा `./scripts/build_windows.ps1` चलाउनुहोस्। GitHub Actions को “Build release artifacts” workflow बाट Windows, macOS र Linux का छुट्टाछुट्टै build निकाल्न सकिन्छ। Windows installer पनि workflow ले बनाउँछ। सार्वजनिक v1.0 रिलीज भने कानुनी समीक्षा र वास्तविक उपकरणमा परीक्षणपछि मात्र गर्नुपर्छ।

थप जानकारी: [API](docs/API.md) · [गोपनीयता](docs/PRIVACY_MODEL.md) · [पहुँचयोग्यता](docs/ACCESSIBILITY.md) · [प्रगति](docs/PROGRESS.md)

## इजाजतपत्र तथा डेटा अधिकार\n\nमूल परियोजना कोड MIT इजाजतपत्रअन्तर्गत छ। तर सरकारी स्रोतबाट तयार गरिएको पात्रो तथा बिदासम्बन्धी डेटालाई हाल CC0 वा MIT अन्तर्गत स्वतः खुला गरिएको छैन। यसको अधिकार र पुनःप्रयोगसम्बन्धी समीक्षा बाँकी छ। थप विवरण: [डेटा अधिकार](docs/DATA_RIGHTS.md), [कानुनी तथा अनुपालन अवस्था](docs/LEGAL_AND_COMPLIANCE.md), [तेस्रो-पक्ष सूचना](THIRD_PARTY_NOTICES.md)। परियोजनाले कुनै सरकारी निकायको समर्थन वा आधिकारिकता दाबी गर्दैन।\n\nसम्पर्क: खेमराज भट्टराई · Khemraj73@gmail.com
