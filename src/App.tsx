import { useState } from 'react'
import { ArrowRight, Atom, BookOpen, Bot, Box, BrainCircuit, CheckCircle2, Cpu, Globe2, Lightbulb, Menu, Radio, Rocket, School, Sparkles, Wrench, X } from 'lucide-react'

type Language = 'en' | 'am' | 'om'
const copy = {
  en: { nav1: 'Learning paths', nav2: 'STEM kits', nav3: 'For schools', login: 'Student sign in', start: 'Start exploring', eyebrow: 'MADE FOR CURIOUS MINDS IN ETHIOPIA', title: 'Big ideas start with', accent: 'little experiments.', intro: 'A joyful place for young makers to learn science, build technology and turn their ideas into real things.', elementary: 'Elementary school', secondary: 'Secondary school', explore: 'Explore learning', kits: 'Discover STEM kits', section: 'Learning that moves from curiosity to creation', sectionText: 'Age-appropriate pathways connect practical kits with guided lessons, creative challenges and real-world projects.', path1: 'Discover how the world works', path1d: 'Play, experiment and build confidence with visual activities, simple machines and beginner-friendly block coding.', path2: 'Create technology that matters', path2d: 'Explore electronics, robotics, sensors and programming through projects that solve meaningful problems.', how: 'A hands-on journey', howd: 'Learn a concept, try it with a kit, then share what you created.', step1: 'Learn', step1d: 'Short, visual lessons make new ideas easy to understand.', step2: 'Build', step2d: 'Use locally made kits to experiment and make things work.', step3: 'Share', step3d: 'Show your project, reflect and keep improving.', schools: 'Bring practical STEM learning to your school', schoolsd: 'A learning partner for teachers and schools, with guided activities and classroom-ready projects.', contact: 'Talk to STEMay', footer: 'Building Ethiopia’s next generation of curious creators.' },
  am: { nav1: 'የትምህርት መንገዶች', nav2: 'የSTEM ኪቶች', nav3: 'ለትምህርት ቤቶች', login: 'የተማሪ መግቢያ', start: 'መጀመሪያ ይመልከቱ', eyebrow: 'ለኢትዮጵያ ጉጉት ላላቸው ልጆች', title: 'ታላላቅ ሀሳቦች ይጀምራሉ በ', accent: 'ትንንሽ ሙከራዎች።', intro: 'ሳይንስን ለመማር፣ ቴክኖሎጂን ለመገንባት እና ሀሳቦችን ወደ ተግባር ለመቀየር የተዘጋጀ የተማሪዎች መድረክ።', elementary: 'የአንደኛ ደረጃ', secondary: 'የሁለተኛ ደረጃ', explore: 'የትምህርት መንገዶችን ይመልከቱ', kits: 'የSTEM ኪቶችን ይመልከቱ', section: 'ከጉጉት ወደ ፈጠራ የሚወስድ ትምህርት', sectionText: 'ለእድሜ የሚስማሙ ትምህርቶች ተግባራዊ ኪቶችን፣ መመሪያዎችን እና ፕሮጀክቶችን ያገናኛሉ።', path1: 'ዓለም እንዴት እንደምትሰራ ይወቁ', path1d: 'በጨዋታ፣ በሙከራ፣ በቀላል ማሽኖች እና በብሎክ ኮዲንግ ይማሩ።', path2: 'ጠቃሚ ቴክኖሎጂ ይፍጠሩ', path2d: 'ኤሌክትሮኒክስ፣ ሮቦቲክስ፣ ሴንሰሮች እና ፕሮግራሚንግን በፕሮጀክቶች ይማሩ።', how: 'በተግባር የሚመራ ጉዞ', howd: 'ጽንሰ ሀሳብ ይማሩ፣ በኪት ይሞክሩ፣ የፈጠሩትን ያጋሩ።', step1: 'ይማሩ', step1d: 'አጭር እና ምስላዊ ትምህርቶች።', step2: 'ይገንቡ', step2d: 'በአካባቢው የተሰሩ ኪቶችን በመጠቀም ይሞክሩ።', step3: 'ያጋሩ', step3d: 'ፕሮጀክትዎን ያሳዩ እና ያሻሽሉ።', schools: 'ተግባራዊ STEM ትምህርትን ወደ ትምህርት ቤትዎ ያምጡ', schoolsd: 'ለመምህራንና ለትምህርት ቤቶች የተዘጋጁ ተግባራትና ፕሮጀክቶች።', contact: 'STEMayን ያነጋግሩ', footer: 'የኢትዮጵያን ቀጣይ የፈጠራ ትውልድ እንገንባ።' },
  om: { nav1: 'Daandiiwwan barnootaa', nav2: 'Meeshaalee STEM', nav3: 'Mana barumsaa', login: 'Seensa barataa', start: 'Barachuu jalqabi', eyebrow: 'IJOOLEE ITOOPHIYAATIIF KAN QOPHAA’E', title: 'Yaadawwan gurguddoon kan jalqaban', accent: 'yaaliiwwan xixiqqoodhaan.', intro: 'Barattoonni saayinsii akka baratan, teeknooloojii akka ijaaran, yaada isaanii gara hojii qabatamaatti akka jijjiiran kan gargaaru.', elementary: 'Sadarkaa jalqabaa', secondary: 'Sadarkaa lammaffaa', explore: 'Daandii barnootaa ilaali', kits: 'Meeshaalee STEM ilaali', section: 'Barnoota fedhii irraa gara kalaqaatti geessu', sectionText: 'Barnoonni umuriidhaan madaqfame meeshaalee hojii, qajeelfamoota fi pirojektoota waliin walitti hidha.', path1: 'Addunyaan akkamitti akka hojjettu hubadhu', path1d: 'Taphadhu, yaali, maashinoota salphaa fi koodii block jalqabi.', path2: 'Teeknooloojii faayidaa qabu uumi', path2d: 'Elektirooniksii, roobootiksii, sensaroota fi sagantaa pirojektootaan baradhu.', how: 'Imala hojii irratti hundaa’e', howd: 'Yaada baradhu, meeshaadhaan yaali, waan uumte qoodi.', step1: 'Baradhu', step1d: 'Barnoota gabaabaa fi suuraawwan salphaa.', step2: 'Ijaari', step2d: 'Meeshaalee biyya keessatti oomishaman fayyadami.', step3: 'Qoodi', step3d: 'Pirojektii kee agarsiisi, fooyyessi.', schools: 'Barnoota STEM mana barumsaa keessanitti fidaa', schoolsd: 'Barsiisotaa fi manneen barnootaatiif hojiiwwan qophaa’an.', contact: 'STEMay qunnami', footer: 'Dhaloota kalaqaa Itoophiyaa ijaaruu.' }
}

