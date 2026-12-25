// This module is read only when creating a new database.
const t = (ru, en) => ({ ru, en })
const trip = { usd: 100, vnd: 2600000, rub: 9000 }
const rental = { usd: 20, vnd: 520000, rub: 1800 }

export const files = {
  portrait: '../photo_2026-12-25_14-39-04.jpg',
  bay: 'images/bay.webp',
  beach: 'images/beach.webp',
  monkey: 'images/monkey.webp',
  waterfalls: 'images/waterfalls.webp',
  gas: 'images/gas.webp',
  electric: 'images/electric.webp',
  airport: 'images/airport.jpg',
}

export const airportCredit = {
  author: 'Ed Crystal',
  source: 'https://commons.wikimedia.org/wiki/File:Cam_Ranh_International_Airport_Terminal_2.jpg',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
}

export function initialContent(images) {
  return {
    title: t('Туры с Маратом', 'Tours with Marat'),
    phone: '+84867610432',
    hero: {
      visible: true,
      portrait: images.portrait, background: images.bay,
      location: t('Нячанг, Вьетнам', 'Nha Trang, Vietnam'),
      greeting: t('Привет, я', 'Hi, I’m'),
      name: t('Марат!', 'Marat!'),
      caption: t('Ваш гид в Нячанге', 'Your Nha Trang guide'),
      description: t(
        'Я давно живу в Нячанге и знаю его как местный. Провожу персональные экскурсии, показываю уединённые пляжи, сдаю байки и встречаю в аэропорту.',
        'I’ve lived in Nha Trang for years. I’ll take you on a private tour, show you quiet beaches, help you rent a scooter or meet you at the airport.'),
    },
    footer: {
      visible: true, nav: t('Контакты', 'Contact'),
      title: t('Давайте спланируем поездку!', 'Let’s plan your trip!'),
      description: t('Напишите в Telegram или позвоните. Подскажу, куда съездить, и помогу выбрать даты.',
        'Message me on Telegram or give me a call. I’ll help you choose where to go and when.'),
    },
    labels: {
      telegram: t('Написать в Telegram', 'Message on Telegram'),
      call: t('Позвонить', 'Call me'),
      top: t('Наверх', 'Back to top'),
      close: t('Закрыть', 'Close'),
      menu: t('Меню', 'Menu'),
      details: t('Подробнее', 'View details'),
      message: t('Марат, здравствуйте! Меня интересует «{service}». Какие даты свободны?',
        'Hi Marat! I’m interested in “{service}”. Which dates are available?'),
      language: t('Язык', 'Language'),
      ru: t('RU', 'RU'), en: t('EN', 'EN'),
      vnd: t('₫', '₫'), rub: t('₽', '₽'), usd: t('$', '$'),
    },
    sections: [
      {
        id: 'tours', visible: true, theme: 'white',
        nav: t('Экскурсии', 'Tours'),
        title: t('Персональные экскурсии', 'Private tours'),
        badge: t('1–4 человека', '1–4 guests'), unit: t('за экскурсию', 'per tour'),
        items: [
          {
            id: 'beach', visible: true, image: images.beach, price: trip,
            title: t('Приватные пляжи', 'Private beaches'),
            description: t('Уедем подальше от шумной набережной к тихим бухтам с мягким песком и прозрачной водой.',
              'Leave the busy promenade behind for secluded coves, soft sand and clear water.'),
            details: t('Выберем пляж по погоде и вашим планам. Можно провести утро у воды или задержаться на берегу с книгой и свежими фруктами.',
              'We’ll pick a beach to suit the weather and your plans. Go for a morning swim or settle in with a book and some fresh fruit.'),
          },
          {
            id: 'monkey', visible: true, image: images.monkey, price: trip,
            title: t('Остров обезьян', 'Monkey Island'),
            description: t('На лодке доберёмся до острова Хон Лао и понаблюдаем за макаками, которые здесь живут на воле.',
              'Take a boat to Hon Lao Island and watch the resident macaques roaming freely among the trees.'),
            details: t('С воды открывается вид на зелёные берега залива Ня Фу. На острове прогуляемся по тенистым дорожкам и отдохнём на пляже.',
              'Enjoy views of the green shores of Nha Phu Bay from the boat. On the island, we’ll walk the shady paths and make a stop at the beach.'),
          },
          {
            id: 'waterfalls', visible: true, image: images.waterfalls, price: trip,
            title: t('Водопады Ба Хо', 'Ba Ho Waterfalls'),
            description: t('Пройдём по тропе вдоль горного ручья к прохладным природным бассейнам среди тропического леса.',
              'Follow a mountain stream through the forest to cool rock pools tucked away beneath the falls.'),
            details: t('Начнём с нижнего каскада. Выше тропа идёт по валунам, поэтому дальность прогулки выберем на месте, с учётом погоды и вашей подготовки.',
              'We’ll start at the first cascade. The trail gets rocky further up, so we’ll decide how far to hike based on the weather and your comfort level.'),
          },
        ],
      },
      {
        id: 'bikes', visible: true, theme: 'mint',
        nav: t('Аренда байков', 'Scooter rental'), title: t('Аренда байков', 'Scooter rental'),
        badge: t('Посуточно', 'Daily rentals'), unit: t('в сутки', 'per day'),
        items: [
          {
            id: 'gas', visible: true, image: images.gas, price: rental,
            title: t('Бензиновый байк', 'Petrol scooter'),
            description: t('Для поездок вдоль побережья и вылазок за город. Заправились по пути и поехали дальше.',
              'Explore the coast or head out of town. Just stop for fuel along the way.'),
            details: t('Напишите даты и примерный маршрут. Подскажу, какой байк подойдёт и где его забрать.',
              'Send me your dates and a rough route. I’ll suggest a scooter and arrange a pick-up point.'),
          },
          {
            id: 'electric', visible: true, image: images.electric, price: rental,
            title: t('Электрический байк', 'Electric scooter'),
            description: t('Тихий скутер для городских маршрутов. С утра на рынок, днём на пляж, вечером в любимое кафе.',
              'Quiet and convenient around town, from morning markets to beach afternoons and dinner by the sea.'),
            details: t('Перед арендой обсудим ваши планы на день, запас хода и где удобно будет зарядить байк.',
              'Before you rent, we’ll go over your plans for the day, battery range and convenient charging options.'),
          },
        ],
      },
      {
        id: 'transfer', visible: true, theme: 'sand',
        nav: t('Трансфер', 'Airport transfer'), title: t('Встреча в аэропорту', 'Airport pick-up'),
        badge: t('', ''), unit: t('за поездку', 'per ride'),
        items: [{
          id: 'airport', visible: true, image: images.airport, price: trip,
          title: t('Камрань → Нячанг', 'Cam Ranh → Nha Trang'),
          description: t('Встречу вас в аэропорту Камрань, помогу с багажом и отвезу прямо к отелю или апартаментам в Нячанге.',
            'I’ll meet you at Cam Ranh Airport, help with your luggage and drive you straight to your hotel or apartment in Nha Trang.'),
          details: t('Пришлите номер рейса, дату прилёта и адрес в городе. Заранее договоримся, где встретимся у выхода.',
            'Send your flight number, arrival date and destination address. We’ll agree on a meeting point by the exit in advance.'),
        }],
      },
    ],
  }
}
