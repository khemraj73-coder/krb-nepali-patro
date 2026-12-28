# KRB NEPALI-PATRO

**सिर्जना तथा मर्मतसम्भार: खेमराज भट्टराई।**

नेपाली विक्रम संवत् पात्रोका लागि निःशुल्क, स्थानीय रूपमा चल्ने Python पुस्तकालय/CLI, वैकल्पिक Desktop एप र अफलाइन चल्न सक्ने PWA।

## मुख्य सुविधा
- उपलब्ध वर्ष (वि.सं. २०८०-२०८९) भित्र वि.सं. र ईस्वी मितिको रूपान्तरण।
- नेपाली वा अंग्रेजी भाषामा मासिक पात्रो, हरेक दिनको तिथि र गणना गरिएका पर्व तथा दिवस।
- काठमाडौंको दैनिक पञ्चाङ्ग: तिथि (समाप्ति समयसहित), पक्ष, चान्द्र मास (अधिक माससहित), नक्षत्र, सूर्योदय/सूर्यास्त र चन्द्रमाको कला — सबै उपकरणमै गणना।
- आफ्नै व्यक्तिगत कार्यक्रम र स्थानीय सम्झना।
- व्यक्तिगत कार्यक्रमलाई CSV वा iCalendar मा निर्यात।
- Install गर्न मिल्ने र अफलाइन चल्न सक्ने वेब एप।
- व्यक्तिगत डेटा आफ्नै उपकरणमा सुरक्षित।

## डेटा र लाइसेन्स — सरल र स्पष्ट
- परियोजनाले आफैँ लेखेको कोड: MIT लाइसेन्स, LICENSE हेर्नुहोस्।
- समावेश गरिएको वि.सं. २०८०-२०८९ को पात्रो डेटा: MIT लाइसेन्स भएको खुला स्रोत NepDate डेटाबाट लिइएको हो। मूल सूचना र श्रेय src/krb_nepali_patro/data/NOTICE मा राखिएको छ।
- स्रोतको निश्चित संस्करण र विवरण: docs/DATA_SOURCES.md।
- सरकारी राजपत्र वा दूतावासका बिदासम्बन्धी प्रतिलिपि, तिथि/चाडपर्वका तालिका, व्यावसायिक पात्रोको डेटा, वेबसाइटबाट संकलित सामग्री वा तेस्रो-पक्ष फन्ट समावेश छैन।
- तिथि र पर्वका मिति **एप आफैँले** सूर्य र चन्द्रमाको स्थितिबाट (Meeus विधि; चन्द्रमाको पद तालिका MIT लाइसेन्सको astronomia बाट) लेखिएका नियम अनुसार गणना गर्छ (docs/DECISIONS.md)। यी "पर्व तथा दिवस (गणना गरिएको)" भनेर देखाइन्छन् र आधिकारिक पञ्चाङ्ग वा सरकारी सूचनासँग एक दिन फरक पर्न सक्छन्; यो आधिकारिक बिदा सूची होइन। जाँचिएका ४९ मध्ये ४९ पर्व मिति (२०२३–२०२५) सार्वजनिक रूपमा प्रकाशित मितिसँग मिल्छन्।
- एपको लोगो: मालिक खेमराज भट्टराईको आफ्नै कलाकृति (२०२६-१२-२८ मा उपलब्ध गराइएको)।

यो सरकारी आधिकारिक पात्रो वा नेपाल सरकारको समर्थन प्राप्त उत्पादन होइन। हाल वि.सं. २०८०-२०८९ समावेश छ। अन्य वर्षको डेटा अनुमान गरेर थपिएको छैन। वि.सं. २०८४-२०८९ भविष्यका वर्ष हुन्; ती upstream अनुमान हुन्, त्यसैले महत्त्वपूर्ण मिति सम्बन्धित निकायबाट पुष्टि गर्नुहोस्।

## स्थापना

Python 3.12 वा सोभन्दा नयाँ:

    python -m pip install -e .
    python -m krb_nepali_patro --help

Desktop एप र सूचना सुविधाका लागि:

    python -m pip install -e ".[desktop]"
    python -m krb_nepali_patro desktop

अफलाइन चल्न सक्ने PWA:

    python -m krb_nepali_patro web
    # ब्राउजरमा http://127.0.0.1:8765 खोल्नुहोस्

PDF/PNG निर्यातका लागि:

    python -m pip install -e ".[export]"
    krb-patro export-pdf 2083 1 --output baisakh.pdf
    krb-patro export-image 2083 1 --output baisakh.png

