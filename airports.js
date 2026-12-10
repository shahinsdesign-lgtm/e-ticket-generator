const BASE_AIRPORTS = [
  { code: "DAC", name: "Hazrat Shahjalal International Airport, Dhaka", country: "Bangladesh" },
  { code: "CGP", name: "Shah Amanat International Airport, Chattogram", country: "Bangladesh" },
  { code: "ZYL", name: "Osmani International Airport, Sylhet", country: "Bangladesh" },
  { code: "CXB", name: "Cox's Bazar Airport, Cox's Bazar", country: "Bangladesh" },
  { code: "RJH", name: "Shah Makhdum Airport, Rajshahi", country: "Bangladesh" },
  { code: "JSR", name: "Jashore Airport, Jashore", country: "Bangladesh" },
  { code: "SPD", name: "Saidpur Airport, Saidpur", country: "Bangladesh" },
  { code: "BZL", name: "Barishal Airport, Barishal", country: "Bangladesh" },
  { code: "DXB", name: "Dubai International Airport, Dubai", country: "UAE" },
  { code: "DWC", name: "Al Maktoum International Airport, Dubai", country: "UAE" },
  { code: "AUH", name: "Zayed International Airport, Abu Dhabi", country: "UAE" },
  { code: "SHJ", name: "Sharjah International Airport, Sharjah", country: "UAE" },
  { code: "DOH", name: "Hamad International Airport, Doha", country: "Qatar" },
  { code: "JED", name: "King Abdulaziz International Airport, Jeddah", country: "Saudi Arabia" },
  { code: "RUH", name: "King Khalid International Airport, Riyadh", country: "Saudi Arabia" },
  { code: "DMM", name: "King Fahd International Airport, Dammam", country: "Saudi Arabia" },
  { code: "MED", name: "Prince Mohammad bin Abdulaziz International Airport, Madinah", country: "Saudi Arabia" },
  { code: "DEL", name: "Indira Gandhi International Airport, Delhi", country: "India" },
  { code: "CCU", name: "Netaji Subhas Chandra Bose International Airport, Kolkata", country: "India" },
  { code: "BOM", name: "Chhatrapati Shivaji Maharaj International Airport, Mumbai", country: "India" },
  { code: "BLR", name: "Kempegowda International Airport, Bengaluru", country: "India" },
  { code: "MAA", name: "Chennai International Airport, Chennai", country: "India" },
  { code: "HYD", name: "Rajiv Gandhi International Airport, Hyderabad", country: "India" },
  { code: "SIN", name: "Singapore Changi Airport, Singapore", country: "Singapore" },
  { code: "KUL", name: "Kuala Lumpur International Airport, Kuala Lumpur", country: "Malaysia" },
  { code: "BKK", name: "Suvarnabhumi Airport, Bangkok", country: "Thailand" },
  { code: "DMK", name: "Don Mueang International Airport, Bangkok", country: "Thailand" },
  { code: "IST", name: "Istanbul Airport, Istanbul", country: "Turkey" },
  { code: "SAW", name: "Istanbul Sabiha Gokcen International Airport, Istanbul", country: "Turkey" },
  { code: "RIX", name: "Riga International Airport, Riga", country: "Latvia" },
  { code: "LJU", name: "Ljubljana Joze Pucnik Airport, Ljubljana", country: "Slovenia" },
  { code: "LHR", name: "London Heathrow Airport, London", country: "UK" },
  { code: "LGW", name: "London Gatwick Airport, London", country: "UK" },
  { code: "MAN", name: "Manchester Airport, Manchester", country: "UK" },
  { code: "YYZ", name: "Toronto Pearson International Airport, Toronto", country: "Canada" },
  { code: "JFK", name: "John F. Kennedy International Airport, New York", country: "USA" },
  { code: "SYD", name: "Sydney Kingsford Smith Airport, Sydney", country: "Australia" },
  { code: "MEL", name: "Melbourne Airport, Melbourne", country: "Australia" },
  { code: "BNE", name: "Brisbane Airport, Brisbane", country: "Australia" },
  { code: "PER", name: "Perth Airport, Perth", country: "Australia" }
];

