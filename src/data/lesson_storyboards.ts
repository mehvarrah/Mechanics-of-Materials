import { DiagramType, NativeModuleSpec } from './module_specs';

export type AnimSceneKind =
  | 'overview'
  | 'explode_load'
  | 'cut_gross'
  | 'cut_net'
  | 'shear_cut'
  | 'bearing_proj'
  | 'wedge_fbd'
  | 'curve_trace'
  | 'torsion_twist'
  | 'beam_sweep'
  | 'centroid_build'
  | 'shear_slip'
  | 'elastic_super'
  | 'mohr_build'
  | 'vessel_cut'
  | 'live_lab';

export interface LessonSlide {
  id: string;
  animScene: AnimSceneKind;
  titleFa: string;
  titleEn: string;
  narrationFa: string;
  narrationEn: string;
  calloutFa: string;
  calloutEn: string;
  eq?: string;
}

export function buildStoryboardForModule(spec: NativeModuleSpec): LessonSlide[] {
  const d: DiagramType = spec.diagram;

  // Authentic 6-slide choreographed teaching lesson for M1.1 Pin & Clevis (m01_01_s000.html)
  if (d === 'pin_clevis' || d === 'double_shear') {
    const isDouble = d === 'double_shear';
    return [
      {
        id: 'pin-1',
        animScene: 'overview',
        titleFa: 'گام ۱: شناخت اجزای اتصال پینی و مسیر انتقال نیرو',
        titleEn: 'Step 1: Pin Connection Assembly & Load Path',
        narrationFa: `در این اتصال ${isDouble ? 'دوبرشی (چنگکی)' : 'تک‌برشی'}، نیروی کششی P به میله اعمال شده و از طریق پین استوانه‌ای به قطر d به پایه چپ منتقل می‌شود. برای طراحی ایمن، باید ۴ نوع تنش مختلف را در این اتصال بررسی کنیم.`,
        narrationEn: `In this ${isDouble ? 'double-shear clevis' : 'single-shear'} joint, axial tensile force P pulls the flat bar and transfers through cylindrical pin diameter d into the fixed clevis. Safe design requires checking four distinct stress modes.`,
        calloutFa: '۴ حالت بحرانی: کشش ناخالص · کشش خالص در سوراخ · برش پین · تنش اتکایی',
        calloutEn: 'Four Checkpoints: Gross Tension · Net Section · Pin Shear · Bearing Stress',
        eq: 'σ = P / A   ,   τ = V / A_v   ,   σ_b = P / A_b',
      },
      {
        id: 'pin-2',
        animScene: 'explode_load',
        titleFa: 'گام ۲: نمای انفجاری و برهم‌کنش میله، چنگک و پین',
        titleEn: 'Step 2: Exploded View & Action-Reaction Transfer',
        narrationFa: `وقتی قطعات را از هم جدا می‌کنیم (نمای انفجاری)، می‌بینیم که کل نیروی P از میله به بدنه میانی پین وارد شده و سپس در ${isDouble ? 'دو شاخک بالا و پایین چنگک (هر کدام P/2)' : 'صفحه تکیه‌گاه'} به تعادل می‌رسد.`,
        narrationEn: `Separating the assembly shows how total load P pushes against the pin shank, which in turn distributes ${isDouble ? 'P/2 to the top clevis fork and P/2 to the bottom fork' : 'reaction P across the overlapping plate'}.`,
        calloutFa: isDouble ? 'هر بازوی چنگک دقیقاً نصف بار کل (P/2) را تحمل می‌کند.' : 'کل نیروی P از یک سطح تماس مشترک عبور می‌کند.',
        calloutEn: isDouble ? 'Each clevis arm carries V = P / 2.' : 'Full force P passes across a single interface plane.',
        eq: isDouble ? 'F_arm = P / 2' : 'F_arm = P',
      },
      {
        id: 'pin-3',
        animScene: 'cut_gross',
        titleFa: 'گام ۳: برش فرضی دور از سوراخ و تنش نرمال ناخالص (σ_gross)',
        titleEn: 'Step 3: Section Cut Away from Hole — Gross Normal Stress',
        narrationFa: 'برای یافتن تنش در بدنه اصلی میله، صفحه‌ای فرضی عمود بر محور و دور از سوراخ پین می‌زنیم. با جدا کردن بخش بریده‌شده، سطح مقطع مستطیلی کامل A_gross = b · t نمایان می‌شود و تنش کششی یکنواخت بر آن اثر می‌گذارد.',
        narrationEn: 'Pass an imaginary cutting plane perpendicular to the bar away from the hole. Exposing the internal cross-section reveals a full rectangle A_gross = b · t carrying uniform tensile stress.',
        calloutFa: 'تنش نرمال عمود بر سطح مقطع است و تمام عرض b در تحمل بار مشارکت دارد.',
        calloutEn: 'Normal stress acts perpendicular to the exposed full rectangular area b × t.',
        eq: 'A_gross = b · t   ⇒   σ_gross = P / (b · t)',
      },
      {
        id: 'pin-4',
        animScene: 'cut_net',
        titleFa: 'گام ۴: برش از مرکز سوراخ و تنش نرمال خالص (σ_net)',
        titleEn: 'Step 4: Cut Through the Pin Hole — Net Normal Stress',
        narrationFa: 'حالا صفحه برش را دقیقاً از مرکز سوراخ پین عبور می‌دهیم. سوراخ به قطر d بخشی از فلز را حذف کرده است؛ بنابراین مساحت مقاوم کوچک‌تر شده و تنها دو نوار کناری با عرض کل (b − d) باقی می‌مانند.',
        narrationEn: 'Now shift the cutting plane directly through the pin hole centerline. Removing diameter d leaves only two side ligaments totaling width (b − d), concentrating force onto a smaller net area.',
        calloutFa: 'چون A_net < A_gross است، تنش خالص σ_net همواره بزرگ‌تر از σ_gross می‌شود!',
        calloutEn: 'Because A_net < A_gross for the same load P, σ_net is always greater than σ_gross.',
        eq: 'A_net = (b - d) · t   ⇒   σ_net = P / [(b - d) · t]',
      },
      {
        id: 'pin-5',
        animScene: 'shear_cut',
        titleFa: `گام ۵: مکانیزم برش پین (${isDouble ? 'دوبرشی' : 'تک‌برشی'}) — τ_pin`,
        titleEn: `Step 5: ${isDouble ? 'Double' : 'Single'} Shear Failure Across the Pin`,
        narrationFa: `میله کشیده‌شده تلاش می‌کند بخش میانی پین را نسبت به چنگک بلغزاند و پین را از ${isDouble ? 'دو مقطع دایره‌ای هم‌زمان' : 'یک مقطع دایره‌ای'} ببرد. تنش برشی مماس بر سطح مقطع دایره‌ای πd²/4 عمل می‌کند.`,
        narrationEn: `The pulling plate tries to slice the pin across ${isDouble ? 'two circular shear planes simultaneously (top & bottom of the inner link)' : 'one circular shear plane'}. Shear stress τ acts parallel to the circular cross-section.`,
        calloutFa: isDouble ? 'برش مضاعف نیروی برشی هر مقطع را نصف می‌کند (V = P/2).' : 'تمام نیروی P از یک سطح مقطع دایره‌ای پین عبور می‌کند.',
        calloutEn: isDouble ? 'Two shear planes halve the shear stress on the pin!' : 'Single circular plane resists entire force P.',
        eq: `A_pin = πd² / 4   ⇒   τ_pin = P / (${isDouble ? 2 : 1} · A_pin)`,
      },
      {
        id: 'pin-6',
        animScene: 'bearing_proj',
        titleFa: 'گام ۶: تنش اتکایی (تماسی) بین استوانه پین و جداره سوراخ — σ_b',
        titleEn: 'Step 6: Bearing (Contact) Stress on Projected Area d × t',
        narrationFa: 'پین استوانه‌ای به دیواره داخلی سوراخ فشار می‌آورد (له‌شدگی یا Bearing). در مکانیک مصالح برای سادگی، تنش اتکایی میانگین را با تقسیم نیروی P بر مساحت تصویر مستطیلی (قطر d × ضخامت t) محاسبه می‌کنیم.',
        narrationEn: 'The cylindrical pin compresses the curved hole wall. By standard convention, average bearing stress divides load P by the flat projected rectangle (diameter d × plate thickness t).',
        calloutFa: 'مساحت اتکایی یک مستطیل تصویرشده به ابعاد d × t است، نه نیم‌استوانه!',
        calloutEn: 'Bearing area is the projected rectangle A_b = d · t, not the curved half-cylinder.',
        eq: 'A_b = d · t   ⇒   σ_b = P / (d · t)',
      },
      {
        id: 'pin-7',
        animScene: 'live_lab',
        titleFa: 'گام ۷: آزمایشگاه تعاملی و مقایسه همزمان تنش‌ها',
        titleEn: 'Step 7: Live Parametric Lab & Stress Comparison',
        narrationFa: 'اسلایدرها را تغییر دهید و ببینید چطور کاهش عرض b یا قطر پین d هر یک از ۴ تنش σ_gross، σ_net، τ_pin و σ_b را به‌صورت لحظه‌ای جابجا می‌کند.',
        narrationEn: 'Drag the interactive sliders below to observe how changing load P, plate width b, thickness t, or pin diameter d shifts all four failure stresses live.',
        calloutFa: 'حالت بحرانی‌تر را از روی نمودار مقایسه‌ای تشخیص دهید.',
        calloutEn: 'Compare all four calculated stresses live to spot the governing failure mode.',
        eq: 'σ_max ≤ σ_allow  ,  τ_max ≤ τ_allow',
      },
    ];
  }

  // Punch shear / Bolted flange / Shear key / Two-bar truss / Axial stress (Ch1)
  if (d === 'punch_shear' || d === 'bolted_flange' || d === 'axial_bar') {
    const isPunch = d === 'punch_shear';
    const isFlange = d === 'bolted_flange';
    const isKey = spec.key.includes('m01_09');
    const isTwoBar = spec.key.includes('m01_04');
    return [
      {
        id: 'ch1-1',
        animScene: 'overview',
        titleFa: isKey
          ? 'گام ۱: انتقال گشتاور شفت به توپی چرخ‌دنده از طریق خار'
          : isTwoBar
          ? 'گام ۱: سازه خرپایی دو عضوی و مسیر نیروی گره'
          : 'گام ۱: تحلیل بارگذاری و هندسه اتصال',
        titleEn: isKey
          ? 'Step 1: Torque Transfer Through Shaft, Key & Gear Hub'
          : isTwoBar
          ? 'Step 1: Two-Bar Pin Assembly & Joint Load Path'
          : 'Step 1: Loading & Structural Geometry',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: isPunch
          ? 'جداره استوانه‌ای به ارتفاع t در حال برش خوردن است.'
          : isKey
          ? 'نیروی مماسی روی جداره خار برابر F = T / r است.'
          : isTwoBar
          ? 'هر دو عضو فقط نیروی محوری (کشش یا فشار) تحمل می‌کنند.'
          : isFlange
          ? 'مجموع پیچ‌ها نیروی برشی را بین دو فلنج تقسیم می‌کنند.'
          : 'نیروی محوری در راستای محور طولی عضو اعمال می‌شود.',
        calloutEn: isPunch
          ? 'Cylindrical perimeter π·d over thickness t resists punching.'
          : isKey
          ? 'Tangential shear force transmitted by the key equals F = T / r.'
          : isTwoBar
          ? 'Pin-ended two-force members carry purely axial tension or compression.'
          : isFlange
          ? 'Bolt group shares shear force equally across n circular shanks.'
          : 'Internal axial resultant aligns perpendicular to cross-section.',
        eq: spec.theorySteps[0]?.eq,
      },
      {
        id: 'ch1-2',
        animScene: isPunch || isKey ? 'shear_cut' : 'cut_gross',
        titleFa: isKey
          ? 'گام ۲: صفحه برش افقی در میانه خار مستطیلی'
          : 'گام ۲: مقطع‌زنی و نمایش مساحت مقاوم در برابر برش/کشش',
        titleEn: isKey
          ? 'Step 2: Horizontal Shear Plane Across Rectangular Key'
          : 'Step 2: Section Cut & Exposed Resisting Area',
        narrationFa: isPunch
          ? 'با پایین آمدن سنبه پانچ، قرص دایره‌ای به بیرون رانده می‌شود و سطح استوانه‌ای جانبی با مساحت A_v = π · d · t تحت برش مستقیم قرار می‌گیرد.'
          : isKey
          ? 'گشتاور چرخ‌دنده بخش بالایی خار را نسبت به شفت می‌لغزاند و سطح مستطیلی b × L در میانه خار تحت برش مستقیم τ = F/(b·L) قرار می‌گیرد.'
          : 'با زدن برش فرضی و نمایش مساحت مقطع A، می‌بینیم که تنش میانگین نسبت نیرو به این مساحت هاشورخورده است.',
        narrationEn: isPunch
          ? 'As the cylindrical punch descends, a circular slug shears out along the cylindrical wall area A_v = π · d · t.'
          : isKey
          ? 'Gear torque tries to slide the upper half of the key past the shaft along rectangular plane b × L, creating direct shear τ = F/(b·L).'
          : 'Cutting across the member reveals the hatched resisting area A carrying uniformly distributed internal stress.',
        calloutFa: isPunch
          ? 'مساحت برش پانچ محیط سوراخ × ضخامت ورق است (نه مساحت دایره)!'
          : isKey
          ? 'سطح برشی خار همان مستطیل افقی طول L در عرض b است.'
          : 'در تبدیل یکاها دقت کنید: 1 kN = 1000 N و 1 N/mm² = 1 MPa.',
        calloutEn: isPunch
          ? 'Punch shear area is circumference × thickness (π·d·t), NOT circular face area!'
          : isKey
          ? 'Key shear plane area is key width b times key length L.'
          : 'Remember: 1 N/mm² is identically 1 MPa.',
        eq: spec.theorySteps[1]?.eq || spec.fields[0]?.formulaStr,
      },
      {
        id: 'ch1-3',
        animScene: 'live_lab',
        titleFa: 'گام ۳: شبیه‌ساز تعاملی و بررسی حساسیت ابعاد',
        titleEn: 'Step 3: Live Interactive Simulator',
        narrationFa: 'مقادیر نیرو و ابعاد هندسی را تغییر دهید تا اثر مستقیم آن‌ها را روی سطح مقطع و مقدار تنش مگاپاسکال مشاهده کنید.',
        narrationEn: 'Adjust force and dimensions interactively to inspect live changes in resisting area and average stress (MPa).',
        calloutFa: 'برای نصف کردن تنش، باید مساحت مقطع دو برابر شود.',
        calloutEn: 'Doubling the resisting area halves the resulting stress.',
        eq: spec.fields[spec.fields.length - 1]?.formulaStr,
      },
    ];
  }

  // Inclined plane (Ch1 M1.11 - M1.13)
  if (d === 'inclined_plane') {
    return [
      {
        id: 'inc-1',
        animScene: 'overview',
        titleFa: 'گام ۱: بار محوری روی مقطع عمودی پایه (θ = 0°)',
        titleEn: 'Step 1: Uncut Bar & Base Axial Stress (θ = 0°)',
        narrationFa: 'یک میله منشوری به مساحت مقطع A تنها تحت نیروی کششی محوری P قرار دارد. روی مقطع عمود بر محور (θ=0°)، فقط تنش نرمال σ₀ = P/A وجود دارد و تنش برشی صفر است.',
        narrationEn: 'A prismatic bar of cross-section A carries pure axial load P. On a transverse cut (θ = 0°), only normal stress σ₀ = P/A exists and shear is zero.',
        calloutFa: 'اما در صفحات مایل، هم تنش نرمال و هم تنش برشی هم‌زمان ظاهر می‌شوند!',
        calloutEn: 'Yet on oblique cuts inside the same bar, BOTH normal and shear stresses appear!',
        eq: 'σ₀ = P / A',
      },
      {
        id: 'inc-2',
        animScene: 'wedge_fbd',
        titleFa: 'گام ۲: برش صفحه مایل با زاویه θ و تجزیه نیروی P',
        titleEn: 'Step 2: Inclined Plane Free-Body Cut & Force Components',
        narrationFa: 'میله را با صفحه‌ای به زاویه θ می‌بریم. مساحت صفحه مایل بزرگ‌تر و برابر A_θ = A / cos(θ) است. نیروی افقی P به دو مؤلفه عمود بر صفحه N = P·cos(θ) و مماس بر صفحه V = P·sin(θ) تجزیه می‌شود.',
        narrationEn: 'Slice the bar at angle θ. The inclined plane has larger area A_θ = A/cos(θ), and horizontal load P resolves into normal force N = P·cos(θ) and shear V = -P·sin(θ).',
        calloutFa: 'هرچه θ بیشتر شود، سطح مقطع مایل بزرگ‌تر شده و مؤلفه برشی تغییر می‌کند.',
        calloutEn: 'Both internal force components and inclined surface area depend on cos(θ).',
        eq: 'A_θ = A/cos(θ)  ⇒  σ_θ = σ₀cos²(θ) , |τ_θ| = σ₀sin(θ)cos(θ)',
      },
      {
        id: 'inc-3',
        animScene: 'live_lab',
        titleFa: 'گام ۳: تغییر زاویه θ و کشف زاویه بیشینه برش (۴۵ درجه)',
        titleEn: 'Step 3: Sweep Inclination θ & Discover Maximum Shear at 45°',
        narrationFa: 'اسلایدر زاویه θ را بین ۱۰ تا ۷۵ درجه حرکت دهید. مشاهده می‌کنید که در θ = 45° تنش برشی به بیشینه مقدار خود یعنی نصف تنش محوری (σ₀/2) می‌رسد.',
        narrationEn: 'Slide angle θ across 10°–75° to see normal stress drop smoothly while shear stress reaches its exact peak σ₀/2 at θ = 45°.',
        calloutFa: 'بسیاری از مواد شکل‌پذیر تحت کشش دقیقاً در زاویه ۴۵ درجه (صفحه بیشینه برش) تسلیم می‌شوند.',
        calloutEn: 'Ductile metals often form Lüders slip bands at 45° due to this maximum shear stress.',
        eq: 'τ_max = σ₀ / 2  ,  θ = 45°',
      },
    ];
  }

  // Strain & Material Testing (Ch2 & Ch3)
  if (d === 'strain_bars' || d === 'strain_linkage' || d === 'shear_strain_plate' || d === 'tension_test' || d === 'hooke_poisson') {
    const isTension = d === 'tension_test' || d === 'hooke_poisson';
    return [
      {
        id: 'str-1',
        animScene: 'overview',
        titleFa: isTension ? 'گام ۱: نمونه استاندارد در دستگاه آزمایش کشش' : 'گام ۱: هندسه اولیه قبل از اعمال تغییرشکل',
        titleEn: isTension ? 'Step 1: Tensile Specimen Geometry' : 'Step 1: Reference Undeformed Geometry',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: isTension ? 'نسبت تنش به کرنش در ناحیه خطی برابر مدول یانگ E است.' : 'کرنش کمیتی هندسی و بدون بُعد است (mm/mm یا με).',
        calloutEn: isTension ? 'Initial linear slope defines Young’s modulus E = σ/ε.' : 'Strain measures pure geometric deformation per unit length (mm/mm).',
        eq: spec.theorySteps[0]?.eq,
      },
      {
        id: 'str-2',
        animScene: isTension ? 'curve_trace' : 'wedge_fbd',
        titleFa: isTension ? 'گام ۲: ردیابی زنده نمودار تنش-کرنش از ناحیه خطی تا شکست' : 'گام ۲: مقایسه حالت تغییرشکل‌یافته با شبح اولیه',
        titleEn: isTension ? 'Step 2: Live Tracing Along the σ–ε Curve' : 'Step 2: Deformed Overlay vs Undeformed Reference',
        narrationFa: isTension
          ? 'نقطه متحرک روی نمودار از ناحیه الاستیک خطی عبور کرده، وارد پله تسلیم و سخت‌شدگی کرنشی می‌شود و نهایتاً در گلویی‌شدن گسیخته می‌شود.'
          : 'خط‌چین خاکستری موقعیت اولیه و شکل سبز موقعیت تغییرشکل‌یافته را نشان می‌دهد. با اندازه‌گیری جابجایی زاویه‌ای یا طولی، کرنش محاسبه می‌شود.',
        narrationEn: isTension
          ? 'Watch the tracer climb the linear elastic slope, cross the yield plateau, harden to ultimate strength, and neck to fracture.'
          : 'The dashed outline records initial geometry while the teal frame animates elongation δ or angular shear distortion γ.',
        calloutFa: isTension ? 'در برگشت بار پیش از نقطه تسلیم، کرنش کاملاً به صفر برمی‌گردد.' : '۱ میکرواستریـن معادل تغییرطول یک میلیونیوم طول اولیه است (10⁻⁶).',
        calloutEn: isTension ? 'Unloading within the elastic slope recovers 100% of strain.' : '1 microstrain equals 10⁻⁶ mm/mm.',
        eq: spec.theorySteps[1]?.eq || spec.fields[0]?.formulaStr,
      },
      {
        id: 'str-3',
        animScene: 'live_lab',
        titleFa: 'گام ۳: شبیه‌ساز تعاملی قانون هوک، کرنش و ضریب پواسون',
        titleEn: 'Step 3: Live Strain & Elastic Constants Lab',
        narrationFa: 'پارامترهای تغییرمکان یا تنش و مدول E را تغییر دهید تا تغییر کرنش بر حسب میکروکرنش یا مدول برشی G را ببینید.',
        narrationEn: 'Adjust displacement, stress, E, or ν live to verify microstrain and elastic modulus relationships.',
        calloutFa: 'مدول برشی G مستقلاً قابل انتخاب نیست و از E و ν تعیین می‌شود.',
        calloutEn: 'For isotropic materials, G = E / [2(1 + ν)].',
        eq: spec.fields[spec.fields.length - 1]?.formulaStr,
      },
    ];
  }

  // Beam Diagrams & Deflection (Ch7, Ch10, Ch11)
  if (d === 'beam_diagrams' || d === 'beam_deflection' || d === 'indeterminate_beam') {
    const isVM = d === 'beam_diagrams';
    return [
      {
        id: 'bm-1',
        animScene: 'overview',
        titleFa: 'گام ۱: تکیه‌گاه‌ها، بارگذاری و عکس‌العمل‌ها (FBD)',
        titleEn: 'Step 1: Beam Supports, Loads & Reactions',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: 'همیشه ابتدا با ΣM=0 و ΣF_y=0 عکس‌العمل تکیه‌گاه‌ها را بیابید.',
        calloutEn: 'Always solve support reactions from global equilibrium first.',
        eq: 'ΣM_A = 0  ,  ΣF_y = 0',
      },
      {
        id: 'bm-2',
        animScene: isVM ? 'beam_sweep' : 'elastic_super',
        titleFa: isVM ? 'گام ۲: حرکت مقطع برش x از چپ به راست و رسم V و M' : 'گام ۲: منحنی خیز الاستیک و شرایط مرزی تکیه‌گاه',
        titleEn: isVM ? 'Step 2: Sweeping Cut x → Tracing V(x) & M(x)' : 'Step 2: Elastic Curve & Boundary Conditions',
        narrationFa: isVM
          ? 'صفحه برش عمودی از x=0 تا x=L حرکت می‌کند. در محل بار متمرکز، نمودار برش V پرش کرده و در همان نقطه که V علامت عوض می‌کند، لنگر خمشی M به اوج خود می‌رسد.'
          : 'تیر زیر بارگذاری خم می‌شود؛ در تکیه‌گاه مفصل و غلتک خیز صفر (v=0) و در تکیه‌گاه گیردار هم خیز و هم شیب صفر (v′=0) است.',
        narrationEn: isVM
          ? 'The cutting plane sweeps from left to right. Shear V jumps beneath point load P, and bending moment M peaks exactly where shear crosses zero.'
          : 'The beam curves downward under load while satisfying kinematic zero-deflection and zero-slope boundary constraints.',
        calloutFa: isVM ? 'شیب نمودار لنگر M(x) در هر نقطه برابر ارتفاع نمودار برش V(x) است!' : 'در تیر طره‌ای با غلتک (نامعین)، روش برهم‌نهی خیز کل در B را صفر می‌کند.',
        calloutEn: isVM ? 'Slope dM/dx = V(x); zero shear locates peak moment M_max!' : 'Superposition sets redundant support deflection to zero.',
        eq: spec.theorySteps[0]?.eq,
      },
      {
        id: 'bm-3',
        animScene: 'live_lab',
        titleFa: 'گام ۳: جابجایی زنده بار، طول دهانه و بررسی مقادیر بیشینه',
        titleEn: 'Step 3: Live Load Position & Deflection Lab',
        narrationFa: 'محل بار یا طول دهانه L را تغییر دهید تا جابجایی نقطه ماکزیمم لنگر و خیز میلی‌متری را ببینید.',
        narrationEn: 'Drag load P, position a, or span L interactively to watch V(x), M(x), and deflection δ update in real time.',
        calloutFa: 'خیز تیر متناسب با توان سوم طول (L³) تغییر می‌کند!',
        calloutEn: 'Point-load deflection scales dramatically with span cubed (L³).',
        eq: spec.fields[spec.fields.length - 1]?.formulaStr,
      },
    ];
  }

  // Centroids, Bending & Transverse Shear (Ch8, Ch9, Ch16)
  if (d === 'centroid_t_u' || d === 'beam_flexure' || d === 'composite_beam' || d === 'eccentric_c_clamp' || d === 'transverse_shear' || d === 'fastener_shear_flow') {
    const isShear = d === 'transverse_shear' || d === 'fastener_shear_flow';
    return [
      {
        id: 'sec-1',
        animScene: 'overview',
        titleFa: isShear ? 'گام ۱: پدیده لغزش افقی لایه‌ها هنگام خمش تیر' : 'گام ۱: مقطع عرضی و موقعیت محور خنثی',
        titleEn: isShear ? 'Step 1: Horizontal Inter-Laminar Slip Under Bending' : 'Step 1: Cross-Section Geometry & Neutral Axis',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: isShear ? 'برای جلوگیری از سر خوردن لایه‌ها روی هم، تنش برشی افقی و میخ‌ها عمل می‌کنند.' : 'تنش خمشی روی تار خنثی صفر و در دورترین الیاف بیشینه است.',
        calloutEn: isShear ? 'Horizontal shear stress (τ = VQ/It) prevents plank layers from slipping.' : 'Flexural stress vanishes at the centroidal Neutral Axis and peaks at top/bottom fibers.',
        eq: spec.theorySteps[0]?.eq,
      },
      {
        id: 'sec-2',
        animScene: isShear ? 'shear_slip' : 'centroid_build',
        titleFa: isShear ? 'گام ۲: اسکن سطح A′ و رسم توزیع سهموی تنش برشی' : 'گام ۲: تفکیک اجزا و رسم توزیع خطی تنش خمشی',
        titleEn: isShear ? 'Step 2: Sweeping Area Q & Parabolic Shear Profile' : 'Step 2: Parallel-Axis Build & Linear Bending Bowtie',
        narrationFa: isShear
          ? 'تراز برش از لبه بالا به سمت تار خنثی پایین می‌آید؛ مساحت بالای برش (A′) گشتاور اول سطح Q را می‌سازد و پروفیل سهموی τ را با بیشینه در تار خنثی رسم می‌کند.'
          : 'بال و جان به مرکز سطح خودشان تفکیک شده، فاصله d_i تا تار خنثی مشخص می‌شود و نمودار پاپیونی خطی فشار-کشش تشکیل می‌گردد.',
        narrationEn: isShear
          ? 'As the horizontal cut moves from the free top edge toward the Neutral Axis, shaded area A′ accumulates Q = A′·ȳ′, tracing the parabolic shear curve.'
          : 'Sub-areas separate with individual centroids ỹ_i, distances d_i form via Parallel-Axis Theorem, and linear compression/tension stress emerges.',
        calloutFa: isShear ? 'بیشینه خمش در لبه بیرون و بیشینه برش در تار خنثی رخ می‌دهد (برعکس هم)!' : 'در تیر مرکب، ضخامت یا عرض ماده دوم در n = E₂/E₁ ضرب می‌شود.',
        calloutEn: isShear ? 'Bending peaks at outer fibers where transverse shear τ = 0!' : 'Parallel-axis term A·d² usually dominates total section stiffness.',
        eq: spec.fields[0]?.formulaStr,
      },
      {
        id: 'sec-3',
        animScene: 'live_lab',
        titleFa: 'گام ۳: آزمایشگاه زنده ابعاد مقطع و توزیع تنش‌ها',
        titleEn: 'Step 3: Live Cross-Section & Stress Profile Lab',
        narrationFa: 'عرض بال، ارتفاع جان یا نیروی برشی/لنگر را تغییر دهید تا مقادیر لحظه‌ای I_x، σ_max و τ_max را مقایسه کنید.',
        narrationEn: 'Adjust section dimensions or loads interactively to observe real-time moment of inertia and peak stresses.',
        calloutFa: 'ممان اینرسی مستطیل متناسب با توان سوم ارتفاع (h³) است.',
        calloutEn: 'Rectangular stiffness I = bh³/12 grows with the cube of depth h.',
        eq: spec.fields[spec.fields.length - 1]?.formulaStr,
      },
    ];
  }

  // Stress Transformation, Mohr's Circle, Strain Rosette (Ch12, Ch13, Ch16 Mohr Inertia)
  if (d === 'stress_element' || d === 'mohr_circle' || d === 'strain_rosette' || d === 'inertia_mohr') {
    return [
      {
        id: 'mohr-1',
        animScene: 'overview',
        titleFa: 'گام ۱: وضعیت تنش/کرنش اولیه روی المان مکعبی و قرارداد علامت',
        titleEn: 'Step 1: Initial State & Stress Sign Convention',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: 'روی وجه +x، کشش مثبت و برش رو به بالا (+y) به عنوان τ_xy مثبت در نظر گرفته می‌شود.',
        calloutEn: 'Positive τ_xy points in +y on the +x face (creating counterclockwise torque on X).',
        eq: spec.theorySteps[0]?.eq,
      },
      {
        id: 'mohr-2',
        animScene: 'mohr_build',
        titleFa: 'گام ۲: ترسیم انیمیشنی دایره مور و چرخش هم‌زمان المان (θ و 2θ)',
        titleEn: 'Step 2: Constructing Mohr’s Circle & Sweeping Angle 2θ',
        narrationFa: 'نقاط X و Y روی محورها ثبت شده، خط قطر رسم می‌شود و دایره حول مرکز C می‌چرخد. با چرخش قطر به اندازه 2θ_p تا محور افقی، المان فیزیکی به زاویه θ_p می‌چرخد و تنش‌های اصلی σ₁ و σ₂ ظاهر می‌شوند.',
        narrationEn: 'Points X and Y fix the circle diameter centered at C. Rotating the diameter by 2θ onto the horizontal axis rotates the physical block by θ to reveal principal stresses where shear vanishes.',
        calloutFa: 'چرخش به اندازه θ روی قطعه واقعی = چرخش به اندازه 2θ در دایره مور!',
        calloutEn: 'Every physical angle θ corresponds to double angle 2θ on Mohr’s circle.',
        eq: spec.theorySteps[1]?.eq || 'σ₁,₂ = C ± R',
      },
      {
        id: 'mohr-3',
        animScene: 'live_lab',
        titleFa: 'گام ۳: کنترل زنده مؤلفه‌های تنش و مشاهده تغییر دایره مور',
        titleEn: 'Step 3: Interactive Mohr’s Circle Explorer',
        narrationFa: 'مقادیر σ_x، σ_y و τ_xy را با اسلایدرها تغییر دهید و حرکت مرکز C، شعاع R و بیشینه برش را ببینید.',
        narrationEn: 'Adjust stress or strain components live to watch Mohr’s circle center, radius, and principal values dynamically shift.',
        calloutFa: 'شعاع دایره مور R همیشه برابر بیشینه تنش برشی داخل صفحه است.',
        calloutEn: 'Circle radius R directly equals maximum in-plane shear stress.',
        eq: spec.fields[spec.fields.length - 1]?.formulaStr,
      },
    ];
  }

  // Torsion, Axial Ch5, FS Ch4, Pressure Vessel Ch14, Combined 3D Ch15
  const isSphere = d === 'pressure_vessel' && spec.key.includes('m14_01');
  const isHelical = d === 'pressure_vessel' && spec.key.includes('m14_03');
  const isPipe = d === 'torsion_shaft' && spec.key.includes('m06_04');
  const isCoaxTorsion = d === 'coaxial_torsion';
  const isGear = d === 'gear_train';
  return [
    {
      id: 'gen-1',
      animScene: 'overview',
      titleFa: isSphere
        ? 'گام ۱: مخزن کروی جدارنازک تحت فشار یکنواخت داخلی p'
        : isHelical
        ? 'گام ۱: درز جوش مارپیچی روی مخزن استوانه‌ای تحت فشار'
        : isPipe
        ? 'گام ۱: شفت لوله‌ای توخالی (r_i تا r_o) تحت گشتاور پیچشی T'
        : isGear
        ? 'گام ۱: قطار چرخ‌دنده‌ها و انتقال سرعت/گشتاور بین محورها'
        : 'گام ۱: مدل فیزیکی، نیروها و شرایط تکیه‌گاهی',
      titleEn: isSphere
        ? 'Step 1: Thin-Walled Spherical Pressure Vessel'
        : isHelical
        ? 'Step 1: Cylindrical Tank with Helical Weld Seam'
        : isPipe
        ? 'Step 1: Hollow Pipe Shaft Under Applied Torque T'
        : isGear
        ? 'Step 1: Meshing Gear Train Kinematics & Torque Ratio'
        : 'Step 1: Physical System & Applied Loading',
      narrationFa: spec.problemFa,
      narrationEn: spec.problemEn,
      calloutFa: isCoaxTorsion
        ? 'در شفت هم‌محور، زاویه پیچش مغزی و پوسته یکسان است (φ₁ = φ₂).'
        : 'ابتدا نیروهای داخلی و مساحت یا ممان اینرسی مؤثر هر بخش را تعیین کنید.',
      calloutEn: isCoaxTorsion
        ? 'In a coaxial shaft, core and sleeve twist by the exact same angle (φ₁ = φ₂).'
        : 'Start by isolating internal force/torque/pressure resultants.',
      eq: spec.theorySteps[0]?.eq,
    },
    {
      id: 'gen-2',
      animScene: d === 'torsion_shaft' || d === 'gear_train' || d === 'coaxial_torsion' ? 'torsion_twist' : d === 'pressure_vessel' || d === 'combined_3d' ? 'vessel_cut' : 'wedge_fbd',
      titleFa: isSphere
        ? 'گام ۲: برش نیم‌کره و تعادل فشار داخلی با دیواره حلقوی'
        : isHelical
        ? 'گام ۲: تبدیل تنش حلقوی و محوری روی صفحه جوش با زاویه β'
        : 'گام ۲: انیمیشن مکانیزم تغییرشکل و توزیع تنش داخلی',
      titleEn: isSphere
        ? 'Step 2: Hemisphere Free-Body Cut & Pressure Equilibrium'
        : isHelical
        ? 'Step 2: Normal & Shear Stress on Helical Weld Plane'
        : 'Step 2: Animated Deformation & Internal Stress Mechanism',
      narrationFa: spec.theorySteps[0]?.bodyFa || spec.problemFa,
      narrationEn: spec.theorySteps[0]?.bodyEn || spec.problemEn,
      calloutFa: spec.theorySteps[1]?.bodyFa || 'برهم‌نهی و تبدیل تنش پاسخ نهایی در نقطه بحرانی را می‌سازد.',
      calloutEn: spec.theorySteps[1]?.bodyEn || 'Combine component effects carefully at the critical surface point.',
      eq: spec.theorySteps[1]?.eq || spec.fields[0]?.formulaStr,
    },
    {
      id: 'gen-3',
      animScene: 'live_lab',
      titleFa: 'گام ۳: آزمایشگاه زنده پارامترها و نمودار پاسخ مهندسی',
      titleEn: 'Step 3: Live Parametric Interactive Lab & Response Plot',
      narrationFa: 'اسلایدرها را حرکت دهید تا تغییر لحظه‌ای تنش‌ها و تغییرشکل‌ها را هم روی مدل سازه و هم در نمودار پاسخ سمت راست بررسی کنید.',
      narrationEn: 'Vary parameters with the sliders below to inspect live changes on both the structural diagram and the synchronized response plot.',
      calloutFa: 'مقادیر عددی محاسبه‌شده مستقیماً با فرمول‌های استاندارد چک می‌شوند.',
      calloutEn: 'All outputs update continuously in exact engineering units.',
      eq: spec.fields[spec.fields.length - 1]?.formulaStr,
    },
  ];
}
