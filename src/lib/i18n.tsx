import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export const LANGS = [
  { code: "kk", label: "Қазақша", short: "ҚАЗ" },
  { code: "ru", label: "Русский", short: "РУС" },
  { code: "en", label: "English", short: "ENG" },
] as const;

export type Lang = (typeof LANGS)[number]["code"];

type Dict = Record<string, string>;

const ru: Dict = {
  "nav.home": "Главная",
  "nav.upload": "Загрузка",
  "nav.journal": "Заметки",
  "nav.map": "Карта",
  "nav.biologist": "Биолог",
  "nav.identify": "Определить растение",

  "home.eyebrow": "Flora · KZ",
  "home.species": "51 вид",
  "home.lead":
    "Открытый проект сбора данных о дикой флоре Казахстана. Фотографируйте растения — биологи размечают виды, из этого рождается национальный датасет.",
  "home.cta": "Определить растение",
  "home.featuresTitle": "Возможности",
  "home.f1": "Определить",
  "home.f1s": "Фото → результат",
  "home.f2": "Загрузка",
  "home.f2s": "До 200 снимков разом",
  "home.f3": "Дневник",
  "home.f3s": "Полевые наблюдения",
  "home.f4": "Панель биолога",
  "home.f4s": "Разметка в один клик",
  "home.redTitle": "487 видов Казахстана под охраной",
  "home.redText":
    "Каждое наблюдение помогает биологам отслеживать состояние популяций эндемиков — от тюльпана Грейга до яблони Сиверса.",
  "home.redLabel": "Красная книга",
  "home.collection": "Из коллекции",
  "home.herbarium": "Гербарий",
  "home.footer": "Flora KZ · открытый научный проект о дикой флоре Казахстана",

  "identify.badge": "Модель · определение по фото",
  "identify.title": "Определить растение",
  "identify.lead":
    "Снимите цветок, лист или общий вид растения. Чем ближе кадр, тем точнее результат.",
  "identify.upload": "Загрузить фотографию",
  "identify.formats": "JPG или PNG, до 10 МБ",
  "identify.analyzing": "Модель анализирует снимок…",
  "identify.another": "Другое фото",
  "identify.family": "Семейство",
  "identify.range": "Ареал",
  "identify.notReady":
    "Модель ещё не подключена. Положите файл model.pt в папку backend/ml — и определение заработает.",
  "identify.offline": "Нет связи с сервером модели",

  "upload.title": "Загрузка фотографий",
  "upload.lead":
    "Выберите до 200 снимков. Без интернета всё сохранится на устройстве и отправится автоматически, когда сеть появится.",
  "upload.camera": "Камера",
  "upload.gallery": "Галерея",
  "upload.selected": "Выбрано снимков",
  "upload.limit": "Лимит — 200 фотографий за раз",
  "upload.place": "Место (необязательно)",
  "upload.email": "Email (необязательно)",
  "upload.geoOn": "Координаты определены",
  "upload.geoOff": "Геолокация недоступна",
  "upload.send": "Отправить",
  "upload.queued": "В очереди на отправку",
  "upload.sync": "Отправить очередь",
  "upload.online": "онлайн",
  "upload.offlineBadge": "офлайн",
  "upload.saved": "Сохранено на устройстве",
  "upload.sent": "Отправлено на сервер",
  "upload.clear": "Очистить",

  "journal.title": "Полевой дневник",
  "journal.records": "записей",
  "journal.accuracy": "точность",

  "map.title": "Карта находок",
  "map.observations": "наблюдений",
  "map.scheme": "Казахстан · схема",

  "bio.title": "Панель биолога",
  "bio.lead":
    "Снимки выдаются по одному и закрепляются за вами — другой биолог эту же фотографию не получит.",
  "bio.name": "Ваше имя",
  "bio.next": "Взять следующее фото",
  "bio.hints": "Подсказки модели — нажмите верный вариант",
  "bio.manual": "Или введите вид вручную",
  "bio.submit": "Сохранить и дальше",
  "bio.skip": "Пропустить",
  "bio.empty": "Все наблюдения размечены. Новые появятся сами.",
  "bio.total": "Всего",
  "bio.reviewed": "Размечено",
  "bio.pending": "Осталось",
  "bio.noServer": "Сервер недоступен. Проверьте адрес API в настройках.",

  "settings.api": "Адрес API",
  "settings.save": "Сохранить",
  "settings.title": "Настройки",
  "settings.lang": "Язык интерфейса",

  "upload.statusTitle": "Статус очереди",
  "upload.stWaiting": "ждут",
  "upload.stSent": "отправлено",
  "upload.stFailed": "ошибок",
  "upload.errHint": "Часть снимков не ушла — проверьте адрес API и связь.",
  "upload.retry": "Повторить ошибки",

  "map.wipTitle": "Раздел в разработке",
  "map.wipText": "Карта находок появится позже — сейчас команда собирает и размечает данные. Загруженные вами снимки уже сохраняются с координатами.",

  "notes.title": "Заметки",
  "notes.lead": "Личный блокнот: пишите что угодно и добавляйте свои фотографии. Всё хранится только на вашем устройстве.",
  "notes.records": "заметок",
  "notes.new": "Новая заметка",
  "notes.titlePh": "Заголовок",
  "notes.textPh": "Текст заметки…",
  "notes.addPhoto": "Добавить фото",
  "notes.save": "Сохранить",
  "notes.cancel": "Отмена",
  "notes.edit": "Изменить",
  "notes.delete": "Удалить",
  "notes.empty": "Заметок пока нет. Создайте первую.",
  "notes.untitled": "Без названия",

  "auth.title": "Вход для биологов",
  "auth.lead": "Панель разметки закрыта. Введите персональный токен, выданный администратором проекта.",
  "auth.token": "Токен доступа",
  "auth.enter": "Войти",
  "auth.logout": "Выйти",
  "auth.bad": "Токен недействителен или доступ отключён.",
  "auth.hint": "Токен администратора печатается в консоли сервера при первом запуске. Новые токены биологов создаются запросом POST /api/reviewers.",
};

