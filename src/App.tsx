import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, Atom, BookOpen, Bot, Box, BrainCircuit, CheckCircle2, ChevronRight, CircleUserRound, Code2, Cpu, Globe2, Lightbulb, LogOut, Menu, Radio, Rocket, School, Sparkles, Wrench, X, PlayCircle, LockKeyhole, Mail, Eye, EyeOff } from 'lucide-react'
import { supabase, supabaseReady } from './lib/supabase'
import type { Session } from '@supabase/supabase-js'

type Language = 'en' | 'am' | 'om'
type Role = 'student' | 'teacher' | 'parent' | 'school_admin'
type Lesson = { id: number; title: string; level: string; age: string; category: string; duration: string; description: string; icon: typeof Atom }

const translations = {
  en: {
    navLearn:'Learn', navKits:'STEM kits', navSchools:'For schools', signIn:'Sign in', getStarted:'Get started',
    eyebrow:'MADE FOR CURIOUS MINDS IN ETHIOPIA', title:'Big ideas start with', accent:'little experiments.',
    intro:'A joyful place for young makers to learn science, build technology and turn their ideas into real things.',
    elementary:'Elementary', secondary:'Secondary', explore:'Explore learning', kitsCta:'Discover STEM kits',
    learnTitle:'Learning that moves from curiosity to creation', learnText:'Age-appropriate pathways connect practical kits with guided lessons, creative challenges and real-world projects.',
    path1:'Discover how the world works', path1d:'Play, experiment and build confidence with visual activities, simple machines and beginner-friendly block coding.',
    path2:'Create technology that matters', path2d:'Explore electronics, robotics, sensors and programming through projects that solve meaningful problems.',
    journey:'A hands-on journey', journeyText:'Learn a concept, try it with a kit, then share what you created.',
    learn:'Learn', build:'Build', share:'Share', learnD:'Short, visual lessons make new ideas easy to understand.', buildD:'Use locally made kits to experiment and make things work.', shareD:'Show your project, reflect and keep improving.',
    schoolTitle:'Bring practical STEM learning to your school', schoolText:'A learning partner for teachers and schools, with guided activities and classroom-ready projects.',
    contact:'Talk to STEMay', footer:'Building Ethiopia’s next generation of curious creators.',
    kitTitle:'Explore our STEM kits', kitText:'Practical, locally relevant kits that turn lessons into things students can build, test and improve.',
    kitLabel:'HANDS-ON LEARNING KITS', enquire:'Ask about this kit',
    lessonTitle:'Explore the lesson library', lessonText:'Start with a short lesson, then try a practical activity. New learning paths are added regularly.',
    all:'All lessons', science:'Science', robotics:'Robotics', coding:'Coding', electronics:'Electronics',
    openLesson:'Open lesson', dashboard:'My learning space', progress:'Your learning journey', continue:'Continue learning',
    completed:'Completed lessons', saved:'Saved activities', recommended:'Recommended next',
    signInTitle:'Welcome back', signUpTitle:'Create your STEMay account', signInText:'Sign in to continue your learning journey.', signUpText:'Create a safe learning account to explore STEMay.',
    fullName:'Full name', email:'Email address', password:'Password', accountType:'I am a', student:'Student', teacher:'Teacher', parent:'Parent',
    create:'Create account', signInAction:'Sign in', noAccount:'New to STEMay?', haveAccount:'Already have an account?', switchSignUp:'Create an account', switchSignIn:'Sign in instead',
    signOut:'Sign out', welcome:'Welcome', accountNotice:'Your account is securely managed by Supabase.', loading:'Please wait…',
    setupMissing:'Authentication configuration is not complete yet. The website needs its Supabase URL and publishable key in its deployment settings.',
    authError:'We could not complete that request. Please check your details and try again.',
    verifyEmail:'Check your email for a confirmation link, then sign in.',
    roleStudent:'Student learning space', roleTeacher:'Teacher workspace', roleParent:'Parent overview',
    teacherText:'A starting space for planning lessons and supporting learners.', parentText:'A starting space to stay involved in a learner’s STEM journey.',
    studentText:'Choose a learning path, explore lessons and build something real.',
    accountHelp:'For child accounts, a parent or teacher should help with registration and account safety.',
    age1:'AGES 6–9', age2:'AGES 8–12', age3:'AGES 10–14', age4:'AGES 13–18', age5:'AGES 15–18',
  },
  am: {
    navLearn:'ትምህርት',navKits:'የSTEM ኪቶች',navSchools:'ለትምህርት ቤቶች',signIn:'ግባ',getStarted:'ይጀምሩ',
    eyebrow:'ለኢትዮጵያ ጉጉት ላላቸው ልጆች',title:'ታላላቅ ሀሳቦች ይጀምራሉ በ',accent:'ትንንሽ ሙከራዎች።',
    intro:'ሳይንስን ለመማር፣ ቴክኖሎጂን ለመገንባት እና ሀሳቦችን ወደ ተግባር ለመቀየር የተዘጋጀ የተማሪዎች መድረክ።',
    elementary:'የአንደኛ ደረጃ',secondary:'የሁለተኛ ደረጃ',explore:'ትምህርቶችን ይመልከቱ',kitsCta:'የSTEM ኪቶችን ይመልከቱ',
    learnTitle:'ከጉጉት ወደ ፈጠራ የሚወስድ ትምህርት',learnText:'ለእድሜ የሚስማሙ ትምህርቶች ተግባራዊ ኪቶችን፣ መመሪያዎችን እና ፕሮጀክቶችን ያገናኛሉ።',
    path1:'ዓለም እንዴት እንደምትሰራ ይወቁ',path1d:'በጨዋታ፣ በሙከራ፣ በቀላል ማሽኖች እና በብሎክ ኮዲንግ ይማሩ።',
    path2:'ጠቃሚ ቴክኖሎጂ ይፍጠሩ',path2d:'ኤሌክትሮኒክስ፣ ሮቦቲክስ፣ ሴንሰሮች እና ፕሮግራሚንግን በፕሮጀክቶች ይማሩ።',
    journey:'በተግባር የሚመራ ጉዞ',journeyText:'ጽንሰ ሀሳብ ይማሩ፣ በኪት ይሞክሩ፣ የፈጠሩትን ያጋሩ።',
    learn:'ይማሩ',build:'ይገንቡ',share:'ያጋሩ',learnD:'አጭር እና ምስላዊ ትምህርቶች።',buildD:'በአካባቢው የተሰሩ ኪቶችን በመጠቀም ይሞክሩ።',shareD:'ፕሮጀክትዎን ያሳዩ እና ያሻሽሉ።',
    schoolTitle:'ተግባራዊ STEM ትምህርትን ወደ ትምህርት ቤትዎ ያምጡ',schoolText:'ለመምህራንና ለትምህርት ቤቶች የተዘጋጁ ተግባራትና ፕሮጀክቶች።',
    contact:'STEMayን ያነጋግሩ',footer:'የኢትዮጵያን ቀጣይ የፈጠራ ትውልድ እንገንባ።',
    kitTitle:'የSTEM ኪቶቻችንን ይመልከቱ',kitText:'ተማሪዎች በእጃቸው እንዲገነቡ፣ እንዲፈትሹ እና እንዲያሻሽሉ የሚያግዙ ተግባራዊ ኪቶች።',
    kitLabel:'በተግባር የመማሪያ ኪቶች',enquire:'ስለዚህ ኪት ይጠይቁ',
    lessonTitle:'የትምህርት መዝገብን ይመልከቱ',lessonText:'በአጭር ትምህርት ይጀምሩ፣ ከዚያም ተግባራዊ ሙከራ ያድርጉ።',
    all:'ሁሉም',science:'ሳይንስ',robotics:'ሮቦቲክስ',coding:'ኮዲንግ',electronics:'ኤሌክትሮኒክስ',
    openLesson:'ትምህርቱን ይክፈቱ',dashboard:'የመማሪያ ቦታዬ',progress:'የትምህርት ጉዞዎ',continue:'ትምህርት ይቀጥሉ',
    completed:'የተጠናቀቁ ትምህርቶች',saved:'የተቀመጡ ተግባራት',recommended:'ቀጣይ ምክር',
    signInTitle:'እንኳን ደህና መጡ',signUpTitle:'የSTEMay መለያ ይፍጠሩ',signInText:'ትምህርትዎን ለመቀጠል ይግቡ።',signUpText:'STEMayን ለመጠቀም መለያ ይፍጠሩ።',
    fullName:'ሙሉ ስም',email:'ኢሜይል',password:'የይለፍ ቃል',accountType:'እኔ',student:'ተማሪ',teacher:'መምህር',parent:'ወላጅ',
    create:'መለያ ይፍጠሩ',signInAction:'ግባ',noAccount:'አዲስ ነዎት?',haveAccount:'መለያ አለዎት?',switchSignUp:'መለያ ይፍጠሩ',switchSignIn:'ይግቡ',
    signOut:'ውጣ',welcome:'እንኳን ደህና መጡ',accountNotice:'መለያዎ በSupabase ደህንነት ይጠበቃል።',loading:'እባክዎ ይጠብቁ…',
    setupMissing:'የSupabase ውቅር ገና አልተጠናቀቀም።',authError:'ጥያቄዎ አልተሳካም። ዝርዝሮችዎን ያረጋግጡ።',verifyEmail:'የማረጋገጫ ኢሜይል ይመልከቱ።',
    roleStudent:'የተማሪ የትምህርት ቦታ',roleTeacher:'የመምህር ቦታ',roleParent:'የወላጅ እይታ',
    teacherText:'ትምህርቶችን ለማቀድና ተማሪዎችን ለመደገፍ የመጀመሪያ ቦታ።',parentText:'የተማሪውን የSTEM ጉዞ ለመከታተል የመጀመሪያ ቦታ።',
    studentText:'የትምህርት መንገድ ይምረጡ፣ ትምህርቶችን ይመልከቱ እና ይገንቡ።',accountHelp:'ለህፃናት መለያ ወላጅ ወይም መምህር እርዳታ ያስፈልጋል።',
    age1:'ዕድሜ 6–9',age2:'ዕድሜ 8–12',age3:'ዕድሜ 10–14',age4:'ዕድሜ 13–18',age5:'ዕድሜ 15–18'
  },
  om: {
    navLearn:'Baradhu',navKits:'Meeshaalee STEM',navSchools:'Mana barumsaa',signIn:'Seeni',getStarted:'Jalqabi',
    eyebrow:'IJOOLEE ITOOPHIYAATIIF KAN QOPHAA’E',title:'Yaadawwan gurguddoon kan jalqaban',accent:'yaaliiwwan xixiqqoodhaan.',
    intro:'Barattoonni saayinsii akka baratan, teeknooloojii akka ijaaran, yaada isaanii gara hojii qabatamaatti akka jijjiiran kan gargaaru.',
    elementary:'Sadarkaa jalqabaa',secondary:'Sadarkaa lammaffaa',explore:'Barnoota ilaali',kitsCta:'Meeshaalee STEM ilaali',
    learnTitle:'Barnoota fedhii irraa gara kalaqaatti geessu',learnText:'Barnoonni umuriidhaan madaqfame meeshaalee hojii, qajeelfamoota fi pirojektoota waliin walitti hidha.',
    path1:'Addunyaan akkamitti akka hojjettu hubadhu',path1d:'Taphadhu, yaali, maashinoota salphaa fi koodii block jalqabi.',
    path2:'Teeknooloojii faayidaa qabu uumi',path2d:'Elektirooniksii, roobootiksii, sensaroota fi sagantaa pirojektootaan baradhu.',
    journey:'Imala hojii irratti hundaa’e',journeyText:'Yaada baradhu, meeshaadhaan yaali, waan uumte qoodi.',
    learn:'Baradhu',build:'Ijaari',share:'Qoodi',learnD:'Barnoota gabaabaa fi suuraawwan salphaa.',buildD:'Meeshaalee biyya keessatti oomishaman fayyadami.',shareD:'Pirojektii kee agarsiisi, fooyyessi.',
    schoolTitle:'Barnoota STEM mana barumsaa keessanitti fidaa',schoolText:'Barsiisotaa fi manneen barnootaatiif hojiiwwan qophaa’an.',
    contact:'STEMay qunnami',footer:'Dhaloota kalaqaa Itoophiyaa ijaaruu.',
    kitTitle:'Meeshaalee STEM keenya ilaalaa',kitText:'Meeshaalee hojii qabatamaa barnoota gara waan barattoonni ijaaruu, qorachuu fi fooyyessuu danda’aniitti jijjiiran.',
    kitLabel:'MEESHAALEE BARNOOTA HOJII',enquire:'Waa’ee meeshaa kanaa gaafadhu',
    lessonTitle:'Mana barnootaa qoradhu',lessonText:'Barnoota gabaabaadhaan jalqabi, achiis hojii qabatamaa yaali.',
    all:'Hunda',science:'Saayinsii',robotics:'Roobootiksii',coding:'Koodii',electronics:'Elektirooniksii',
    openLesson:'Barnoota bani',dashboard:'Iddoo barnoota koo',progress:'Imala barnoota kee',continue:'Barnoota itti fufi',
    completed:'Barnoota xumurame',saved:'Hojiiwwan kuufaman',recommended:'Kan itti aanu',
    signInTitle:'Baga nagaan dhuftan',signUpTitle:'Herrega STEMay uumi',signInText:'Barnoota kee itti fufuuf seeni.',signUpText:'STEMay fayyadamuuf herrega uumi.',
    fullName:'Maqaa guutuu',email:'Imeelii',password:'Jecha darbii',accountType:'Ani',student:'Barataa',teacher:'Barsiisaa',parent:'Maatii',
    create:'Herrega uumi',signInAction:'Seeni',noAccount:'Haaraa dha?',haveAccount:'Herrega qabdaa?',switchSignUp:'Herrega uumi',switchSignIn:'Seeni',
    signOut:'Ba’i',welcome:'Baga nagaan dhuftan',accountNotice:'Herregni kee Supabase’n eegama.',loading:'Mee eegi…',
    setupMissing:'Qindaa’inni Supabase hin xumuramne.',authError:'Gaaffiin hin milkoofne. Odeeffannoo kee mirkaneessi.',verifyEmail:'Imeelii kee keessatti mirkaneessi.',
    roleStudent:'Iddoo barataa',roleTeacher:'Iddoo barsiisaa',roleParent:'Ilaalcha maatii',
    teacherText:'Barnoota qopheessuu fi barattoota deeggaruuf iddoo jalqabaa.',parentText:'Imala STEM barataa hordofuuf iddoo jalqabaa.',
    studentText:'Daandii barnootaa filadhu, barnoota qoradhu, waan tokko ijaari.',accountHelp:'Herrega daa’immaniif maatiin ykn barsiisaan gargaaruu qaba.',
    age1:'UMURII 6–9',age2:'UMURII 8–12',age3:'UMURII 10–14',age4:'UMURII 13–18',age5:'UMURII 15–18'
  }
}

