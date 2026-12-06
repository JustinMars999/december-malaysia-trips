const chongKok = {
  id: 'chong-kok-kopitiam',
  name: 'Chong Kok Kopitiam',
  query: 'Chong Kok Kopitiam, 5 Jalan Stesen, Klang, Selangor, Malaysia',
  coordinates: '3.0426108,101.4495193',
  mapsCid: '17946304776972917250',
  location: 'Klang · Jalan Stesen',
  day: 'Saturday',
  kind: 'Food',
  time: 'Around 11:10–11:50',
  detail: 'Walk over from Seng Huat for kopi and kaya toast before exploring Klang Art Street.',
};

const coalfields = {
  id: 'coalfields-retail-park',
  name: 'Coalfields Retail Park',
  query: 'Coalfields Retail Park, 1 Lengkok BSC 2/3, Bandar Seri Coalfields, Sungai Buloh, Selangor, Malaysia',
  coordinates: '3.2441258,101.4747642',
  mapsCid: '5000809031659371661',
  location: 'Bandar Seri Coalfields · Selangor',
  day: 'Sunday',
  kind: 'Visit',
  time: 'Around 11:00–13:00 · including lunch',
  detail: 'Browse the shops and have lunch here. Allow roughly 13:00–14:30 for a Grab pickup and the drive back to the gardens in Kuala Lumpur.',
};

const perdanaGardens = {
  id: 'perdana-botanical-gardens',
  name: 'Perdana Botanical Gardens',
  query: 'Perdana Botanical Gardens, Kuala Lumpur, Malaysia',
  coordinates: '3.1423617,101.6842439',
  mapsCid: '2980094763449633247',
  location: 'Kuala Lumpur · Perdana Botanical Gardens',
  day: 'Sunday',
  kind: 'Visit',
  time: 'Around 14:30–16:00',
  detail: 'Walk by the lake or find a shady place to rest. Leave around 16:00 for Chinatown and BookXcess at REXKL.',
};

export const additionalStops = [chongKok, coalfields, perdanaGardens];

export const itinerary = new Map([
  ['butterworth-ktm', {
    day: 'Friday',
    time: 'Friday 16:05 preferred · Monday 22:42 return option',
    detail: 'The 16:05 ETS reaches KL Sentral at 20:10 for an earlier check-in. The later option leaves at 18:45 and arrives at 22:50. Check your tickets for the services you will take.',
  }],
  ['kl-sentral', {
    day: 'Friday',
    time: 'Friday evening arrival · Monday 18:22 return option',
    detail: 'On Friday, continue to The Bed Bukit Bintang after arrival. On Monday, aim to reach KL Sentral by 16:45 for the proposed 18:22 ETS to Butterworth, arriving at 22:42.',
  }],
  ['the-bed-bukit-bintang', {
    day: 'Friday',
    time: 'Friday evening · daily starting point',
    detail: 'Check in on level 5 of Fahrenheit88 on Friday. Plan to leave at 07:45 on Saturday and 08:15 on Sunday. On Monday, arrange luggage storage with the hotel at checkout.',
  }],
  ['seng-huat', {
    day: 'Saturday',
    time: 'Around 10:10–11:00 · breakfast',
    coordinates: '3.0435237,101.4482746',
    mapsCid: '6784227652012332849',
    detail: 'Leave the hotel around 07:45 for KL Sentral. The 08:58 KTM Komuter reaches Klang at 09:58. Walk to Seng Huat on Jalan Besar for bak kut teh.',
  }],
  [chongKok.id, chongKok],
  ['custom-0c32477b-4522-4c05-acc6-c34938467ae5', {
    name: 'Klang Art Street (Safari Jejak Warisan)',
    day: 'Saturday',
    kind: 'Visit',
    location: 'Klang · old town',
    time: 'Around 12:00–12:35',
    coordinates: '3.041548,101.4483412',
    mapsCid: '9614098837546584388',
    detail: 'Walk among the murals, then share a Grab to 118 Mall. Allow roughly 12:35–14:00 for pickup and traffic.',
  }],
  ['118-mall', {
    day: 'Saturday',
    time: 'Around 14:00–15:15',
    coordinates: '3.1414843,101.7015717',
    mapsCid: '12064467186800562585',
    detail: 'Browse the mall at the foot of Merdeka 118. Then take the Kajang Line from Merdeka MRT towards Kajang and get off at Tun Razak Exchange.',
  }],
  ['the-exchange-trx', {
    day: 'Saturday',
    time: 'Around 15:45–20:15 · 4½ hours including dinner',
    coordinates: '3.1424073,101.7168132',
    mapsCid: '4061662819426486708',
    detail: 'Take your time shopping, visit the rooftop TRX City Park if you like, and have dinner here. The rest of the evening is free. Bukit Bintang is one MRT stop away when you are ready to head back.',
  }],
  ['village-park', {
    day: 'Sunday',
    time: 'Around 09:00–10:00 · breakfast',
    coordinates: '3.1376947,101.6233261',
    mapsCid: '2425966433158524732',
    detail: 'Leave the hotel around 08:15 for nasi lemak ayam goreng in Damansara Uptown. Allow about an hour after breakfast to reach Coalfields Retail Park.',
  }],
  [coalfields.id, coalfields],
  [perdanaGardens.id, perdanaGardens],
  ['custom-10060827-7c67-473e-83dc-51fc9985d455', {
    name: 'BookXcess at REXKL',
    day: 'Sunday',
    kind: 'Visit',
    location: 'Chinatown · REXKL, Jalan Sultan',
    time: 'Around 16:30–18:00',
    coordinates: '3.1449796,101.698359',
    mapsCid: '4512872968343416392',
    detail: 'Browse the bookshelves inside the former Rex Cinema. Choose somewhere for dinner in Chinatown or head back to Bukit Bintang when you feel ready.',
  }],
  ['lot-10-hutong', {
    day: 'Monday',
    time: 'Around 11:00–12:15 · lunch',
    coordinates: '3.1466072,101.7116219',
    mapsCid: '18373921233402851411',
    detail: 'Enjoy a slow morning, check out and arrange bag storage with the hotel. Choose lunch at Lot 10’s lower-ground food court, then walk to Fahrenheit88.',
  }],
  ['gundam-base', {
    day: 'Monday',
    time: 'Around 12:30–13:15',
    detail: 'Browse The Gundam Base Malaysia in Fahrenheit88, level 2, lot 2-43. This window includes the lifts and any queue.',
  }],
  ['bukit-bintang', {
    day: 'Monday',
    time: 'Around 13:15–15:15',
    detail: 'Take a final walk along Jalan Bukit Bintang. Collect your bags and leave the hotel by 15:45, aiming for KL Sentral by 16:45 for the proposed 18:22 ETS.',
  }],
]);
