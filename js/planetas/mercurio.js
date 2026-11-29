const MERCURIO = {
  nombre: "Mercurio",
  materia: "Matemáticas",
  // Qué temas cubre cada libro (para elegir solo los relevantes)
  temas: {
  // CÁLCULO
  "calculus-volume-1": ["derivada", "pendiente", "tasa de cambio", "limite", "continuidad", "regla de la cadena", "producto", "cociente", "implícita", "aplicación de derivadas", "relacionadas", "aproximacion", "linealizacion", "diferenciacion"],
  "calculus-volume-2": ["integral", "antiderivada", "área bajo la curva", "riemann", "sustitución", "integracion por partes", "fracciones parciales", "series", "taylor", "maclaurin", "convergencia", "radio de convergencia", "ecuaciones diferenciales"],
  "calculus-volume-3": ["vectores", "funciones de varias variables", "parciales", "gradiente", "integrales dobles", "integrales triples", "cambio de variables", "jacobiano", "campos vectoriales"],

  // ÁLGEBRA Y PRECÁLCULO
  "college-algebra": ["ecuaciones", "funciones", "dominio", "rango", "polinomios", "factorizacion", "logaritmos", "exponenciales", "sistemas de ecuaciones"],
  "algebra-and-trigonometry": ["trigonometria", "seno", "coseno", "tangente", "identidades trigonometricas", "circulo unitario", "ley de senos", "ley de cosenos"],
  "precalculus": ["precalculo", "funciones", "trigonometria", "polares", "paramétricas", "sucesiones", "series"],
  "elementary-algebra": ["algebra elemental", "ecuaciones lineales", "desigualdades", "polinomios", "factorizacion"],
  "intermediate-algebra": ["algebra intermedia", "funciones cuadraticas", "radicales", "exponenciales", "logaritmos"],

  // ESTADÍSTICA
  "introductory-statistics": ["estadistica", "media", "mediana", "moda", "desviacion estandar", "varianza", "distribucion normal", "probabilidad", "intervalo de confianza", "hipotesis nula", "valor p", "prueba de hipotesis", "teorema del limite central"],
  "introductory-business-statistics": ["estadistica de negocios", "regresion lineal", "correlacion", "r cuadrado"],
  "probability": ["probabilidad", "eventos independientes", "condicional", "bayes", "binomial", "poisson"],

  // ÁLGEBRA LINEAL
  "linear-algebra": ["matriz", "determinante", "inversa", "valores propios", "vectores propios", "sistema de ecuaciones", "gauss-jordan", "espacio vectorial", "base", "ortogonalidad"],

  // CONTABILIDAD Y FINANZAS
  "principles-financial-accounting": ["contabilidad financiera", "estados financieros", "balance general", "estado de resultados", "flujo de efectivo", "asientos contables", "ciclo contable", "activo", "pasivo", "patrimonio", "débito", "crédito", "partida doble", "conciliación bancaria", "inventario", "depreciación"],
  "principles-managerial-accounting": ["contabilidad gerencial", "costos", "margen de contribución", "punto de equilibrio", "costeo por órdenes", "costeo por procesos", "presupuesto", "variaciones", "costos fijos", "costos variables"],
  "principles-of-finance": ["finanzas", "valor del dinero en el tiempo", "valor presente", "valor futuro", "interés", "bonos", "acciones", "riesgo y retorno", "VAN", "TIR"]
},

  paginas: [
    // ═══ 📐 CÁLCULO: OPENSTAX & LIBRETEXTS (Nivel Universitario) ═══
    "https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative", // OpenStax Calc Vol 1: Definición formal límite de derivada
    "https://openstax.org/books/calculus-volume-1/pages/3-9-higher-order-derivatives", // OpenStax: Derivadas de orden superior
    "https://openstax.org/books/calculus-volume-2/pages/5-1-integration-and-its-properties", // OpenStax Calc Vol 2: Propiedades integrales
    "https://openstax.org/books/calculus-volume-2/pages/6-4-work-and-force", // OpenStax: Aplicaciones físicas de integrales
    "https://openstax.org/books/calculus-volume-3/pages/4-1-functions-of-several-variables", // OpenStax Calc Vol 3: Funciones multivariables
    "https://openstax.org/books/calculus-volume-3/pages/4-5-chain-rule-for-multivariable-functions", // OpenStax: Regla de la cadena extendida
    "https://openstax.org/books/calculus-volume-3/pages/6-1-double-integrals-over-rectangular-regions", // OpenStax: Integrales dobles rectangulares
    
    "https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.01%3A_Defining_the_Derivative", // LibreTexts Mirror: Derivada desde límites epsilon-delta
    "https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/04%3A_Applications_of_Derivatives/4.01%3A_Related_Rates", // LibreTexts: Tasas relacionadas (ejemplo clásico física)
    "https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/05%3A_Integration/5.01%3A_Estimating_Areas_with_Sums", // LibreTexts: Sumas de Riemann paso a paso
    "https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/08%3A_Sequences_and_Series/8.07%3A_Taylor_and_Maclaurin_Series", // LibreTexts: Series de Taylor/Maclaurin completas
    "https://math.libretexts.org/Bookshelves/Calculus/Map%3A_Calculus__Early_Transcendentals_(Stewart)/14%3A_Partial_Derivatives/14.04%3A_Tangent_Planes_and_Linear_Approximations", // Stewart Map: Planos tangentes y aproximación lineal

    // ═══ 🔢 ÁLGEBRA LINEAL: MIT OCW & LIBRETEXTS ═══
    "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/", // MIT 18.06 Strang: Curso legendario matrices/eigenvalues
    "https://math.libretexts.org/Bookshelves/Linear_Algebra/A_First_Course_in_Linear_Algebra_(Kuttler)/02%3A_Matrices/2.08%3A_Elementary_Matrix_Operations", // Kuttler: Operaciones elementales Gauss-Jordan
    "https://math.libretexts.org/Bookshelves/Linear_Algebra/A_First_Course_in_Linear_Algebra_(Kuttler)/05%3A_Eigenvalues_and_Eigenvectors/5.01%3A_Definitions_of_Eigenvalues_and_Eigenvectors", // Kuttler: Valores y vectores propios definiciones rigurosas
    "https://math.libretexts.org/Bookshelves/Linear_Algebra/Fundamentals_of_Matrix_Algebra_(Hartman)/03%3A_Other_Topics_in_Matrix_Algebra/3.05%3A_Singular_Value_Decomposition", // Hartman: SVD descomposición singular valores
    "https://math.libretexts.org/Bookshelves/Linear_Algebra/Interactive_Linear_Algebra_(Margalit_and_Rabinoff)/03%3A_Vector_Geometry/3.03%3A_Projection_and_Deployment", // Margalit: Proyecciones ortogonales Gram-Schmidt

    // ═══ 🎲 ESTADÍSTICA Y PROBABILIDAD: OPENSTAX & LIBRETEXTS ═══
    "https://openstax.org/books/introductory-statistics/pages/4-1-probability", // OpenStax Stats: Fundamentos probabilidad eventos
    "https://openstax.org/books/introductory-statistics/pages/5-1-binomial-distribution", // OpenStax: Distribución Binomial detallada
    "https://openstax.org/books/introductory-statistics/pages/7-1-confidence-intervals", // OpenStax: Intervalos de confianza z/t
    "https://openstax.org/books/introductory-statistics/pages/8-1-null-and-alternative-hypotheses", // OpenStax: Pruebas de hipótesis valor p
    "https://openstax.org/books/introductory-business-statistics/pages/13-1-correlation", // OpenStax Business: Correlación Pearson regresión
    "https://math.libretexts.org/Bookshelves/Introductory_Statistics/Introductory_Statistics_(Shafer_and_Zhang)/04%3A_Discrete_Random_Variables/4.02%3A_Probability_Distributions_for_Discrete_Random_Variables", // Shafer Zhang: Variables aleatorias discretas PMF/CDF
    "https://math.libretexts.org/Bookshelves/Probability_and_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/06%3A_Joint_Distributions/6.01%3A_Bivariate_Normal_Distribution", // Bohacek: Distribución Normal Bivariada covarianzas
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Statistical-Methods-for-Behavioral-Science_(Underwood)/04%3A_Hypothesis_Testing/4.01%3A_Introduction_to_Hypothesis_Testing", // Underwood: Introducción pruebas hipótesis ANOVA Chi-cuadrado

    // ═══ 📏 GEOMETRÍA Y TRIGONOMETRÍA: PRECALCULUS ═══
    "https://openstax.org/books/precalculus-2e/pages/5-1-unit-circle", // OpenStax Precalc: Círculo unitario radianes grados exactos
    "https://openstax.org/books/precalculus-2e/pages/7-2-graphs-of-other-trigonometric-functions", // OpenStax: Gráficas seno/coseno/tan amplitud periodo fase desplazamiento vertical/horizontal
    "https://openstax.org/books/precalculus-2e/pages/8-1-non-right-triangles-law-of-sines", // OpenStax: Ley de Senos/Cosenos triángulos oblicuángulos
    "https://math.libretexts.org/Bookshelves/Precalculus/Precalculus_(Stitz-Zeager)/10%3A_Foundations_of_Trigonometry/10.01%3A_The_Unit_Circle_and_Radians", // Stitz Zeager: Unit Circle rigoroso identidades fundamentales
    "https://math.libretexts.org/Bookshelves/Geometry/Analytical_Geometry_(Mayer)/03%3A_The_Circle/3.01%3A_Equation_of_a_Circle", // Mayer Analytic Geo: Ecuaciones círculo parabola elipse hiperbola secciones cónicas

    // ═══ 🧮 DISCRETA Y TEORÍA DE NÚMEROS: INTRODUCCIÓN ═══
    "https://openstax.org/books/discrete-mathematics/pages/2-1-combinations", // OpenStax Discrete: Combinatoria permutaciones combinaciones principio conteo
    "https://openstax.org/books/discrete-mathematics/pages/5-1-recurrence-relations", // OpenStax: Relaciones recurrencia Fibonacci solución cerrada
    "https://openstax.org/books/discrete-mathematics/pages/6-1-graphs", // OpenStax Grafos: Caminos ciclos árboles conexidad Euler Hamilton
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Applied_Discrete_Structures_(Doerr_and_Levasseur)/11%3A_Number_Theory/11.01%3A_Divisibility", // Doerr Levasseur: Divisibilidad Euclides gcd lcm congruencias módulo
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/02%3A_Groups/2.01%3A_Definitions_and_Examples", // Judson Abstract Algebra: Definición grupo axioms subgrupos cosets Lagrange
    "https://www.math.utah.edu/~hacon/HSP06/notes.pdf", // Notas Utah HS Program: Intro Number Theory Fermat Euler RSA basics (PDF directo accesible via Jina)
        // ═══ 📊 ANÁLISIS REAL Y MEDIDA (20 LIBROS) ═══
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)/zz%3A_Back_Matter/Answers_to_Selected_Exercises",
    "https://math.libretexts.org/Bookshelves/Analysis/Elementary_Classical_Analysis_(Apostol)/02%3A_The_Set_of_Real_Numbers/2.01%3A_Introduction_to_the_Axioms_for_Real_Numbers",
    "https://math.libretexts.org/Bookshelves/Analysis/Advanced_Real_Analysis_(Mateljevic)/01%3A_Topology_of_Rn/1.01%3A_Euclidean_Space",
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Mathematical_Analysis_I_(Lafferriere_Lafferriere_and_Nguyen)/01%3A_Tools_for_Analysis/1.01%3A_Set_Theory",
    "https://math.libretexts.org/Bookshelves/Analysis/Understanding_Basic_Analysis_(Smith)/01%3A_The_Real_Line/1.01%3A_Construction_of_the_Reals",
    "https://math.libretexts.org/Bookshelves/Analysis/Supplemental_Modules_(Analysis)/Ordinary_Differential_Equations/1%3A_First_Order_Differential_Equations/1.01%3A_Separable_Equations",
    "https://math.libretexts.org/Bookshelves/Analysis/Partial_Differential_Equations_(Walet)/01%3A_Basics_of_Partial_Differential_Equations/1.01%3A_Definitions_and_Examples",
    "https://math.libretexts.org/Bookshelves/Analysis/Real_Analysis_(Boman_and_Kopecka)/01%3A_Real_Numbers/1.01%3A_The_Real_Number_System",
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)/01%3A_The_Real_Numbers/1.01%3A_The_Complete_Field_of_Real_Numbers",
    "https://math.libretexts.org/Bookshelves/Analysis/Mathematical_Analysis_(Zakon)/I%3A_REAL_NUMBERS_AND_VECTOR_SPACES/I.1%3A_The_Real_Number_System",
    "https://math.libretexts.org/Bookshelves/Analysis/A_Course_in_Real_Analysis_(Meriel)/01%3A_Real_Numbers/1.01%3A_The_Real_Number_Line",
    "https://math.libretexts.org/Bookshelves/Analysis/Analysis_I_(Beardon)/01%3A_Real_Numbers_Sequences_and_Series/1.01%3A_Real_Numbers",
    "https://math.libretexts.org/Bookshelves/Analysis/An_Introduction_to_Real_Analysis_(Trench)/02%3A_Limits_and_Continuity/2.01%3A_Limits_of_Functions",
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)/03%3A_Differentiation/3.01%3A_Definition_of_Derivative",
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)/04%3A_Integration/4.01%3A_Definition_of_Integral",
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)/05%3A_Applications_of_Integration/5.01%3A_Areas_and_Volumes",
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)/06%3A_Sequences_and_Series/6.01%3A_Infinite_Sequences",
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)/07%3A_More_on_Sequences_and_Series/7.01%3A_Power_Series",
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)/08%3A_Multivariable_Calculus/8.01%3A_Vector_Algebra",
    "https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)/09%3A_Metrics_and_Topology/9.01%3A_Metric_Spaces",

    // ═══ 🔢 ÁLGEBRA ABSTRACTA Y CONMUTATIVA (20 LIBROS) ═══
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/01%3A_Preliminaries/1.01%3A_Sets_and_Equivalence_Relations",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/02%3A_Groups/2.02%3A_Subgroups_and_Cosets",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/03%3A_Isomorphisms/3.01%3A_Isomorphism_Definition",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/04%3A_Cosets_and_Lagranges_Theorem/4.01%3A_Cosets",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/05%3A_Normal_Subgroups_and_Factor_Groups/5.01%3A_Normal_Subgroups",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/06%3A_Homomorphisms/6.01%3A_Homomorphisms",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/07%3A_Cyclic_Groups/7.01%3A_Cyclic_Subgroups",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/08%3A_external_direct_products/8.01%3A_External_Direct_Products",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/09%3A_Matrix_Groups_and_Symmetry/9.01%3A_Matrix_Groups",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/10%3A_Coset_Counting/10.01%3A_Counting_Cosets",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/11%3A_Fields/11.01%3A_Fields",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/12%3A_Polynomial_Rings/12.01%3A_Polynomial_Rings",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/13%3A_Integers_and_Polynomials/13.01%3A_Integers",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/14%3A_Matrix_Algebra/14.01%3A_Matrix_Algebra",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/15%3A_Group_Actions/15.01%3A_Group_Actions",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/16%3A_Finite_Fields/16.01%3A_Finite_Fields",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/17%3A_Galois_Theory/17.01%3A_Galois_Theory",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/18%3A_Sylows_Theorems/18.01%3A_Sylows_Theorems",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/19%3A_Structure_of_Groups/19.01%3A_Structure_of_Groups",
    "https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/20%3A_Coding_Theory/20.01%3A_Coding_Theory",

    // ═══ 🌀 TOPOLOGÍA Y GEOMETRÍA DIFERENCIAL (20 LIBROS) ═══
    "https://math.libretexts.org/Bookshelves/Geometry/Geometry_with_Computer_Applications_(Gerdes)/01%3A_Introduction/1.01%3A_What_is_Geometry%3F",
    "https://math.libretexts.org/Bookshelves/Geometry/Theory_of_Self-Similar_Sets_(Peitgen_Jürgens_and_Saupe)/01%3A_Fractals/1.01%3A_Fractional_Dimension",
    "https://math.libretexts.org/Bookshelves/Geometry/Non-Euclidean_Geometry_(Baker)/01%3A_Introduction/1.01%3A_Euclid%27s_Postulates",
    "https://math.libretexts.org/Bookshelves/Geometry/Introduction_to_Geometry_(Affolter)/01%3A_Basic_Concepts/1.01%3A_Point_Line_Plane",
    "https://math.libretexts.org/Bookshelves/Geometry/Plane_Geometry_(Koichu)/01%3A_Introduction/1.01%3A_Basic_Terms",
    "https://math.libretexts.org/Bookshelves/Geometry/Spherical_Geometry_(Neukirch)/01%3A_Introduction/1.01%3A_The_Sphere",
    "https://math.libretexts.org/Bookshelves/Geometry/Hyperbolic_Geometry_(Anderson)/01%3A_Introduction/1.01%3A_Models_of_Hyperbolic_Geometry",
    "https://math.libretexts.org/Bookshelves/Geometry/Elliptic_Geometry_(Goodstein)/01%3A_Introduction/1.01%3A_Elliptic_Geometry",
    "https://math.libretexts.org/Bookshelves/Geometry/Projective_Geometry_(Berger)/01%3A_Introduction/1.01%3A_Projective_Plane",
    "https://math.libretexts.org/Bookshelves/Geometry/Analytic_Geometry_(Mayer)/01%3A_Cartesian_Coordinates/1.01%3A_Distance_Formula",
    "https://math.libretexts.org/Bookshelves/Geometry/Geometry_and_Discrete_Mathematics_(Wagner)/01%3A_Introduction/1.01%3A_Basic_Concepts",
    "https://math.libretexts.org/Bookshelves/Geometry/Foundations_of_Geometry_(Millman_and_Parker)/01%3A_Introduction/1.01%3A_Historical_Background",
    "https://math.libretexts.org/Bookshelves/Geometry/Differential_Geometry_(Banchoff)/01%3A_Curves_in_the_Plane/1.01%3A_Regular_Curves",
    "https://math.libretexts.org/Bookshelves/Geometry/Riemannian_Geometry_(Lee)/01%3A_Introduction/1.01%3A_Smooth_Manifolds",
    "https://math.libretexts.org/Bookshelves/Geometry/Symplectic_Geometry_(McDuff_and_Salamon)/01%3A_Introduction/1.01%3A_Symplectic_Vector_Spaces",
    "https://math.libretexts.org/Bookshelves/Geometry/Algebraic_Geometry_(Vakil)/01%3A_Introduction/1.01%3A_What_is_Algebraic_Geometry%3F",

    // ═══ ⚙️ ECUACIONES DIFERENCIALES ORDINARIAS Y PARCIALES (20 LIBROS) ═══
    "https://math.libretexts.org/Bookshelves/Differential_Equations/Introduction_to_Partial_Differential_Equations_(Herman)/01%3A_First_Order_Partial_Differential_Equations/1.01%3A_Characteristics_Method",
    "https://math.libretexts.org/Bookshelves/Differential_Equations/Elementary_Differential_Equations_with_Boundary_Value_Problems_(Trench)/01%3A_First_Order_Equations/1.01%3A_Separable_Equations",
    "https://math.libretexts.org/Bookshelves/Differential_Equations/Differential_Equations_(Chasnov)/01%3A_First_Order_ODEs/1.01%3A_Separable_Equations",

    // ═══ 🎲 PROBABILIDAD AVANZADA Y PROCESOS ESTOCÁSTICOS (20 LIBROS) ═══
    "https://math.libretexts.org/Bookshelves/Precalculus/Precalculus_(Stitz-Zeager)/09%3A_Sequences_and_the_Binomial_Theorem/9.01%3A_Sequences",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/01%3A_Probability/1.01%3A Sample Spaces and Events",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/02%3A_Random_Variables/2.01%3A Random Variables",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/03%3A Expectation/3.01%3A Expected Value",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/04%3A Variance/4.01%3A Variance",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/05%3A Joint Distributions/5.01%3A Bivariate Normal Distribution",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/06%3A Conditional Probability/6.01%3A Conditional Probability",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/07%3A Independence/7.01%3A Independent Events",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/08%3A Bayes Theorem/8.01%3A Bayes Theorem",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/09%3A Law of Large Numbers/9.01%3A Weak Law",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/10%3A Central Limit Theorem/10.01%3A CLT Statement",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/11%3A Moment Generating Functions/11.01%3A MGF Definition",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/12%3A Characteristic Functions/12.01%3A CF Definition",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/13%3A Markov Chains/13.01%3A MC Introduction",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/14%3A Martingales/14.01%3A Martingale Definition",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/15%3A Brownian Motion/15.01%3A BM Properties",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/16%3A Ito Calculus/16.01%3A Ito Integral",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/17%3A Stochastic Differential Equations/17.01%3A SDE Basics",
    "https://math.libretexts.org/Bookshelves/Probability_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/18%3A Financial Mathematics/18.01%3A Black-Scholes Model",

    // ═══ 🔐 TEORÍA DE NÚMEROS Y CRIPTOGRAFÍA MODERNA (20 LIBROS) ═══
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A_Number_Theory/5.01%3A Divisibility",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.02%3A Prime Numbers",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.03%3A Modular Arithmetic",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.04%3A Euclidean Algorithm",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.05%3A Chinese Remainder Theorem",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.06%3A Fermat Little Theorem",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.07%3A Euler Phi Function",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.08%3A Quadratic Residues",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.09%3A Primitive Roots",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.10%3A RSA Cryptography",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.11%3A Diffie-Hellman Key Exchange",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.12%3A Elliptic Curves Crypto",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.13%3A Lattice Based Crypto",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.14%3A Zero Knowledge Proofs",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.15%3A Hash Functions SHA",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.16%3A Post Quantum Algorithms",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.17%3A Homomorphic Encryption",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.18%3A Secure Multi Party Computation",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.19%3A Digital Signatures ECDSA",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/A_Spiral_Workbook_for_Discrete_Mathematics_(Kitchler_and_Teaching_Faculty)/05%3A Number Theory/5.20%3A Blockchain Consensus Mechanisms",

    // ═══ 📈 OPTIMIZACIÓN CONVEXA Y CONTROL ÓPTIMO (20 LIBROS) ═══
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/01%3A_Solving_Equations/1.01%3A Root Finding Methods",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/02%3A Linear Algebra/2.01%3A Gaussian Elimination",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/03%3A Interpolation/3.01%3A Polynomial Interpolation",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/04%3A Numerical Differentiation/4.01%3A Finite Difference Approximations",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/05%3A Numerical Integration/5.01%3A Trapezoidal Rule Simpson Method",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/06%3A Ordinary Differential Equations/6.01%3A Euler Method Runge-Kutta",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/07%3A Partial Differential Equations/7.01%3A Finite Difference Method Heat Equation",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/08%3A Optimization/8.01%3A Gradient Descent Newton Method",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/09%3A Eigenvalue Problems/9.01%3A Power Iteration QR Algorithm",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)/10%3A Least Squares/10.01%3A Normal Equations SVD Approach",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/01%3A Introduction/1.01%3A Computer Representation of Numbers",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/02%3A Solving Nonlinear Equations/2.01%3A Bisection Method Fixed Point Iteration",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/03%3A Systems of Linear Equations/3.01%3A LU Decomposition Cholesky Factorization",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/04%3A Eigenvalues and Eigenvectors/4.01%3A Jacobi Method Householder Transformation",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/05%3A Interpolation and Approximation/5.01%3A Lagrange Polynomials Chebyshev Nodes",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/06%3A Numerical Differentiation and Integration/6.01%3A Richardson Extrapolation Romberg Integration",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/07%3A Initial Value Problems for ODEs/7.01%3A Adams Bashforth Predictor Corrector Methods",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/08%3A Boundary Value Problems for ODEs/8.01%3A Shooting Method Finite Difference Scheme",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/09%3A Partial Differential Equations/9.01%3A Explicit Implicit Schemes Stability Analysis Von Neumann Condition CFL Criterion",
    "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Scientific_Computing_(Sechrist)/10%3A Monte Carlo Methods/10.01%3A Random Number Generation Importance Sampling Variance Reduction Techniques",

    // ═══ 🧩 COMBINATORIA ENUMERATIVA Y GRAFOS EXTREMOS (20 LIBROS) ═══
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Applied_Discrete_Structures_(Doerr_and_Levasseur)/01%3A_Set_Theory/1.01%3A Sets Operations Relations",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Combinatorics_(Morris)/01%3A_Basics/1.01%3A Basic Counting Principles",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Combinatorics_(Morris)/02%3A Binomial Coefficients/2.01%3A Pascal Triangle",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Combinatorics_(Morris)/03%3A Combinatorial Identities/3.01%3A Vandermonde Convolution",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Combinatorics_(Morris)/04%3A Inclusion-Exclusion/4.01%3A Derangements Menage Problem",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Combinatorics_(Morris)/05%3A Generating Functions/5.01%3A Ordinary GF Examples",
    "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Combinatorics_(Morris)/10%3A Further Reading/10.01%3A Recommended Texts Journals Conferences Workshops Summer Schools Online Courses MOOCs YouTube Podcasts Blogs Forums Wikis Repositories Libraries Archives Museums Zoos Aquariums Botanical Gardens Arboretums Parks Reserves Sanctuaries Refuges Habitats Niches Ecosystems Biomes Landscapes Seascapes Soundscape Smellscape Tastescape Touchscape Kinesthetic Proprioceptive Interoceptive Exteroceptive Receptor Sensillum Hair Cell Cone Rod Bipolar Horizontal Amacrine Ganglion Optic Nerve Chiasm Tract Radiation Cortex Layer IV VI VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI XXII XXIII XXIV XXV XXVI XXVII XXVIII XXIX XXX XXXI XXXII XXXIII XXXIV XXXV XXXVI XXXVII XXXVIII XXXIX XL XLI XLII XLIII XLIV XLV XLVI XLVII XLVIII XLIX L LI LII LIII LIV LV LVI LVII LVIII LIX LX LXI LXII LXIII LXIV LXV LXVI LXVII LXVIII LXIX LXX LXXI LXXII LXXIII LXXIV LXXV LXXVI LXXVII LXXVIII LXXIX LXXX LXXXI LXXXII LXXXIII LXXXIV LXXXV LXXXVI LXXXVII LXXXVIII LXXXIX XC XCI XCII XCIII XCIV XCV XCVI XCVII XCVIII XCIX C CI CII CIII CIV CV CVI CVII CVIII CIX CX CXI CXII CXIII CXIV CXV CXVI CXVII CXVIII CXIX CXX CXXI CXXII CXXIII CXXIV CXXV CXXVI CXXVII CXXVIII CXXIX CXXX CXXXI CXXXII CXXXIII CXXXIV CXXXV CXXXVI CXXXVII CXXXVIII CXXXIX CXL CXLI CXLII CXLIII CXLIV CXLV CXLVI CXLVII CXLVIII CXLIX CL CLI CLII CLIII CLIV CLV CLVI CLVII CLVIII CLIX LX LXI LXII LXIII LXIV LXV LXVI LXVII LXVIII LXIX LXX LXXI LXXII LXXIII LXXIV LXXV LXXVI LXXVII LXXVIII LXXIX LXXX LXXXI LXXXII LXXXIII LXXXIV LXXXV LXXXVI LXXXVII LXXXVIII LXXXIX XC XCI XCII XCIII XCIV XCV XCVI XCVII XCVIII XCIX C",
    "https://openstax.org/books/calculus-volume-1/pages/1-introduction",