const EXTRA_COUNTRY_AIRPORTS = [
  // Austria
  { code: "VIE", name: "Vienna International Airport, Vienna", country: "Austria" },
  { code: "GRZ", name: "Graz Airport, Graz", country: "Austria" },
  { code: "INN", name: "Innsbruck Airport, Innsbruck", country: "Austria" },
  { code: "KLU", name: "Klagenfurt Airport, Klagenfurt", country: "Austria" },
  { code: "LNZ", name: "Linz Airport, Linz", country: "Austria" },
  { code: "SZG", name: "Salzburg Airport, Salzburg", country: "Austria" },

  // Belgium
  { code: "BRU", name: "Brussels Airport, Brussels", country: "Belgium" },
  { code: "CRL", name: "Brussels South Charleroi Airport, Charleroi", country: "Belgium" },
  { code: "ANR", name: "Antwerp International Airport, Antwerp", country: "Belgium" },
  { code: "LGG", name: "Liege Airport, Liege", country: "Belgium" },
  { code: "OST", name: "Ostend-Bruges International Airport, Ostend", country: "Belgium" },

  // Bulgaria
  { code: "SOF", name: "Sofia Airport, Sofia", country: "Bulgaria" },
  { code: "VAR", name: "Varna Airport, Varna", country: "Bulgaria" },
  { code: "BOJ", name: "Burgas Airport, Burgas", country: "Bulgaria" },
  { code: "PDV", name: "Plovdiv Airport, Plovdiv", country: "Bulgaria" },

  // Croatia
  { code: "ZAG", name: "Zagreb Airport Franjo Tudman, Zagreb", country: "Croatia" },
  { code: "SPU", name: "Split Airport, Split", country: "Croatia" },
  { code: "DBV", name: "Dubrovnik Airport, Dubrovnik", country: "Croatia" },
  { code: "ZAD", name: "Zadar Airport, Zadar", country: "Croatia" },
  { code: "PUY", name: "Pula Airport, Pula", country: "Croatia" },
  { code: "RJK", name: "Rijeka Airport, Rijeka", country: "Croatia" },
  { code: "OSI", name: "Osijek Airport, Osijek", country: "Croatia" },

  // Czechia (Czech Republic)
  { code: "PRG", name: "Vaclav Havel Airport Prague, Prague", country: "Czechia" },
  { code: "BRQ", name: "Brno-Turany Airport, Brno", country: "Czechia" },
  { code: "OSR", name: "Leos Janacek Airport Ostrava, Ostrava", country: "Czechia" },
  { code: "KLV", name: "Karlovy Vary Airport, Karlovy Vary", country: "Czechia" },
  { code: "PED", name: "Pardubice Airport, Pardubice", country: "Czechia" },

  // Denmark
  { code: "CPH", name: "Copenhagen Airport, Copenhagen", country: "Denmark" },
  { code: "BLL", name: "Billund Airport, Billund", country: "Denmark" },
  { code: "AAL", name: "Aalborg Airport, Aalborg", country: "Denmark" },
  { code: "AAR", name: "Aarhus Airport, Aarhus", country: "Denmark" },
  { code: "EBJ", name: "Esbjerg Airport, Esbjerg", country: "Denmark" },
  { code: "RNN", name: "Bornholm Airport, Ronne", country: "Denmark" },
  { code: "SGD", name: "Sonderborg Airport, Sonderborg", country: "Denmark" },

  // Estonia
  { code: "TLL", name: "Lennart Meri Tallinn Airport, Tallinn", country: "Estonia" },
  { code: "TAY", name: "Tartu Airport, Tartu", country: "Estonia" },
  { code: "URE", name: "Kuressaare Airport, Kuressaare", country: "Estonia" },
  { code: "KDL", name: "Kardla Airport, Kardla", country: "Estonia" },

  // Finland
  { code: "HEL", name: "Helsinki-Vantaa Airport, Helsinki", country: "Finland" },
  { code: "TMP", name: "Tampere-Pirkkala Airport, Tampere", country: "Finland" },
  { code: "TKU", name: "Turku Airport, Turku", country: "Finland" },
  { code: "OUL", name: "Oulu Airport, Oulu", country: "Finland" },
  { code: "RVN", name: "Rovaniemi Airport, Rovaniemi", country: "Finland" },
  { code: "VAA", name: "Vaasa Airport, Vaasa", country: "Finland" },
  { code: "KUO", name: "Kuopio Airport, Kuopio", country: "Finland" },
  { code: "IVL", name: "Ivalo Airport, Ivalo", country: "Finland" },
  { code: "KTT", name: "Kittila Airport, Kittila", country: "Finland" },

  // France
  { code: "CDG", name: "Paris Charles de Gaulle Airport, Paris", country: "France" },
  { code: "ORY", name: "Paris Orly Airport, Paris", country: "France" },
  { code: "NCE", name: "Nice Cote d'Azur Airport, Nice", country: "France" },
  { code: "LYS", name: "Lyon-Saint Exupery Airport, Lyon", country: "France" },
  { code: "MRS", name: "Marseille Provence Airport, Marseille", country: "France" },
  { code: "TLS", name: "Toulouse-Blagnac Airport, Toulouse", country: "France" },
  { code: "BOD", name: "Bordeaux-Merignac Airport, Bordeaux", country: "France" },
  { code: "NTE", name: "Nantes Atlantique Airport, Nantes", country: "France" },
  { code: "LIL", name: "Lille Airport, Lille", country: "France" },
  { code: "SXB", name: "Strasbourg Airport, Strasbourg", country: "France" },
  { code: "BIA", name: "Bastia-Poretta Airport, Bastia", country: "France" },
  { code: "AJA", name: "Ajaccio Napoleon Bonaparte Airport, Ajaccio", country: "France" },
  { code: "BIQ", name: "Biarritz Pays Basque Airport, Biarritz", country: "France" },
  { code: "MPL", name: "Montpellier-Mediterranee Airport, Montpellier", country: "France" },
  { code: "RNS", name: "Rennes-Saint-Jacques Airport, Rennes", country: "France" },

  // Germany
  { code: "FRA", name: "Frankfurt Airport, Frankfurt", country: "Germany" },
  { code: "MUC", name: "Munich Airport, Munich", country: "Germany" },
  { code: "BER", name: "Berlin Brandenburg Airport, Berlin", country: "Germany" },
  { code: "DUS", name: "Dusseldorf Airport, Dusseldorf", country: "Germany" },
  { code: "HAM", name: "Hamburg Airport, Hamburg", country: "Germany" },
  { code: "CGN", name: "Cologne Bonn Airport, Cologne", country: "Germany" },
  { code: "STR", name: "Stuttgart Airport, Stuttgart", country: "Germany" },
  { code: "HAJ", name: "Hannover Airport, Hannover", country: "Germany" },
  { code: "NUE", name: "Nuremberg Airport, Nuremberg", country: "Germany" },
  { code: "LEJ", name: "Leipzig/Halle Airport, Leipzig", country: "Germany" },
  { code: "BRE", name: "Bremen Airport, Bremen", country: "Germany" },
  { code: "DTM", name: "Dortmund Airport, Dortmund", country: "Germany" },
  { code: "FMO", name: "Munster Osnabruck Airport, Munster", country: "Germany" },
  { code: "DRS", name: "Dresden Airport, Dresden", country: "Germany" },

  // Greece
  { code: "ATH", name: "Athens International Airport Eleftherios Venizelos, Athens", country: "Greece" },
  { code: "SKG", name: "Thessaloniki Airport Macedonia, Thessaloniki", country: "Greece" },
  { code: "HER", name: "Heraklion International Airport Nikos Kazantzakis, Heraklion", country: "Greece" },
  { code: "RHO", name: "Rhodes International Airport Diagoras, Rhodes", country: "Greece" },
  { code: "CFU", name: "Corfu International Airport Ioannis Kapodistrias, Corfu", country: "Greece" },
  { code: "CHQ", name: "Chania International Airport Ioannis Daskalogiannis, Chania", country: "Greece" },
  { code: "KGS", name: "Kos Island International Airport, Kos", country: "Greece" },
  { code: "JMK", name: "Mykonos Island National Airport, Mykonos", country: "Greece" },
  { code: "JTR", name: "Santorini National Airport, Thira", country: "Greece" },
  { code: "ZTH", name: "Zakynthos International Airport, Zakynthos", country: "Greece" },

  // Hungary
  { code: "BUD", name: "Budapest Ferenc Liszt International Airport, Budapest", country: "Hungary" },
  { code: "DEB", name: "Debrecen International Airport, Debrecen", country: "Hungary" },
  { code: "SOB", name: "Heviz-Balaton Airport, Sarmellek", country: "Hungary" },

  // Iceland
  { code: "KEF", name: "Keflavik International Airport, Reykjavik", country: "Iceland" },
  { code: "RKV", name: "Reykjavik Airport, Reykjavik", country: "Iceland" },
  { code: "AEY", name: "Akureyri Airport, Akureyri", country: "Iceland" },
  { code: "EGS", name: "Egilsstadir Airport, Egilsstadir", country: "Iceland" },
  { code: "IFJ", name: "Isafjordur Airport, Isafjordur", country: "Iceland" },

  // Italy
  { code: "FCO", name: "Rome Fiumicino Leonardo da Vinci Airport, Rome", country: "Italy" },
  { code: "CIA", name: "Rome Ciampino Airport, Rome", country: "Italy" },
  { code: "MXP", name: "Milan Malpensa Airport, Milan", country: "Italy" },
  { code: "LIN", name: "Milan Linate Airport, Milan", country: "Italy" },
  { code: "BGY", name: "Milan Bergamo Airport, Bergamo", country: "Italy" },
  { code: "VCE", name: "Venice Marco Polo Airport, Venice", country: "Italy" },
  { code: "NAP", name: "Naples International Airport, Naples", country: "Italy" },
  { code: "BLQ", name: "Bologna Guglielmo Marconi Airport, Bologna", country: "Italy" },
  { code: "FLR", name: "Florence Airport Peretola, Florence", country: "Italy" },
  { code: "PSA", name: "Pisa International Airport, Pisa", country: "Italy" },
  { code: "CTA", name: "Catania-Fontanarossa Airport, Catania", country: "Italy" },
  { code: "PMO", name: "Palermo Falcone Borsellino Airport, Palermo", country: "Italy" },
  { code: "BRI", name: "Bari Karol Wojtyla Airport, Bari", country: "Italy" },
  { code: "TRN", name: "Turin Airport, Turin", country: "Italy" },
  { code: "VRN", name: "Verona Villafranca Airport, Verona", country: "Italy" },
  { code: "GOA", name: "Genoa Cristoforo Colombo Airport, Genoa", country: "Italy" },
  { code: "CAG", name: "Cagliari Elmas Airport, Cagliari", country: "Italy" },
  { code: "OLB", name: "Olbia Costa Smeralda Airport, Olbia", country: "Italy" },

  // Latvia
  { code: "LPX", name: "Liepaja International Airport, Liepaja", country: "Latvia" },

  // Liechtenstein
  { code: "ZRH", name: "Zurich Airport, Zurich", country: "Switzerland" },

  // Lithuania
  { code: "VNO", name: "Vilnius Airport, Vilnius", country: "Lithuania" },
  { code: "KUN", name: "Kaunas Airport, Kaunas", country: "Lithuania" },
  { code: "PLQ", name: "Palanga International Airport, Palanga", country: "Lithuania" },

  // Luxembourg
  { code: "LUX", name: "Luxembourg Airport, Luxembourg", country: "Luxembourg" },

  // Malta
  { code: "MLA", name: "Malta International Airport, Luqa", country: "Malta" },

  // Netherlands
  { code: "AMS", name: "Amsterdam Airport Schiphol, Amsterdam", country: "Netherlands" },
  { code: "RTM", name: "Rotterdam The Hague Airport, Rotterdam", country: "Netherlands" },
  { code: "EIN", name: "Eindhoven Airport, Eindhoven", country: "Netherlands" },
  { code: "GRQ", name: "Groningen Airport Eelde, Groningen", country: "Netherlands" },
  { code: "MST", name: "Maastricht Aachen Airport, Maastricht", country: "Netherlands" },

  // Norway
  { code: "OSL", name: "Oslo Airport Gardermoen, Oslo", country: "Norway" },
  { code: "BGO", name: "Bergen Airport Flesland, Bergen", country: "Norway" },
  { code: "TRD", name: "Trondheim Airport Vaernes, Trondheim", country: "Norway" },
  { code: "SVG", name: "Stavanger Airport Sola, Stavanger", country: "Norway" },
  { code: "TOS", name: "Tromso Airport Langnes, Tromso", country: "Norway" },
  { code: "BOO", name: "Bodo Airport, Bodo", country: "Norway" },
  { code: "AES", name: "Alesund Airport Vigra, Alesund", country: "Norway" },
  { code: "KRS", name: "Kristiansand Airport Kjevik, Kristiansand", country: "Norway" },
  { code: "HAU", name: "Haugesund Airport Karmoy, Haugesund", country: "Norway" },
  { code: "ALF", name: "Alta Airport, Alta", country: "Norway" },

  // Poland
  { code: "WAW", name: "Warsaw Chopin Airport, Warsaw", country: "Poland" },
  { code: "WMI", name: "Warsaw Modlin Airport, Warsaw", country: "Poland" },
  { code: "KRK", name: "John Paul II International Airport Krakow-Balice, Krakow", country: "Poland" },
  { code: "GDN", name: "Gdansk Lech Walesa Airport, Gdansk", country: "Poland" },
  { code: "KTW", name: "Katowice International Airport, Katowice", country: "Poland" },
  { code: "WRO", name: "Copernicus Airport Wroclaw, Wroclaw", country: "Poland" },
  { code: "POZ", name: "Poznan-Lawica Airport, Poznan", country: "Poland" },
  { code: "SZZ", name: "Solidarity Szczecin-Goleniow Airport, Szczecin", country: "Poland" },
  { code: "RZE", name: "Rzeszow-Jasionka Airport, Rzeszow", country: "Poland" },
  { code: "BZG", name: "Bydgoszcz Ignacy Jan Paderewski Airport, Bydgoszcz", country: "Poland" },

  // Portugal
  { code: "LIS", name: "Humberto Delgado Airport, Lisbon", country: "Portugal" },
  { code: "OPO", name: "Francisco Sa Carneiro Airport, Porto", country: "Portugal" },
  { code: "FAO", name: "Faro Airport, Faro", country: "Portugal" },
  { code: "FNC", name: "Cristiano Ronaldo Madeira International Airport, Funchal", country: "Portugal" },
  { code: "PDL", name: "Joao Paulo II Airport, Ponta Delgada", country: "Portugal" },
  { code: "TER", name: "Lajes Airport, Terceira", country: "Portugal" },

  // Romania
  { code: "OTP", name: "Henri Coanda International Airport, Bucharest", country: "Romania" },
  { code: "CLJ", name: "Avram Iancu Cluj International Airport, Cluj-Napoca", country: "Romania" },
  { code: "TSR", name: "Traian Vuia International Airport, Timisoara", country: "Romania" },
  { code: "IAS", name: "Iasi International Airport, Iasi", country: "Romania" },
  { code: "SBZ", name: "Sibiu International Airport, Sibiu", country: "Romania" },
  { code: "CND", name: "Mihail Kogalniceanu International Airport, Constanta", country: "Romania" },
  { code: "CRA", name: "Craiova International Airport, Craiova", country: "Romania" },

  // Slovakia
  { code: "BTS", name: "M. R. Stefanik Airport, Bratislava", country: "Slovakia" },
  { code: "KSC", name: "Kosice International Airport, Kosice", country: "Slovakia" },
  { code: "TAT", name: "Poprad-Tatry Airport, Poprad", country: "Slovakia" },

  // Slovenia
  { code: "MBX", name: "Maribor Edvard Rusjan Airport, Maribor", country: "Slovenia" },
  { code: "POW", name: "Portoroz Airport, Portoroz", country: "Slovenia" },

  // Spain
  { code: "MAD", name: "Adolfo Suarez Madrid-Barajas Airport, Madrid", country: "Spain" },
  { code: "BCN", name: "Josep Tarradellas Barcelona-El Prat Airport, Barcelona", country: "Spain" },
  { code: "PMI", name: "Palma de Mallorca Airport, Palma de Mallorca", country: "Spain" },
  { code: "AGP", name: "Malaga-Costa del Sol Airport, Malaga", country: "Spain" },
  { code: "ALC", name: "Alicante-Elche Miguel Hernandez Airport, Alicante", country: "Spain" },
  { code: "VLC", name: "Valencia Airport, Valencia", country: "Spain" },
  { code: "SVQ", name: "Seville Airport, Seville", country: "Spain" },
  { code: "BIO", name: "Bilbao Airport, Bilbao", country: "Spain" },
  { code: "LPA", name: "Gran Canaria Airport, Las Palmas", country: "Spain" },
  { code: "TFS", name: "Tenerife South Airport, Tenerife", country: "Spain" },
  { code: "TFN", name: "Tenerife North-Ciudad de La Laguna Airport, Tenerife", country: "Spain" },
  { code: "IBZ", name: "Ibiza Airport, Ibiza", country: "Spain" },
  { code: "ACE", name: "Cesar Manrique-Lanzarote Airport, Lanzarote", country: "Spain" },
  { code: "FUE", name: "Fuerteventura Airport, Puerto del Rosario", country: "Spain" },
  { code: "SCQ", name: "Santiago-Rosalia de Castro Airport, Santiago de Compostela", country: "Spain" },

  // Sweden
  { code: "ARN", name: "Stockholm Arlanda Airport, Stockholm", country: "Sweden" },
  { code: "BMA", name: "Stockholm Bromma Airport, Stockholm", country: "Sweden" },
  { code: "GOT", name: "Gothenburg Landvetter Airport, Gothenburg", country: "Sweden" },
  { code: "MMX", name: "Malmo Airport, Malmo", country: "Sweden" },
  { code: "LLA", name: "Lulea Airport, Lulea", country: "Sweden" },
  { code: "UME", name: "Umea Airport, Umea", country: "Sweden" },
  { code: "OSD", name: "Are Ostersund Airport, Ostersund", country: "Sweden" },
  { code: "VBY", name: "Visby Airport, Visby", country: "Sweden" },

  // Switzerland
  { code: "BSL", name: "EuroAirport Basel-Mulhouse-Freiburg, Basel", country: "Switzerland" },
  { code: "GVA", name: "Geneva Airport, Geneva", country: "Switzerland" },
  { code: "BRN", name: "Bern Airport, Bern", country: "Switzerland" },
  { code: "LUG", name: "Lugano Airport, Lugano", country: "Switzerland" },

  // Canada
  { code: "YTZ", name: "Billy Bishop Toronto City Airport, Toronto", country: "Canada" },
  { code: "YVR", name: "Vancouver International Airport, Vancouver", country: "Canada" },
  { code: "YUL", name: "Montreal-Pierre Elliott Trudeau International Airport, Montreal", country: "Canada" },
  { code: "YYC", name: "Calgary International Airport, Calgary", country: "Canada" },
  { code: "YEG", name: "Edmonton International Airport, Edmonton", country: "Canada" },
  { code: "YOW", name: "Ottawa Macdonald-Cartier International Airport, Ottawa", country: "Canada" },
  { code: "YWG", name: "Winnipeg James Armstrong Richardson International Airport, Winnipeg", country: "Canada" },
  { code: "YHZ", name: "Halifax Stanfield International Airport, Halifax", country: "Canada" },
  { code: "YQB", name: "Quebec City Jean Lesage International Airport, Quebec City", country: "Canada" },
  { code: "YYJ", name: "Victoria International Airport, Victoria", country: "Canada" },
  { code: "YYT", name: "St. John's International Airport, St. John's", country: "Canada" },
  { code: "YXE", name: "Saskatoon John G. Diefenbaker International Airport, Saskatoon", country: "Canada" },
  { code: "YQR", name: "Regina International Airport, Regina", country: "Canada" },
  { code: "YKF", name: "Region of Waterloo International Airport, Kitchener", country: "Canada" },
  { code: "YXU", name: "London International Airport, London", country: "Canada" },
  { code: "YQM", name: "Greater Moncton Romeo LeBlanc International Airport, Moncton", country: "Canada" },
  { code: "YFC", name: "Fredericton International Airport, Fredericton", country: "Canada" },
  { code: "YQT", name: "Thunder Bay International Airport, Thunder Bay", country: "Canada" },
  { code: "YMM", name: "Fort McMurray International Airport, Fort McMurray", country: "Canada" },
  { code: "YZF", name: "Yellowknife Airport, Yellowknife", country: "Canada" },
  { code: "YXY", name: "Erik Nielsen Whitehorse International Airport, Whitehorse", country: "Canada" },

  // Australia
  { code: "OOL", name: "Gold Coast Airport, Gold Coast", country: "Australia" },
  { code: "CNS", name: "Cairns Airport, Cairns", country: "Australia" },
  { code: "CBR", name: "Canberra Airport, Canberra", country: "Australia" },
  { code: "HBA", name: "Hobart International Airport, Hobart", country: "Australia" },
  { code: "DRW", name: "Darwin International Airport, Darwin", country: "Australia" },
  { code: "TSV", name: "Townsville Airport, Townsville", country: "Australia" },
  { code: "LST", name: "Launceston Airport, Launceston", country: "Australia" },
  { code: "NTL", name: "Newcastle Airport, Newcastle", country: "Australia" },
  { code: "MCY", name: "Sunshine Coast Airport, Maroochydore", country: "Australia" },
  { code: "ASP", name: "Alice Springs Airport, Alice Springs", country: "Australia" },
  { code: "AYQ", name: "Ayers Rock Airport, Yulara", country: "Australia" },
  { code: "BME", name: "Broome International Airport, Broome", country: "Australia" },
  { code: "KTA", name: "Karratha Airport, Karratha", country: "Australia" },
  { code: "PHE", name: "Port Hedland International Airport, Port Hedland", country: "Australia" },
  { code: "MKY", name: "Mackay Airport, Mackay", country: "Australia" },
  { code: "ROK", name: "Rockhampton Airport, Rockhampton", country: "Australia" },
  { code: "ABX", name: "Albury Airport, Albury", country: "Australia" },
  { code: "CFS", name: "Coffs Harbour Airport, Coffs Harbour", country: "Australia" },
  { code: "DBO", name: "Dubbo Regional Airport, Dubbo", country: "Australia" },
  { code: "BNK", name: "Ballina Byron Gateway Airport, Ballina", country: "Australia" },
  { code: "AVV", name: "Avalon Airport, Geelong", country: "Australia" },

  // USA
  { code: "ATL", name: "Hartsfield-Jackson Atlanta International Airport, Atlanta", country: "USA" },
  { code: "DFW", name: "Dallas/Fort Worth International Airport, Dallas", country: "USA" },
  { code: "DEN", name: "Denver International Airport, Denver", country: "USA" },
  { code: "ORD", name: "O'Hare International Airport, Chicago", country: "USA" },
  { code: "MDW", name: "Chicago Midway International Airport, Chicago", country: "USA" },
  { code: "LAX", name: "Los Angeles International Airport, Los Angeles", country: "USA" },
  { code: "LGA", name: "LaGuardia Airport, New York", country: "USA" },
  { code: "EWR", name: "Newark Liberty International Airport, Newark", country: "USA" },
  { code: "MCO", name: "Orlando International Airport, Orlando", country: "USA" },
  { code: "LAS", name: "Harry Reid International Airport, Las Vegas", country: "USA" },
  { code: "MIA", name: "Miami International Airport, Miami", country: "USA" },
  { code: "SFO", name: "San Francisco International Airport, San Francisco", country: "USA" },
  { code: "CLT", name: "Charlotte Douglas International Airport, Charlotte", country: "USA" },
  { code: "SEA", name: "Seattle-Tacoma International Airport, Seattle", country: "USA" },
  { code: "PHX", name: "Phoenix Sky Harbor International Airport, Phoenix", country: "USA" },
  { code: "IAH", name: "George Bush Intercontinental Airport, Houston", country: "USA" },
  { code: "HOU", name: "William P. Hobby Airport, Houston", country: "USA" },
  { code: "BOS", name: "Boston Logan International Airport, Boston", country: "USA" },
  { code: "MSP", name: "Minneapolis-Saint Paul International Airport, Minneapolis", country: "USA" },
  { code: "DTW", name: "Detroit Metropolitan Airport, Detroit", country: "USA" },
  { code: "FLL", name: "Fort Lauderdale-Hollywood International Airport, Fort Lauderdale", country: "USA" },
  { code: "PHL", name: "Philadelphia International Airport, Philadelphia", country: "USA" },
  { code: "IAD", name: "Washington Dulles International Airport, Dulles", country: "USA" },
  { code: "DCA", name: "Ronald Reagan Washington National Airport, Washington", country: "USA" },
  { code: "SLC", name: "Salt Lake City International Airport, Salt Lake City", country: "USA" },
  { code: "SAN", name: "San Diego International Airport, San Diego", country: "USA" },
  { code: "BNA", name: "Nashville International Airport, Nashville", country: "USA" },
  { code: "BWI", name: "Baltimore/Washington International Airport, Baltimore", country: "USA" },
  { code: "TPA", name: "Tampa International Airport, Tampa", country: "USA" },
  { code: "AUS", name: "Austin-Bergstrom International Airport, Austin", country: "USA" },
  { code: "HNL", name: "Daniel K. Inouye International Airport, Honolulu", country: "USA" },
  { code: "ANC", name: "Ted Stevens Anchorage International Airport, Anchorage", country: "USA" },
  { code: "PDX", name: "Portland International Airport, Portland", country: "USA" },
  { code: "STL", name: "St. Louis Lambert International Airport, St. Louis", country: "USA" },
  { code: "RDU", name: "Raleigh-Durham International Airport, Raleigh", country: "USA" },
  { code: "MCI", name: "Kansas City International Airport, Kansas City", country: "USA" },
  { code: "CLE", name: "Cleveland Hopkins International Airport, Cleveland", country: "USA" },
  { code: "CMH", name: "John Glenn Columbus International Airport, Columbus", country: "USA" },
  { code: "IND", name: "Indianapolis International Airport, Indianapolis", country: "USA" },
  { code: "PIT", name: "Pittsburgh International Airport, Pittsburgh", country: "USA" },
  { code: "CVG", name: "Cincinnati/Northern Kentucky International Airport, Cincinnati", country: "USA" },
  { code: "MKE", name: "Milwaukee Mitchell International Airport, Milwaukee", country: "USA" },
  { code: "OAK", name: "Oakland San Francisco Bay Airport, Oakland", country: "USA" },
  { code: "SJC", name: "San Jose Mineta International Airport, San Jose", country: "USA" },
  { code: "SMF", name: "Sacramento International Airport, Sacramento", country: "USA" },
  { code: "SNA", name: "John Wayne Airport, Santa Ana", country: "USA" },
  { code: "BUR", name: "Hollywood Burbank Airport, Burbank", country: "USA" },
  { code: "ONT", name: "Ontario International Airport, Ontario", country: "USA" },
  { code: "RSW", name: "Southwest Florida International Airport, Fort Myers", country: "USA" },
  { code: "JAX", name: "Jacksonville International Airport, Jacksonville", country: "USA" },
  { code: "MSY", name: "Louis Armstrong New Orleans International Airport, New Orleans", country: "USA" },
  { code: "ABQ", name: "Albuquerque International Sunport, Albuquerque", country: "USA" },
  { code: "TUS", name: "Tucson International Airport, Tucson", country: "USA" },
  { code: "SAT", name: "San Antonio International Airport, San Antonio", country: "USA" },
  { code: "DAL", name: "Dallas Love Field, Dallas", country: "USA" },
  { code: "OKC", name: "Will Rogers World Airport, Oklahoma City", country: "USA" },
  { code: "TUL", name: "Tulsa International Airport, Tulsa", country: "USA" },
  { code: "OMA", name: "Eppley Airfield, Omaha", country: "USA" },
  { code: "BUF", name: "Buffalo Niagara International Airport, Buffalo", country: "USA" },
  { code: "BDL", name: "Bradley International Airport, Hartford", country: "USA" },
  { code: "PVD", name: "Rhode Island T. F. Green International Airport, Providence", country: "USA" },
  { code: "CHS", name: "Charleston International Airport, Charleston", country: "USA" },
  { code: "SAV", name: "Savannah/Hilton Head International Airport, Savannah", country: "USA" },
  { code: "OGG", name: "Kahului Airport, Kahului", country: "USA" },
  { code: "KOA", name: "Ellison Onizuka Kona International Airport, Kailua-Kona", country: "USA" }
];

(function buildCompleteAirportsDB() {
  const existing = (typeof window.AIRPORTS_DB !== "undefined" && Array.isArray(window.AIRPORTS_DB))
    ? window.AIRPORTS_DB
    : [];
  const combined = existing.concat(BASE_AIRPORTS, EXTRA_COUNTRY_AIRPORTS);
  const seen = new Set();
  const finalList = [];

  combined.forEach(function (ap) {
    if (!ap || !ap.code) return;
    const code = String(ap.code).trim().toUpperCase();
    if (!seen.has(code)) {
      seen.add(code);
      finalList.push({
        code: code,
        name: String(ap.name || code + " Airport"),
        country: ap.country ? String(ap.country) : ""
      });
    }
  });

  window.AIRPORTS_DB = finalList;
})();