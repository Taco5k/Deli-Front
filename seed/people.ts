// Demo customers and delivery drivers. Names, areas and phone numbers are made up
// but follow the usual Iraqi patterns (07xx mobile numbers, Baghdad districts).

export type SeedCustomer = {
  name: string
  email: string
  phone: string
  governorate: string
  state: string
  address: string
  lat: number
  lng: number
}

// The first customer is the demo login shown on the store login page.
export const demoCustomer: SeedCustomer = {
  name: 'Ali Hussein', email: 'customer@example.com', phone: '07701234567',
  governorate: 'Baghdad', state: 'Karrada', address: 'Karrada Dakhil, near Al-Wathiq Square, house 14',
  lat: 33.3040, lng: 44.4220,
}

const c = (
  name: string, email: string, phone: string, governorate: string, state: string,
  address: string, lat: number, lng: number,
): SeedCustomer => ({ name, email: `${email}@example.com`, phone, governorate, state, address, lat, lng })

export const customers: SeedCustomer[] = [
  demoCustomer,
  c('Zainab Kadhim', 'zainab.kadhim', '07812345021', 'Baghdad', 'Mansour', 'Al-Mansour, 14 Ramadan Street, building 7', 33.3150, 44.3470),
  c('Mustafa Abbas', 'mustafa.abbas', '07702233144', 'Baghdad', 'Adhamiya', 'Adhamiya, Imam Al-Adham Street, near the clock', 33.3720, 44.3610),
  c('Haider Jassim', 'haider.jassim', '07901122356', 'Baghdad', 'Karrada', 'Karrada Kharij, Arasat Street, shop 3', 33.3000, 44.4300),
  c('Noor Al-Huda Salman', 'noor.salman', '07723344587', 'Baghdad', 'Shaab', 'Al-Shaab, sector 18, house 22', 33.4120, 44.4170),
  c('Ahmed Falih', 'ahmed.falih', '07805566710', 'Baghdad', 'Doura', 'Doura, Mechanic quarter, workshop 9', 33.2560, 44.3970),
  c('Sajjad Hameed', 'sajjad.hameed', '07714455692', 'Baghdad', 'Sadr City', 'Sadr City, sector 42, near the market', 33.3920, 44.4560),
  c('Rusul Mahdi', 'rusul.mahdi', '07506677813', 'Baghdad', 'Jadriya', 'Al-Jadriya, near Baghdad University gate', 33.2770, 44.3800),
  c('Hassan Turki', 'hassan.turki', '07827788934', 'Baghdad', 'Kadhimiya', 'Kadhimiya, Al-Muheet Street, house 61', 33.3800, 44.3400),
  c('Fatima Abdulridha', 'fatima.abdulridha', '07738899045', 'Baghdad', 'Saydiya', 'Al-Saydiya, 60 Street, house 5', 33.2560, 44.3440),
  c('Omar Saad', 'omar.saad', '07709900176', 'Baghdad', 'Amin', 'Baghdad Al-Jadida, Al-Amin, building 3', 33.3170, 44.4950),
  c('Yasir Kareem', 'yasir.kareem', '07811235587', 'Baghdad', 'Bayaa', 'Al-Bayaa, industrial area, workshop 27', 33.2850, 44.3480),
  c('Maryam Naji', 'maryam.naji', '07902346698', 'Baghdad', 'Hay Al-Jamiaa', 'Hay Al-Jamiaa, Al-Rubaie Street, house 40', 33.3260, 44.3030),
  c('Abbas Shaker', 'abbas.shaker', '07713457709', 'Baghdad', 'Shaljia', 'Al-Shaljia, near the railway station', 33.3550, 44.3570),
  c('Hussein Ali Khalaf', 'hussein.khalaf', '07724568810', 'Baghdad', 'Salhiya', 'Al-Salhiya, Haifa Street, building 12', 33.3330, 44.3860),
  c('Dhuha Raad', 'dhuha.raad', '07505679921', 'Baghdad', 'Mansour', 'Al-Yarmouk, sector 4, house 18', 33.3070, 44.3370),
  c('Muntadhar Qasim', 'muntadhar.qasim', '07806780032', 'Baghdad', 'Husseiniya', 'Al-Husseiniya, main road, shop 6', 33.4710, 44.5020),
  c('Ghufran Adil', 'ghufran.adil', '07717891143', 'Baghdad', 'Zafaraniya', 'Al-Zafaraniya, near the bridge, house 2', 33.2400, 44.4460),
  c('Ammar Yousif', 'ammar.yousif', '07818902254', 'Baghdad', 'Ram', 'Al-Rashad, sector 7, house 33', 33.3950, 44.5200),
  c('Hiba Sabah', 'hiba.sabah', '07729013365', 'Baghdad', 'Sheikh Omar', 'Sheikh Omar, spare parts street, shop 14', 33.3480, 44.4020),
  c('Karrar Majid', 'karrar.majid', '07700124476', 'Baghdad', 'Mushtal', 'Al-Mashtal, sector 3, house 7', 33.3270, 44.4790),
  c('Zahraa Hadi', 'zahraa.hadi', '07821235587', 'Baghdad', 'Adhamiya', 'Waziriya, near the technology university', 33.3600, 44.3930),
  c('Ibrahim Khalil', 'ibrahim.khalil', '07502346698', 'Baghdad', 'Youssifiya', 'Al-Yusufiya, farm road, house 4', 33.0800, 44.2600),
  c('Murtadha Jawad', 'murtadha.jawad', '07803457709', 'Basra', 'Awsat', 'Al-Ashar, Corniche Street, building 9', 30.5150, 47.8420),
  c('Sara Faisal', 'sara.faisal', '07714568810', 'Basra', 'Zahoor', 'Al-Jazair Street, Al-Zahraa quarter, house 11', 30.5000, 47.8100),
  c('Ali Raheem', 'ali.raheem', '07725679921', 'Najaf', 'Haideriya', 'Al-Ameer quarter, Kufa Street, house 26', 32.0000, 44.3300),
  c('Aya Mohammed', 'aya.mohammed', '07506780032', 'Karbala', 'Al Medina', 'Al-Abbas Street, near Bab Baghdad', 32.6160, 44.0250),
  c('Rebwar Aziz', 'rebwar.aziz', '07507891143', 'Erbil', 'Al Medina', '100 Meter Road, Ankawa, villa 8', 36.2190, 44.0090),
  c('Hamza Kadhim', 'hamza.kadhim', '07818902255', 'Babylon', 'Hilla', 'Hilla, Al-Thawra quarter, shop 5', 32.4800, 44.4300),
  c('Tabarak Wissam', 'tabarak.wissam', '07729013366', 'Baghdad', 'Karrada', 'Karrada, 62 Street, house 9', 33.3080, 44.4180),
]