const kk: Dict = {
  "nav.home": "Басты",
  "nav.upload": "Жүктеу",
  "nav.journal": "Жазбалар",
  "nav.map": "Карта",
  "nav.biologist": "Биолог",
  "nav.identify": "Өсімдікті анықтау",

  "home.eyebrow": "Flora · KZ",
  "home.species": "51 түр",
  "home.lead":
    "Қазақстанның жабайы флорасы туралы деректер жинайтын ашық жоба. Өсімдіктерді суретке түсіріңіз — биологтар түрін белгілейді, содан ұлттық датасет жасалады.",
  "home.cta": "Өсімдікті анықтау",
  "home.featuresTitle": "Мүмкіндіктер",
  "home.f1": "Анықтау",
  "home.f1s": "Сурет → нәтиже",
  "home.f2": "Жүктеу",
  "home.f2s": "Бір реттe 200 сурет",
  "home.f3": "Күнделік",
  "home.f3s": "Далалық бақылаулар",
  "home.f4": "Биолог панелі",
  "home.f4s": "Бір басумен белгілеу",
  "home.redTitle": "Қазақстанның 487 түрі қорғауда",
  "home.redText":
    "Әрбір бақылау биологтарға эндемиктер популяциясын бақылауға көмектеседі — Грейг қызғалдағынан Сиверс алмасына дейін.",
  "home.redLabel": "Қызыл кітап",
  "home.collection": "Коллекциядан",
  "home.herbarium": "Гербарий",
  "home.footer": "Flora KZ · Қазақстанның жабайы флорасы туралы ашық ғылыми жоба",

  "identify.badge": "Модель · суреттен анықтау",
  "identify.title": "Өсімдікті анықтау",
  "identify.lead":
    "Гүлді, жапырақты немесе өсімдіктің жалпы көрінісін түсіріңіз. Кадр жақын болған сайын нәтиже дәл болады.",
  "identify.upload": "Сурет жүктеу",
  "identify.formats": "JPG немесе PNG, 10 МБ дейін",
  "identify.analyzing": "Модель суретті талдап жатыр…",
  "identify.another": "Басқа сурет",
  "identify.family": "Тұқымдас",
  "identify.range": "Таралу аймағы",
  "identify.notReady":
    "Модель әлі қосылмаған. model.pt файлын backend/ml қалтасына салыңыз — анықтау іске қосылады.",
  "identify.offline": "Модель серверімен байланыс жоқ",

  "upload.title": "Суреттерді жүктеу",
  "upload.lead":
    "200-ге дейін сурет таңдаңыз. Интернет болмаса бәрі құрылғыда сақталып, желі пайда болғанда автоматты жіберіледі.",
  "upload.camera": "Камера",
  "upload.gallery": "Галерея",
  "upload.selected": "Таңдалған суреттер",
  "upload.limit": "Шектеу — бір реттe 200 сурет",
  "upload.place": "Орны (міндетті емес)",
  "upload.email": "Email (міндетті емес)",
  "upload.geoOn": "Координаттар анықталды",
  "upload.geoOff": "Геолокация қолжетімсіз",
  "upload.send": "Жіберу",
  "upload.queued": "Жіберу кезегінде",
  "upload.sync": "Кезекті жіберу",
  "upload.online": "онлайн",
  "upload.offlineBadge": "офлайн",
  "upload.saved": "Құрылғыда сақталды",
  "upload.sent": "Серверге жіберілді",
  "upload.clear": "Тазарту",

  "journal.title": "Далалық күнделік",
  "journal.records": "жазба",
  "journal.accuracy": "дәлдік",

  "map.title": "Табылған жерлер картасы",
  "map.observations": "бақылау",
  "map.scheme": "Қазақстан · сызба",

  "bio.title": "Биолог панелі",
  "bio.lead":
    "Суреттер бір-бірлеп беріліп, сізге бекітіледі — басқа биолог дәл сол суретті алмайды.",
  "bio.name": "Атыңыз",
  "bio.next": "Келесі суретті алу",
  "bio.hints": "Модель ұсыныстары — дұрысын басыңыз",
  "bio.manual": "Немесе түрді қолмен енгізіңіз",
  "bio.submit": "Сақтап, әрі қарай",
  "bio.skip": "Өткізіп жіберу",
  "bio.empty": "Барлық бақылаулар белгіленді. Жаңалары өздері пайда болады.",
  "bio.total": "Барлығы",
  "bio.reviewed": "Белгіленді",
  "bio.pending": "Қалды",
  "bio.noServer": "Сервер қолжетімсіз. Параметрлерден API мекенжайын тексеріңіз.",

  "settings.api": "API мекенжайы",
  "settings.save": "Сақтау",
  "settings.title": "Параметрлер",
  "settings.lang": "Интерфейс тілі",

  "upload.statusTitle": "Кезек күйі",
  "upload.stWaiting": "күтуде",
  "upload.stSent": "жіберілді",
  "upload.stFailed": "қате",
  "upload.errHint": "Кейбір суреттер жіберілмеді — API мекенжайын және байланысты тексеріңіз.",
  "upload.retry": "Қателерді қайталау",

  "map.wipTitle": "Бөлім әзірленуде",
  "map.wipText": "Табылған жерлер картасы кейінірек қосылады — қазір деректер жиналып, белгіленуде. Сіздің суреттеріңіз координаттарымен сақталып жатыр.",

  "notes.title": "Жазбалар",
  "notes.lead": "Жеке блокнот: қалағаныңызды жазып, өз суреттеріңізді қосыңыз. Бәрі тек құрылғыңызда сақталады.",
  "notes.records": "жазба",
  "notes.new": "Жаңа жазба",
  "notes.titlePh": "Тақырып",
  "notes.textPh": "Жазба мәтіні…",
  "notes.addPhoto": "Сурет қосу",
  "notes.save": "Сақтау",
  "notes.cancel": "Болдырмау",
  "notes.edit": "Өзгерту",
  "notes.delete": "Жою",
  "notes.empty": "Жазбалар әзір жоқ. Біріншісін жасаңыз.",
  "notes.untitled": "Атауы жоқ",

  "auth.title": "Биологтарға кіру",
  "auth.lead": "Белгілеу панелі жабық. Жоба әкімшісі берген жеке токенді енгізіңіз.",
  "auth.token": "Кіру токені",
  "auth.enter": "Кіру",
  "auth.logout": "Шығу",
  "auth.bad": "Токен жарамсыз немесе қолжетімділік өшірілген.",
  "auth.hint": "Әкімші токені сервердің алғашқы іске қосылуында консольде шығады. Жаңа биолог токендері POST /api/reviewers арқылы жасалады.",
};