const kits = [
  {name:'Little Inventors Kit',age:'age1' as const,desc:'A playful first kit for shapes, motion, building and simple science experiments.',category:'Creative building',icon:Lightbulb},
  {name:'Science Explorer Kit',age:'age2' as const,desc:'Explore electricity, magnets, forces and the natural world through guided experiments.',category:'Science experiments',icon:Atom},
  {name:'Beginner Robotics Kit',age:'age3' as const,desc:'Build simple moving robots and learn about motors, sensors and block coding.',category:'Robotics',icon:Bot},
  {name:'Electronics & Arduino Kit',age:'age4' as const,desc:'Learn circuits, components and microcontroller programming through practical projects.',category:'Electronics',icon:Cpu},
  {name:'Smart IoT Builder Kit',age:'age5' as const,desc:'Connect sensors and devices to create smart monitoring and automation prototypes.',category:'IoT & automation',icon:Radio}
]
const lessons: Lesson[] = [
  {id:1,title:'What is electricity?',level:'Elementary',age:'6–12',category:'Science',duration:'12 min',description:'Discover how electricity helps everyday objects work with a safe, simple activity.',icon:Lightbulb},
  {id:2,title:'Build your first paper circuit',level:'Elementary',age:'8–12',category:'Electronics',duration:'20 min',description:'Make a simple circuit and learn about a battery, conductor and LED.',icon:Atom},
  {id:3,title:'Meet the robot: motors and movement',level:'Elementary',age:'10–14',category:'Robotics',duration:'18 min',description:'Explore how motors turn electrical energy into movement.',icon:Bot},
  {id:4,title:'Think like a programmer',level:'Elementary',age:'8–12',category:'Coding',duration:'15 min',description:'Use sequences, events and simple logic to guide a character through a challenge.',icon:Code2},
  {id:5,title:'Arduino input and output',level:'Secondary',age:'13–18',category:'Electronics',duration:'25 min',description:'Understand digital pins and write your first microcontroller sketch.',icon:Cpu},
  {id:6,title:'Ultrasonic distance sensor',level:'Secondary',age:'13–18',category:'Robotics',duration:'30 min',description:'Measure distance with an ultrasonic sensor and interpret the readings.',icon:Radio},
  {id:7,title:'Python: variables and decisions',level:'Secondary',age:'13–18',category:'Coding',duration:'22 min',description:'Use variables and if statements to solve a small engineering problem.',icon:Code2},
  {id:8,title:'Forces, friction and simple machines',level:'Elementary',age:'6–12',category:'Science',duration:'16 min',description:'Investigate how pushes, pulls and friction affect moving objects.',icon:Wrench}
]