const kitContent = {
  en: {
    title: 'Explore our STEM kits', intro: 'Practical, locally relevant kits that turn lessons into things students can build, test and improve.', label: 'HANDS-ON LEARNING KITS', enquire: 'Ask about this kit',
    items: [
      ['Little Inventors Kit','AGES 6–9','A playful first kit for exploring shapes, motion, building and simple science experiments.','Creative building'],
      ['Science Explorer Kit','AGES 8–12','Explore electricity, magnets, forces and the natural world through guided experiments.','Science experiments'],
      ['Beginner Robotics Kit','AGES 10–14','Build simple moving robots and learn about motors, sensors and basic block coding.','Robotics'],
      ['Electronics & Arduino Kit','AGES 13–18','Learn circuits, components and microcontroller programming through practical projects.','Electronics'],
      ['Smart IoT Builder Kit','AGES 15–18','Connect sensors and devices to create smart monitoring and automation prototypes.','IoT & automation']
    ]
  },
  am: {
    title: 'የSTEM ኪቶቻችንን ይመልከቱ', intro: 'ተማሪዎች በእጃቸው እንዲገነቡ፣ እንዲፈትሹ እና እንዲያሻሽሉ የሚያግዙ ተግባራዊ ኪቶች።', label: 'በተግባር የመማሪያ ኪቶች', enquire: 'ስለዚህ ኪት ይጠይቁ',
    items: [
      ['የትንንሽ ፈጣሪዎች ኪት','ዕድሜ 6–9','ቅርጾችን፣ እንቅስቃሴን፣ ግንባታን እና ቀላል የሳይንስ ሙከራዎችን ያስተዋውቃል።','ፈጠራ ግንባታ'],
      ['የሳይንስ አሳሽ ኪት','ዕድሜ 8–12','ኤሌክትሪክን፣ ማግኔትን፣ ኃይልን እና ተፈጥሮን በሙከራ ያጠኑ።','የሳይንስ ሙከራ'],
      ['የጀማሪ ሮቦቲክስ ኪት','ዕድሜ 10–14','ቀላል የሚንቀሳቀሱ ሮቦቶችን ይገንቡ፤ ሞተሮችን፣ ሴንሰሮችን እና ብሎክ ኮዲንግን ይማሩ።','ሮቦቲክስ'],
      ['ኤሌክትሮኒክስ እና Arduino ኪት','ዕድሜ 13–18','ሰርኪዩቶችን፣ ክፍሎችን እና ማይክሮኮንትሮለር ፕሮግራሚንግን ይማሩ።','ኤሌክትሮኒክስ'],
      ['Smart IoT ገንቢ ኪት','ዕድሜ 15–18','ሴንሰሮችንና መሳሪያዎችን በማገናኘት የክትትልና የአውቶሜሽን ፕሮቶታይፖችን ይፍጠሩ።','IoT እና አውቶሜሽን']
    ]
  },
  om: {
    title: 'Meeshaalee STEM keenya ilaalaa', intro: 'Meeshaalee hojii qabatamaa barnoota gara waan barattoonni ijaaruu, qorachuu fi fooyyessuu danda’aniitti jijjiiran.', label: 'MEESHAALEE BARNOOTA HOJII', enquire: 'Waa’ee meeshaa kanaa gaafadhu',
    items: [
      ['Meeshaa Kalaqtoota Xixiqqoo','UMURII 6–9','Bocawwan, sochii, ijaarsa fi yaalii saayinsii salphaa akka qoratan gargaara.','Ijaarsa kalaqaa'],
      ['Meeshaa Saayinsii Qorataa','UMURII 8–12','Elektirikii, maagneetii, humna fi uumama yaaliidhaan qoradhu.','Yaalii saayinsii'],
      ['Meeshaa Roobootiksii Jalqabaa','UMURII 10–14','Roobootota socho’an salphaa ijaari; mootora, sensaroota fi block coding baradhu.','Roobootiksii'],
      ['Meeshaa Elektirooniksii fi Arduino','UMURII 13–18','Sarkiyuutii, qaamolee fi sagantaa microcontroller pirojektootaan baradhu.','Elektirooniksii'],
      ['Meeshaa Smart IoT','UMURII 15–18','Sensarootaa fi meeshaalee walqabsiisuun hordoffii fi automation uumadhu.','IoT fi automation']
    ]
  }
}