मुख्य पुस्तकालयमा कुनै बाह्य runtime निर्भरता छैन। Desktop र export का निर्भरता चाहिएको सुविधा प्रयोग गर्दा मात्र स्थापना हुन्छ। Install गर्न मिल्ने app हरू CI मा बन्छन्।

## App install गर्ने तरिका

आफ्नो device का लागि file [Releases पेज](https://github.com/khemraj73-coder/krb-nepali-patro/releases/latest) बाट डाउनलोड गर्नुहोस् (हालको संस्करण: [v0.7.0](https://github.com/khemraj73-coder/krb-nepali-patro/releases/tag/v0.7.0))। Build हरू code-signed छैनन्।

- Windows: `KRB-Nepali-Patro-Setup-0.7.0.exe` installer चलाउनुहोस् (portable `.zip` पनि छ)। SmartScreen ले चेतावनी दिए More info, Run anyway रोज्नुहोस्। App tray मा बस्छ र GitHub Releases बाट आफैँ update हुन्छ।
- macOS: `KRB-Nepali-Patro-0.7.0-arm64.dmg` (Apple silicon) वा `KRB-Nepali-Patro-0.7.0-x64.dmg` (Intel) खोली app लाई Applications मा तान्नुहोस्, पहिलो पटक right-click गरी Open।
- Linux: `KRB-Nepali-Patro-0.7.0-x86_64.AppImage` वा `krb-nepali-patro_0.7.0_amd64.deb` (arm64 का लागि `KRB-Nepali-Patro-0.7.0-arm64.AppImage`, `krb-nepali-patro_0.7.0_arm64.deb`)। AppImage: `chmod +x KRB-Nepali-Patro-0.7.0-x86_64.AppImage` गरी चलाउनुहोस् (कुनै distribution मा `libfuse2` चाहिन्छ); यो GitHub Releases बाट आफैँ update हुन्छ। Debian/Ubuntu: `sudo apt install ./krb-nepali-patro_0.7.0_amd64.deb` गरी app menu (Office › Calendar) बाट "KRB Nepali Patro" खोल्नुहोस्।
- Android: `KRB-Nepali-Patro-Android.apk` डाउनलोड गरी install गर्नुहोस् (browser बाट install गर्न अनुमति दिनुहोस्)।
- iPhone/iPad: `KRB-Nepali-Patro-iOS-unsigned.ipa` unsigned छ, त्यसैले आफ्नै Apple ID ले sign गरी sideload गर्नुपर्छ (जस्तै Sideloadly वा AltStore; free account मा ७ दिनमा फेरि sign)। वा तलको वेब एप Safari मा खोलेर Share › Add to Home Screen गर्नुहोस्।
- वेब (जुनसुकै device): https://khemraj73-coder.github.io/krb-nepali-patro/ — browser मा खोलेर app (PWA) को रूपमा install गर्नुहोस्। GitHub Pages सक्रिय भएपछि उपलब्ध हुन्छ।

## व्यक्तिगत कार्यक्रम

    krb-patro event-add --title "परिवारको दिन" --bs 2083-02-10 --time 09:00 --recurrence yearly_bs --reminder 30
    krb-patro events
    krb-patro reminders
    krb-patro export ics --output family-events.ics
    krb-patro export csv --output family-events.csv

## थप जानकारी
- डेटा स्रोत र लाइसेन्स: docs/DATA_SOURCES.md
- डेटा अधिकार: docs/DATA_RIGHTS.md
- तेस्रो-पक्ष लाइसेन्स सूचना: THIRD_PARTY_NOTICES.md
- गोपनीयता: docs/PRIVACY_MODEL.md
- API विवरण: docs/API.md
- परियोजनाको प्रगति: docs/PROGRESS.md

## पुरानो Git इतिहाससम्बन्धी सूचना

पहिलेको DATA_LICENSE फाइलमा CC0 घोषणा थियो। त्यो पुरानो commit सार्वजनिक Git इतिहासमा अझै देखिन्छ; हालको फाइलले त्यसलाई इतिहासबाट मेटिएको दाबी गर्दैन। पुराना डेटा फाइलहरू हालको source tree बाट हटाइएका छन्। अहिले समावेश गरिएको पात्रो डेटा भने छुट्टै MIT लाइसेन्स भएको upstream स्रोतबाट आएको हो। थप विवरण docs/DATA_RIGHTS.md मा छ।

सम्पर्क: खेमराज भट्टराई · Khemraj73@gmail.com
