import { AnimatePresence, animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  Factory,
  Leaf,
  MapPin,
  Menu,
  Repeat2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';

type IconName = 'arrow' | 'grain' | 'cycle' | 'factory' | 'pin' | 'shield' | 'file' | 'close' | 'menu';
type ContactDepartment = 'dealer' | 'company-details';
const iconComponents = {
  arrow: ArrowRight,
  grain: Leaf,
  cycle: Repeat2,
  factory: Factory,
  pin: MapPin,
  shield: ShieldCheck,
  file: FileText,
  close: X,
  menu: Menu,
};

function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const IconComponent = iconComponents[name];
  return <IconComponent className={`h-6 w-6 shrink-0 ${className}`} strokeWidth={1.5} aria-hidden="true" />;
}

function Photo({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [error, setError] = useState(false);
  return error
    ? <div className={`flex items-center justify-center bg-[#ded6c4] text-[#6A2C3E] ${className}`} role="img" aria-label={alt}><Icon name="grain" className="h-20 w-20" /></div>
    : <img src={src} alt={alt} onError={() => setError(true)} className={className} />;
}

const factoryImages = [
  { file: 'factory-grain-receiving.png', alt: ['Приёмка зерна на заводе', 'Grain receiving at the factory'] },
  { file: 'Yellow-loader.png', alt: ['Погрузка зерна фронтальным погрузчиком', 'Grain loading with a front loader'] },
  { file: 'white-track.png', alt: ['Грузовик у здания завода', 'Truck outside the factory building'] },
  { file: 'factory-warehouse.png', alt: ['Склад продукции в мешках', 'Bagged products in the warehouse'] },
];
const certificates = [
  { file: 'ДС_РА08.В.84338-26_ГОСТ.pdf', title: ['Декларация соответствия ГОСТ 6292-93', 'GOST 6292-93 declaration of conformity'] },
  { file: 'ДС_РА08.В.84563-26_ТУ-002.pdf', title: ['Декларация соответствия ТУ 10.61.12-002', 'TU 10.61.12-002 declaration of conformity'] },
  { file: 'ДС_РА08.В.84741-26_ТУ-003.pdf', title: ['Декларация соответствия ТУ 10.61.12-003', 'TU 10.61.12-003 declaration of conformity'] },
  { file: 'ДС_МУЧКА_РИСОВАЯ_КОРМОВАЯ_ТУ_10_61_40_001_2.pdf', title: ['Декларация соответствия на кормовую рисовую мучку', 'Declaration of conformity for feed-grade rice flour'] },
  { file: 'Сертификат_ХАССП_Зерновые_решения.pdf', title: ['Сертификат ХАССП ООО «Зерновые решения»', 'HACCP certificate for Zernovye Resheniya LLC'] },
  { file: 'ХАССП.jpg', title: ['Сертификат системы менеджмента ХАССП', 'HACCP management system certificate'] },
];

function FactoryGallery({ english, tr }: { english: boolean; tr: Translate }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const image = factoryImages[activeIndex];

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDirection(1);
      setActiveIndex(index => (index + 1) % factoryImages.length);
    }, 5000);
    return () => window.clearTimeout(timeout);
  }, [activeIndex]);

  function showImage(step: number) {
    setDirection(step);
    setActiveIndex(index => (index + step + factoryImages.length) % factoryImages.length);
  }

  return (
    <div className="relative h-[320px] overflow-hidden rounded-xl bg-[#ded6c4] sm:h-[360px] lg:h-[420px]">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={image.file}
          custom={direction}
          variants={{
            enter: (step: number) => ({ opacity: 0, x: step * 56 }),
            center: { opacity: 1, x: 0 },
            exit: (step: number) => ({ opacity: 0, x: step * -56 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <Photo
            src={`${import.meta.env.BASE_URL}/images/${image.file}`}
            alt={image.alt[english ? 1 : 0]}
            className="h-full w-full object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>
      <div className="absolute left-3 top-3 flex items-center gap-2 rounded-sm bg-[#F4EBD9] px-3 py-2 sm:bottom-6 sm:left-6 sm:top-auto sm:gap-3 sm:px-5 sm:py-3"><Icon name="shield" className="h-5 w-5 text-[#6A2C3E] sm:h-6 sm:w-6" /><span className="text-xs sm:text-sm">{tr('Прозрачность на каждом этапе', 'Transparency at every stage')}</span></div>
      <div className="absolute bottom-3 right-3 flex items-center gap-2 sm:bottom-6 sm:right-6">
        <span className="mr-1 flex h-11 items-center rounded-sm bg-[#F4EBD9] px-3 text-xs tabular-nums text-[#6A2C3E]" aria-live="polite">
          {String(activeIndex + 1).padStart(2, '0')} / {String(factoryImages.length).padStart(2, '0')}
        </span>
        <button type="button" onClick={() => showImage(-1)} aria-label={tr('Предыдущее фото', 'Previous photo')} className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#F4EBD9] text-[#6A2C3E] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A2C3E]">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => showImage(1)} aria-label={tr('Следующее фото', 'Next photo')} className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#F4EBD9] text-[#6A2C3E] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A2C3E]">
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

const products = [
  { name: 'Рис шлифованный', type: 'Первый сорт', note: 'Универсальный выбор для вашего бизнеса', image: 'rice1.jpeg', tag: 'Хит продаж' },
  { name: 'Рис шлифованный', type: 'Второй сорт', note: 'Оптимальное соотношение цены и качества', image: 'rice2.jpeg', tag: 'Для переработки' },
  { name: 'Рис дроблёный', type: 'Пищевой', note: 'Для пищевых производств и ингредиентов', image: 'rice3.jpeg', tag: 'Промышленность' },
];
type RiceProduct = (typeof products)[number];
type Translate = (ru: string, en: string) => string;

function isEnglishPath(pathname: string) {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return pathname.replace(/\/+$/, '') === `${base}/en`;
}

const features: { icon: IconName; title: string; text: string }[] = [
  { icon: 'cycle', title: 'Полный цикл', text: 'От приёмки сырья до отгрузки' },
  { icon: 'factory', title: 'Современное оборудование', text: 'Бережная обработка каждого зерна' },
  { icon: 'pin', title: 'В центре агрокластера', text: 'Рядом с рисовыми полями Кубани' },
  { icon: 'shield', title: 'Контроль качества', text: 'Проверка на каждом этапе' },
];
const control = 'min-h-11 rounded-sm border border-[#6A2C3E]/25 bg-transparent px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#6A2C3E]';
const commentField = `${control} h-32 resize-none overflow-y-auto`;
const emailPattern = String.raw`[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[^\s@.]{2,}`;

function NameField({ english, id }: { english: boolean; id: string }) {
  const [name, setName] = useState('');

  return (
    <label className="grid gap-2 text-sm">
      {english ? 'Your name' : 'Ваше имя'} *
      <input
        id={id}
        name="name"
        autoComplete="name"
        required
        value={name}
        onChange={event => setName(event.currentTarget.value.replace(/[^\p{L}\s'-]/gu, ''))}
        placeholder={english ? 'John' : 'Иван'}
        className={control}
      />
    </label>
  );
}

function PhoneField({ english, id }: { english: boolean; id: string }) {
  const [digits, setDigits] = useState('');

  function updatePhone(value: string) {
    let nextDigits = value.replace(/\D/g, '');
    if (nextDigits.length > 10 && /^[78]/.test(nextDigits)) nextDigits = nextDigits.slice(1);
    setDigits(nextDigits.slice(0, 10));
  }

  return (
    <label className="grid gap-2 text-sm">
      {english ? 'Phone' : 'Телефон'} *
      <span className="flex min-h-11 overflow-hidden rounded-sm border border-[#6A2C3E]/25 bg-transparent focus-within:ring-2 focus-within:ring-[#6A2C3E]">
        <span className="flex items-center border-r border-[#6A2C3E]/25 px-4 text-sm" aria-hidden="true">+7</span>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={digits}
          onChange={event => updatePhone(event.currentTarget.value)}
          required
          pattern="[0-9]{10}"
          title={english ? 'Enter 10 digits after +7.' : 'Введите 10 цифр номера после +7.'}
          placeholder="9000000000"
          className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
        />
        <input type="hidden" name="phone" value={`+7${digits}`} />
      </span>
    </label>
  );
}

function EmailField({ english }: { english: boolean }) {
  return (
    <label className="grid gap-2 text-sm">
      Email *
      <input
        name="email"
        type="email"
        autoComplete="email"
        required
        pattern={emailPattern}
        title={english ? 'Enter an email in the format name@example.com.' : 'Введите email в формате name@example.ru.'}
        placeholder="company@example.ru"
        className={control}
      />
    </label>
  );
}

function ContactDepartmentField({
  value,
  onChange,
  english,
}: {
  value: ContactDepartment;
  onChange: (department: ContactDepartment) => void;
  english: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm">
      {english ? 'Question topic' : 'Тема вопроса'}
      <select
        name="department"
        value={value}
        onChange={event => {
          const department = event.currentTarget.value;
          if (department === 'dealer' || department === 'company-details') onChange(department);
        }}
        className={control}
      >
        <option value="dealer">{english ? 'Dealer in Russia' : 'Информация о поставке'}</option>
        <option value="company-details">{english ? 'Company details' : 'Информация о предприятии'}</option>
      </select>
    </label>
  );
}

function AnimatedCounter() {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.8 });
  const count = useMotionValue(0);
  const roundedCount = useTransform(count, value => Math.round(value));2-

  useEffect(() => {
    if (!isInView) return;
    const animation = animate(count, 100, { duration: 1.4, ease: 'easeOut' });
    return () => animation.stop();
  }, [count, isInView]);

  return <motion.span ref={ref} className="text-[120px] font-medium leading-none tracking-[-0.07em]">{roundedCount}</motion.span>;
}

function ProductCard({
  product,
  index,
  english,
  tr,
  onQuote,
}: {
  product: RiceProduct;
  index: number;
  english: boolean;
  tr: Translate;
  onQuote: (product: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [hoverDismissed, setHoverDismissed] = useState(false);
  const showDetails = expanded || (hovered && !hoverDismissed);
  const title = english ? index === 2 ? 'Broken rice' : 'Polished rice' : product.name;
  const grade = english ? ['Grade one', 'Grade two', 'Food grade'][index] : product.type;
  const note = english
    ? ['A versatile choice for your business', 'A balance of value and quality', 'For food production and ingredients'][index]
    : product.note;
  const tag = english ? ['Bestseller', 'For processing', 'Industrial'][index] : product.tag;
  const disclosure = showDetails
    ? 'grid-rows-[1fr] translate-y-0 opacity-100'
    : 'grid-rows-[0fr] translate-y-2 opacity-0';

  return (
    <article
      onMouseEnter={() => {
        setHovered(true);
        setHoverDismissed(false);
      }}
      onMouseLeave={() => {
        setHovered(false);
        setHoverDismissed(false);
      }}
      className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-white/40 bg-[#49362b] transition duration-300 lg:hover:-translate-y-1 lg:hover:shadow-[0_18px_40px_rgba(51,35,20,0.2)] md:aspect-[4/3]"
    >
      <Photo
        src={`${import.meta.env.BASE_URL}/images/${product.image}`}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover transition duration-700 lg:group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/5" />
      <button
        type="button"
        onClick={() => {
          if (expanded) {
            setExpanded(false);
            if (hovered) setHoverDismissed(true);
          } else {
            setExpanded(true);
          }
        }}
        aria-expanded={showDetails}
        aria-label={`${tr(expanded ? 'Скрыть подробности:' : 'Показать подробности:', expanded ? 'Hide details for' : 'Show details for')} ${title}`}
        className="absolute inset-0 z-10 cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F3D899]"
      />
      <span className={`pointer-events-none absolute right-0 top-0 z-20 rounded-bl-[28px] bg-[#F3D899] px-4 pb-3 pt-2 text-[10px] font-bold uppercase tracking-wide text-[#333] transition-opacity sm:px-5 sm:text-xs ${showDetails ? 'opacity-100' : 'opacity-0'}`}>
        {tr('ЦЕНА', 'PRICE')}
      </span>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 text-white sm:p-5">
        <span className={`mb-2 inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-medium backdrop-blur-sm transition-opacity sm:text-xs ${showDetails ? 'opacity-100' : 'opacity-0'}`}>{tag}</span>
        <h3 className="text-lg font-medium leading-tight tracking-[-0.03em] sm:text-2xl">{title}</h3>
        <div className={`grid transition-all duration-300 ${disclosure}`}>
          <div className="overflow-hidden">
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F3D899] sm:text-xs">{grade}</p>
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-white/85 sm:text-sm">{note}</p>
            <button
              type="button"
              onClick={() => onQuote(`${product.name}, ${product.type}`)}
              className="pointer-events-auto mt-3 inline-flex min-h-9 items-center gap-2 rounded-full bg-[#F3D899] px-4 text-xs font-semibold text-[#333] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:min-h-10 sm:text-sm"
            >
              {tr('Узнать цену', 'Get a quote')}
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function Modal({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#1f1918]/65 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={event => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="my-auto w-full max-w-[560px] rounded-2xl bg-[#F4EBD9] p-6 shadow-2xl sm:p-9"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
    const existing = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const viewport = existing ?? document.createElement('meta');
    const previous = viewport.getAttribute('content');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width, initial-scale=1.0, viewport-fit=cover';
    if (!existing) document.head.appendChild(viewport);
    return () => {
      if (!existing) viewport.remove();
      else if (previous !== null) viewport.content = previous;
      else viewport.removeAttribute('content');
    };
  }, []);
  const [english, setEnglish] = useState(() => isEnglishPath(window.location.pathname));
  const [menu, setMenu] = useState(false);
  const [pendingSection, setPendingSection] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('top');
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const [department, setDepartment] = useState<ContactDepartment>('dealer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalComment, setModalComment] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalDepartment, setModalDepartment] = useState<ContactDepartment>('dealer');
  const [modalIsSubmitting, setModalIsSubmitting] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const tr = (ru: string, en: string) => english ? en : ru;
  const changeLanguage = (nextEnglish: boolean) => {
    setEnglish(nextEnglish);
    
    const base = import.meta.env.BASE_URL;
    const nextPath = nextEnglish ? `${base}en` : base;
    
    const nextUrl = `${nextPath}${window.location.search}`;
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState(null, '', nextUrl);
    }
  };
  const scrollToSection = (id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const scrollToTop = () => scrollToSection('top');
  const goContact = (product?: string, nextDepartment: ContactDepartment = 'dealer') => {
    const initialComment = product ? `${tr('Интересует оптовая поставка:', 'Wholesale enquiry:')} ${product}` : '';
    setComment(initialComment);
    setModalComment(initialComment);
    setDepartment(nextDepartment);
    setModalDepartment(nextDepartment);
    setModalMessage('');
    setModalOpen(true);
    setMenu(false);
  };
  useEffect(() => {
    if (!modalOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setModalOpen(false);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    document.getElementById('modal-name')?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
      previousFocus?.focus();
    };
  }, [modalOpen]);
  useEffect(() => {
    const syncLanguageFromPath = () => setEnglish(isEnglishPath(window.location.pathname));
    window.addEventListener('popstate', syncLanguageFromPath);
    return () => window.removeEventListener('popstate', syncLanguageFromPath);
  }, []);
  useEffect(() => {
    document.documentElement.lang = english ? 'en' : 'ru';
    document.title = english ? 'Kuban rice — Zernovye Resheniya' : 'Кубанский рис — Зерновые Решения';
  }, [english]);
  useEffect(() => {
    if (!menu) return;
    const closeOnScrollIntent = () => setMenu(false);
    window.addEventListener('wheel', closeOnScrollIntent, { passive: true });
    window.addEventListener('touchmove', closeOnScrollIntent, { passive: true });
    return () => {
      window.removeEventListener('wheel', closeOnScrollIntent);
      window.removeEventListener('touchmove', closeOnScrollIntent);
    };
  }, [menu]);
  const nav = [
    ['top', tr('Главная', 'Main')],
    ['about', tr('О компании', 'About us')],
    ['advantages', tr('Преимущества', 'Advantages')],
    ['products', tr('Продукция', 'Products')],
    ['documents', tr('Документы', 'Documentation')],
    ['contacts', tr('Контакты', 'Contact us')],
  ];
  useEffect(() => {
    let frame = 0;
    const updateActiveSection = () => {
      frame = 0;
      const activationLine = (document.querySelector('header')?.getBoundingClientRect().height ?? 0) + 32;
      let nextSection = 'top';
      for (const id of ['top', 'about', 'advantages', 'products', 'documents', 'contacts']) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= activationLine) nextSection = id;
      }
      setActiveSection(current => current === nextSection ? current : nextSection);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActiveSection);
    };
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    updateActiveSection();
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  async function handleContactSubmit(
    event: FormEvent<HTMLFormElement>,
    setStatus: (status: string) => void,
    setSubmitting: (submitting: boolean) => void,
  ) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    setStatus(tr('Отправляем заявку…', 'Sending your request…'));
    setSubmitting(true);

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/contact.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`Contact API returned ${response.status}`);
      const result: unknown = await response.json();
      if (typeof result !== 'object' || result === null || !('ok' in result) || result.ok !== true) {
        throw new Error('Contact API returned an invalid success response');
      }
      setStatus(tr('Заявка отправлена. Мы свяжемся с вами.', 'Your request has been sent. We will be in touch.'));
    } catch (error) {
      console.error('Contact form submission failed:', error);
      setStatus(tr('Не удалось отправить заявку. Попробуйте позже или напишите на info@zr-agro.ru.', 'We could not send your request. Please try again later or email info@zr-agro.ru.'));
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <div className="min-h-screen overflow-x-clip bg-[#F4EBD9] font-sans text-[#333333] selection:bg-[#6A2C3E] selection:text-white">
      <header className="safe-area-top sticky top-0 z-40 border-b border-[#333333]/10 bg-[#F4EBD9]">
        <div className="relative z-20 mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 md:h-24 md:gap-6 md:px-6 lg:px-14">
          <button type="button" onClick={scrollToTop} className="flex min-h-11 min-w-0 items-center text-left focus-visible:ring-2 focus-visible:ring-[#6A2C3E]" aria-label="Зерновые Решения — главная">
            <img src={`${import.meta.env.BASE_URL}/images/logo-burgundy.png`} alt="" className="h-10 w-24 object-contain sm:h-12 sm:w-28 md:h-16 md:w-36" />
          </button>
          <nav className="hidden items-center gap-0.5 rounded-full border border-[#6A2C3E]/15 bg-[#fffdf8]/70 p-1 shadow-sm backdrop-blur-md lg:flex" aria-label="Основная навигация">
            {nav.map(([id, label]) => <button type="button" key={id} onClick={() => scrollToSection(id)} aria-current={activeSection === id ? 'location' : undefined} className={`flex min-h-10 items-center whitespace-nowrap rounded-full px-2 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A2C3E] xl:px-3 xl:text-sm ${activeSection === id ? 'bg-white font-semibold text-[#6A2C3E] shadow-sm' : 'text-[#333333] hover:bg-[#F4EBD9]'}`}>{label}</button>)}
          </nav>
          <div className="flex shrink-0 items-center gap-3 md:gap-7">
            <div className="hidden items-center gap-2 text-xs sm:flex">
              <button onClick={() => changeLanguage(false)} aria-pressed={!english} className={`min-h-11 px-1 ${!english ? 'font-bold text-[#6A2C3E]' : 'text-[#655f56]'}`}>RU</button>
              <span className="text-[#817867]">/</span>
              <button onClick={() => changeLanguage(true)} aria-pressed={english} className={`min-h-11 px-1 ${english ? 'font-bold text-[#6A2C3E]' : 'text-[#655f56]'}`}>EN</button>
            </div>
            <button
              aria-label={menu ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A2C3E] focus-visible:ring-offset-2 lg:hidden ${menu ? 'bg-[#6A2C3E] text-white shadow-md hover:bg-[#542231]' : 'text-[#333333] hover:bg-[#6A2C3E]/10'}`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={menu ? 'close' : 'menu'}
                  className="flex"
                  initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                >
                  <Icon name={menu ? 'close' : 'menu'} />
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {menu && (
            <motion.button
              type="button"
              aria-label={tr('Закрыть меню', 'Close menu')}
              onClick={() => setMenu(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-0 cursor-default bg-black/25 backdrop-blur-[2px] lg:hidden"
            />
          )}
        </AnimatePresence>
        <AnimatePresence
          initial={false}
          onExitComplete={() => {
            if (!pendingSection) return;
            scrollToSection(pendingSection);
            setPendingSection(null);
          }}
        >
          {menu && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
              className="absolute inset-x-0 top-full z-10 overflow-hidden border-t border-[#333]/10 bg-[#F4EBD9] shadow-xl lg:hidden"
              aria-label={tr('Мобильная навигация', 'Mobile navigation')}
            >
              <div className="flex flex-col px-6 pb-5 pt-2">
                {nav.map(([id, label]) => <button type="button" onClick={() => { setPendingSection(id); setMenu(false); }} key={id} aria-current={activeSection === id ? 'location' : undefined} className={`min-h-11 text-left text-sm ${activeSection === id ? 'font-semibold text-[#6A2C3E]' : ''}`}>{label}</button>)}
                <button onClick={() => changeLanguage(!english)} className="min-h-11 text-left text-sm">Язык / Language: {english ? 'EN' : 'RU'}</button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main>
        <section id="top" className="relative isolate flex min-h-[650px] items-center bg-[#39423a] text-white lg:min-h-[690px]">
          <Photo src={`${import.meta.env.BASE_URL}/images/factory-exterior.png`} alt="Рисовый завод и техника на территории предприятия" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#18251f]/85 via-[#18251f]/55 to-[#18251f]/10" />
          <div className="mx-auto w-full max-w-[1440px] px-6 pb-28 pt-20 lg:px-14">
            <div className="mb-8 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-[#F3D899]"><span className="h-px w-8 bg-[#F3D899]" />{tr('Выращено на Кубани. Создано для бизнеса.', 'Grown in Kuban. Made for business.')}</div>
            <h1 className="max-w-[820px] text-[44px] font-medium leading-[1.1] tracking-[-0.045em] md:text-[64px] lg:text-[76px]">{tr('Кубанский рис', 'Kuban rice')}<br />{tr('напрямую', 'direct from')}<br />{tr('от производителя', 'the manufacturer')}</h1>
            <p className="mt-7 max-w-[470px] text-base leading-relaxed text-[#f1eee6] md:text-lg">{tr('Оптовые поставки для предприятий', 'Wholesale supplies for enterprises')}<br className="hidden sm:block" /> {tr('и торговых сетей', 'and retail chains')}</p>
            <button onClick={() => goContact()} className="mt-9 flex min-h-14 items-center gap-12 rounded-sm bg-[#F3D899] px-7 text-sm font-medium text-[#3f3027] transition hover:bg-[#ffe8b4] focus-visible:ring-2 focus-visible:ring-white">{tr('Обсудить условия', 'Discuss terms')}<Icon name="arrow" className="h-5 w-5" /></button>
          </div>
          <div className="absolute inset-x-6 bottom-5 mx-auto flex max-w-[1328px] items-center justify-between border-t border-white/30 py-5 text-xs text-[#f1eee6] lg:inset-x-14">
            <span className="flex items-center gap-2"><Icon name="pin" className="h-4 w-4" />{tr('Краснодарский край, Россия', 'Krasnodar region, Russia')}</span>
            <span className="hidden uppercase tracking-[0.15em] sm:block">{tr('Надёжность в каждом зерне', 'Reliability in every grain')}</span>
            <button type="button" onClick={() => scrollToSection('about')} aria-label={tr('О компании', 'About us')} className="flex h-11 w-11 rotate-90 items-center justify-center"><Icon name="arrow" /></button>
          </div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
          aria-label={tr('Преимущества компании', 'Company highlights')}
          className="relative z-10 mx-auto -mt-4 grid max-w-[1328px] grid-cols-2 gap-5 rounded-xl border border-[#6A2C3E]/10 bg-[#fffdf8] px-6 py-6 shadow-[0_12px_36px_rgba(51,35,20,0.08)] md:grid-cols-4 md:gap-8 md:px-10 md:py-7"
        >
          {[
            { icon: 'factory' as const, ru: 'Собственное производство', en: 'In-house production' },
            { icon: 'shield' as const, ru: 'Соответствие ГОСТ ', en: 'GOST certified' },
            { icon: 'grain' as const, ru: 'До 100 тонн в сутки', en: 'Up to 100 tonnes daily' },
            { icon: 'cycle' as const, ru: 'Полный цикл обработки', en: 'Full processing cycle' },
          ].map(item => (
            <div key={item.ru} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4EBD9] text-[#6A2C3E]"><Icon name={item.icon} className="h-5 w-5" /></span>
              <span className="text-xs font-medium leading-5 text-[#433b32] md:text-sm">{tr(item.ru, item.en)}</span>
            </div>
          ))}
        </motion.section>

        <motion.section id="about" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.55 }} className="mx-auto grid max-w-[1440px] scroll-mt-28 gap-12 px-6 py-20 lg:grid-cols-[1.5fr_1fr] lg:gap-24 lg:px-14 lg:py-28">
          <div className="min-w-0">
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.2em] text-[#6A2C3E]">01 / {tr('О компании', 'About us')}</p>
            <h2 className="max-w-[650px] text-4xl font-medium leading-[1.16] tracking-[-0.035em] lg:text-[46px]">{tr('Производство в сердце аграрного региона', 'Production at the heart of an agricultural region')}</h2>
            <p className="mt-6 max-w-[610px] text-sm leading-7 text-[#655f56]">{tr('«Зерновые Решения» — производитель рисовой продукции в Краснодарском крае. Мы объединяем опыт аграрного региона и современные технологии, чтобы ваш бизнес получал качественный продукт на стабильных условиях.', 'Zernovye Resheniya produces rice in the Krasnodar region. We combine agricultural expertise and modern technology to supply your business with quality products on reliable terms.')}</p>
            <div id="advantages" className="mt-10 grid scroll-mt-32 gap-x-7 gap-y-8 sm:grid-cols-2">
              {features.map((f, i) => <div key={f.title} className="flex gap-4"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#6A2C3E]/20 text-[#6A2C3E]"><Icon name={f.icon} className="h-6 w-6" /></div><div><h3 className="text-sm font-semibold">{english ? ['Full production cycle', 'Modern equipment', 'Agricultural cluster', 'Quality control'][i] : f.title}</h3><p className="mt-1.5 text-sm leading-6 text-[#655f56]">{english ? ['From raw grain to dispatch', 'Careful processing of every grain', 'Close to the rice fields of Kuban', 'Checks at every stage'][i] : f.text}</p></div></div>)}
            </div>
          </div>
          <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-2xl bg-[#6A2C3E] p-9 text-white lg:p-11">
            <div className="flex items-start justify-between"><span className="text-xs uppercase leading-5 tracking-[0.18em] text-[#F3D899]">{tr('Мощность', 'Production')}<br />{tr('производства', 'capacity')}</span><Icon name="factory" className="h-8 w-8 text-[#F3D899]" /></div>
            <div className="py-7"><div className="flex items-baseline gap-3"><span className="text-3xl font-light">{tr('До', 'Up to')}</span><AnimatedCounter /></div><p className="mt-3 text-2xl text-[#F3D899]">{tr('тонн в сутки', 'tonnes per day')}</p></div>
            <div className="border-t border-white/25 pt-5 text-sm leading-6 text-[#f1dde1]">{tr('Промышленный масштаб.', 'Industrial scale.')}<br />{tr('Индивидуальный подход к каждой поставке.', 'Individual care for every delivery.')}</div>
            <Icon name="grain" className="pointer-events-none absolute -bottom-8 -right-5 h-56 w-56 rotate-[-25deg] text-white/5" />
          </div>
        </motion.section>

        <motion.section id="products" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.55 }} className="scroll-mt-24 border-y border-[#66563e]/15 bg-[#eee4d1] px-6 py-20 lg:px-14 lg:py-24">
          <div className="mx-auto max-w-[1328px]">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6"><div><p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-[#6A2C3E]">02 / {tr('Наша продукция', 'Our products')}</p><h2 className="text-4xl font-medium tracking-[-0.035em] lg:text-[46px]">{tr('Рисовая продукция', 'Rice products')}</h2></div><p className="max-w-[360px] text-sm leading-6 text-[#655f56]">{tr('Качество, на которое можно положиться. Решения под задачи вашего производства.', 'Quality you can rely on. Solutions tailored to your production needs.')}</p></div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {products.map((product, index) => (
                <ProductCard
                  key={product.type}
                  product={product}
                  index={index}
                  english={english}
                  tr={tr}
                  onQuote={goContact}
                />
              ))}
            </div>
            <p className="mt-7 text-center text-sm text-[#655f56]">{tr('Фасовка и объём поставки — под потребности вашего бизнеса', 'Packaging and delivery volume tailored to your business')}</p>
          </div>
        </motion.section>

        <motion.section id="documents" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.55 }} className="mx-auto grid max-w-[1440px] scroll-mt-24 gap-12 px-6 py-20 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-14 lg:py-28">
          <FactoryGallery english={english} tr={tr} />
          <div><p className="mb-5 text-xs font-medium uppercase tracking-[0.2em] text-[#6A2C3E]">03 / {tr('Качество и доверие', 'Quality & trust')}</p><h2 className="text-4xl font-medium leading-[1.16] tracking-[-0.035em] lg:text-[44px]">{tr('Документы подтверждают соответствие', 'Documented quality and compliance')}</h2><p className="mt-5 text-sm leading-7 text-[#655f56]">{tr('Наша продукция соответствует требованиям отраслевых стандартов. Предоставляем сопроводительные документы на каждую партию.', 'Our products meet industry standards. Supporting documentation is available for every batch.')}</p>
            <div className="my-6 grid gap-2">{certificates.map(certificate => <a key={certificate.file} href={`${import.meta.env.BASE_URL}/certificates/${encodeURIComponent(certificate.file)}`} download={certificate.file} className="group flex min-h-14 items-center gap-3 rounded-lg border border-[#6A2C3E]/15 bg-[#fffdf8]/70 px-4 text-left transition hover:border-[#6A2C3E]/50 hover:bg-[#fffdf8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A2C3E]"><Icon name="file" className="h-5 w-5 text-[#6A2C3E]" /><span className="flex-1 text-sm font-medium">{certificate.title[english ? 1 : 0]}</span><span className="text-xs text-[#655f56]">{tr('Скачать', 'Download')}</span><Icon name="arrow" className="h-4 w-4 text-[#6A2C3E] transition-transform group-hover:translate-x-1" /></a>)}</div>
          </div>
        </motion.section>

        <motion.section id="contacts" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55 }} className="scroll-mt-24 border-t border-[#333]/15 px-6 py-20 lg:px-14 lg:py-24">
          <div className="mx-auto grid max-w-[1328px] gap-12 lg:grid-cols-2 lg:gap-24">
            <div><p className="mb-5 text-xs font-medium uppercase tracking-[0.2em] text-[#6A2C3E]">04 / {tr('Начнём сотрудничество', 'Let’s work together')}</p><h2 className="max-w-lg text-4xl font-medium leading-[1.16] tracking-[-0.035em] lg:text-[48px]">{tr('Кубанский рис для вашего бизнеса', 'Kuban rice for your business')}</h2><p className="mt-6 max-w-md text-sm leading-7 text-[#655f56]">{tr('Расскажите о ваших задачах — обсудим ассортимент, объёмы и условия поставки.', 'Tell us what you need — let’s discuss products, volumes and delivery terms.')}</p><a href="mailto:info@zr-agro.ru" className="mt-9 inline-flex min-h-11 items-center gap-6 border-b border-[#6A2C3E]/30 text-2xl text-[#6A2C3E]">info@zr-agro.ru<Icon name="arrow" className="h-5 w-5" /></a><p className="mt-5 flex items-start gap-2 text-sm leading-6 text-[#655f56]"><Icon name="pin" className="mt-1 h-4 w-4" /><span>{tr('Россия, Краснодарский край,', 'Russia, Krasnodar region,')}<br />{tr('Красноармейский район, станица Полтавская', 'Krasnoarmeysky district, Poltavskaya stanitsa')}</span></p></div>
            <form onSubmit={event => handleContactSubmit(event, setMessage, setIsSubmitting)} className="grid content-start gap-5">
              <div className="grid gap-5 sm:grid-cols-2"><NameField id="contact-name" english={english} /><PhoneField id="contact-phone" english={english} /></div>
              <label className="grid gap-2 text-sm">{tr('Компания', 'Company')}<input id="contact-company" name="company" autoComplete="off" placeholder={english ? 'Company name' : 'ООО «Ваша компания»'} className={control} /></label>
              <ContactDepartmentField value={department} onChange={setDepartment} english={english} />
              <EmailField english={english} />
              <label className="grid gap-2 text-sm">{tr('Комментарий', 'Comment')}<textarea name="comment" rows={3} value={comment} onChange={e => setComment(e.target.value)} placeholder={tr('Продукция, объём и пожелания к поставке', 'Products, volume and delivery requirements')} className={commentField} /></label>
              <div className="flex flex-wrap items-center gap-5"><button type="submit" disabled={isSubmitting} className="flex min-h-13 items-center gap-14 rounded-sm bg-[#6A2C3E] px-7 text-sm text-white hover:bg-[#512132] focus-visible:ring-2 focus-visible:ring-[#6A2C3E] disabled:cursor-wait disabled:opacity-70">{isSubmitting ? tr('Отправка…', 'Sending…') : tr('Отправить', 'Submit')}<Icon name="arrow" className="h-4 w-4" /></button><p className="max-w-[260px] text-xs leading-5 text-[#655f56]"></p></div>
              {message && <p role="status" className="border-l-2 border-[#6A2C3E] pl-4 text-sm leading-6 text-[#6A2C3E]">{message}</p>}
            </form>
          </div>
        </motion.section>
      </main>
      <footer className="bg-[#6A2C3E] px-6 py-10 text-white lg:px-14">
        <div className="mx-auto mb-9 max-w-[1328px] border-b border-white/20 pb-9">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-medium tracking-tight">{tr('Ваш партнёр в стабильных поставках', 'Your partner for reliable supplies')}</h2>
          </div>
          <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
            <div className="min-w-0">
              <h3 className="mb-4 text-sm font-semibold text-[#F3D899]">{tr('Оптовым покупателям', 'Wholesale buyers')}</h3>
              <dl className="space-y-3 text-sm leading-6 text-[#f1dde1]">
                {[
                  [tr('Минимальная партия', 'Minimum order'), tr('от 20 тонн', 'from 20 tonnes')],
                  [tr('Фасовка', 'Packaging'), tr('мешки 25 / 50 кг, биг-бэги', '25 / 50 kg bags, bulk bags')],
                  [tr('Оплата', 'Payment'), tr('безналичный расчёт с НДС', 'bank transfer, VAT included')],
                  [tr('Сотрудничество', 'Partnership'), tr('разовые и регулярные поставки', 'one-off and recurring orders')],
                ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="text-white">{value}</dd></div>)}
              </dl>
            </div>
            <div className="min-w-0">
              <h3 className="mb-4 text-sm font-semibold text-[#F3D899]">{tr('Доставка и отгрузка', 'Delivery & dispatch')}</h3>
              <ul className="space-y-3 text-sm leading-6 text-[#f1dde1]">
                {[tr('Самовывоз со склада в Краснодарском крае', 'Collection from our Krasnodar region warehouse'), tr('Автомобильные поставки по России', 'Road freight throughout Russia'), tr('Отгрузка: пн–пт, 08:00–17:00 (МСК)', 'Dispatch: Mon–Fri, 08:00–17:00 (MSK)'), tr('Сроки и стоимость рассчитываем под ваш маршрут', 'Lead times and costs quoted for your route')].map(item => <li key={item}>{item}</li>)}
              </ul>
              <button onClick={() => goContact(tr('Прошу рассчитать стоимость и сроки доставки.', 'Please quote delivery costs and lead times.'))} className="mt-4 flex min-h-11 items-center gap-3 text-sm text-[#F3D899] underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-[#F3D899]">{tr('Рассчитать доставку', 'Request delivery quote')}</button>
            </div>
            <div className="min-w-0">
              <h3 className="mb-2 text-sm font-semibold text-[#F3D899]">ООО «Джорджия»</h3>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-[#F3D899]">{tr('Дилер по РФ', 'Distributor across Russia')}</p>
              <p className="text-sm leading-6 text-[#f1dde1]">{tr('Ваш надёжный поставщик рисовой крупы напрямую от производителя', 'Your reliable supplier of rice groats directly from the manufacturer')}</p>
              <p className="mt-3 text-sm leading-6 text-[#f1dde1]">{tr('Адрес:', 'Address:')} 129594, г. Москва,<br />ул. 2-я Марьиной Рощи, д. 2А.</p>
              <div className="mt-3">
                <p className="text-sm leading-6 text-[#f1dde1]">{tr('Телефоны:', 'Phone numbers:')}</p>
                <div className="flex flex-col items-start">
                  {[
                    { label: '+7(495)640-86-36', href: 'tel:+74956408636' },
                    { label: '+7(495)640-86-37', href: 'tel:+74956408637' },
                    { label: '+7(495)640-86-38', href: 'tel:+74956408638' },
                  ].map(phone => (
                    <a key={phone.href} href={phone.href} className="text-sm leading-6 text-[#F3D899] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D899]">{phone.label}</a>
                  ))}
                </div>
              </div>
              <button type="button" onClick={() => goContact(undefined, 'dealer')} className="mt-2 inline-flex min-h-11 items-center text-left text-sm text-[#F3D899] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D899]">{tr('Связаться с дилером', 'Contact the dealer')}</button>
            </div>
            <div className="min-w-0">
              <h3 className="mb-4 text-sm font-semibold text-[#F3D899]">{tr('Реквизиты компании', 'Company details')}</h3>
              <p className="text-sm leading-6">ООО «Зерновые Решения»</p>
              <dl className="mt-3 space-y-2 text-sm leading-6 text-[#f1dde1]">
                {[['ИНН / TIN', '2369010595'], ['КПП / KPP', '236901001']].map(([label, value]) => <div key={label}><dt className="inline">{label}: </dt><dd className="inline break-words">{value}</dd></div>)}
                <div>
                  <dt>ОГРН / PSRN: 1232300071574</dt>
                  <dd className="break-words">от 8 декабря 2023 г.</dd>
                </div>
                <div>
                  <dt>Юр. адрес / Legal address:</dt>
                  <dd className="break-words">353730, Россия, Краснодарский край,<br />Каневской район, станица Каневская,<br />ул. Хлеборобная, 63</dd>
                </div>
              </dl>
              <button onClick={() => goContact(tr('Прошу направить карточку предприятия и реквизиты.', 'Please send your company details.'), 'company-details')} className="mt-3 min-h-11 text-left text-sm text-[#F3D899] underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-[#F3D899]">{tr('Запросить карточку предприятия', 'Request company details')}</button>
            </div>
          </div>
        </div>
        <div className="mx-auto grid max-w-[1328px] grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-6 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-12">
          <button type="button" onClick={scrollToTop} className="col-span-2 flex items-center text-left md:col-span-1"><img src={`${import.meta.env.BASE_URL}/images/logo-cream.png`} alt="Зерновые Решения" className="h-14 w-32 object-contain md:h-16 md:w-36" /></button>
          <div className="min-w-0 md:justify-self-center">
            <p className="text-xs leading-5 text-[#f1dde1]">© ООО «Зерновые Решения» 2026</p>
          </div>
          <button onClick={() => changeLanguage(!english)} className="min-h-11 whitespace-nowrap text-xs focus-visible:ring-2 focus-visible:ring-[#F3D899]" aria-label="Сменить язык">RU / EN<span className="ml-3 text-[#F3D899]">{english ? 'EN' : 'RU'}</span></button>
        </div>
        <details id="privacy" open={privacyOpen} onToggle={event => setPrivacyOpen(event.currentTarget.open)} className="mx-auto mt-8 max-w-[1328px] border-t border-white/15 pt-5 text-sm text-[#f1dde1]">
          <summary className="min-h-11 cursor-pointer font-medium text-[#F3D899] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D899]">{tr('Политика конфиденциальности', 'Privacy policy')}</summary>
          <div className="max-w-3xl space-y-3 pb-3 text-xs leading-5">
            <p>{tr('ООО «Зерновые Решения» использует указанные в форме имя, компанию, телефон, email, выбранный отдел и комментарий только для рассмотрения обращения и связи с вами. После подключения серверного обработчика заявка будет направляться на почту выбранного отдела через Yandex Mail. Данные не публикуются и не используются для рекламных рассылок без отдельного согласия.', 'Zernovye Resheniya LLC uses the name, company, phone number, email, selected department and comment entered in the form only to handle your enquiry and contact you. Once the server handler is connected, requests will be sent to the selected department by email through Yandex Mail. Your information is not published or used for marketing emails without separate consent.')}</p>
            <p>{tr('Сейчас серверный обработчик ещё не подключён: сайт не отправляет и не сохраняет введённые в форму данные. Для связи напишите на info@zr-agro.ru. Вопросы об обработке персональных данных также можно направить на этот адрес.', 'The server handler is not connected yet: this website does not send or store information entered in the form. To contact us, email info@zr-agro.ru. Questions about personal data processing can also be sent to this address.')}</p>
          </div>
        </details>
      </footer>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="mb-6 flex items-start justify-between gap-5">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-[#6A2C3E]">{tr('Обсудим сотрудничество', 'Let’s discuss a partnership')}</p>
            <h2 id="modal-title" className="text-3xl font-medium leading-tight tracking-[-0.03em]">{tr('Связаться с нами', 'Contact us')}</h2>
          </div>
          <button type="button" onClick={() => setModalOpen(false)} aria-label={tr('Закрыть окно', 'Close dialog')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition hover:bg-[#6A2C3E]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A2C3E]"><Icon name="close" className="h-5 w-5" /></button>
        </div>
        <form onSubmit={event => handleContactSubmit(event, setModalMessage, setModalIsSubmitting)} className="grid gap-4">
          <NameField id="modal-name" english={english} />
          <label className="grid gap-2 text-sm">{tr('Компания', 'Company')}<input id="modal-company" name="company" autoComplete="off" placeholder={english ? 'Company name' : 'ООО «Ваша компания»'} className={control} /></label>
          <ContactDepartmentField value={modalDepartment} onChange={setModalDepartment} english={english} />
          <div className="grid gap-4 sm:grid-cols-2">
            <PhoneField id="modal-phone" english={english} />
            <EmailField english={english} />
          </div>
          <label className="grid gap-2 text-sm">{tr('Комментарий', 'Comment')}<textarea name="comment" rows={3} value={modalComment} onChange={event => setModalComment(event.target.value)} placeholder={tr('Продукция, объём и пожелания к поставке', 'Products, volume and delivery requirements')} className={commentField} /></label>
          <button type="submit" disabled={modalIsSubmitting} className="mt-1 flex min-h-13 items-center justify-between rounded-sm bg-[#6A2C3E] px-6 text-sm text-white transition hover:bg-[#512132] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A2C3E] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70">{modalIsSubmitting ? tr('Отправка…', 'Sending…') : tr('Отправить заявку', 'Send enquiry')}<Icon name="arrow" className="h-4 w-4" /></button>
          {modalMessage && <p role="status" className="border-l-2 border-[#6A2C3E] pl-4 text-sm leading-6 text-[#6A2C3E]">{modalMessage}</p>}
        </form>
      </Modal>
    </div>
  );
}
