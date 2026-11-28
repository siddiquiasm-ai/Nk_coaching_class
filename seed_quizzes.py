import json, os

DATA_DIR = r"C:\Users\Admin\Videos\antigravity\nk-notes-platform\data"
os.makedirs(DATA_DIR, exist_ok=True)

quizzes = {
    "ch-8-metallurgy": [
        {
            "q": "Which metal is stored under kerosene oil to prevent violent reaction with air and moisture?",
            "qUr": "کون سی دھات ہوا اور نمی سے شدید تعامل روکنے کے لیے مٹی کے تیل میں رکھی جاتی ہے؟",
            "options": ["Copper (Cu)", "Sodium (Na)", "Gold (Au)", "Iron (Fe)"],
            "optionsUr": ["تانبا (Cu)", "سوڈیم (Na)", "سونا (Au)", "لوہا (Fe)"],
            "correctIndex": 1,
            "explanation": "Sodium (Na) is highly reactive and catches fire in open air/water, so it is stored under kerosene.",
            "explanationUr": "سوڈیم (Na) انتہائی عامل دھات ہے جو ہوا اور پانی میں آگ پکڑ لیتی ہے، اس لیے اسے مٹی کے تیل میں رکھا جاتا ہے۔"
        },
        {
            "q": "Why is Cryolite (Na3AlF6) added to molten alumina during electrolytic reduction?",
            "qUr": "ایلومینیم کی برق پاشیدگی میں کرائیولائٹ (Na3AlF6) کیوں ملایا جاتا ہے؟",
            "options": ["To increase melting point", "To lower melting point to ~1000 C", "To rust the anode", "To remove carbon"],
            "optionsUr": ["نقطہ پگھلاؤ بڑھانے کے لیے", "نقطہ پگھلاؤ ~1000 ڈگری تک کم کرنے کے لیے", "اینوڈ کو زنگ لگانے کے لیے", "کاربن نکالنے کے لیے"],
            "correctIndex": 1,
            "explanation": "Alumina melts above 2000 C; Cryolite and Fluorspar lower the melting point to ~1000 C and improve conductivity.",
            "explanationUr": "ایلومینا 2000 ڈگری سے اوپر پگھلتا ہے؛ کرائیولائٹ اس کا نقطہ پگھلاؤ ~1000 ڈگری تک کم کر دیتا ہے۔"
        },
        {
            "q": "Which process coats iron or steel with a thin layer of Zinc to prevent corrosion?",
            "qUr": "لوہے کو زنگ سے بچانے کے لیے اس پر جست (Zinc) کی تہہ چڑھانے کا عمل کیا کہلاتا ہے؟",
            "options": ["Tinning", "Anodizing", "Galvanizing", "Roasting"],
            "optionsUr": ["قلعی کرنا", "اینوڈائزنگ", "گیلوانائزنگ", "روسٹنگ"],
            "correctIndex": 2,
            "explanation": "Galvanizing protects iron/steel using a thin Zinc layer even if the coating gets scratched.",
            "explanationUr": "گیلوانائزنگ میں لوہے پر جست (Zn) کی حفاظتی تہہ چڑھائی جاتی ہے جو زنگ لگنے سے روکتی ہے۔"
        },
        {
            "q": "What is the main product formed along with Aluminium oxide in the Thermit reaction (Fe2O3 + 2Al)?",
            "qUr": "تھرمٹ تعامل (Fe2O3 + 2Al) میں ایلومینیم آکسائیڈ کے ساتھ کون سی اہم شے بنتی ہے؟",
            "options": ["Molten Iron + Heat", "Hydrogen gas", "Zinc oxide", "Copper sulphate"],
            "optionsUr": ["پگھلا ہوا لوہا + حرارت", "ہائیڈروجن گیس", "زنک آکسائیڈ", "کاپر سلفیٹ"],
            "correctIndex": 0,
            "explanation": "Thermit reaction produces molten iron and intense heat, used for welding broken railway tracks.",
            "explanationUr": "تھرمٹ تعامل میں شدید حرارت کے ساتھ پگھلا ہوا لوہا بنتا ہے جو ریلوے پٹریوں کی ویلڈنگ میں کام آتا ہے۔"
        },
        {
            "q": "Bronze is an alloy made primarily of:",
            "qUr": "کانسی (Bronze) کن دھاتوں کا بھرت ہے؟",
            "options": ["Copper + Zinc", "Copper + Tin", "Iron + Chromium", "Lead + Mercury"],
            "optionsUr": ["تانبا + جست", "تانبا + قلعی (Tin)", "لوہا + کرومیم", "سیسہ + پارہ"],
            "correctIndex": 1,
            "explanation": "Bronze = 90% Copper (Cu) + 10% Tin (Sn).",
            "explanationUr": "کانسی 90 فیصد تانبے (Cu) اور 10 فیصد قلعی (Sn) سے مل کر بنتی ہے۔"
        }
    ],
    "ch-9-carbon": [
        {
            "q": "What is the general molecular formula for saturated hydrocarbons (Alkanes)?",
            "qUr": "سیر شدہ ہائیڈرو کاربن (الیکینز) کا عمومی فارمولا کیا ہے؟",
            "options": ["CnH2n", "CnH2n+2", "CnH2n-2", "CnHn"],
            "optionsUr": ["CnH2n", "CnH2n+2", "CnH2n-2", "CnHn"],
            "correctIndex": 1,
            "explanation": "Alkanes have only single C-C bonds and follow CnH2n+2 (e.g., CH4, C2H6).",
            "explanationUr": "الیکینز میں سنگل بانڈ ہوتا ہے اور ان کا عمومی فارمولا CnH2n+2 ہے۔"
        },
        {
            "q": "Which functional group is present in Ethanoic acid (CH3COOH)?",
            "qUr": "ایتھانوئک ایسڈ (CH3COOH) میں کون سا فنکشنل گروپ موجود ہوتا ہے؟",
            "options": ["-OH (Alcohol)", "-CHO (Aldehyde)", "-COOH (Carboxylic acid)", "-CO- (Ketone)"],
            "optionsUr": ["-OH (الکحل)", "-CHO (ایلڈیہائیڈ)", "-COOH (کاربوکسیلک ایسڈ)", "-CO- (کیٹون)"],
            "correctIndex": 2,
            "explanation": "-COOH is the carboxylic acid functional group (suffix '-oic acid').",
            "explanationUr": "-COOH کاربوکسیلک ایسڈ کا فنکشنل گروپ ہے۔"
        },
        {
            "q": "Which catalyst is used in the hydrogenation of unsaturated vegetable oil into vanaspati ghee?",
            "qUr": "غیر سیر شدہ نباتاتی تیل کو گھی میں بدلنے (ہائیڈروجینیشن) میں کون سا عمل انگیز استعمال ہوتا ہے؟",
            "options": ["Platinum only", "Nickel (Ni)", "Sodium", "Sulphur"],
            "optionsUr": ["صرف پلاٹینم", "نکل (Ni)", "سوڈیم", "سلفر"],
            "correctIndex": 1,
            "explanation": "Vegetable oils undergo addition of H2 in the presence of Nickel (Ni) catalyst.",
            "explanationUr": "نباتاتی تیل میں نکل (Ni) کی موجودگی میں ہائیڈروجن جمع ہو کر گھی بنتا ہے۔"
        },
        {
            "q": "Successive members of a homologous series differ from each other by which unit?",
            "qUr": "ہم جنس سلسلے (Homologous series) کے دو لگاتار ارکان میں کس اکائی کا فرق ہوتا ہے؟",
            "options": ["-CH3", "-CH2-", "-OH", "-C2H5"],
            "optionsUr": ["-CH3", "-CH2-", "-OH", "-C2H5"],
            "correctIndex": 1,
            "explanation": "Each member differs by a -CH2- (methylene) group, equal to 14 u molecular mass.",
            "explanationUr": "ہر دو قریبی ارکان میں -CH2- گروپ (14 u کمیت) کا فرق ہوتا ہے۔"
        },
        {
            "q": "Sweet-smelling esters are formed by reacting a carboxylic acid with:",
            "qUr": "خوشبودار ایسٹرز کاربوکسیلک ایسڈ کے کس کے ساتھ تعامل سے بنتے ہیں؟",
            "options": ["An alcohol", "A base only", "Pure water", "Oxygen gas"],
            "optionsUr": ["الکحل کے ساتھ", "صرف اساس کے ساتھ", "خالص پانی", "آکسیجن گیس"],
            "correctIndex": 0,
            "explanation": "Esterification: Carboxylic acid + Alcohol (in presence of H2SO4) -> Sweet-smelling Ester + Water.",
            "explanationUr": "ایسٹیریفکیشن میں کاربوکسیلک ایسڈ اور الکحل مل کر خوشبودار ایسٹر بناتے ہیں۔"
        }
    ],
    "ch-7-lenses": [
        {
            "q": "What is the SI unit of Power of a Lens?",
            "qUr": "عدسے کی طاقت (Power of Lens) کی ایس آئی اکائی کیا ہے؟",
            "options": ["Meter", "Watt", "Dioptre (D)", "Newton"],
            "optionsUr": ["میٹر", "واٹ", "ڈائی آپٹر (D)", "نیوٹن"],
            "correctIndex": 2,
            "explanation": "Power P = 1 / f(in meters), and its SI unit is Dioptre (D).",
            "explanationUr": "عدسے کی طاقت کی ایس آئی اکائی ڈائی آپٹر (D) ہے جہاں P = 1/f (میٹر میں)۔"
        },
        {
            "q": "Which lens is used to correct Myopia (nearsightedness)?",
            "qUr": "قریب نظری (Myopia) کے نقص کو دور کرنے کے لیے کون سا عدسہ استعمال ہوتا ہے؟",
            "options": ["Convex lens", "Concave lens", "Cylindrical lens", "Plane glass"],
            "optionsUr": ["محدب عدسہ (Convex)", "مقعر عدسہ (Concave)", "بیلناکار عدسہ", "سادہ شیشہ"],
            "correctIndex": 1,
            "explanation": "In Myopia, image forms in front of retina; a diverging Concave lens shifts it back onto the retina.",
            "explanationUr": "قریب نظری میں خیال پردہ شبکیہ کے آگے بنتا ہے، جسے مقعر عدسہ (Concave) درست کرتا ہے۔"
        },
        {
            "q": "If the focal length of a convex lens is +20 cm, what is its power?",
            "qUr": "اگر ایک محدب عدسے کا طولِ ماسکہ +20 cm ہو تو اس کی طاقت کتنی ہوگی؟",
            "options": ["+0.05 D", "+5 D", "-5 D", "+20 D"],
            "optionsUr": ["+0.05 D", "+5 D", "-5 D", "+20 D"],
            "correctIndex": 1,
            "explanation": "f = +20 cm = +0.2 m. Therefore Power P = 1 / 0.2 = +5 D.",
            "explanationUr": "f = 20 cm = 0.2 m، اس لیے طاقت P = 1 / 0.2 = +5 D ہوگی۔"
        },
        {
            "q": "A light ray passing through the optical centre (O) of a lens:",
            "qUr": "عدسے کے بصری مرکز (O) سے گزرنے والی روشنی کی شعاع:",
            "options": ["Passes straight without deviation", "Bends toward focus", "Reflects back", "Stops completely"],
            "optionsUr": ["بغیر مڑے سیدھی نکل جاتی ہے", "ماسکہ کی طرف مڑتی ہے", "واپس پلٹتی ہے", "رک جاتی ہے"],
            "correctIndex": 0,
            "explanation": "Any ray passing through the optical centre O emerges undeviated.",
            "explanationUr": "بصری مرکز (O) سے گزرنے والی شعاع بغیر کسی انحراف کے سیدھی نکل جاتی ہے۔"
        },
        {
            "q": "What is the least distance of distinct vision for a normal human eye?",
            "qUr": "صحت مند انسانی آنکھ کے لیے واضح بصارت کا کم سے کم فاصلہ کتنا ہے؟",
            "options": ["2.5 cm", "25 cm", "250 cm", "Infinity"],
            "optionsUr": ["2.5 سم", "25 سم", "250 سم", "لامحدود"],
            "correctIndex": 1,
            "explanation": "For a normal young adult eye, the near point is 25 cm.",
            "explanationUr": "ایک عام صحت مند آنکھ کے لیے واضح نظر کا کم سے کم فاصلہ 25 سم ہوتا ہے۔"
        }
    ],
    "ch-10-space": [
        {
            "q": "What is the escape velocity from the surface of the Earth?",
            "qUr": "زمین کی سطح سے فرار کی رفتار (Escape Velocity) کتنی ہے؟",
            "options": ["7.9 km/s", "9.8 km/s", "11.2 km/s", "35.8 km/s"],
            "optionsUr": ["7.9 km/s", "9.8 km/s", "11.2 km/s", "35.8 km/s"],
            "correctIndex": 2,
            "explanation": "v_esc = sqrt(2GM/R) = 11.2 km/s on Earth.",
            "explanationUr": "زمین پر فرار کی رفتار 11.2 کلومیٹر فی سیکنڈ ہے۔"
        },
        {
            "q": "At what height above Earth's surface do Geostationary satellites orbit?",
            "qUr": "جیو اسٹیشنری (ساکنِ زمین) سیارے زمین کی سطح سے کتنی بلندی پر گردش کرتے ہیں؟",
            "options": ["500 km", "2,000 km", "35,780 km", "384,000 km"],
            "optionsUr": ["500 کلومیٹر", "2,000 کلومیٹر", "35,780 کلومیٹر", "384,000 کلومیٹر"],
            "correctIndex": 2,
            "explanation": "Geostationary satellites sit in High Earth Orbit at 35,780 km with a 24-hour orbital period.",
            "explanationUr": "جیو اسٹیشنری سیارے 35,780 کلومیٹر کی بلندی پر 24 گھنٹے میں ایک چکر مکمل کرتے ہیں۔"
        },
        {
            "q": "Who is known as the Father of the Indian Space Programme?",
            "qUr": "بھارتی خلائی پروگرام کا بانی کسے کہا جاتا ہے؟",
            "options": ["Dr. A.P.J. Abdul Kalam", "Dr. Vikram Sarabhai", "Dr. C.V. Raman", "Kalpana Chawla"],
            "optionsUr": ["ڈاکٹر اے پی جے عبدالکلام", "ڈاکٹر وکرم سارا بھائی", "ڈاکٹر سی وی رمن", "کلپنا چاولہ"],
            "correctIndex": 1,
            "explanation": "Dr. Vikram Sarabhai founded INCOSPAR / ISRO and pioneered India's space programme.",
            "explanationUr": "ڈاکٹر وکرم سارا بھائی کو بھارتی خلائی پروگرام کا بانی کہا جاتا ہے۔"
        },
        {
            "q": "Which Indian launch vehicle uses a Cryogenic upper stage?",
            "qUr": "کون سا خلائی راکٹ کرائیوجینک (Cryogenic) بالائی مرحلہ استعمال کرتا ہے؟",
            "options": ["PSLV", "GSLV", "SLV-3", "Sounding Rocket"],
            "optionsUr": ["PSLV", "GSLV", "SLV-3", "ساؤنڈنگ راکٹ"],
            "correctIndex": 1,
            "explanation": "GSLV (Geosynchronous Satellite Launch Vehicle) uses liquid hydrogen & liquid oxygen in its cryogenic stage.",
            "explanationUr": "GSLV راکٹ بھاری سیاروں کو خلا میں بھیجنے کے لیے کرائیوجینک انجن استعمال کرتا ہے۔"
        },
        {
            "q": "Low Earth Orbits (LEO) lie in which altitude range?",
            "qUr": "نچلے زمینی مدار (LEO) کی بلندی کتنی ہوتی ہے؟",
            "options": ["180 km to 2,000 km", "2,000 km to 35,780 km", "Above 35,780 km", "0 to 50 km"],
            "optionsUr": ["180 سے 2,000 کلومیٹر", "2,000 سے 35,780 کلومیٹر", "35,780 کلومیٹر سے اوپر", "0 سے 50 کلومیٹر"],
            "correctIndex": 0,
            "explanation": "LEO satellites orbit between 180 km and 2,000 km above Earth (e.g., Hubble, ISS).",
            "explanationUr": "LEO سیارے زمین سے 180 سے 2,000 کلومیٹر کی بلندی پر گردش کرتے ہیں۔"
        }
    ],
    "ch-6-animal": [
        {
            "q": "Which is the largest phylum in the Animal Kingdom?",
            "qUr": "عالمِ حیوانات کا سب سے بڑا فائلم کون سا ہے؟",
            "options": ["Mollusca", "Arthropoda", "Annelida", "Chordata"],
            "optionsUr": ["مولسکا", "آرتھروپوڈا", "اینیلڈا", "کورڈیٹا"],
            "correctIndex": 1,
            "explanation": "Phylum Arthropoda (insects, crabs, spiders) is the largest phylum with jointed appendages.",
            "explanationUr": "فائلم آرتھروپوڈا (جوڑ دار پیروں والے کیڑے مکوڑے) عالمِ حیوانات کا سب سے بڑا فائلم ہے۔"
        },
        {
            "q": "Tube feet for locomotion and food capture are characteristic of:",
            "qUr": "حرکت اور شکار کے لیے نلکی نما پیر (Tube feet) کس فائلم کی خاصیت ہیں؟",
            "options": ["Porifera", "Cnidaria", "Echinodermata", "Platyhelminthes"],
            "optionsUr": ["پوریفیرا", "نائڈیریا", "ایکائینوڈرمیٹا", "پلیٹی ہیلمنتھیز"],
            "correctIndex": 2,
            "explanation": "Echinoderms (e.g., Starfish) use tube feet for locomotion and capturing prey.",
            "explanationUr": "ایکائینوڈرمیٹا (جیسے اسٹار فش) حرکت اور خوراک پکڑنے کے لیے نلکی نما پیر استعمال کرتے ہیں۔"
        },
        {
            "q": "How many chambers are present in the heart of Amphibians (e.g. Frog)?",
            "qUr": "ایمفیبیا (جیسے مینڈک) کے دل میں کتنے خانے ہوتے ہیں؟",
            "options": ["2 chambers", "3 chambers", "4 chambers", "1 chamber"],
            "optionsUr": ["2 خانے", "3 خانے", "4 خانے", "1 خانہ"],
            "correctIndex": 1,
            "explanation": "Amphibians have a 3-chambered heart (2 auricles + 1 ventricle).",
            "explanationUr": "ایمفیبیا کے دل میں 3 خانے (2 اذین اور 1 بطین) ہوتے ہیں۔"
        },
        {
            "q": "Which of the following is NOT a characteristic of Chordates?",
            "qUr": "درج ذیل میں سے کون سی خصوصیت کورڈیٹس میں نہیں پائی جاتی؟",
            "options": ["Notochord", "Dorsal hollow nerve cord", "Pharyngeal gill slits", "Chitinous exoskeleton"],
            "optionsUr": ["نوٹوکورڈ", "پشتی کھوکھلی اعصابی ڈوری", "گلپھڑوں کے شگاف", "کائٹن کا بیرونی ڈھانچہ"],
            "correctIndex": 3,
            "explanation": "Chitinous exoskeleton belongs to Arthropoda, whereas Chordates have notochord, dorsal nerve cord, and gill slits.",
            "explanationUr": "کائٹن کا بیرونی ڈھانچہ آرتھروپوڈا کی خصوصیت ہے، کورڈیٹس کی نہیں۔"
        },
        {
            "q": "Special flagellated collar cells (choanocytes) are found in:",
            "qUr": "مخصوص کالر خلیات (Collar cells) کس فائلم میں پائے جاتے ہیں؟",
            "options": ["Porifera (Sponges)", "Annelida", "Mollusca", "Aves"],
            "optionsUr": ["پوریفیرا (اسپنج)", "اینیلڈا", "مولسکا", "پرندے (Aves)"],
            "correctIndex": 0,
            "explanation": "Sponges (Phylum Porifera) have collar cells to circulate water through their body pores.",
            "explanationUr": "اسپنج (فائلم پوریفیرا) میں پانی کے بہاؤ کے لیے کالر خلیات موجود ہوتے ہیں۔"
        }
    ]
}

out_path = os.path.join(DATA_DIR, "quizzes.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(quizzes, f, indent=2, ensure_ascii=False)
print("Seeded", sum(len(v) for v in quizzes.values()), "bilingual board MCQs across", len(quizzes), "chapters.")