export type SeedDriver = {
  name: string
  phone: string
  vehicle: { model: string; number: string; chassis: string; color: string }
}

export const drivers: SeedDriver[] = [
  { name: 'Kadhim Jabbar', phone: '07701112233', vehicle: { model: 'Kia Bongo 2019', number: 'Baghdad 46218', chassis: 'KNCSHX71AK7314592', color: 'White' } },
  { name: 'Salah Mahmoud', phone: '07802223344', vehicle: { model: 'Hyundai Porter 2020', number: 'Baghdad 51937', chassis: 'KMFZCZ7HALU603318', color: 'Blue' } },
  { name: 'Wisam Hashim', phone: '07713334455', vehicle: { model: 'Toyota Hilux 2018', number: 'Baghdad 38804', chassis: 'MR0FR22G8J0471263', color: 'Silver' } },
  { name: 'Ali Mohsin', phone: '07904445566', vehicle: { model: 'Honda CG 125 (motorbike)', number: 'Baghdad 9127', chassis: 'LALJC4110K3051874', color: 'Red' } },
  { name: 'Raad Ghazi', phone: '07515556677', vehicle: { model: 'Kia K2700 2021', number: 'Baghdad 60475', chassis: 'KNCSE211AM7629041', color: 'White' } },
]

export const reviewComments = [
  [5, 'Original and well packed, arrived the next morning.'],
  [5, 'Same price as Al-Sinak market and no traffic. Will order again.'],
  [4, 'Good quality for the price. Driver called before arriving.'],
  [5, 'Using it daily in the workshop, no problems so far.'],
  [4, 'Works well, the box was a bit damaged but the tool is fine.'],
  [3, 'Does the job, a little heavier than I expected.'],
  [5, 'Exactly like the photos and the specs.'],
  [4, 'Fast delivery to Basra, took two days.'],
] as const
