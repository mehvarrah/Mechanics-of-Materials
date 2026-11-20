export type TopicAnimId =
  | 'ch01'
  | 'ch02'
  | 'ch03'
  | 'ch04'
  | 'ch05'
  | 'ch06'
  | 'ch07'
  | 'ch08'
  | 'ch09'
  | 'ch10'
  | 'ch11'
  | 'ch12'
  | 'ch13'
  | 'ch14'
  | 'ch15'
  | 'ch16'
  | 'rc_flow';

export const TOPIC_ANIM_META: Record<
  TopicAnimId,
  { fa: string; en: string; subFa: string; subEn: string; eq: string }
> = {
  ch01: {
    fa: 'فصل ۱: تنش نرمال، برش پین و برش مایل θ',
    en: 'Ch 1: Normal, Double-Shear Pin & Oblique Plane',
    subFa: 'برش چنگکی پین و تفکیک تنش روی صفحه مایل ۴۵°',
    subEn: 'Double-shear clevis pin & 45° oblique cut plane vectors',
    eq: 'σ = P/A · τ = V/Av · σ_θ = σ cos²θ',
  },
  ch02: {
    fa: 'فصل ۲: کرنش محوری، پواسون و کرنش برشی γ',
    en: 'Ch 2: Axial Strain, Poisson & Pure Shear γ',
    subFa: 'انقباض عرضی پواسون و اعوجاج زاویه‌ای شبکه برشی',
    subEn: 'Lateral Poisson contraction & angular shear grid distortion',
    eq: 'ε = ΔL/L · ε_lat = -ν·ε · γ_xy = Δx/L',
  },
  ch03: {
    fa: 'فصل ۳: آزمایش هم‌زمان کشش فولاد و فشار بتن',
    en: 'Ch 3: Ductile Steel vs. Brittle Concrete UTM Lab',
    subFa: 'گلویی‌شدن فولاد (۵۲۰ kN) در برابر گسیختگی برشی ۴۵° بتن (۳۰۰ kN)',
    subEn: 'Steel ductile necking (520 kN) vs concrete 45° shear crush (300 kN)',
    eq: 'σ = E·ε (Hooke) · True Stress vs Necking',
  },
  ch04: {
    fa: 'فصل ۴: ضریب اطمینان و طراحی اتصال پیچی',
    en: 'Ch 4: Factor of Safety & Bolted Splice Ramp',
    subFa: 'افزایش تدریجی بار از ناحیه ایمن به آستانه تسلیم و برش پیچ',
    subEn: 'Progressive load ramp from safe zone to bolt yield & shear limit',
    eq: 'FS = σ_fail / σ_actual ≥ 1.5',
  },
  ch05: {
    fa: 'فصل ۵: تغییرشکل محوری، کشش و فشار و کمانش',
    en: 'Ch 5: Axial Tension vs. Compression & Buckling',
    subFa: 'کشش (+ΔL) و انقباض در برابر کوتاه‌شدگی، تورم جانبی و کمانش اویلر',
    subEn: 'Tension elongation/necking vs compression bulging & Euler buckling',
    eq: 'δ = PL/(EA) · P_cr = π²EI/(KL)²',
  },
  ch06: {
    fa: 'فصل ۶: پیچش شفت دایره‌ای و کانتور برش شعاعی',
    en: 'Ch 6: Shaft Torsion, Helical Twist φ & τ(ρ)',
    subFa: 'چرخش شبکه طولی شفت و افزایش خطی تنش برشی از مرکز به سطح',
    subEn: 'Helical mesh twist angle φ & linear radial shear contour τ = Tρ/J',
    eq: 'τ = Tρ/J · φ = TL/(GJ)',
  },
  ch07: {
    fa: 'فصل ۷: دیاگرام نیروی برشی V(x) و لنگر خمشی M(x)',
    en: 'Ch 7: Beam Equilibrium, SFD & BMD',
    subFa: 'ترسیم هم‌زمان برش V(x) و ممان M(x) روی تیر طره‌ای بارگذاری‌شده',
    subEn: 'Live synchronized SFD V(x) & BMD M(x) with beam deflection & rupture',
    eq: 'dV/dx = -w · dM/dx = V',
  },
  ch08: {
    fa: 'فصل ۸: تنش خمشی خطی σ = -My/I در تیر W',
    en: 'Ch 8: Pure Bending Linear Stress Prism σ(y)',
    subFa: 'توزیع خطی تنش فشار (بالا) و کشش (پایین) پیرامون محور خنثی',
    subEn: 'Linear compression & tension stress bowtie about Neutral Axis',
    eq: 'σ = -M·y/I · Neutral Axis (σ = 0)',
  },
  ch09: {
    fa: 'فصل ۹: تنش برشی عرضی سهموی و لغزش لایه‌ها',
    en: 'Ch 9: Parabolic Transverse Shear τ & Ply Slip',
    subFa: 'توزیع سهموی τ(y) با بیشینه ۳V/2A روی محور خنثی و لغزش طولی',
    subEn: 'Parabolic τ = VQ/Ib peaking at Neutral Axis + longitudinal ply slip',
    eq: 'τ = VQ/(I·b) · τ_max = 3V/(2A)',
  },
  ch10: {
    fa: 'فصل ۱۰: انیمیشن کامل خیز، شیب و شکست ۴۵° تیر طره‌ای',
    en: 'Ch 10: Cantilever Deflection, Diagrams & 45° Rupture',
    subFa: 'کپی دقیق مهندسی: SFD → BMD → شیب → خیز → ترک ۴۵° → توزیع σ و τ',
    subEn: 'Full 5-phase sequence: SFD → BMD → Slope → δ → 45° Cracks → Section σ/τ',
    eq: 'θ_max = PL²/(2EI) · δ_max = PL³/(3EI)',
  },
  ch11: {
    fa: 'فصل ۱۱: تیر نامعین استاتیکی (تیر با تکیه‌گاه اضافی)',
    en: 'Ch 11: Indeterminate Propped Cantilever & Redundant R_B',
    subFa: 'کاهش ۶۲.۵٪ خیز با افزودن تکیه‌گاه غلتکی اضافی و نقطه عطف ممان',
    subEn: 'Redundant prop reaction R_B slashing tip deflection & shifting inflection',
    eq: 'δ_B = δ_P - δ_R = 0 ⇒ R_B = 5P/16',
  },
  ch12: {
    fa: 'فصل ۱۲: تبدیل تنش سه‌بعدی و دایره مور (چرخان θ)',
    en: "Ch 12: Rotating Stress Cube θ & Mohr's Circle",
    subFa: 'چرخش هم‌زمان المان تنش با نقطه متناظر (σ_n, τ_nt) روی دایره مور',
    subEn: 'Synchronized 3D cube rotation θ tracking principal stresses σ1, σ2',
    eq: 'σ1,2 = σ_avg ± R · τ_max = R',
  },
  ch13: {
    fa: 'فصل ۱۳: تبدیل کرنش و روزت کرنش‌سنج سه‌شاخه',
    en: 'Ch 13: 3-Arm Strain Rosette (0°/45°/90°) Transformation',
    subFa: 'تغییر طول سه بازوی کرنش‌سنج روی ورق تحت کرنش صفحه‌ای',
    subEn: 'Live axial extensions along 0°, 45°, 90° rosette gages on deforming plate',
    eq: 'γ_xy = 2ε_45 - (ε_0 + ε_90)',
  },
  ch14: {
    fa: 'فصل ۱۴: مخزن تحت فشار جدارنازک (تنش محیطی و طولی)',
    en: 'Ch 14: Thin-Walled Pressure Vessel (σ_hoop = 2·σ_axial)',
    subFa: 'انبساط پوسته استوانه تحت فشار p و مقایسه بردارهای σ_h و σ_a',
    subEn: 'Expanding pressurized shell revealing Hoop σ_h = pr/t vs Axial σ_a = pr/2t',
    eq: 'σ_hoop = p·r/t · σ_axial = p·r/(2t)',
  },
  ch15: {
    fa: 'فصل ۱۵: بارگذاری مرکب سه‌بعدی (محوری + خمش + پیچش)',
    en: 'Ch 15: Combined Loading (P + M + T) Critical Points',
    subFa: 'جمع آثار تنش‌ها روی شفت و تمرکز حرارتی FEM در نقاط بحرانی A و B',
    subEn: 'Superposed P + M + T thermal hotspot mapping at critical outer fibers',
    eq: 'σ = P/A ± M·c/I · τ = T·c/J',
  },
  ch16: {
    fa: 'فصل ۱۶: مرکز سطح و قضیه محورهای موازی ممان اینرسی',
    en: 'Ch 16: Parallel-Axis Theorem & Composite Sections',
    subFa: 'فاصله‌گرفتن بال‌های مقطع W/T از محور خنثی و رشد سریع جمله Ad²',
    subEn: 'Separating flange sub-areas by distance d to amplify I = I_bar + A·d²',
    eq: 'I_x = Σ(I_bar + A·d²)',
  },
  rc_flow: {
    fa: 'فوق‌برنامه: جریان انتقال نیرو در قاب بتنی مسلح و پی',
    en: 'Bonus: RC Frame & Rebar Structural Load Transfer',
    subFa: 'تحمل فشار توسط بتن بالایی، کشش آرماتور پایینی و انتقال به خاک',
    subEn: 'Top concrete compression, glowing bottom steel rebar tension & footing soil flow',
    eq: 'Load → Compression Top + Rebar Tension → Soil',
  },
};