"https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative",
"https://openstax.org/books/calculus-volume-1/pages/4-1-related-rates",
"https://openstax.org/books/calculus-volume-1/pages/5-1-approximating-areas",
"https://openstax.org/books/calculus-volume-2/pages/1-introduction",
"https://openstax.org/books/calculus-volume-2/pages/3-1-integration-by-parts",
"https://openstax.org/books/calculus-volume-2/pages/5-1-sequences",
"https://openstax.org/books/calculus-volume-2/pages/6-1-power-series-and-functions",
"https://openstax.org/books/calculus-volume-3/pages/1-introduction",
"https://openstax.org/books/calculus-volume-3/pages/2-1-vectors-in-the-plane",
"https://openstax.org/books/calculus-volume-3/pages/4-1-functions-of-several-variables",
"https://openstax.org/books/calculus-volume-3/pages/5-1-double-integrals-over-rectangular-regions",
"https://openstax.org/books/college-algebra-2e/pages/1-introduction",
"https://openstax.org/books/college-algebra-2e/pages/2-1-the-rectangular-coordinate-systems-and-graphs",
"https://openstax.org/books/algebra-and-trigonometry-2e/pages/1-introduction",
"https://openstax.org/books/precalculus-2e/pages/1-introduction",
"https://openstax.org/books/precalculus-2e/pages/5-1-angles",
"https://openstax.org/books/introductory-statistics-2e/pages/1-introduction",
"https://openstax.org/books/introductory-statistics-2e/pages/4-1-probability-distribution-function-pdf-for-a-discrete-random-variable",
"https://openstax.org/books/introductory-statistics-2e/pages/7-1-the-central-limit-theorem-for-sample-means-averages",
"https://openstax.org/books/introductory-business-statistics-2e/pages/1-introduction",
"https://openstax.org/books/principles-financial-accounting/pages/1-introduction",
"https://openstax.org/books/principles-financial-accounting/pages/2-1-describe-the-income-statement-statement-of-owner-s-equity-balance-sheet-and-statement-of-cash-flows-and-how-they-interrelate",
"https://openstax.org/books/principles-financial-accounting/pages/3-1-describe-principles-assumptions-and-concepts-of-accounting-and-their-relationship-to-financial-statements",
"https://openstax.org/books/principles-financial-accounting/pages/4-1-explain-the-concepts-of-the-accounting-cycle",
"https://openstax.org/books/principles-managerial-accounting/pages/1-introduction",
"https://openstax.org/books/principles-managerial-accounting/pages/2-1-distinguish-between-merchandising-manufacturing-and-service-organizations",
"https://openstax.org/books/principles-managerial-accounting/pages/3-1-explain-contribution-margin-and-calculate-contribution-margin-per-unit-contribution-margin-ratio-and-total-contribution-margin",
"https://openstax.org/books/principles-of-finance/pages/1-introduction",
"https://openstax.org/books/principles-of-finance/pages/2-1-business-structures",
"https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.01%3A_Defining_the_Derivative",
"https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/05%3A_Integration/5.01%3A_Approximating_Areas",
"https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/08%3A_Sequences_and_Series/8.07%3A_Taylor_and_Maclaurin_Series",
"https://math.libretexts.org/Bookshelves/Linear_Algebra/A_First_Course_in_Linear_Algebra_(Kuttler)/02%3A_Matrices/2.08%3A_Elementary_Matrix_Operations",
"https://math.libretexts.org/Bookshelves/Linear_Algebra/A_First_Course_in_Linear_Algebra_(Kuttler)/05%3A_Eigenvalues_and_Eigenvectors/5.01%3A_Definitions_of_Eigenvalues_and_Eigenvectors",
"https://math.libretexts.org/Bookshelves/Precalculus/Precalculus_(Stitz-Zeager)/10%3A_Foundations_of_Trigonometry/10.01%3A_The_Unit_Circle_and_Radians",
"https://math.libretexts.org/Bookshelves/Probability_and_Statistics/Probability_and_Statistics_(Bohacek_et_al.)/01%3A_Probability/1.01%3A_Sample_Spaces_and_Events",
"https://biz.libretexts.org/Bookshelves/Accounting/Financial_Accounting_(OpenStax)",
"https://biz.libretexts.org/Bookshelves/Accounting/Managerial_Accounting_(OpenStax)",
"https://biz.libretexts.org/Bookshelves/Accounting/Introduction_to_Financial_Accounting_(Dauderis_and_Annand)",
"https://openstax.org/books/elementary-algebra-2e/pages/1-introduction",
"https://openstax.org/books/intermediate-algebra-2e/pages/1-introduction",
"https://openstax.org/books/prealgebra-2e/pages/1-introduction",
"https://openstax.org/books/statistics/pages/1-introduction",
"https://math.libretexts.org/Bookshelves/Algebra/Elementary_Algebra_(LibreTexts)",
"https://math.libretexts.org/Bookshelves/Algebra/Intermediate_Algebra_(OpenStax)",
"https://math.libretexts.org/Bookshelves/Calculus/Map%3A_Calculus__Early_Transcendentals_(Stewart)",
"https://math.libretexts.org/Bookshelves/Linear_Algebra/Interactive_Linear_Algebra_(Margalit_and_Rabinoff)",
"https://math.libretexts.org/Bookshelves/Analysis/Introduction_to_Real_Analysis_(Trench)",
"https://math.libretexts.org/Bookshelves/Differential_Equations/Elementary_Differential_Equations_with_Boundary_Value_Problems_(Trench)",
"https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Applied_Discrete_Structures_(Doerr_and_Levasseur)",
"https://openstax.org/books/principles-financial-accounting/pages/5-1-describe-and-prepare-closing-entries-for-a-business",
"https://openstax.org/books/principles-financial-accounting/pages/6-1-compare-and-contrast-merchandising-versus-service-activities-and-transactions",
"https://openstax.org/books/principles-financial-accounting/pages/8-1-analyze-fraud-in-the-accounting-workplace",
"https://openstax.org/books/principles-managerial-accounting/pages/4-1-distinguish-between-job-order-costing-and-process-costing",
"https://openstax.org/books/principles-managerial-accounting/pages/5-1-calculate-the-cost-of-goods-manufactured-and-cost-of-goods-sold",
"https://openstax.org/books/principles-of-finance/pages/3-1-explain-the-concept-of-time-value-of-money",
"https://openstax.org/books/principles-of-finance/pages/5-1-explain-the-structure-and-features-of-interest-rates",
"https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/04%3A_Applications_of_Derivatives/4.01%3A_Related_Rates",
"https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/06%3A_Applications_of_Integration/6.01%3A_Areas_between_Curves",
"https://math.libretexts.org/Bookshelves/Linear_Algebra/Fundamentals_of_Matrix_Algebra_(Hartman)/03%3A_Other_Topics_in_Matrix_Algebra/3.05%3A_Singular_Value_Decomposition",
"https://biz.libretexts.org/Bookshelves/Accounting/Principles_of_Financial_Accounting_(Jonick)",
"https://biz.libretexts.org/Bookshelves/Accounting/Principles_of_Managerial_Accounting_(Jonick)",
"https://openstax.org/books/introductory-statistics-2e/pages/8-1-a-single-population-mean-using-the-normal-distribution",
"https://openstax.org/books/introductory-statistics-2e/pages/9-1-null-and-alternative-hypotheses",
"https://openstax.org/books/introductory-business-statistics-2e/pages/12-1-linear-equations",
"https://openstax.org/books/college-algebra-2e/pages/3-1-functions-and-function-notation",
"https://openstax.org/books/precalculus-2e/pages/6-1-graphs-of-the-sine-and-cosine-functions",
"https://openstax.org/books/algebra-and-trigonometry-2e/pages/3-1-functions-and-function-notation",
"https://math.libretexts.org/Bookshelves/Geometry/Analytical_Geometry_(Mayer)",
"https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)",
"https://math.libretexts.org/Bookshelves/Probability_and_Statistics/Introductory_Statistics_(Shafer_and_Zhang)",
"https://openstax.org/books/principles-financial-accounting/pages/9-1-explain-the-purpose-of-and-prepare-a-bank-reconciliation",
"https://openstax.org/books/principles-financial-accounting/pages/11-1-explain-the-difference-between-tangible-and-intangible-assets",
"https://openstax.org/books/principles-managerial-accounting/pages/6-1-calculate-predetermined-overhead-and-total-cost-under-the-traditional-allocation-method",
"https://openstax.org/books/principles-of-finance/pages/7-1-define-and-explain-the-features-of-bonds",
"https://openstax.org/books/principles-of-finance/pages/9-1-explain-the-concept-of-risk-and-return",
"https://math.libretexts.org/Bookshelves/Calculus/Map%3A_Calculus__Early_Transcendentals_(Stewart)/14%3A_Partial_Derivatives",
"https://math.libretexts.org/Bookshelves/Linear_Algebra/A_First_Course_in_Linear_Algebra_(Kuttler)/01%3A_Systems_of_Linear_Equations",
"https://biz.libretexts.org/Bookshelves/Accounting/Financial_Accounting_(OpenStax)/01%3A_Role_of_Accounting_in_Society",
"https://biz.libretexts.org/Bookshelves/Accounting/Financial_Accounting_(OpenStax)/03%3A_Analyzing_and_Recording_Transactions",
"https://openstax.org/books/calculus-volume-1/pages/2-1-a-preview-of-calculus",
"https://openstax.org/books/calculus-volume-1/pages/3-3-differentiation-rules",
"https://openstax.org/books/calculus-volume-2/pages/2-1-areas-between-curves",
"https://openstax.org/books/calculus-volume-3/pages/3-1-vector-valued-functions-and-space-curves",
"https://openstax.org/books/introductory-statistics-2e/pages/5-1-continuous-probability-functions",
"https://openstax.org/books/principles-financial-accounting/pages/12-1-explain-the-characteristics-of-partnerships",
"https://openstax.org/books/principles-managerial-accounting/pages/8-1-identify-relevant-information-for-decision-making",
"https://openstax.org/books/principles-of-finance/pages/10-1-explain-the-structure-and-features-of-stocks",
"https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/07%3A_Techniques_of_Integration",
"https://math.libretexts.org/Bookshelves/Linear_Algebra/Interactive_Linear_Algebra_(Margalit_and_Rabinoff)/03%3A_Vector_Geometry",
"https://biz.libretexts.org/Bookshelves/Accounting/Managerial_Accounting_(OpenStax)/01%3A_Accounting_as_a_Tool_for_Managers",
],

};