const en: Dict = {
  "nav.home": "Home",
  "nav.upload": "Upload",
  "nav.journal": "Notes",
  "nav.map": "Map",
  "nav.biologist": "Biologist",
  "nav.identify": "Identify a plant",

  "home.eyebrow": "Flora · KZ",
  "home.species": "51 species",
  "home.lead":
    "An open project collecting data on the wild flora of Kazakhstan. Photograph plants — biologists label the species, and a national dataset is born.",
  "home.cta": "Identify a plant",
  "home.featuresTitle": "Features",
  "home.f1": "Identify",
  "home.f1s": "Photo → result",
  "home.f2": "Upload",
  "home.f2s": "Up to 200 photos at once",
  "home.f3": "Journal",
  "home.f3s": "Field observations",
  "home.f4": "Biologist panel",
  "home.f4s": "One-click labelling",
  "home.redTitle": "487 protected species of Kazakhstan",
  "home.redText":
    "Every observation helps biologists track endemic populations — from Greig's tulip to the Sievers apple.",
  "home.redLabel": "Red Book",
  "home.collection": "From the collection",
  "home.herbarium": "Herbarium",
  "home.footer": "Flora KZ · an open science project on the wild flora of Kazakhstan",

  "identify.badge": "Model · photo identification",
  "identify.title": "Identify a plant",
  "identify.lead":
    "Shoot the flower, a leaf or the whole plant. The closer the frame, the better the result.",
  "identify.upload": "Upload a photo",
  "identify.formats": "JPG or PNG, up to 10 MB",
  "identify.analyzing": "The model is analysing the photo…",
  "identify.another": "Another photo",
  "identify.family": "Family",
  "identify.range": "Range",
  "identify.notReady":
    "The model isn't connected yet. Drop model.pt into backend/ml and identification starts working.",
  "identify.offline": "No connection to the model server",

  "upload.title": "Upload photos",
  "upload.lead":
    "Pick up to 200 photos. Offline everything is stored on the device and sent automatically once you're back online.",
  "upload.camera": "Camera",
  "upload.gallery": "Gallery",
  "upload.selected": "Photos selected",
  "upload.limit": "Limit — 200 photos per batch",
  "upload.place": "Place (optional)",
  "upload.email": "Email (optional)",
  "upload.geoOn": "Coordinates captured",
  "upload.geoOff": "Geolocation unavailable",
  "upload.send": "Send",
  "upload.queued": "Queued for upload",
  "upload.sync": "Send queue",
  "upload.online": "online",
  "upload.offlineBadge": "offline",
  "upload.saved": "Saved on device",
  "upload.sent": "Sent to the server",
  "upload.clear": "Clear",

  "journal.title": "Field journal",
  "journal.records": "records",
  "journal.accuracy": "accuracy",

  "map.title": "Map of finds",
  "map.observations": "observations",
  "map.scheme": "Kazakhstan · schematic",

  "bio.title": "Biologist panel",
  "bio.lead":
    "Photos are handed out one by one and locked to you — no other biologist gets the same shot.",
  "bio.name": "Your name",
  "bio.next": "Take next photo",
  "bio.hints": "Model suggestions — tap the correct one",
  "bio.manual": "Or type the species manually",
  "bio.submit": "Save and continue",
  "bio.skip": "Skip",
  "bio.empty": "All observations are labelled. New ones will appear automatically.",
  "bio.total": "Total",
  "bio.reviewed": "Labelled",
  "bio.pending": "Remaining",
  "bio.noServer": "Server unavailable. Check the API address in settings.",

  "settings.api": "API address",
  "settings.save": "Save",
  "settings.title": "Settings",
  "settings.lang": "Interface language",

  "upload.statusTitle": "Queue status",
  "upload.stWaiting": "waiting",
  "upload.stSent": "sent",
  "upload.stFailed": "errors",
  "upload.errHint": "Some photos did not go through — check the API address and your connection.",
  "upload.retry": "Retry failed",

  "map.wipTitle": "Section under construction",
  "map.wipText": "The map of finds is coming later — the team is still collecting and labelling data. Your uploads are already stored with coordinates.",

  "notes.title": "Notes",
  "notes.lead": "A personal notebook: write anything and attach your own photos. Everything stays on your device.",
  "notes.records": "notes",
  "notes.new": "New note",
  "notes.titlePh": "Title",
  "notes.textPh": "Note text…",
  "notes.addPhoto": "Add photo",
  "notes.save": "Save",
  "notes.cancel": "Cancel",
  "notes.edit": "Edit",
  "notes.delete": "Delete",
  "notes.empty": "No notes yet. Create your first one.",
  "notes.untitled": "Untitled",

  "auth.title": "Biologist sign-in",
  "auth.lead": "The labelling panel is protected. Enter the personal token issued by the project administrator.",
  "auth.token": "Access token",
  "auth.enter": "Sign in",
  "auth.logout": "Sign out",
  "auth.bad": "Invalid token or access disabled.",
  "auth.hint": "The admin token is printed in the server console on first start. New biologist tokens are created via POST /api/reviewers.",
};

const dicts: Record<Lang, Dict> = { ru, kk, en };

const STORAGE_KEY = "flora-kz-lang";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string };

const I18nContext = createContext<Ctx>({ lang: "ru", setLang: () => {}, t: (k) => k });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ru");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Lang | null;
    if (stored && stored in dicts) {
      setLangState(stored);
      return;
    }
    const nav = window.navigator.language.slice(0, 2);
    if (nav === "kk") setLangState("kk");
    else if (nav === "en") setLangState("en");
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem(STORAGE_KEY, l);
    document.documentElement.lang = l;
  }, []);

  const t = useCallback((key: string) => dicts[lang][key] ?? dicts.ru[key] ?? key, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
