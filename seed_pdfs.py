import json, os

BASE = r"C:\Users\Admin\Videos\antigravity\nk-notes-platform"
PDF_DIR = os.path.join(BASE, "uploads", "pdfs")
DATA_DIR = os.path.join(BASE, "data")
os.makedirs(PDF_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

def esc_pdf(s):
    return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")

def build_page_stream(header, subheader, section_title, bullets, page_num, total_pages):
    lines = [
        "BT",
        "/F2 18 Tf",
        f"50 752 Td ({esc_pdf(header)}) Tj",
        "/F1 10 Tf",
        f"0 -20 Td ({esc_pdf(subheader)}) Tj",
        "0 -14 Td (====================================================================================) Tj",
        "/F2 13 Tf",
        f"0 -26 Td ({esc_pdf(section_title)}) Tj",
        "/F1 10.5 Tf",
        "0 -8 Td () Tj",
    ]
    for b in bullets:
        lines.append(f"0 -20 Td ({esc_pdf(b)}) Tj")
    lines.append("0 -30 Td (------------------------------------------------------------------------------------) Tj")
    lines.append("/F1 9.5 Tf")
    lines.append(f"0 -16 Td (N,K_Coaching_Class BY = Nasreen Miss  |  Board Exam Notes  |  Page {page_num} of {total_pages}) Tj")
    lines.append("ET")
    return ("\n".join(lines) + "\n").encode("latin-1", errors="replace")

def make_multipage_pdf(filepath, title, subtitle, pages_spec):
    """Build a genuine 3-page %PDF-1.4 document with Helvetica & Helvetica-Bold fonts."""
    total_pages = len(pages_spec)
    # Object layout:
    # 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold
    # Then for each page i (0..total-1): Page obj = 5 + i*2, Content obj = 6 + i*2
    objs = []
    kids_refs = " ".join(f"{5 + i*2} 0 R" for i in range(total_pages))
    objs.append(b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
    objs.append(f"2 0 obj\n<< /Type /Pages /Kids [{kids_refs}] /Count {total_pages} >>\nendobj\n".encode("ascii"))
    objs.append(b"3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n")
    objs.append(b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n")

    for i, (sec_title, bullets) in enumerate(pages_spec):
        p_id = 5 + i * 2
        c_id = 6 + i * 2
        stream = build_page_stream(title, subtitle, sec_title, bullets, i + 1, total_pages)
        objs.append(
            f"{p_id} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents {c_id} 0 R "
            f"/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>\nendobj\n".encode("ascii")
        )
        objs.append(
            f"{c_id} 0 obj\n<< /Length {len(stream)} >>\nstream\n".encode("ascii") + stream + b"endstream\nendobj\n"
        )

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = []
    for o in objs:
        offsets.append(len(pdf))
        pdf.extend(o)
    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(objs)+1}\n0000000000 65535 f \n".encode("ascii"))
    for off in offsets:
        pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    pdf.extend(f"trailer\n<< /Size {len(objs)+1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii"))

    with open(filepath, "wb") as f:
        f.write(pdf)

chapters = [
    {
        "id": "ch-8-metallurgy",
        "shortTab": "Metallurgy",
        "shortTabUr": "میٹلرجی",
        "category": "SCIENCE PART 1 · CH 8",
        "classGroup": "Class 10",
        "title": "Metallurgy Complete Chapter Notes",
        "titleUr": "میٹلرجی (دھات کاری) — باب 8 مکمل نوٹس",
        "summary": "Physical & chemical properties of metals and non-metals, reactivity series, ionic compounds, concentration of ores, extraction, refining & corrosion prevention.",
        "summaryUr": "دھاتوں اور غیر دھاتوں کی خصوصیات، ری ایکٹیویٹی سیریز، آئونک مرکبات، خام دھات کی صفائی، استخراج اور زنگ سے بچاؤ کے مکمل بورڈ نوٹس۔",
        "youtubeUrl": "https://www.youtube.com/watch?v=CfzYRdP_skk",
        "youtubeId": "CfzYRdP_skk",
        "pdfName": "Metallurgy_Ch8_Nasreen_Miss_Notes.pdf",
        "pdfPath": "/uploads/pdfs/Metallurgy_Ch8_Nasreen_Miss_Notes.pdf",
        "pages": 3,
        "iconType": "metallurgy",
        "createdAt": "2026-11-27"
    },
    {
        "id": "ch-9-carbon",
        "shortTab": "Carbon Comp.",
        "shortTabUr": "کاربن مرکبات",
        "category": "SCIENCE PART 1 · CH 9",
        "classGroup": "Class 10",
        "title": "Carbon Compounds & Functional Groups",
        "titleUr": "کاربن کے مرکبات اور فنکشنل گروپس — باب 9",
        "summary": "Covalent bonding in carbon, versatile nature, homologous series, IUPAC nomenclature rules, chemical properties of ethanol & ethanoic acid, and polymers.",
        "summaryUr": "کاربن کی کوویلنٹ بانڈنگ، ہم جنس سلسلہ، آئی یو پی اے سی نام، ایتھانول اور ایتھانوئک ایسڈ کے تعاملات اور پولیمرز۔",
        "youtubeUrl": "https://www.youtube.com/watch?v=5tss8xGqteY",
        "youtubeId": "5tss8xGqteY",
        "pdfName": "Carbon_Compounds_Ch9_Notes.pdf",
        "pdfPath": "/uploads/pdfs/Carbon_Compounds_Ch9_Notes.pdf",
        "pages": 3,
        "iconType": "carbon",
        "createdAt": "2026-11-27"
    },
    {
        "id": "ch-7-lenses",
        "shortTab": "Lenses",
        "shortTabUr": "عدسے اور روشنی",
        "category": "SCIENCE PART 1 · CH 7",
        "classGroup": "Class 10",
        "title": "Lenses, Ray Diagrams & Optical Power",
        "titleUr": "عدسے، شعاعی خاکے اور بصری طاقت — باب 7",
        "summary": "Convex and concave lens ray rules, Cartesian sign convention, lens formula numericals, magnification, human eye defects (myopia, hypermetropia) & telescopes.",
        "summaryUr": "محدب اور مقعر عدسے کے اصول، عدسے کا فارمولا، میگنیفیکیشن، انسانی آنکھ کے نقائص اور دوربین کی وضاحت۔",
        "youtubeUrl": "https://www.youtube.com/watch?v=qWgzWTM3ElQ",
        "youtubeId": "qWgzWTM3ElQ",
        "pdfName": "Lenses_Ch7_Notes.pdf",
        "pdfPath": "/uploads/pdfs/Lenses_Ch7_Notes.pdf",
        "pages": 3,
        "iconType": "lenses",
        "createdAt": "2026-11-27"
    },
    {
        "id": "ch-10-space",
        "shortTab": "Space Missions",
        "shortTabUr": "خلائی مشن",
        "category": "SCIENCE PART 1 · CH 10",
        "classGroup": "Class 10",
        "title": "Space Missions, Orbits & Escape Velocity",
        "titleUr": "خلائی مشن، مدار اور فرار کی رفتار — باب 10",
        "summary": "Artificial satellites, LEO/MEO/HEO orbits, critical orbital velocity derivations, launch vehicles (PSLV/GSLV), ISRO Chandrayaan & Mangalyaan milestones.",
        "summaryUr": "مصنوعی سیارے، ایل ای او اور جیو اسٹیشنری مدار، مداری رفتار اور فرار کی رفتار کا حساب اور خلائی راکٹ۔",
        "youtubeUrl": "https://www.youtube.com/watch?v=CfzYRdP_skk",
        "youtubeId": "CfzYRdP_skk",
        "pdfName": "Space_Missions_Ch10_Notes.pdf",
        "pdfPath": "/uploads/pdfs/Space_Missions_Ch10_Notes.pdf",
        "pages": 3,
        "iconType": "space",
        "createdAt": "2026-11-27"
    },
    {
        "id": "ch-6-animal",
        "shortTab": "Classification",
        "shortTabUr": "حیوانات کی درجہ بندی",
        "category": "SCIENCE PART 2 · CH 6",
        "classGroup": "Urdu & Prep",
        "title": "Animal Classification Phyla Summary",
        "titleUr": "حیوانات کی درجہ بندی اور فائلا — سائنس حصہ دوم",
        "summary": "Non-chordates vs chordates classification chart, body symmetry, germ layers, coelom types, and key identifying examples across all 10 major animal phyla.",
        "summaryUr": "کورڈیٹس اور نان کورڈیٹس کی درجہ بندی، جسمانی تناسب، جراثیمی تہیں اور دس بڑے حیوانی فائلا کی مثالیں۔",
        "youtubeUrl": "https://www.youtube.com/watch?v=sW9eLO1P_Tw",
        "youtubeId": "sW9eLO1P_Tw",
        "pdfName": "Animal_Classification_Ch6_Notes.pdf",
        "pdfPath": "/uploads/pdfs/Animal_Classification_Ch6_Notes.pdf",
        "pages": 3,
        "iconType": "bio",
        "createdAt": "2026-11-27"
    }
]

pages_data = {
    "ch-8-metallurgy": [
        ("Page 1: Core Concepts & Reactivity Series", [
            "1. Metals: Electropositive elements that lose electrons to form cations (Na+, Mg2+, Al3+).",
            "2. Non-metals: Electronegative elements that gain electrons to form anions (Cl-, O2-).",
            "3. Exceptions to Remember: Mercury (liquid metal), Gallium (melts in hand),",
            "   Bromine (liquid non-metal), Graphite (conducts electricity), Diamond (hardest).",
            "4. Reactivity Series: K > Na > Li > Ca > Mg > Al > Zn > Fe > Sn > Pb > Cu > Hg > Ag > Au.",
            "5. Ionic Compounds: High m.p./b.p., hard & brittle solids, conduct electricity when molten/aq.",
            "6. Ores & Gangue: Naturally occurring minerals containing metal profitably = Ore.",
            "   Unwanted soil/sand impurities mixed with ore = Gangue."
        ]),
        ("Page 2: Concentration, Extraction & Refining", [
            "1. Gravitation Separation (Wilfley Table / Hydraulic): Separates heavy oxide ore from light gangue.",
            "2. Magnetic Separation: Used for Cassiterite (SnO2 non-magnetic + FeWO4 magnetic).",
            "3. Froth Floatation: Sulphide ores (ZnS, CuFeS2) wet by pine oil & float with air bubbles.",
            "4. Aluminium Extraction: Bayer's / Hall's process -> Al2O3; Electrolytic reduction with Cryolite.",
            "   Note: Cryolite (Na3AlF6) & Fluorspar (CaF2) lower melting point from >2000 C to ~1000 C.",
            "5. Roasting (Sulphide ores + excess O2): 2ZnS + 3O2 -> 2ZnO + 2SO2",
            "6. Calcination (Carbonate ores, limited air): ZnCO3 -> ZnO + CO2",
            "7. Thermit Reaction (Railway track welding): Fe2O3 + 2Al -> 2Fe + Al2O3 + Heat."
        ]),
        ("Page 3: Corrosion Prevention & Board Exam Q&A", [
            "1. Galvanizing: Coating iron/steel with a thin layer of Zinc (Zn) to stop rusting.",
            "2. Tinning (Kalhaee): Coating copper/brass utensils with Tin (Sn) to stop green verdigris.",
            "3. Anodizing: Forming uniform protective oxide (Al2O3) film on Aluminium via electrolysis.",
            "4. Alloying: Homogeneous mixture of metals/non-metals. Bronze = Cu + Sn; Brass = Cu + Zn;",
            "   Stainless Steel = Fe (74%) + Cr (18%) + Ni (8%); Amalgam = Mercury + Metal.",
            "Q1 (Board): Why is sodium stored under kerosene? Ans: Reacts violently with air & moisture.",
            "Q2 (Board): Why do ionic compounds not conduct in solid state? Ans: Ions are fixed, not mobile.",
            "Q3 (1-Min Tip): K, Na react with cold water; Mg with hot water; Al, Fe, Zn with steam only."
        ])
    ],
    "ch-9-carbon": [
        ("Page 1: Covalent Bonding & Versatile Carbon", [
            "1. Atomic No. of Carbon = 6 (2, 4). Forms covalent bonds by sharing 4 valence electrons.",
            "2. Catenation: Unique ability of carbon to form long straight, branched & ring chains.",
            "3. Hydrocarbons: Compounds of C and H only.",
            "   - Alkanes (Saturated, C-C single): General formula CnH2n+2 (Methane, Ethane, Propane).",
            "   - Alkenes (Unsaturated, C=C double): General formula CnH2n (Ethene, Propene).",
            "   - Alkynes (Unsaturated, C#C triple): General formula CnH2n-2 (Ethyne, Propyne).",
            "4. Structural Isomerism: Same molecular formula, different structural arrangement (e.g. Butane)."
        ]),
        ("Page 2: Functional Groups & IUPAC Naming", [
            "1. Functional Groups decide chemical properties of an organic compound:",
            "   - Alcohol (-OH, suffix -ol): CH3-CH2-OH -> Ethanol",
            "   - Aldehyde (-CHO, suffix -al): CH3-CHO -> Ethanal",
            "   - Ketone (-CO-, suffix -one): CH3-CO-CH3 -> Propanone",
            "   - Carboxylic Acid (-COOH, suffix -oic acid): CH3-COOH -> Ethanoic acid",
            "2. Homologous Series: Successive members differ by -CH2- unit (mass 14 u).",
            "3. IUPAC Steps: Longest carbon chain -> number from functional group side -> prefix + root + suffix."
        ]),
        ("Page 3: Chemical Reactions & Macromolecules", [
            "1. Combustion: CH4 + 2O2 -> CO2 + 2H2O + Heat & Light (Clean blue flame for saturated).",
            "2. Oxidation: Ethanol + [O] (alkaline KMnO4 / K2Cr2O7) -> Ethanoic acid (CH3COOH).",
            "3. Addition Reaction: Unsaturated + H2 (Ni catalyst) -> Saturated (Vegetable oil -> Vanaspati).",
            "4. Esterification: CH3COOH + C2H5OH --(H2SO4)--> CH3COOC2H5 (sweet ester) + H2O.",
            "5. Saponification: Ester + NaOH -> Sodium carboxylate (Soap) + Alcohol.",
            "6. Polymers: Polyethylene (bags), PVC (pipes), Polystyrene (cups), Teflon (non-stick)."
        ])
    ],
    "ch-7-lenses": [
        ("Page 1: Convex & Concave Lenses Fundamentals", [
            "1. Convex (Converging) Lens: Thicker at center, thinner at edges; positive focal length (+f).",
            "2. Concave (Diverging) Lens: Thinner at center, thicker at edges; negative focal length (-f).",
            "3. Three Ray Diagram Rules:",
            "   Rule 1: Ray parallel to principal axis passes through (or diverges from) focus F2.",
            "   Rule 2: Ray passing through optical centre (O) goes straight without deviation.",
            "   Rule 3: Ray passing through F1 emerges parallel to the principal axis.",
            "4. Cartesian Sign Convention: Object always on left (u < 0); real image on right (v > 0)."
        ]),
        ("Page 2: Formulas, Power & Numericals Checklist", [
            "1. Lens Formula: 1/f = 1/v - 1/u   (u = object dist, v = image dist, f = focal length).",
            "2. Magnification (m): m = h2 / h1 = v / u.",
            "   - Real & inverted image -> m is negative.",
            "   - Virtual & erect image -> m is positive.",
            "3. Power of Lens: P = 1 / f (where f MUST be in meters!). SI Unit = Dioptre (D).",
            "4. Combination of Lenses: P = P1 + P2 + ...",
            "5. Sample Numerical: f = +20 cm = +0.2 m => Power P = 1 / 0.2 = +5 D."
        ]),
        ("Page 3: Human Eye, Defects & Optical Instruments", [
            "1. Power of Accommodation: Ability of ciliary muscles to adjust eye lens focal length.",
            "2. Near point (Least distance of distinct vision) = 25 cm; Far point = Infinity.",
            "3. Myopia (Nearsightedness): Can see near clearly, far blurry. Image forms IN FRONT of retina.",
            "   Correction: Concave lens of suitable negative power.",
            "4. Hypermetropia (Farsightedness): Can see far clearly, near blurry. Image forms BEHIND retina.",
            "   Correction: Convex lens of suitable positive power.",
            "5. Presbyopia: Age-related weakening of ciliary muscles -> corrected by Bifocal lens."
        ])
    ],
    "ch-10-space": [
        ("Page 1: Satellites & Orbital Velocity", [
            "1. Artificial Satellite: Man-made object revolving around Earth in a stable orbit.",
            "2. Critical Orbital Velocity: v_c = sqrt(G * M / (R + h)).",
            "   Where G = 6.67e-11 N m2/kg2, M = Earth mass (6e24 kg), R = 6400 km, h = height.",
            "3. Escape Velocity: v_esc = sqrt(2 * G * M / R) = 11.2 km/s from Earth's surface.",
            "4. Orbit Types by Height:",
            "   - HEO (High Earth Orbit): h >= 35,780 km (Geostationary, T = 24 hours, weather/TV).",
            "   - MEO (Medium Earth Orbit): 2,000 to 35,780 km (GPS navigation satellites).",
            "   - LEO (Low Earth Orbit): 180 to 2,000 km (Hubble, ISS, earth observation)."
        ]),
        ("Page 2: Launch Vehicles & Newton's Multi-Stage Principle", [
            "1. Multi-stage Rockets: Drop empty fuel tanks stage-by-stage to reduce mass & reach orbit.",
            "2. PSLV (Polar Satellite Launch Vehicle): 4-stage launcher (Solid-Liquid-Solid-Liquid) by ISRO.",
            "3. GSLV (Geosynchronous Satellite Launch Vehicle): Includes high-thrust Cryogenic upper stage.",
            "4. Indian Space Pioneers: Dr. Vikram Sarabhai (Father of Indian Space Programme).",
            "5. Key Milestones: Aryabhata (1975), Chandrayaan-1 (water on Moon), Mangalyaan (Mars 2014)."
        ]),
        ("Page 3: Space Debris & Exam Key Questions", [
            "1. Space Debris: Non-functional satellites, detached rocket stages & fragments orbiting Earth.",
            "2. Hazard: Moves at >7 km/s; even tiny paint flecks can damage active spacecraft.",
            "3. Board Q1: Why are geostationary satellites useless for polar studies? Ans: Orbit equatorial plane.",
            "4. Board Q2: What happens if satellite velocity < v_c? Ans: Falls back along curved path.",
            "5. Board Q3: Write relation between escape velocity and orbital velocity near Earth.",
            "   Ans: v_esc = sqrt(2) * v_c."
        ])
    ],
    "ch-6-animal": [
        ("Page 1: Basis of Animal Classification", [
            "1. Five Main Criteria for Classification:",
            "   a) Grades of Organization: Protoplasmic -> Cellular -> Tissue -> Organ -> Organ-system.",
            "   b) Body Symmetry: Asymmetrical (Amoeba/Sponges), Radial (Starfish), Bilateral (Humans).",
            "   c) Germ Layers: Diploblastic (2 layers: Ectoderm, Endoderm) vs Triploblastic (+Mesoderm).",
            "   d) Body Cavity (Coelom): Acoelomate (Platyhelminthes), Pseudocoelomate, Eucoelomate.",
            "   e) Body Segmentation: Metamerism seen in Annelida (Earthworm) & Arthropoda."
        ]),
        ("Page 2: 10 Major Non-Chordate Phyla", [
            "1. Porifera: Pores (ostia/osculum), collar cells (Spongilla, Sycon).",
            "2. Cnidaria: Tentacles with cnidoblasts (Hydra, Jellyfish, Corals).",
            "3. Platyhelminthes: Flatworms, acoelomate, hermaphrodite (Planaria, Tapeworm).",
            "4. Aschelminthes: Roundworms, pseudocoelomate (Ascaris, Filarial worm).",
            "5. Annelida: Segmented cylindrical body, setae/parapodia (Earthworm, Leech).",
            "6. Arthropoda: Largest phylum, jointed appendages, chitinous exoskeleton (Crab, Butterfly).",
            "7. Mollusca: Soft body, muscular foot, calcareous shell (Octopus, Snail).",
            "8. Echinodermata: Spiny skin, tube feet, marine only (Starfish, Sea urchin)."
        ]),
        ("Page 3: Chordates & Vertebrate Classes", [
            "1. Four Chordate Characters: Notochord, Dorsal hollow nerve cord, Gill slits, Post-anal tail.",
            "2. Subphyla: Urochordata (Herdmania), Cephalochordata (Amphioxus), Vertebrata.",
            "3. Six Classes of Vertebrata:",
            "   - Cyclostomata: Jawless, sucker mouth (Petromyzon).",
            "   - Pisces: Cold-blooded, gills, 2-chambered heart, fins (Rohu, Shark).",
            "   - Amphibia: Live in water & land, moist skin, 3-chambered heart (Frog, Salamander).",
            "   - Reptilia: Crawling, dry scaly skin, 3-chambered (4 in Crocodile) (Snake, Tortoise).",
            "   - Aves: Warm-blooded, feathers, hollow bones, 4-chambered heart (Pigeon, Peacock).",
            "   - Mammalia: Warm-blooded, mammary glands, hair, 4-chambered heart (Human, Bat, Whale)."
        ])
    ]
}

for ch in chapters:
    p = os.path.join(PDF_DIR, ch["pdfName"])
    make_multipage_pdf(p, ch["title"], f"{ch['category']} - N,K_Coaching_Class BY = Nasreen Miss", pages_data[ch["id"]])
    sz = os.path.getsize(p)
    ch["sizeLabel"] = f"{max(1, sz // 1024)} KB · 3 Pages PDF"

with open(os.path.join(DATA_DIR, "chapters.json"), "w", encoding="utf-8") as f:
    json.dump(chapters, f, indent=2, ensure_ascii=False)

print(f"Generated {len(chapters)} multi-page (3-page) PDFs & bilingual chapters.json successfully.")