function App() {
  const [lang,setLang] = useState<Language>('en')
  const [menuOpen,setMenuOpen] = useState(false)
  const [authOpen,setAuthOpen] = useState(false)
  const [authMode,setAuthMode] = useState<'signin'|'signup'>('signin')
  const [role,setRole] = useState<Role>('student')
  const [name,setName] = useState('')
  const [schoolName,setSchoolName] = useState('')
  const [schoolPhone,setSchoolPhone] = useState('')
  const [schoolCity,setSchoolCity] = useState('')
  const [schoolRegion,setSchoolRegion] = useState('')
  const [schoolType,setSchoolType] = useState('Government')
  const [schoolInfo,setSchoolInfo] = useState<{id:string;name:string;status:string;city:string;region:string}|null>(null)
  const [schoolClasses,setSchoolClasses] = useState<Array<{id:string;name:string;grade_level:string}>>([])
  const [schoolMembers,setSchoolMembers] = useState<Array<{id:string;full_name:string;email:string|null;role:string;grade_level:string|null;class_id:string|null}>>([])
  const [className,setClassName] = useState('')
  const [classGrade,setClassGrade] = useState('Grade 1')
  const [memberName,setMemberName] = useState('')
  const [memberEmail,setMemberEmail] = useState('')
  const [memberRole,setMemberRole] = useState<'teacher'|'student'>('teacher')
  const [memberGrade,setMemberGrade] = useState('')
  const [memberClass,setMemberClass] = useState('')
  const [schoolBusy,setSchoolBusy] = useState(false)
  const [schoolMessage,setSchoolMessage] = useState('')
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [showPassword,setShowPassword] = useState(false)
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  const [session,setSession] = useState<Session|null>(null)
  const [filter,setFilter] = useState('All')
  const [activeLesson,setActiveLesson] = useState<Lesson|null>(null)
  const [mobileDashboard,setMobileDashboard] = useState(false)
  const t = translations[lang]
  const displayName = session?.user.user_metadata?.full_name || session?.user.email?.split('@')[0] || 'Maker'
  const userRole = (session?.user.user_metadata?.role || 'student') as Role

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({data}) => setSession(data.session))
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,next) => setSession(next))
    return () => subscription.unsubscribe()
  },[])

  useEffect(() => {
    let active = true
    const loadSchool = async () => {
      if (!session || userRole !== 'school_admin' || !supabase) { setSchoolInfo(null); return }
      const {data} = await supabase.from('schools').select('id,name,status,city,region').eq('owner_id',session.user.id).maybeSingle()
      if (active) setSchoolInfo(data || null)
    }
    void loadSchool()
    return () => { active = false }
  },[session,userRole])

  useEffect(() => {
    let active = true
    const loadWorkspace = async () => {
      if (!session || userRole !== 'school_admin' || !schoolInfo || schoolInfo.status !== 'approved' || !supabase) { setSchoolClasses([]); setSchoolMembers([]); return }
      const [classesResult,membersResult] = await Promise.all([
        supabase.from('school_classes').select('id,name,grade_level').eq('school_id',schoolInfo.id).order('created_at',{ascending:false}),
        supabase.from('school_members').select('id,full_name,email,role,grade_level,class_id').eq('school_id',schoolInfo.id).order('created_at',{ascending:false})
      ])
      if (!active) return
      if (!classesResult.error) setSchoolClasses(classesResult.data || [])
      if (!membersResult.error) setSchoolMembers(membersResult.data || [])
    }
    void loadWorkspace()
    return () => { active = false }
  },[session,userRole,schoolInfo])

  const addSchoolClass = async (event:FormEvent) => {
    event.preventDefault()
    if (!supabase || !schoolInfo) return
    setSchoolBusy(true); setSchoolMessage('')
    const {error} = await supabase.from('school_classes').insert({school_id:schoolInfo.id,name:className.trim(),grade_level:classGrade})
    if (error) setSchoolMessage(error.message)
    else { setClassName(''); setSchoolMessage('Class created successfully.'); const {data} = await supabase.from('school_classes').select('id,name,grade_level').eq('school_id',schoolInfo.id).order('created_at',{ascending:false}); setSchoolClasses(data || []) }
    setSchoolBusy(false)
  }

  const addSchoolMember = async (event:FormEvent) => {
    event.preventDefault()
    if (!supabase || !schoolInfo) return
    setSchoolBusy(true); setSchoolMessage('')
    const {error} = await supabase.from('school_members').insert({school_id:schoolInfo.id,full_name:memberName.trim(),email:memberEmail.trim() || null,role:memberRole,grade_level:memberRole === 'student' ? memberGrade : null,class_id:memberClass || null})
    if (error) setSchoolMessage(error.message)
    else { setMemberName(''); setMemberEmail(''); setMemberGrade(''); setMemberClass(''); setSchoolMessage('Person added to the school roster.'); const {data} = await supabase.from('school_members').select('id,full_name,email,role,grade_level,class_id').eq('school_id',schoolInfo.id).order('created_at',{ascending:false}); setSchoolMembers(data || []) }
    setSchoolBusy(false)
  }

  const filteredLessons = useMemo(() => lessons.filter(item => filter === 'All' || item.category === filter),[filter])

  const openAuth = (mode:'signin'|'signup') => {
    setAuthMode(mode); setMessage(''); setAuthOpen(true); setMenuOpen(false)
  }

  const submitAuth = async (event:FormEvent) => {
    event.preventDefault()
    setMessage('')
    if (!supabaseReady || !supabase) { setMessage(t.setupMissing); return }
    setBusy(true)
    try {
      if (authMode === 'signup') {
        const {data,error} = await supabase.auth.signUp({
          email,password,
          options:{data:{full_name:name,role,preferred_language:lang,...(role === 'school_admin' ? {school_name:schoolName,school_phone:schoolPhone,school_city:schoolCity,school_region:schoolRegion,school_type:schoolType} : {})}}
        })
        if (error) throw error
        if (data.session) { setSession(data.session); setAuthOpen(false) }
        else setMessage(t.verifyEmail)
      } else {
        const {data,error} = await supabase.auth.signInWithPassword({email,password})
        if (error) throw error
        setSession(data.session); setAuthOpen(false)
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.authError)
    } finally { setBusy(false) }
  }

  const signOut = async () => { if (supabase) await supabase.auth.signOut(); setSession(null); setMobileDashboard(false) }
  const startLesson = (lesson:Lesson) => { setActiveLesson(lesson); window.scrollTo({top:0,behavior:'smooth'}) }

  return <div className="app">
    <header className="nav wrap">
      <a className="brand" href="#" onClick={() => {setMobileDashboard(false);setActiveLesson(null)}}><span className="brand-mark"><Sparkles size={21}/></span><span>STEM<span className="brand-y">ay</span><small>BUILD · EXPLORE · INVENT</small></span></a>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen?'nav-links open':'nav-links'}>
        <a href="#lessons" onClick={() => setMenuOpen(false)}>{t.navLearn}</a><a href="#kits" onClick={() => setMenuOpen(false)}>{t.navKits}</a><a href="#schools" onClick={() => setMenuOpen(false)}>{t.navSchools}</a>
        {session ? <button className="login" onClick={() => {setMobileDashboard(true);setMenuOpen(false)}}><CircleUserRound size={15}/> {displayName}</button> : <button className="login" onClick={() => openAuth('signin')}>{t.signIn}</button>}
      </nav>
      <label className="language"><Globe2 size={16}/><select value={lang} onChange={e=>setLang(e.target.value as Language)} aria-label="Choose language"><option value="en">English</option><option value="am">አማርኛ</option><option value="om">Afaan Oromoo</option></select></label>
    </header>

    {mobileDashboard && session ? <main className="dashboard-page wrap">
      <div className="dashboard-welcome"><div><span className="kicker">{t.dashboard}</span><h1>{t.welcome}, <em>{displayName}!</em></h1><p>{userRole==='school_admin'?'Manage your school’s STEMay registration and, after verification, invite teachers and learners.':userRole==='teacher'?t.teacherText:userRole==='parent'?t.parentText:t.studentText}</p></div><button className="btn secondary" onClick={signOut}><LogOut size={16}/>{t.signOut}</button></div>
      {userRole === 'school_admin' ? <><section className="school-account-panel"><div className="school-account-icon"><School size={28}/></div><div><span className="kicker">SCHOOL REGISTRATION</span><h2>{schoolInfo?.name || session.user.user_metadata?.school_name || 'Your school'}</h2><p>{schoolInfo?.city || session.user.user_metadata?.school_city || ''}{schoolInfo?.region ? `, ${schoolInfo.region}` : ''}</p><span className={`school-status ${schoolInfo?.status === 'approved' ? 'approved' : ''}`}>{schoolInfo?.status === 'approved' ? 'Verified school' : 'Registration submitted · Pending verification'}</span><p className="school-status-note">{schoolInfo?.status === 'approved' ? 'Your school is verified. You can now organise classes and maintain your teacher and learner roster.' : 'STEMay will review your school details before enabling school management features.'}</p></div></section>{schoolInfo?.status === 'approved' ? <section className="school-workspace"><div className="school-workspace-heading"><div><span className="kicker">SCHOOL MANAGEMENT</span><h2>Your school workspace</h2><p>Create classes and keep a school roster. Adding a roster entry does not yet create a login account or send an invitation.</p></div><span className="school-count">{schoolMembers.length} people · {schoolClasses.length} classes</span></div><div className="school-management-grid"><form className="school-management-card" onSubmit={addSchoolClass}><span className="kicker">CLASSROOMS</span><h3>Create a class</h3><label>Class name<input value={className} onChange={e=>setClassName(e.target.value)} required placeholder="e.g. Grade 7 - A"/></label><label>Grade level<select value={classGrade} onChange={e=>setClassGrade(e.target.value)}>{Array.from({length:12},(_,i)=>'Grade '+(i+1)).map(g=><option key={g}>{g}</option>)}</select></label><button className="btn primary" disabled={schoolBusy}>{schoolBusy?'Saving…':'Create class'}</button></form><form className="school-management-card" onSubmit={addSchoolMember}><span className="kicker">SCHOOL ROSTER</span><h3>Add teacher or learner</h3><label>Full name<input value={memberName} onChange={e=>setMemberName(e.target.value)} required placeholder="Full name"/></label><label>Email (optional)<input type="email" value={memberEmail} onChange={e=>setMemberEmail(e.target.value)} placeholder="name@example.com"/></label><label>Role<select value={memberRole} onChange={e=>setMemberRole(e.target.value as 'teacher'|'student')}><option value="teacher">Teacher</option><option value="student">Student</option></select></label>{memberRole === 'student' && <label>Grade level<input value={memberGrade} onChange={e=>setMemberGrade(e.target.value)} placeholder="e.g. Grade 7"/></label>}<label>Class (optional)<select value={memberClass} onChange={e=>setMemberClass(e.target.value)}><option value="">Not assigned</option>{schoolClasses.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button className="btn primary" disabled={schoolBusy || (schoolClasses.length===0 && memberRole==='student')}>{schoolBusy?'Saving…':'Add to roster'}</button>{memberRole==='student' && schoolClasses.length===0 && <p className="school-inline-help">Create a class first before adding learners.</p>}</form></div>{schoolMessage && <p className="school-inline-message" role="status">{schoolMessage}</p>}<div className="school-management-grid"><div className="school-management-card"><span className="kicker">CLASSES</span><h3>Class list</h3>{schoolClasses.length ? <ul className="school-roster-list">{schoolClasses.map(item=><li key={item.id}><strong>{item.name}</strong><span>{item.grade_level}</span></li>)}</ul> : <p>No classes created yet.</p>}</div><div className="school-management-card"><span className="kicker">TEACHERS & LEARNERS</span><h3>School roster</h3>{schoolMembers.length ? <ul className="school-roster-list">{schoolMembers.map(item=><li key={item.id}><strong>{item.full_name}</strong><span>{item.role} · {item.grade_level || schoolClasses.find(c=>c.id===item.class_id)?.name || 'Not assigned'}</span></li>)}</ul> : <p>No people added yet.</p>}</div></div></section> : null}</> : <div className="dashboard-stats"><article><BookOpen/><strong>08</strong><span>{t.completed}</span></article><article><Rocket/><strong>03</strong><span>{t.saved}</span></article><article><CheckCircle2/><strong>01</strong><span>{t.progress}</span></article></div>}
      <div className="dashboard-panel"><div className="panel-heading"><div><span className="kicker">{userRole==='teacher'?t.roleTeacher:userRole==='parent'?t.roleParent:t.roleStudent}</span><h2>{t.continue}</h2></div><button className="text-link" onClick={()=>setMobileDashboard(false)}>{t.explore} <ArrowRight size={15}/></button></div><div className="lesson-grid compact">{lessons.slice(0,3).map(item=><LessonCard key={item.id} lesson={item} onOpen={startLesson} label={t.openLesson}/>)}</div></div>
      <p className="privacy-note"><LockKeyhole size={15}/>{t.accountNotice} {t.accountHelp}</p>
    </main> : activeLesson ? <main className="lesson-detail wrap">
      <button className="back-link" onClick={()=>setActiveLesson(null)}>← {t.lessonTitle}</button>
      <div className="lesson-hero"><div className="lesson-icon"><activeLesson.icon size={46}/></div><span className="kicker">{activeLesson.level} · {activeLesson.category} · {activeLesson.duration}</span><h1>{activeLesson.title}</h1><p>{activeLesson.description}</p><div className="lesson-callout"><PlayCircle size={24}/><div><strong>Ready to explore?</strong><span>This lesson preview is available. Sign in to save your progress as the learning platform expands.</span></div></div><button className="btn primary" onClick={()=>session?setMessage('Lesson progress tracking will be enabled with the learning database.'):openAuth('signup')}>{session?'Start activity':t.getStarted} <ArrowRight size={17}/></button>{message && <p className="inline-message">{message}</p>}</div>
    </main> : <main>
      <section className="hero wrap">
        <div className="hero-copy"><div className="eyebrow"><span/> {t.eyebrow}</div><h1>{t.title} <em>{t.accent}</em></h1><p>{t.intro}</p><div className="hero-actions"><a className="btn primary" href="#lessons">{t.explore} <ArrowRight size={18}/></a><a className="btn secondary" href="#kits">{t.kitsCta}</a></div><div className="trust"><span><CheckCircle2/> Hands-on discovery</span><span><CheckCircle2/> Offline-friendly learning</span><span><CheckCircle2/> Three local languages</span></div></div>
        <div className="hero-art"><div className="art-glow"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="floating-card card-top"><BrainCircuit/><span>Think<br/>Creatively</span></div><div className="maker-scene"><div className="sun"/><div className="robot"><div className="antenna"/><div className="robot-face"><i/><i/></div><div className="robot-body"><b/><b/><b/></div><div className="robot-wheel left"/><div className="robot-wheel right"/></div><div className="blocks"><i/><i/><i/></div><div className="circuit-line"/></div><div className="floating-card card-bottom"><Rocket/><span>Make it<br/>real!</span></div><div className="spark spark-a">✳</div><div className="spark spark-b">✦</div></div>
      </section>

      <section className="section featured-video" id="featured-video"><div className="wrap video-layout"><div className="video-copy"><span className="kicker">WATCH · LEARN · GET INSPIRED</span><h2>Learn by watching, then make it yourself.</h2><p>Watch this featured video and explore the ideas behind hands-on STEM learning.</p><a className="video-watch-link" href="https://www.youtube.com/shorts/wv4j9YXPatE" target="_blank" rel="noreferrer">Watch on YouTube <ArrowRight size={16}/></a></div><div className="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/wv4j9YXPatE" title="STEMay featured learning video" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div></div></section>

      <section className="pathways section" id="paths"><div className="wrap"><div className="section-heading"><span className="kicker">TWO PATHWAYS · ONE BIG FUTURE</span><h2>{t.learnTitle}</h2><p>{t.learnText}</p></div><div className="path-grid"><article className="path-card elementary"><div className="path-icon"><BrainCircuit/></div><span className="grade">AGES 6–12 · ELEMENTARY</span><h3>{t.path1}</h3><p>{t.path1d}</p><div className="tags"><span>Experiments</span><span>Block coding</span><span>Creative play</span></div><a href="#lessons">{t.explore} <ArrowRight size={16}/></a><div className="card-doodle">✳</div></article><article className="path-card secondary"><div className="path-icon"><Wrench/></div><span className="grade">AGES 13–18 · SECONDARY</span><h3>{t.path2}</h3><p>{t.path2d}</p><div className="tags"><span>Electronics</span><span>Robotics</span><span>Python & Arduino</span></div><a href="#lessons">{t.explore} <ArrowRight size={16}/></a><div className="card-doodle">⌁</div></article></div></div></section>

      <section className="section lesson-library" id="lessons"><div className="wrap"><div className="section-heading"><span className="kicker">LEARN · TRY · DISCOVER</span><h2>{t.lessonTitle}</h2><p>{t.lessonText}</p></div><div className="filter-row">{['All','Science','Robotics','Coding','Electronics'].map(item=><button key={item} className={filter===item?'filter-chip active':'filter-chip'} onClick={()=>setFilter(item)}>{item==='All'?t.all:item==='Science'?t.science:item==='Robotics'?t.robotics:item==='Coding'?t.coding:t.electronics}</button>)}</div><div className="lesson-grid">{filteredLessons.map(item=><LessonCard key={item.id} lesson={item} onOpen={startLesson} label={t.openLesson}/>)}</div></div></section>

      <section className="section kits-section" id="kits"><div className="wrap"><div className="section-heading"><span className="kicker">{t.kitLabel}</span><h2>{t.kitTitle}</h2><p>{t.kitText}</p></div><div className="kit-grid">{kits.map((kit,index)=>{const Icon=kit.icon;return <article className={`kit-card kit-${index+1}`} key={kit.name}><div className="kit-visual"><span className="kit-number">0{index+1}</span><Icon size={52} strokeWidth={1.5}/><span className="kit-orbit"/></div><div className="kit-info"><span className="kit-age">{t[kit.age]}</span><h3>{kit.name}</h3><p>{kit.desc}</p><span className="kit-category">{kit.category}</span><a href={`mailto:mesfinmeskle36@gmail.com?subject=${encodeURIComponent(kit.name)}`}>{t.enquire} <ArrowRight size={15}/></a></div></article>})}</div><p className="kit-note">Kit contents and availability may vary by learning level and school programme. Contact STEMay for current details.</p></div></section>

      <section className="section how-section"><div className="wrap"><div className="section-heading"><span className="kicker">CURIOUS TODAY. CREATOR TOMORROW.</span><h2>{t.journey}</h2><p>{t.journeyText}</p></div><div className="steps"><article><div className="step-icon"><BookOpen/></div><span>01</span><h3>{t.learn}</h3><p>{t.learnD}</p></article><article><div className="step-icon"><Box/></div><span>02</span><h3>{t.build}</h3><p>{t.buildD}</p></article><article><div className="step-icon"><Rocket/></div><span>03</span><h3>{t.share}</h3><p>{t.shareD}</p></article></div></div></section>
      <section className="school-band" id="schools"><div className="wrap school-inner"><div className="school-icon"><School size={36}/></div><div><span className="kicker">FOR EDUCATORS & SCHOOLS</span><h2>{t.schoolTitle}</h2><p>{t.schoolText}</p></div><div className="school-actions"><button className="btn light" onClick={()=>{setRole('school_admin');openAuth('signup')}}>Register your school <ArrowRight size={18}/></button><a className="school-contact" href="mailto:mesfinmeskle36@gmail.com">{t.contact}</a></div></div></section>
    </main>}

    <footer><div className="wrap footer-inner"><a className="brand footer-brand" href="#"><span className="brand-mark"><Sparkles size={20}/></span><span>STEM<span className="brand-y">ay</span><small>BUILD · EXPLORE · INVENT</small></span></a><p>{t.footer}</p><a className="footer-email" href="mailto:mesfinmeskle36@gmail.com">mesfinmeskle36@gmail.com</a><span>© {new Date().getFullYear()} STEMay</span></div></footer>

    {authOpen && <div className="auth-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setAuthOpen(false)}}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="auth-close" onClick={()=>setAuthOpen(false)} aria-label="Close"><X/></button><div className="auth-brand"><span className="brand-mark"><Sparkles/></span><span>STEM<span className="brand-y">ay</span></span></div><span className="kicker">{authMode==='signup'?'JOIN THE MAKER COMMUNITY':'YOUR LEARNING JOURNEY'}</span><h2 id="auth-title">{authMode==='signup'?t.signUpTitle:t.signInTitle}</h2><p>{authMode==='signup'?t.signUpText:t.signInText}</p><form onSubmit={submitAuth}>
      {authMode==='signup' && <><label>{t.fullName}<input value={name} onChange={e=>setName(e.target.value)} required minLength={2} autoComplete="name" placeholder="Your name"/></label><label>{t.accountType}<select value={role} onChange={e=>setRole(e.target.value as Role)}><option value="student">{t.student}</option><option value="teacher">{t.teacher}</option><option value="parent">{t.parent}</option><option value="school_admin">School / Institution</option></select></label>{role === 'school_admin' && <><label>School / Institution name<input value={schoolName} onChange={e=>setSchoolName(e.target.value)} required minLength={2} placeholder="Enter official school name"/></label><label>School phone number<input type="tel" value={schoolPhone} onChange={e=>setSchoolPhone(e.target.value)} required placeholder="+251…"/></label><div className="school-form-row"><label>City / Town<input value={schoolCity} onChange={e=>setSchoolCity(e.target.value)} required placeholder="e.g. Jimma"/></label><label>Region<input value={schoolRegion} onChange={e=>setSchoolRegion(e.target.value)} required placeholder="e.g. Oromia"/></label></div><label>Institution type<select value={schoolType} onChange={e=>setSchoolType(e.target.value)}><option>Government</option><option>Private</option><option>Community</option><option>Other</option></select></label><p className="auth-help"><LockKeyhole size={14}/>School registrations are reviewed by STEMay before school-management access is activated.</p></>}</>}
      <label>{t.email}<span className="field-icon"><Mail size={16}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com"/></span></label>
      <label>{t.password}<span className="field-icon"><LockKeyhole size={16}/><input type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} autoComplete={authMode==='signup'?'new-password':'current-password'} placeholder="At least 6 characters"/><button type="button" className="password-toggle" onClick={()=>setShowPassword(!showPassword)} aria-label="Toggle password">{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></span></label>
      {authMode==='signup' && <p className="auth-help"><LockKeyhole size={14}/>{t.accountHelp}</p>}
      {message && <div className="auth-message" role="status">{message}</div>}
      <button className="btn primary auth-submit" type="submit" disabled={busy}>{busy?t.loading:authMode==='signup'?t.create:t.signInAction} <ArrowRight size={17}/></button>
    </form><div className="auth-switch">{authMode==='signup'?t.haveAccount:t.noAccount} <button onClick={()=>{setAuthMode(authMode==='signup'?'signin':'signup');setMessage('')}}>{authMode==='signup'?t.switchSignIn:t.switchSignUp}</button></div><small className="auth-security"><LockKeyhole size={13}/>{t.accountNotice}</small></section></div>}
  </div>
}

function LessonCard({lesson,onOpen,label}:{lesson:Lesson;onOpen:(lesson:Lesson)=>void;label:string}) {
  const Icon=lesson.icon
  return <article className="lesson-card"><div className="lesson-card-top"><span className="lesson-card-icon"><Icon size={25}/></span><span className="lesson-duration">{lesson.duration}</span></div><span className="lesson-meta">{lesson.level} · Ages {lesson.age}</span><h3>{lesson.title}</h3><p>{lesson.description}</p><button onClick={()=>onOpen(lesson)}>{label} <ChevronRight size={16}/></button></article>
}

export default App
