// All screen text lives here, in English (en), Lithuanian (lt) and Russian (ru).
// Use {name}-style placeholders for values. To fix a translation, just edit it below.
export type Lang = 'en' | 'lt' | 'ru'

export const LANGS: { code: Lang; label: string }[] = [
  { code: 'lt', label: 'LT' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
]

const messages: Record<Lang, Record<string, string>> = {
  en: {
    'app.title': '🎄 Christmas Gifts',
    'common.loading': 'Loading…',
    'common.logout': 'Log out',

    'login.title': 'Log in',
    'login.name': 'Name',
    'login.password': 'Password',
    'login.submit': 'Log in',
    'login.hint': 'Your name and password come from whoever organises the gifts.',

    'home.hi': 'Hi, {name}',
    'wishes.title': 'My Christmas wishes',
    'wishes.placeholder': "Things you'd love to get: sizes, colours, links, ideas…",
    'wishes.save': 'Save wishes',
    'wishes.saved': 'Saved ✓',
    'wishes.hint': 'You can change your wishes any time, even after the draw.',

    'draw.title': 'The draw',
    'draw.buyingFor': 'You are buying a gift for',
    'draw.secret': 'Shh, keep it secret! Open this page any time to look at their list again.',
    'draw.ready': 'Everybody has written their wishes. Ready?',
    'draw.button': 'Draw a name 🎁',
    'draw.notAll': 'The organiser has not added everybody yet.',
    'draw.waiting': 'The draw opens when everybody has saved their wishes.',

    'install.android': 'Want this on your home screen like a normal app?',
    'install.button': 'Install app',
    'install.ios': 'Install on iPhone: tap "Share" (the square with an arrow), then "Add to Home Screen".',

    'admin.organiser': 'Organiser',
    'admin.addTitle': 'Add people',
    'admin.addPlaceholder': 'One name per line (or separated by commas)',
    'admin.addButton': 'Add & generate passwords',
    'admin.locked': 'The draw has started, so the list is locked. Reset the draw to change it.',
    'admin.added': 'Added {n}',
    'admin.skipped': 'Skipped (already exist): {names}',
    'admin.people': 'People ({n})',
    'admin.nobody': 'Nobody yet.',
    'admin.colName': 'Name',
    'admin.colPassword': 'Password',
    'admin.colWishes': 'Wishes',
    'admin.stats': 'Wishes written: {done} / {total} · Names drawn: {drawn} / {total}',
    'admin.copy': 'Copy names & passwords',
    'admin.copied': 'Copied ✓',
    'admin.copyHeader': 'Christmas gifts: {url}',
    'admin.drawTitle': 'Draw',
    'admin.drawInfo':
      "Everybody draws for themselves from their own phone once all wishes are in. You can't see who got whom.",
    'admin.reset': 'Reset the draw',
    'admin.resetDone': 'Draw reset.',
    'admin.confirmReset':
      'Reset the draw? Everybody will have to draw again, and will probably get somebody new.',
    'admin.confirmDelete': 'Delete {name}?',

    'err.generic': 'Something went wrong, try again',
    'err.wrong_login': 'Wrong name or password',
    'err.login_required': 'Please log in',
    'err.admin_only': 'Admins only',
    'err.draw_started': 'The draw has started. Reset it first to change the list of people.',
    'err.need_two': 'There need to be at least 2 people',
    'err.waiting': 'Still waiting for wishes from: {names}',
    'err.only_participants': 'Only participants can draw',
    'err.no_such_person': 'No such person',
    'err.cannot_delete_admin': 'Cannot delete the admin',
    'err.too_long': 'That is a bit long (3000 characters max)',
    'err.admin_no_wishes': 'The admin has no wishes',
    'err.bad_id': 'Bad id',
  },

  lt: {
    'app.title': '🎄 Kalėdinės dovanos',
    'common.loading': 'Kraunama…',
    'common.logout': 'Atsijungti',

    'login.title': 'Prisijungimas',
    'login.name': 'Vardas',
    'login.password': 'Slaptažodis',
    'login.submit': 'Prisijungti',
    'login.hint': 'Vardą ir slaptažodį gausi iš dovanų organizatoriaus.',

    'home.hi': 'Labas, {name}',
    'wishes.title': 'Mano kalėdiniai norai',
    'wishes.placeholder': 'Ką norėtum gauti: dydžiai, spalvos, nuorodos, idėjos…',
    'wishes.save': 'Išsaugoti norus',
    'wishes.saved': 'Išsaugota ✓',
    'wishes.hint': 'Norus gali keisti bet kada, net ir po burtų traukimo.',

    'draw.title': 'Burtų traukimas',
    'draw.buyingFor': 'Tavo dovanos gavėjas:',
    'draw.secret': 'Ššš, laikyk paslaptyje! Šį puslapį gali atsidaryti bet kada ir vėl pažiūrėti norų sąrašą.',
    'draw.ready': 'Visi surašė savo norus. Traukiam?',
    'draw.button': 'Traukti vardą 🎁',
    'draw.notAll': 'Organizatorius dar nepridėjo visų žmonių.',
    'draw.waiting': 'Traukimas prasidės, kai visi išsaugos savo norus.',

    'install.android': 'Nori turėti tai pagrindiniame ekrane kaip programėlę?',
    'install.button': 'Įdiegti programėlę',
    'install.ios': 'Diegimas iPhone: paspausk „Share“ (kvadratas su rodykle), tada „Add to Home Screen“.',

    'admin.organiser': 'Organizatorius',
    'admin.addTitle': 'Pridėti žmones',
    'admin.addPlaceholder': 'Po vieną vardą eilutėje (arba per kablelius)',
    'admin.addButton': 'Pridėti ir sukurti slaptažodžius',
    'admin.locked': 'Traukimas prasidėjo, todėl sąrašas užrakintas. Norėdamas jį keisti, atstatyk traukimą.',
    'admin.added': 'Pridėta: {n}',
    'admin.skipped': 'Praleista (jau yra): {names}',
    'admin.people': 'Žmonės ({n})',
    'admin.nobody': 'Dar nieko nėra.',
    'admin.colName': 'Vardas',
    'admin.colPassword': 'Slaptažodis',
    'admin.colWishes': 'Norai',
    'admin.stats': 'Norai surašyti: {done} / {total} · Ištraukta vardų: {drawn} / {total}',
    'admin.copy': 'Kopijuoti vardus ir slaptažodžius',
    'admin.copied': 'Nukopijuota ✓',
    'admin.copyHeader': 'Kalėdinės dovanos: {url}',
    'admin.drawTitle': 'Burtų traukimas',
    'admin.drawInfo':
      'Kai visi surašo norus, kiekvienas traukia sau iš savo telefono. Tu nematysi, kas ką ištraukė.',
    'admin.reset': 'Atstatyti traukimą',
    'admin.resetDone': 'Traukimas atstatytas.',
    'admin.confirmReset':
      'Atstatyti traukimą? Visi turės traukti iš naujo ir greičiausiai gaus kitą žmogų.',
    'admin.confirmDelete': 'Ištrinti {name}?',

    'err.generic': 'Kažkas nepavyko, bandyk dar kartą',
    'err.wrong_login': 'Neteisingas vardas arba slaptažodis',
    'err.login_required': 'Prisijunk',
    'err.admin_only': 'Tik organizatoriui',
    'err.draw_started': 'Traukimas prasidėjo. Pirmiausia jį atstatyk, kad galėtum keisti sąrašą.',
    'err.need_two': 'Reikia bent 2 žmonių',
    'err.waiting': 'Dar laukiama norų iš: {names}',
    'err.only_participants': 'Traukti gali tik dalyviai',
    'err.no_such_person': 'Tokio žmogaus nėra',
    'err.cannot_delete_admin': 'Organizatoriaus ištrinti negalima',
    'err.too_long': 'Per ilgas tekstas (daugiausia 3000 simbolių)',
    'err.admin_no_wishes': 'Organizatorius norų neturi',
    'err.bad_id': 'Neteisingas ID',
  },

  ru: {
    'app.title': '🎄 Рождественские подарки',
    'common.loading': 'Загрузка…',
    'common.logout': 'Выйти',

    'login.title': 'Вход',
    'login.name': 'Имя',
    'login.password': 'Пароль',
    'login.submit': 'Войти',
    'login.hint': 'Имя и пароль тебе даст организатор подарков.',

    'home.hi': 'Привет, {name}',
    'wishes.title': 'Мои рождественские желания',
    'wishes.placeholder': 'Что бы тебе хотелось получить: размеры, цвета, ссылки, идеи…',
    'wishes.save': 'Сохранить желания',
    'wishes.saved': 'Сохранено ✓',
    'wishes.hint': 'Желания можно менять в любое время, даже после жеребьёвки.',

    'draw.title': 'Жеребьёвка',
    'draw.buyingFor': 'Получатель твоего подарка:',
    'draw.secret': 'Тсс, держи в секрете! Можешь открыть эту страницу в любое время и снова посмотреть список желаний.',
    'draw.ready': 'Все написали свои желания. Тянем?',
    'draw.button': 'Вытянуть имя 🎁',
    'draw.notAll': 'Организатор ещё не добавил всех.',
    'draw.waiting': 'Жеребьёвка откроется, когда все сохранят свои желания.',

    'install.android': 'Хочешь добавить это на главный экран, как обычное приложение?',
    'install.button': 'Установить приложение',
    'install.ios': 'Установка на iPhone: нажми «Share» (квадрат со стрелкой), затем «Add to Home Screen».',

    'admin.organiser': 'Организатор',
    'admin.addTitle': 'Добавить людей',
    'admin.addPlaceholder': 'По одному имени в строке (или через запятую)',
    'admin.addButton': 'Добавить и создать пароли',
    'admin.locked': 'Жеребьёвка началась, список заблокирован. Чтобы изменить его, сбрось жеребьёвку.',
    'admin.added': 'Добавлено: {n}',
    'admin.skipped': 'Пропущено (уже есть): {names}',
    'admin.people': 'Люди ({n})',
    'admin.nobody': 'Пока никого.',
    'admin.colName': 'Имя',
    'admin.colPassword': 'Пароль',
    'admin.colWishes': 'Желания',
    'admin.stats': 'Желания написаны: {done} / {total} · Имён вытянуто: {drawn} / {total}',
    'admin.copy': 'Скопировать имена и пароли',
    'admin.copied': 'Скопировано ✓',
    'admin.copyHeader': 'Рождественские подарки: {url}',
    'admin.drawTitle': 'Жеребьёвка',
    'admin.drawInfo':
      'Когда все напишут желания, каждый тянет себе со своего телефона. Ты не увидишь, кто кому достался.',
    'admin.reset': 'Сбросить жеребьёвку',
    'admin.resetDone': 'Жеребьёвка сброшена.',
    'admin.confirmReset':
      'Сбросить жеребьёвку? Всем придётся тянуть заново, и, скорее всего, достанутся другие люди.',
    'admin.confirmDelete': 'Удалить {name}?',

    'err.generic': 'Что-то пошло не так, попробуй ещё раз',
    'err.wrong_login': 'Неверное имя или пароль',
    'err.login_required': 'Войди в аккаунт',
    'err.admin_only': 'Только для организатора',
    'err.draw_started': 'Жеребьёвка началась. Сначала сбрось её, чтобы изменить список.',
    'err.need_two': 'Нужно как минимум 2 человека',
    'err.waiting': 'Ещё ждём желания от: {names}',
    'err.only_participants': 'Тянуть могут только участники',
    'err.no_such_person': 'Такого человека нет',
    'err.cannot_delete_admin': 'Организатора удалить нельзя',
    'err.too_long': 'Слишком длинно (максимум 3000 символов)',
    'err.admin_no_wishes': 'У организатора нет желаний',
    'err.bad_id': 'Неверный ID',
  },
}

export function useT() {
  const lang = useState<Lang>('lang', () => 'en')

  function t(key: string, params: Record<string, string | number> = {}): string {
    const text = messages[lang.value][key] ?? messages.en[key] ?? key
    return text.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''))
  }

  // Turns an API error (which carries a `code`) into text in the current language.
  function errText(e: any): string {
    const code = e?.data?.data?.code
    if (code && messages.en[`err.${code}`]) return t(`err.${code}`, e.data.data.params || {})
    return t('err.generic')
  }

  function setLang(l: Lang) {
    lang.value = l
    try {
      localStorage.setItem('lang', l)
    } catch {}
    document.documentElement.lang = l
  }

  return { lang, t, errText, setLang }
}