function App() {
  const [lang, setLang] = useState<Language>('en')
  const [menuOpen, setMenuOpen] = useState(false)
  const t = copy[lang]
  return <div className="app">
    <header className="nav wrap">
      <a className="brand" href="#"><span className="brand-mark"><Sparkles size={21}/></span><span>STEM<span className="brand-y">ay</span><small>BUILD · EXPLORE · INVENT</small></span></a>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}><a href="#paths">{t.nav1}</a><a href="#kits">{t.nav2}</a><a href="#schools">{t.nav3}</a><button className="login">{t.login}</button></nav>
      <label className="language"><Globe2 size={16}/><select value={lang} onChange={e => setLang(e.target.value as Language)} aria-label="Choose language"><option value="en">English</option><option value="am">አማርኛ</option><option value="om">Afaan Oromoo</option></select></label>
    </header>
    <main>
      <section className="hero wrap">
        <div className="hero-copy"><div className="eyebrow"><span/> {t.eyebrow}</div><h1>{t.title} <em>{t.accent}</em></h1><p>{t.intro}</p><div className="hero-actions"><a className="btn primary" href="#paths">{t.start} <ArrowRight size={18}/></a><a className="btn secondary" href="#kits">{t.kits}</a></div><div className="trust"><span><CheckCircle2/> Hands-on discovery</span><span><CheckCircle2/> Offline-friendly learning</span></div></div>
        <div className="hero-art"><div className="art-glow"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="floating-card card-top"><BrainCircuit/><span>Think<br/>Creatively</span></div><div className="maker-scene"><div className="sun"/><div className="robot"><div className="antenna"/><div className="robot-face"><i/><i/></div><div className="robot-body"><b/><b/><b/></div><div className="robot-wheel left"/><div className="robot-wheel right"/></div><div className="blocks"><i/><i/><i/></div><div className="circuit-line"/></div><div className="floating-card card-bottom"><Rocket/><span>Make it<br/>real!</span></div><div className="spark spark-a">✳</div><div className="spark spark-b">✦</div></div>
      </section>
      <section className="pathways section" id="paths"><div className="wrap"><div className="section-heading"><span className="kicker">TWO PATHWAYS · ONE BIG FUTURE</span><h2>{t.section}</h2><p>{t.sectionText}</p></div><div className="path-grid"><article className="path-card elementary"><div className="path-icon"><BrainCircuit/></div><span className="grade">AGES 6–12 · ELEMENTARY</span><h3>{t.path1}</h3><p>{t.path1d}</p><div className="tags"><span>Experiments</span><span>Block coding</span><span>Creative play</span></div><a href="#kits">{t.explore} <ArrowRight size={16}/></a><div className="card-doodle">✳</div></article><article className="path-card secondary"><div className="path-icon"><Wrench/></div><span className="grade">AGES 13–18 · SECONDARY</span><h3>{t.path2}</h3><p>{t.path2d}</p><div className="tags"><span>Electronics</span><span>Robotics</span><span>Python & Arduino</span></div><a href="#kits">{t.explore} <ArrowRight size={16}/></a><div className="card-doodle">⌁</div></article></div></div></section>
      <section className="section kits-section" id="kits"><div className="wrap"><div className="section-heading"><span className="kicker">{kitContent[lang].label}</span><h2>{kitContent[lang].title}</h2><p>{kitContent[lang].intro}</p></div><div className="kit-grid">{kitContent[lang].items.map((kit, index) => { const Icon = [Lightbulb, Atom, Bot, Cpu, Radio][index]; return <article className={`kit-card kit-${index + 1}`} key={kit[0]}><div className="kit-visual"><span className="kit-number">0{index + 1}</span><Icon size={52} strokeWidth={1.5}/><span className="kit-orbit"/></div><div className="kit-info"><span className="kit-age">{kit[1]}</span><h3>{kit[0]}</h3><p>{kit[2]}</p><span className="kit-category">{kit[3]}</span><a href={`mailto:mesfinmeskle36@gmail.com?subject=${encodeURIComponent(kit[0])}`}>{kitContent[lang].enquire} <ArrowRight size={15}/></a></div></article> })}</div><p className="kit-note">Kit contents and availability may vary by learning level and school programme. Contact STEMay for current details.</p></div></section>
      <section className="section how-section" id="journey"><div className="wrap"><div className="section-heading"><span className="kicker">CURIOUS TODAY. CREATOR TOMORROW.</span><h2>{t.how}</h2><p>{t.howd}</p></div><div className="steps"><article><div className="step-icon"><BookOpen/></div><span>01</span><h3>{t.step1}</h3><p>{t.step1d}</p></article><article><div className="step-icon"><Box/></div><span>02</span><h3>{t.step2}</h3><p>{t.step2d}</p></article><article><div className="step-icon"><Rocket/></div><span>03</span><h3>{t.step3}</h3><p>{t.step3d}</p></article></div></div></section>
      <section className="school-band" id="schools"><div className="wrap school-inner"><div className="school-icon"><School size={36}/></div><div><span className="kicker">FOR EDUCATORS & SCHOOLS</span><h2>{t.schools}</h2><p>{t.schoolsd}</p></div><a className="btn light" href="mailto:mesfinmeskle36@gmail.com">{t.contact} <ArrowRight size={18}/></a></div></section>
    </main>
    <footer><div className="wrap footer-inner"><a className="brand footer-brand" href="#"><span className="brand-mark"><Sparkles size={20}/></span><span>STEM<span className="brand-y">ay</span><small>BUILD · EXPLORE · INVENT</small></span></a><p>{t.footer}</p><a className="footer-email" href="mailto:mesfinmeskle36@gmail.com">mesfinmeskle36@gmail.com</a><span>© {new Date().getFullYear()} STEMay</span></div></footer>
  </div>
}
export default App