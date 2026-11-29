const TIERRA = {
  nombre: "La Tierra",
  materia: "Biología",
    // Qué temas cubre cada libro (para elegir solo los relevantes)
  temas: {
    "Enzyme": ["enzima", "inhibi", "cinetica", "cinética", "km", "vmax", "michaelis", "metotrexato", "penicilina", "catalisis", "catálisis", "sustrato", "activo"],
    "Oxidative_Phosphorylation": ["atp", "fosforilacion", "fosforilación", "gradiente", "protones", "electron", "electrón", "mitocondri", "respiracion", "respiración", "f0", "f1", "sintasa"],
    "Electron_Transport": ["atp", "cadena", "electron", "electrón", "mitocondri", "nad", "fad", "quimiosmos", "respiracion"],
    "TCA": ["krebs", "tca", "ciclo", "citrato", "acetyl", "acetil", "piruvato", "metabolismo", "energia", "energía"],
    "Krebs": ["krebs", "tca", "ciclo", "citrato", "acetyl", "acetil", "piruvato", "metabolismo", "energia", "energía"],
    "Glycolysis": ["glicolisis", "glicólisis", "glucosa", "azucar", "azúcar", "piruvato", "atp", "metabolismo", "energia"],
    "Fermentation": ["fermentacion", "fermentación", "lactato", "etanol", "alcohol", "anaerob", "musculo", "músculo", "levadura", "yogurt"],
    "Atkins": ["atkins", "dieta", "cetogen", "metformina", "gluconeogen", "diabetes", "carbohidrato"],
    "Photosynthesis": ["fotosintesis", "fotosíntesis", "clorofila", "planta", "luz", "tilacoide", "fotosistema", "verde", "sol"],
    "Light_Stage": ["fotosintesis", "fotosíntesis", "luz", "fotosistema", "clorofila", "tilacoide", "fotolisis"],
    "Enzymatic_Stage": ["calvin", "rubisco", "fotosintesis", "fotosíntesis", "carbono", "co2", "ciclo"],
    "Calvin": ["calvin", "rubisco", "c4", "cam", "fotorrespiracion", "carbono", "co2", "planta"],
    "CO2_uptake": ["c4", "cam", "cactus", "noche", "desierto", "fotorrespiracion", "rubisco", "maiz", "maíz"],
    "True_Respiration": ["planta", "noche", "respiracion", "respiración", "fotosintesis", "mitocondri"],
    "DNA_Structure": ["adn", "dna", "doble helice", "hélice", "watson", "crick", "franklin", "chargaff", "nucleotido", "base"],
    "Chromatin": ["cromatina", "histona", "nucleosoma", "cromosoma", "adn", "empaquet"],
    "DNA_Replication": ["replicacion", "replicación", "okazaki", "helicasa", "polimerasa", "primasa", "telomer", "rezagada", "hebra", "adn"],
    "replication_I": ["replicacion", "replicación", "okazaki", "helicasa", "polimerasa", "primasa", "telomer", "rezagada", "hebra", "adn"],
    "Repair": ["reparacion", "reparación", "mutacion", "mutación", "uv", "dimero", "dímero", "excision", "brca", "daño", "xeroderma"],
    "Holliday": ["recombinacion", "recombinación", "holliday", "crossing", "entrecruzamiento", "meiosis", "quiasma"],
    "mRNA_Processing": ["splicing", "intron", "intrón", "exon", "exón", "arn", "rna", "cap", "poli", "transcripcion", "procesamiento"],
    "Translation": ["traduccion", "traducción", "ribosoma", "arn", "rna", "codon", "codón", "proteina", "proteína", "sintesis", "aminoacido"],
    "Genetic_Code": ["codigo genetico", "código genético", "codon", "codón", "stop", "aug", "aminoacido", "traduccion"],
    "Prokaryotes": ["operon", "operón", "lac", "trp", "lactosa", "e coli", "represor", "inductor", "cap", "camp"],
    "Operon_Theory": ["operon", "operón", "lac", "trp", "lactosa", "e coli", "represor", "inductor", "riboswitch", "atenuacion"],
    "Eukaryotic_Transcriptional": ["factor de transcripcion", "zinc", "enhancer", "promotor", "nf-kb", "regulacion genica", "epigenet"],
    "Epigenetics": ["epigenet", "metilacion", "metilación", "histona", "herencia", "ambiente", "waddington"],
    "Post-transcriptional": ["crispr", "cas9", "mirna", "sirna", "interferencia", "arn", "gene drive", "edicion genica", "silenciamiento"],
    "PCR": ["pcr", "taq", "amplificar", "forense", "huella", "termociclador", "copias"],
    "Genetic_Engineering": ["clonacion", "clonación", "plasmido", "plásmido", "insulina", "recombinante", "ingenieria genetica", "transgenico", "vector"],
    "Controlling_the_Cell_Cycle": ["ciclo celular", "checkpoint", "ciclina", "cdk", "mpf", "mitosis", "fase"],
    "Meiosis": ["meiosis", "gameto", "esperm", "ovulo", "óvulo", "haploide", "sinaptonem", "crossing", "recombinacion"],
    "When_Cells_Die": ["apoptosis", "muerte celular", "caspasa", "bcl", "necrosis", "programada"],
    "Cancer": ["cancer", "cáncer", "p53", "tumor", "checkpoint", "quimioterapia", "taxol", "metastasis", "metástasis"],
    "Oncogenes": ["oncogen", "protooncogen", "ras", "egfr", "her2", "myc", "cancer", "tumor"],
    "Tumor_Suppressor": ["supresor", "p53", "brca", "rb", "cancer", "tumor", "apoptosis"],
    "DNA_Rearrangement": ["vdj", "recombinacion v", "anticuerpo", "diversidad", "rag", "hipermutacion", "linfocito"],
    "Antibody_Genes": ["anticuerpo", "vdj", "diversidad", "hipermutacion", "inmunoglobulina", "linfocito b"],
    "MHC": ["mhc", "hla", "histocompatibilidad", "antigeno", "antígeno", "presentacion", "linfocito t"],
    "T_Cell_Receptors": ["tcr", "linfocito t", "celula t", "célula t", "mhc", "cd4", "cd8", "receptor"],
    "Complement": ["complemento", "opsonizacion", "innata", "poro", "mac", "lisis"],
    "Vaccines": ["vacuna", "jenner", "inmunidad", "rebaño", "memoria", "atenuada", "mrna"],
    "Hypersensitivities": ["alergia", "hipersensibilidad", "anafilax", "ige", "histamina", "mastocito", "epipen"],
    "Autoimmune": ["autoinmune", "lupus", "graves", "hashimoto", "esclerosis", "diabetes tipo 1", "artritis"],
    "Viral_Life_Cycle": ["virus", "viral", "litico", "lítico", "lisogen", "fago", "profago", "retrovirus", "vih", "latente"],
    "Prions": ["prion", "prión", "vaca loca", "creutzfeldt", "plegamiento", "viroid", "prusiner"],
    "Antibacterial": ["antibiotico", "antibiótico", "bactericida", "bacteriostatico", "resistencia", "penicilina", "espectro"],
    "G-protein": ["gpcr", "proteina g", "proteína g", "segundo mensajero", "camp", "receptor", "señalizacion", "señalización", "adenilato"],
    "Calcium": ["calcio", "calmodulina", "viagra", "oxido nitrico", "óxido nítrico", "señalizacion", "vasodilatacion"],
    "Action_Potential": ["neurona", "potencial de accion", "sodio", "potasio", "axón", "axon", "sinapsis", "tetrodotoxina", "impulso", "nervio"],
    "Regulation_of_Translation": ["ferritina", "transferrina", "hierro", "ubiquitina", "proteasoma", "mirna", "traduccion"],
    "Gluconeogenesis": ["gluconeogen", "glucosa nueva", "ayuno", "higado", "hígado"],
    "Fatty_Acid": ["grasa", "lipido", "lípido", "beta oxidacion", "ácido graso", "acido graso", "carnitina", "cetona"],
    "Metastasis": ["metastasis", "metástasis", "diseminacion", "tumor", "cancer", "angiogenesis"],
    "Regulation_of_the_Cell_Cycle": ["ciclo celular", "checkpoint", "ciclina", "cdk", "mitosis", "fase"],
  "Derivation_of_the_MWC": ["mwc", "monod", "wyman", "changeux", "teorema binomial", "particion", "hemoglobina cooperativ"],
  "Serine_Proteases": ["serina proteasa", "quimotripsina", "tripsina", "acil-enzima", "octano", "ground state", "estado basal"],
  "How_Enzymes_Work": ["abzima", "anticuerpo catalitico", "estado de transicion", "molaridad efectiva", "intramolecular", "pauling", "organocatalisis"],
  "Enzyme_and_Protein_Regulation": ["ptm", "postraduccional", "ubiquitina", "proteasoma", "zimogeno", "tripsinogeno", "cox-1", "cox-2", "vioxx", "celecoxib", "acetilacion", "sumoilacion"],
  "Main_Chain_Conformations": ["ramachandran", "phi psi", "ángulo diedro", "enlace peptidico", "resonancia", "cis trans prolina"],
  "Secondary_Structure_and_Loops": ["hélice alfa", "alfa helice", "beta lamina", "hoja beta", "3-10", "giro beta", "beta turn", "macrodipolo", "chou-fasman", "rueda helical"],
  "Protein_Folding": ["levinthal", "anfinsen", "groel", "groes", "chaperona", "plegamiento", "molten globule", "upr", "respuesta desplegada"],
  "Protein_Stability": ["hofmeister", "desnaturalizacion", "delta cp", "calorimetria", "dsc", "estabilidad proteina", "hidrofobico termodinamica"],
  "Protein_Aggregates": ["amiloide", "alzheimer", "tau", "parkinson", "sinucleina", "huntington", "poliq", "prion estructural", "llps", "separacion de fases", "crio-em"],
  "Thermodynamic_Parameters": ["van't hoff", "van´t hoff", "extrapolacion", "delta g agua", "dos estados", "tm fusion"],
  "Intrinsically_Disordered": ["idp", "desordenada intrinsecamente", "metamorfica", "linfotactina", "snp silencioso", "garrapata"],
  "Binding_-_The_First_Step": ["kd", "constante disociacion", "locktac", "trametinib", "risdiplam", "avidina biotina", "union reversible", "fraccional saturacion"],
  "Techniques_to_Measure_Binding": ["itc", "calorimetria titulacion", "spr", "plasmon", "zeptomolar", "cueR", "irving-williams", "crowding", "hacinamiento"],
  "Oxygen-Binding_Proteins": ["hemoglobina", "mioglobina", "hill", "knf", "bohr", "bpg", "anemia falciforme", "campo cristalino", "hierro hemo"],
  "Other_Allosteric_Proteins": ["atcase", "ldh aloster", "lenacapavir", "capside vih", "trombina sodio", "recA", "monomerico aloster"],
  "Actin_Myosin": ["miosina", "actina", "sarcomero", "cross-bridge", "puente cruzado", "power stroke", "kinesina", "dineina", "aaa+", "troponina", "tropomiosina"],
  "Production_of_Acetyl-CoA": ["piruvato deshidrogenasa", "pdh", "tpP", "tiamina", "lipoamida", "brazo oscilante", "dodecaedro", "tioester"],
  "Reactions_of_the_Citric_Acid_Cycle": ["citrato sintasa", "aconitasa", "isocitrato deshidrogenasa", "succinil", "fumarasa", "malato deshidrogenasa", "glioma idh"],
  "Regulation_of_the_Citric_Acid_Cycle": ["regulacion krebs", "pdk", "fosforilacion pdh", "metabolon", "canalizacion sustrato", "dicaloroacetato"],
  "Variants_of_the_Citric_Acid_Cycle": ["glioxilato", "gaba shunt", "epilepsia", "carboxilacion reductiva", "cancer metabolismo", "prebiotico", "cianobacteria"],
  "Electron-Transfer_Reactions": ["respirasoma", "complejo i", "complejo iii", "complejo iv", "ciclo q", "rieske", "tunel cuantico complejo", "ros mitocondria", "sueño presion"],
  "ATP_Synthesis": ["atp sintasa estructura", "fof1", "boyer", "noji", "filamento actina", "binding change", "lot", "campo electrico voltios"],
  "Regulation_of_Oxidative_Phosphorylation": ["ucp1", "grasa parda", "termogenesis", "if1", "aclc", "slippage", "desacople", "señalizacion mitocondria nucleo"],
  "24.01%3A_DNA_Replication": ["superenrollamiento", "topoisomerasa", "lk tw wr", "telomerasa terapia", "hayflick", "shelterina", "t-loop", "g-quadruplex"],
  "DNA_Mutations_Damage": ["ber", "ner", "mmr", "nhej", "reparacion doble cadena", "glicosilasa", "xeroderma bioquimica"],
  "DNA_Recombination": ["rad51", "dmc1", "d-loop", "sdsa", "dhj", "spo11", "zmm", "resection 5"],
  "RNA_Processing": ["spliceosoma crioe", "transesterificacion", "cpsf", "cstf", "poliadenilacion alternativa", "snrnp u1 u2"],
  "RNA-Dependent_Synthesis": ["rdrp", "polimerasa rna viral", "retrotranscriptasa mecanismo", "dos iones magnesio", "mano cerrada", "analogos nucleosidos"],
  "Translational_Regulation": ["filtro ribosomal", "tunel salida", "ef-p", "macrolido eritromicina", "proteasoma 26s", "treonina nucleofilo", "e1 e2 e3 ubiquitina"],
  "Regulation_of_Gene_Expression_in_Eukaryotes": ["p53 mdm2", "swi snf", "iswi", "ino80", "writer reader eraser", "hat hdac", "remodelacion cromatina bioquimica"],
  "Small_G_proteins": ["ras gtpasa", "dedo arginina", "sotorasib", "daraxonrasib", "molecular glue", "pentavalente", "gap gef sos"],
  "mTOR_and_Nutrient": ["mtorc1", "mtorc2", "sestrina", "leucina sensor", "gator", "rag rheb", "rapamicina estructural", "ampk energia"],
  "Quantum_Biochemistry_-_Part_1": ["tunel protones", "kie isotopico", "energia punto cero", "schrodinger enzima", "por hidrogeno cuantico", "deuterio"],
  "Light_Magnetism_Mutations": ["coherencia cuantica", "fotosintesis 2des", "magnetorrecepcion", "criptocromo", "par radical", "entrelazamiento aves", "mutacion tunel adn"],
    "Abiotic_Origins_of_Life": ["origen vida", "protocelda", "respiradero alcalino", "mundo lipidico", "xna", "montmorillonita", "wood-ljungdahl", "fe-s hierro azufre"],
  
  // ═══ 🌍 ECOLOGÍA (Claves corregidas para matchear URLs) ═══
  "Ecology": ["ecolog", "poblacion", "comunidad", "ecosistema", "competencia", "predador", "presa", "lotka", "volterra", "nicho", "sucesion", "biogeografia", "macarthur", "wilson", "conservacion", "biodiversidad", "extincion", "invasora"],
  "Population_Ecology": ["crecimiento poblacional", "exponencial", "logistico", "capacidad de carga", "k", "r selectivo", "densidad dependiente", "tasa finita lambda"],
  "Community_Ecology": ["interspecifica", "gause", "principio exclusion", "desplazamiento caracteres", "facilitacion", "mutualismo", "parasitismo", "red trofica"],
  "Ecosystem_Ecology": ["productividad primaria", "gpp", "npp", "flujo energia", "regla 10%", "piramide energetica", "ciclo nutrientes", "biogeoquimico", "nitrificacion"],
  "Conservation_Biology": ["holoceno", "extincion masiva", "efecto alle", "cuello botella", "teoria biogeografia insular", "corredores biologicos", "fragmentacion"],
  "Climate_Change": ["calentamiento global", "retroalimentacion positiva", "albedo", "permafrost", "metano", "forzamiento radiativo", "co2 atmosferico"],
  "Human_Impacts": ["eutrofizacion", "zona muerta", "hipoxia", "biomagnificacion", "ddt", "mercurio", "acidificacion oceanica", "humedal", "manglar"],

  // ═══ 🦕 EVOLUCIÓN (Claves corregidas para matchear URLs) ═══
  "Evolutionary_Biology": ["evolucion", "darwin", "seleccion natural", "adaptacion", "fitness", "especiacion", "macroevolucion", "microevolucion", "evidencia evolutiva", "hardy", "weinberg", "deriva genetica", "kimura", "hamilton", "cladistica", "parsimonia", "filogenia", "clado", "sintesis moderna", "fisher", "haldane", "wright"],
  "Speciation": ["especiacion", "alopatria", "simpatria", "parapatrica", "aislamiento reproductivo", "refuerzo", "bateson", "dobzhansky", "mulller", "hibridacion", "poliploidia"],
  "Phyletic_Trees": ["filogenia", "clado", "cladistica", "parsimonia", "verosimilitud", "bayesiano", "monofiletico", "polifiletico", "parafiletico", "outgroup", "reloj molecular", "arnr 16s", "blast"],
  "Modern_Synthesis": ["sintesis moderna", "fisher", "haldane", "wright", "mendel", "fusion darwin mendel", "genetica poblaciones", "varianza fenotipica", "heritabilidad"],
  "Kin_Selection": ["hamilton", "seleccion parentesco", "rb mayor r'c", "altruismo reciproco", "trivers", "coeficiente parentesco", "aptitud inclusiva", "eusocialidad"],
  "Adaptation_Tradeoffs": ["trade-off", "compromiso", "costo reproduccion", "senescencia", "disposable soma", "kirkwood", "longevidad", "estrategia vital"],

  // ═══ 🩺 ANATOMÍA Y FISIOLOGÍA (Claves corregidas para matchear URLs) ═══
  "Human_Anatomy_and_Physiology": ["anatomia", "fisiologia", "tejido", "organo", "sistema", "homeostasis", "membrana celular", "bicapa lipidica", "transporte activo", "osmosis", "epitelio", "conjuntivo", "muscular", "nervioso", "colageno", "sarcomero", "actina", "miosina", "neurona", "axón", "mielina", "sinapsis", "osteón", "hidroxiapatita", "corazon", "auricula", "ventriculo", "pulmon", "alveolos", "nefrona", "glomerulo", "hipotalamo", "insulina", "glucagon", "cortisol"]
},
  
    paginas: [
    // 🔬 ENZIMAS E INHIBICIÓN
        "https://bio.libretexts.org/Bookshelves/Biochemistry/Book%3A_Biochemistry_Free_and_Easy_(Ahern_and_Rajagopal)/04%3A_Catalysis/4.11%3A_Enzyme_Inhibition", // Ahern EN: metotrexato, penicilina, inhibición suicida
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/06%3A_Enzyme_Activity/6.04%3A_Enzyme_Inhibition", // Jakubowski: inhibición completa
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/06%3A_Enzyme_Activity/6.03%3A_Kinetics_with_Enzymes", // Jakubowski: Km, Vmax
    "https://espanol.libretexts.org/Bookshelves/Biologia/Bioquimica/Libro%3A_Bioqu%C3%ADmica_Libre_y_F%C3%A1cil_(Ahern_y_Rajagopal)/04%3A_Cat%C3%A1lisis/4.11%3A_Inhibici%C3%B3n_enzim%C3%A1tica", // Ahern ES: ¡metotrexato y penicilina!

    // ⚡ ENERGÍA Y METABOLISMO
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/07%3A_UQDvDUxFShoWWbHougyHjr0tFz3E38fX8e0bnTUpya-P0mXW_Photosynthesis/7.03%3A_Oxidative_Phosphorylation", // Bergtrom: ATP sintasa, gradiente, Boyer Nobel
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/06%3A_Glycolysis_the_Krebs_Cycle_and_the_Atkins_Diet/6.06%3A_The_Krebs_TCA_Citric_acid_cycle", // Bergtrom: Krebs completo
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/06%3A_Glycolysis_the_Krebs_Cycle_and_the_Atkins_Diet/6.05%3A_The_Atkins_Diet_and_Gluconeogenesis", // Bergtrom: Atkins, metformina (la trampa #3)

    // 🌱 FOTOSÍNTESIS (incluye lo nocturno/CAM)
    "https://bio.libretexts.org/Bookshelves/Botany/Introduction_to_Botany_(Shipunov)/03%3A_Photosynthesis/3.02%3A_Light_Stage", // Shipunov: fase luminosa, fotosistemas
    "https://bio.libretexts.org/Bookshelves/Botany/Introduction_to_Botany_(Shipunov)/03%3A_Photosynthesis/3.03%3A_Enzymatic_Stage", // Shipunov: ciclo de Calvin, RuBisCO
    "https://bio.libretexts.org/Bookshelves/Botany/Introduction_to_Botany_(Shipunov)/03%3A_Photosynthesis/3.05%3A_True_Respiration", // Shipunov: plantas respiran de noche
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/20%3A_Photosynthesis_and_Carbohydrate_Synthesis_in_Plants/20.05%3A__CO2_uptake_-_C4_and_CAM_Pathways", // Jakubowski: C4 y CAM (el fallo bonus que detectamos)

    // 🧬 GENÉTICA MOLECULAR
    "https://bio.libretexts.org/Bookshelves/Genetics/Working_with_Molecular_Genetics_(Hardison)/Unit_II%3A_Replication_Maintenance_and_Alteration_of_the_Genetic_Material/5._DNA_replication_I%3A_Enzymes_and_mechanism", // Hardison: replicación, Okazaki, polimerasas

    // 🛡️ INMUNOLOGÍA
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(Boundless)/11%3A_Immunology/11.07%3A_Antibodies/11.7B%3A_Antibody_Genes_and_Diversity", // Boundless: V(D)J, hipermutación somática (la roja #19)
        // ═══ 📚 AMPLIACIÓN: 50 CAPÍTULOS NUEVOS ═══
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/06%3A_Enzyme_Activity/6.03%3A_Kinetics_with_Enzymes",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/05%3A_Enzyme_Catalysis_and_Kinetics/5.02%3A_Enzymes",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/03%3A_Bioenergetics_-_Thermodynamics_and_Enzymes",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/07%3A_UQDvDUxFShoWWbHougyHjr0tFz3E38fX8e0bnTUpya-P0mXW_Photosynthesis/7.02%3A_The_Electron_Transport_Chain_(ETC)",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/05%3A_Metabolism_I__Catabolic_Reactions/5.04%3A_Oxidative_Phosphorylation",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/05%3A_Metabolism_I__Catabolic_Reactions/5.03%3A_5.3_The_TCA_Cycle",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/06%3A_Glycolysis_the_Krebs_Cycle_and_the_Atkins_Diet/6.02%3A_Glycolysis_(from_the_Greek_glyco_(sugar)_lysis_(Separation)_or_Sugar_Breakdown",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/05%3A_Metabolism_I__Catabolic_Reactions/5.01%3A_Glycolysis",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/05%3A_Metabolism_I__Catabolic_Reactions/5.02%3A_Fermentation",
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(OpenStax)/08%3A_Microbial_Metabolism/8.04%3A_Fermentation",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/06%3A_Metabolism_II__Anabolic_Reactions/6.01%3A_Photosynthesis",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/06%3A_Metabolism_II__Anabolic_Reactions/6.02%3A_The_Calvin_Cycle",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/08%3A_DNA_Chromosomes_and_Chromatin/8.03%3A_DNA_Structure",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/08%3A_DNA_Chromosomes_and_Chromatin/8.04%3A_Genes_and_Chromatin_in_Eukaryotes",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/09%3A_Details_of_DNA_Replication_and_Repair/9.02%3A_DNA_Replication",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/09%3A_Details_of_DNA_Replication_and_Repair/9.03%3A_DNA_Repair",
    "https://bio.libretexts.org/Bookshelves/Genetics/Working_with_Molecular_Genetics_(Hardison)/Unit_II%3A_Replication_Maintenance_and_Alteration_of_the_Genetic_Material/7%3A_Mutation_and_Repair_of_DNA/7.4%3A_Repair_Mechanisms",
    "https://bio.libretexts.org/Bookshelves/Genetics/Working_with_Molecular_Genetics_(Hardison)/Unit_II%3A_Replication_Maintenance_and_Alteration_of_the_Genetic_Material/8%3A_Recombination_of_DNA/8.06%3A_Holliday_Model_for_General_Recombination_-_Single_Strand_Invasion",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/10%3A_Transcription_and_RNA_Processing/10.04%3A_Details_of_Eukaryotic_mRNA_Processing",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/11%3A_The_Genetic_Code_and_Translation/11.04%3A_Translation",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/10%3A_Translation/10.04%3A_The_Genetic_Code",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/12%3A_Regulation_of_Transcription_and_Epigenetic_Inheritance/12.02%3A_Gene_Regulation_in_Prokaryotes",
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(OpenStax)/11%3A_Mechanisms_of_Microbial_Genetics/11.07%3A_Gene_Regulation_-_Operon_Theory",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/09%3A_Gene_Regulation/9.02%3A_Eukaryotic_Transcriptional_Regulation",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/12%3A_Regulation_of_Transcription_and_Epigenetic_Inheritance/12.05%3A_Epigenetics",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/13%3A_Post_Transcriptional_Regulation_of_Gene_Expression/13.02%3A_Post-transcriptional_Control_of_Gene_Expression",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/15%3A_DNA_Technologies/15.05%3A_The_Polymerase_Chain_Reaction_(PCR)",
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(OpenStax)/12%3A_Modern_Applications_of_Microbial_Genetics/12.01%3A_Microbes_and_the_Tools_of_Genetic_Engineering",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/15%3A_Cell_Cycle/15.03%3A_Controlling_the_Cell_Cycle",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/15%3A_Cell_Cycle/15.08%3A_Meiosis",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/19%3A_Cell_Division_and_the_Cell_Cycle/19.04%3A_When_Cells_Die",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/19%3A_Cell_Division_and_the_Cell_Cycle/19.05%3A_Disruption_of_the_Cell_Cycle_Checkpoints_Can_Cause_Cancer",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/16%3A_Viruses_Cancer_and_the_Immune_System/16.04%3A_Oncogenes",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/16%3A_Viruses_Cancer_and_the_Immune_System/16.05%3A_Tumor_Suppressor_Genes",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/16%3A_Viruses_Cancer_and_the_Immune_System/16.09%3A_DNA_Rearrangement",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/16%3A_Viruses_Cancer_and_the_Immune_System/16.08%3A_The_Immune_System",
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(Boundless)/11%3A_Immunology/11.08%3A_T_Cells_and_Cellular_Immunity/11.8E%3A_T_Cell_Receptors",
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(Boundless)/11%3A_Immunology/11.02%3A_The_Innate_Immune_Response/11.2C%3A_The_Complement_System",
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(OpenStax)/19%3A_Diseases_of_the_Immune_System/19.01%3A_Hypersensitivities",
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(OpenStax)/19%3A_Diseases_of_the_Immune_System/19.02%3A_Autoimmune_Disorders",
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(OpenStax)/06%3A_Acellular_Pathogens/6.02%3A_The_Viral_Life_Cycle",
    "https://bio.libretexts.org/Bookshelves/Microbiology/Microbiology_(OpenStax)/14%3A_Antimicrobial_Drugs/14.02%3A_Antibacterial_Drugs",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/14%3A_Signal_Transduction/14.03%3A_7-TM_receptors_(G-protein-coupled)",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/14%3A_Signal_Transduction/14.05%3A_Calcium_Ion_Signaling",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/04%3A_Membranes_-_Structure_Properties_and_Function/4.04%3A_The_Action_Potential_in_Neurons",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/10%3A_Translation/10.08%3A_Regulation_of_Translation",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/06%3A_Metabolism_II__Anabolic_Reactions/6.04%3A_Gluconeogenesis",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/05%3A_Metabolism_I__Catabolic_Reactions/5.08%3A_5.8_Fatty_Acid_Breakdown",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Cells_-_Molecules_and_Mechanisms_(Wong)/16%3A_Viruses_Cancer_and_the_Immune_System/16.07%3A_Metastasis",
    "https://bio.libretexts.org/Bookshelves/Cell_and_Molecular_Biology/Basic_Cell_and_Molecular_Biology_(Bergtrom)/19%3A_Cell_Division_and_the_Cell_Cycle/19.03%3A_Regulation_of_the_Cell_Cycle",
        // ═══ 💀 NIVEL DIOS: 35 CAPÍTULOS EXTREMOS (todos verificados) ═══
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/05%3A_Protein_Function/5.9%3A__Derivation_of_the_MWC_Equation", // 1. Derivación MWC completa: teorema binomial, función de partición, relación de Wyman
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/06%3A_Enzyme_Activity/6.05B%3A_Quantitative_Analysis_of_Enzyme_Reaction_Mechanisms_-_Serine_Proteases", // 2. Serina proteasas: 10¹² aceleración desglosada kcal/mol, paper Science 2025, enzimas en octano
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/06%3A_Enzyme_Activity/6.01%3A_How_Enzymes_Work", // 3. Catálisis nivel físico-químico: abzimas, molaridad efectiva 10⁸ M, Pauling derivado
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/06%3A_Enzyme_Activity/6.06%3A_Enzyme_and_Protein_Regulation", // 4. PTMs, ubiquitina E1-E2-E3, zimógenos, COX-1/COX-2 y por qué Vioxx mató gente
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/04%3A_The_Three-Dimensional_Structure_of_Proteins/4.01%3A_Main_Chain_Conformations", // 5. Ramachandran desde proyecciones Newman, resonancia del enlace peptídico
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/04%3A_The_Three-Dimensional_Structure_of_Proteins/4.02%3A_Secondary_Structure_and_Loops", // 6. Hélices α/3₁₀/π con ángulos exactos, macrodipolo 3.5n Debye, Chou-Fasman
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/04%3A_The_Three-Dimensional_Structure_of_Proteins/4.08%3A_Protein_Folding_and_Unfolding_(Denaturation)_-_Dynamics", // 7. Paradoja de Levinthal (10²⁷ años), Anfinsen, GroEL/GroES, UPR, toxina ántrax
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/04%3A_The_Three-Dimensional_Structure_of_Proteins/4.09%3A_Protein_Stability_-_Thermodynamics", // 8. Termodinámica dura: ciclos de Hess, ΔCp positivo, serie Hofmeister, desnaturación en frío
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/04%3A_The_Three-Dimensional_Structure_of_Proteins/4.10%3A_Protein_Aggregates_-_Amyloids_Prions_and_Intracellular_Granules", // 9. Amiloides cryo-EM: Alzheimer, tau, Huntington polyQ, separación de fases LLPS
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/04%3A_The_Three-Dimensional_Structure_of_Proteins/4.12%3A_Laboratory_Determination_of_the_Thermodynamic_Parameters_for_Protein_Denaturation", // 10. Van't Hoff vs DSC, extrapolar ΔG°w, test del modelo dos estados
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/04%3A_The_Three-Dimensional_Structure_of_Proteins/4.06%3A_Intrinsically_Disordered_Proteins", // 11. IDPs, proteínas metamórficas, SNPs silenciosos que SÍ importan, saliva de garrapata
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/05%3A_Protein_Function/5.01%3A__Binding_-_The_First_Step_Toward_Protein_Function", // 12. KD desde femtomolar a covalente, LOCKTACs (trametinib, risdiplam), avidina-biotina t½ 80 días
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/05%3A_Protein_Function/5.02%3A_Techniques_to_Measure_Binding", // 13. ITC, SPR, cobre zeptomolar (10⁻²¹ M) en CueR, Irving-Williams, crowding celular
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/05%3A_Protein_Function/5.03%3A_A._Oxygen-Binding_Proteins_and_Allosterism", // 14. Hemoglobina nivel duro: teoría de campo cristalino del Fe, Hill vs MWC vs KNF, anemia falciforme molecular
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/05%3A_Protein_Function/5.03%3A_B._Other_Allosteric_Proteins", // 15. ATCase, LDH alostérica, LENACAPAVIR (droga HIV breakthrough 2024, 99.9% eficacia), trombina Na+
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/01%3A_Unit_I-_Structure_and_Catalysis/05%3A_Protein_Function/5.05%3A_Protein_Interactions_Modulated_by_Chemical_Energy-_Actin_Myosin_and_Molecular_Motors", // 16. Motores moleculares: ciclo cross-bridge, dineína AAA+ comunicación a 140 Å, polimerasas como motores de 30 pN
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/16%3A_The_Citric_Acid_Cycle/16.01%3A_Production_of_Acetyl-CoA_(Activated_Acetate)", // 17. PDH mecanismo completo: ylida de TPP, brazo oscilante lipoamida, dodecaedro de 60 subunidades
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/16%3A_The_Citric_Acid_Cycle/16.02%3A__Reactions_of_the_Citric_Acid_Cycle", // 18. Las 8 reacciones del Krebs CON MECANISMOS de flechas, gliomas IDH mutante (Science 2026)
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/16%3A_The_Citric_Acid_Cycle/16.03%3A_Regulation_of_the_Citric_Acid_Cycle", // 19. Regulación PDC por fosforilación, metabolón CS-MDH, canalización de sustratos
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/16%3A_The_Citric_Acid_Cycle/16.04%3A_Variants_of_the_Citric_Acid_Cycle", // 20. Shunt glioxilato, GABA y epilepsia, carboxilación reductiva en CÁNCER, TCA prebiótico sin enzimas
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/19%3A_Oxidative_Phosphorylation/19.01%3A_Electron-Transfer_Reactions_in_Mitochondria", // 21. Respirasoma cryo-EM, ciclo Q completo, túnel cuántico en Complejo I, ROS y la hipótesis del sueño
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/19%3A_Oxidative_Phosphorylation/19.02%3A_ATP_Synthesis", // 22. ATP sintasa BRUTAL: experimento Noji filamento actina, campo eléctrico 100 millones V/m, derivación Δp completa
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/19%3A_Oxidative_Phosphorylation/19.03%3A_Regulation_of_Oxidative_Phosphorylation", // 23. UCP1 grasa parda, IF1 sensor de pH, fuga ACLC y muerte neuronal por glutamato, señalización mito-núcleo
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/03%3A_Unit_III-_Information_Pathway/24%3A_DNA_Metabolism/24.01%3A_DNA_Replication", // 24. Superenrollamiento Lk=Tw+Wr, topoisomerasas como blancos de quimio, telomerasa y terapia génica anti-edad
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/03%3A_Unit_III-_Information_Pathway/24%3A_DNA_Metabolism/24.02%3A_DNA_Mutations_Damage_and_Repair", // 25. Mutaciones y reparación nivel posgrado: BER, NER, MMR, NHEJ, HR con todos los jugadores
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/03%3A_Unit_III-_Information_Pathway/24%3A_DNA_Metabolism/24.03%3A_DNA_Recombination", // 26. Recombinación: resección, Rad51/Dmc1, D-loop, SDSA vs dHJ, Spo11, proteínas ZMM
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/03%3A_Unit_III-_Information_Pathway/25%3A_RNA_Metabolism/25.02%3A_RNA_Processing", // 27. Spliceosoma cryo-EM complejo B/C, las 2 transesterificaciones, CPSF/CstF, poliadenilación alternativa
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/03%3A_Unit_III-_Information_Pathway/25%3A_RNA_Metabolism/25.03%3A_RNA-Dependent_Synthesis_of_RNA_and_DNA", // 28. RdRp viral: mecanismo 2 iones Mg²⁺, mano cerrada, RT del VIH, por qué los antivirales son análogos sin 3'-OH
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/03%3A_Unit_III-_Information_Pathway/26%3A_Protein_Metabolism/26.03%3A_Translational_Regulation_and_Protein_Degradation", // 29. Hipótesis filtro ribosomal, túnel de salida y macrólidos, proteasoma 26S mecanismo Thr nucleófilo
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/03%3A_Unit_III-_Information_Pathway/27%3A_Regulation_of_Gene_Expression/27.02%3A_Regulation_of_Gene_Expression_in_Eukaryotes", // 30. p53 y MDM2 a nivel de PTMs, remodeladores SWI/SNF/ISWI/INO80, código writer-reader-eraser
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/Unit_IV_-_Special_Topics/01%3A_Biosignaling_-_Capstone_Volume_I/1.05%3A_Small_G_proteins_GAPs_and_GEFs", // 31. Ras: dedo de arginina, estado de transición pentavalente, sotorasib Y daraxonrasib (molecular glue 2025)
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/Unit_IV_-_Special_Topics/01%3A_Biosignaling_-_Capstone_Volume_I/1.12%3A_mTOR_and_Nutrient_Signaling", // 32. mTORC1/2 completo: sestrina2-leucina, GATOR/Rag/Rheb, AMPK, rapamicina estructural
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/Unit_IV_-_Special_Topics/04%3A_Quantum_Biochemistry/4.01%3A_Quantum_Biochemistry_-_Part_1_-_Intro_and_Tunneling", // 33. ⚛️ BIOLOGÍA CUÁNTICA: túnel de protones en enzimas, KIE, energía punto cero, ecuación de Schrödinger aplicada
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/Unit_IV_-_Special_Topics/04%3A_Quantum_Biochemistry/4.02%3A_Light_Magnetism_Mutations_and_Signaling", // 34. ⚛️ Coherencia cuántica en fotosíntesis (2DES), magnetorrecepción de pájaros con criptocromo, entrelazamiento, mutaciones por túnel en ADN
    "https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/Unit_IV_-_Special_Topics/03%3A_Abiotic_Origins_of_Life/3.01%3A_Abiotic_Origins_of_Life", // 35. Origen abiótico de la vida: protoceldas que compiten por lípidos, gradientes pH en respiraderos alcalinos, XNAs, mundo lipídico
        // ═══ 🌍 ECOLOGÍA: NIVEL DIOS (20 CAPÍTULOS) ═══
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/05%3A_Populations_Communities_and_Ecosystems/5.02%3A_Population_Ecology",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/05%3A_Populations_Communities_and_Ecosystems/5.03%3A_Community_Ecology",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/05%3A_Populations_Communities_and_Ecosystems/5.04%3A_Ecosystem_Ecology",
    "https://bio.libretexts.org/Bookshelves/Ecology/Introduction_to_Biology_(Bowman_et_al.)/Unit_8%3A_Ecology/Chapter_27%3A_Population_Ecology/27.2%3A_Exponential_and_Logistic_Growth",
    "https://bio.libretexts.org/Bookshelves/Ecology/Introduction_to_Biology_(Bowman_et_al.)/Unit_8%3A_Ecology/Chapter_28%3A_Community_Ecology/28.1%3A_Interspecific_Competition",
    "https://bio.libretexts.org/Bookshelves/Ecology/Introduction_to_Biology_(Bowman_et_al.)/Unit_8%3A_Ecology/Chapter_28%3A_Community_Ecology/28.2%3A_Predation_Herbivory_and_Parasitism",
    "https://bio.libretexts.org/Bookshelves/Ecology/Introduction_to_Biology_(Bowman_et_al.)/Unit_8%3A_Ecology/Chapter_29%3A_Ecosystems/29.1%3A_Energy_Flow_through_Ecosystems",
    "https://bio.libretexts.org/Bookshelves/Ecology/Introduction_to_Biology_(Bowman_et_al.)/Unit_8%3A_Ecology/Chapter_29%3A_Ecosystems/29.2%3A_Biogeochemical_Cycles",
    "https://bio.libretexts.org/Bookshelves/Ecology/Introduction_to_Biology_(Bowman_et_al.)/Unit_8%3A_Ecology/Chapter_30%3A_Conservation_Biology/30.1%3A_The_Current_Biodiversity_Crisis",
    "https://bio.libretexts.org/Bookshelves/Ecology/Introduction_to_Biology_(Bowman_et_al.)/Unit_8%3A_Ecology/Chapter_30%3A_Conservation_Biology/30.2%3A_Strategies_for_Conserving_Biodiversity",
    "https://bio.libretexts.org/Bookshelves/Ecology/Introduction_to_Biology_(Bowman_et_al.)/Unit_8%3A_Ecology/Chapter_30%3A_Conservation_Biology/30.3%3A_Global_Warming_and_Climate_Change",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/06%3A_Human_Impacts_on_the_Environment/6.01%3A_Pollution",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/06%3A_Human_Impacts_on_the_Environment/6.02%3A_Resource_Depletion",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/06%3A_Human_Impacts_on_the_Environment/6.03%3A_Land_Use_Changes",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/06%3A_Human_Impacts_on_the_Environment/6.04%3A_Invasive_Species",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/06%3A_Human_Impacts_on_the_Environment/6.05%3A_Desertification",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/06%3A_Human_Impacts_on_the_Environment/6.06%3A_Deforestation",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/06%3A_Human_Impacts_on_the_Environment/6.07%3A_Ocean_Acidification",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/06%3A_Human_Impacts_on_the_Environment/6.08%3A_Freshwater_Ecosystems",
    "https://bio.libretexts.org/Bookshelves/Ecology/Environmental_Science_(Ha_and_Schleiger)/06%3A_Human_Impacts_on_the_Environment/6.09%3A_Wetlands",

    // ═══ 🦕 EVOLUCIÓN: NIVEL DIOS (21 CAPÍTULOS) ═══
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.1%3A_Introduction_to_Evolution",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.2%3A_Mechanisms_of_Evolution",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.3%3A_Hardy-Weinberg_Equilibrium",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.4%3A_Natural_Selection",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.5%3A_Genetic_Drift",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.6%3A_Gene_Flow",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.7%3A_Speciation",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.8%3A_Macroevolution",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.9%3A_Phyletic_Trees",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Concepts_in_Biology_(Boundless)/18%3A_Evolution_and_Speciation/18.10%3A_Evidence_for_Evolution",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.01%3A_Darwins_Theory_of_Evolution_by_Natural_Selection",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.02%3A_Modern_Evolutionary_Synthesis",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.03%3A_Population_Genetics",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.04%3A_Natural_Selection",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.05%3A_Genetic_Drift",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.06%3A_Gene_Flow",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.07%3A_Speciation",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.08%3A_Macroevolution",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.09%3A_Phyletic_Trees",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.10%3A_Evidence_for_Evolution",
    "https://bio.libretexts.org/Bookshelves/Evolutionary_Biology/Introduction_to_Evolutionary_Analysis_(Penner)/01%3A_Evolutionary_Theory/1.11%3A_Adaptation",

    // ═══ 🩺 ANATOMÍA Y FISIOLOGÍA HUMANA: NIVEL DIOS (21 CAPÍTULOS) ═══
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/01%3A_Introduction_to_Human_Anatomy_and_Physiology/1.1%3A_Overview_of_Human_Anatomy_and_Physiology",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/02%3A_The_Chemical_Level_of_Organization/2.1%3A_Atoms_Molecules_and_Chemical_Reactions",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/03%3A_The_Cell/3.1%3A_Structure_and_Function_of_the_Cell_Membrane",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/03%3A_The_Cell/3.2%3A_Organelles_and_their_Functions",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/04%3A_Tissues/4.1%3A_Epithelial_Tissue",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/04%3A_Tissues/4.2%3A_Connective_Tissue",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/04%3A_Tissues/4.3%3A_Muscle_Tissue",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/04%3A_Tissues/4.4%3A_Nervous_Tissue",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/05%3A_The_Integumentary_System/5.1%3A_Structure_and_Function_of_the_Integumentary_System",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/06%3A_The_Skeletal_System/6.1%3A_Structure_and_Function_of_the_Skeletal_System",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/06%3A_The_Skeletal_System/6.2%3A_The_Axial_Skeleton",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/06%3A_The_Skeletal_System/6.3%3A_The_Appendicular_Skeleton",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/07%3A_The_Muscular_System/7.1%3A_Structure_and_Function_of_the_Muscular_System",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/07%3A_The_Muscular_System/7.2%3A_Smooth_Muscle_and_Cardiac_Muscle",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/08%3A_The_Nervous_System/8.1%3A_Structure_and_Function_of_the_Nervous_System",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/09%3A_The_Endocrine_System/9.1%3A_Structure_and_Function_of_the_Endocrine_System",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/10%3A_The_Cardiovascular_System/10.1%3A_Structure_and_Function_of_the_Cardiovascular_System",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/11%3A_The_Respiratory_System/11.1%3A_Structure_and_Function_of_the_Respiratory_System",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/12%3A_The_Digestive_System/12.1%3A_Structure_and_Function_of_the_Digestive_System",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/13%3A_The_Urinary_System/13.1%3A_Structure_and_Function_of_the_Urinary_System",
    "https://bio.libretexts.org/Bookshelves/Human_Anatomy_and_Physiology/Anatomy_and_Physiology_(Boundless)/14%3A_The_Reproductive_System/14.1%3A_Structure_and_Function_of_the_Reproductive_System"

  ],
    
};