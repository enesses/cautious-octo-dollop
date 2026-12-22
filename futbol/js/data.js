// Kurgusal oyun verisi: ülkeler, kulüpler, isim havuzları. Hiçbiri gerçek kulüp ya da futbolcu değildir.
const COL = { r:'#d62839', b:'#1f5fd0', n:'#14275c', y:'#f7c81e', g:'#16803c', k:'#17181c', w:'#f6f7f8', o:'#f27a1a',
  m:'#7a1330', s:'#7cc4ee', p:'#5b2a86', t:'#0d8f8c', d:'#c9a24b', f:'#ec6aa0', a:'#8c97a3' };

// lig: 1 = oynanabilir ligi var. guc: lig gücü düzeltmesi. ten: yüz çiziminde ten tonu aralığı.
const NATS = {
  TR:{n:'Türkiye',c:'rw',lig:1,guc:0,ten:[1,3],l1:'Anadolu Süper Kümesi',l2:'Anadolu Birinci Küme',cup:'Anadolu Kupası'},
  EN:{n:'İngiltere',c:'wr',lig:1,guc:4,ten:[0,5],l1:'Crown Division',l2:'Second Crown',cup:'Lantern Cup'},
  ES:{n:'İspanya',c:'ry',lig:1,guc:3,ten:[0,3],l1:'Liga Dorada',l2:'Liga Plata',cup:'Copa del Sol'},
  DE:{n:'Almanya',c:'wk',lig:1,guc:2,ten:[0,4],l1:'Eichenliga',l2:'Zweite Eichenliga',cup:'Adlerpokal'},
  IT:{n:'İtalya',c:'bw',lig:1,guc:2,ten:[0,3],l1:'Lega Aurora',l2:'Lega Ponte',cup:'Coppa Aurora'},
  FR:{n:'Fransa',c:'nr',lig:1,guc:1,ten:[0,5],l1:'Ligue Lumière',l2:'Ligue Horizon',cup:'Coupe Lumière'},
  BR:{n:'Brezilya',c:'yg',ten:[1,5],w:3}, AR:{n:'Arjantin',c:'sw',ten:[0,3],w:3}, PT:{n:'Portekiz',c:'rg',ten:[0,4],w:3},
  NL:{n:'Hollanda',c:'ow',ten:[0,5],w:2}, HR:{n:'Hırvatistan',c:'rw',ten:[0,1],w:2}, NG:{n:'Nijerya',c:'gw',ten:[4,5],w:1},
  SN:{n:'Senegal',c:'wg',ten:[4,5],w:1}, JP:{n:'Japonya',c:'nw',ten:[0,1],w:1}, MA:{n:'Fas',c:'rg',ten:[1,3],w:1}, US:{n:'ABD',c:'wn',ten:[0,5],w:1}
};

// Ad | kısaltma | renkler | amblem. Sıra güç sırasıdır: ilk 10 birinci lig, sonraki 10 ikinci lig.
const CLUBS = {
TR:`Boğaz Fırtınası|BOF|np|dalga
Galata Martıları|GMR|wt|kanat
Ankara Bozkır|ABZ|mo|gunes
İzmir Körfez|İZK|sn|capa
Erciyes Zirve|ERZ|rw|dag
Karadeniz Poyraz|KPZ|gk|yelken
Bursa İpekyolu|BİY|gw|agac
Antalya Falez|FLZ|or|palmiye
Kapadokya Atlıları|KAP|dm|nal
Haliç Tersane|HTR|kr|cark
Toros Kartal Yuvası|TKY|bw|dag
Efes Sütunlar|EFS|wp|kule
Gediz Ovası SK|GDZ|yg|bugday
Mezopotamya 47|MEZ|ob|gunes
Van Gölü İnciler|VGİ|tw|dalga
Munzur Gençlik|MNZ|gy|agac
Çanakkale Boğazgücü|ÇBG|nr|capa
Harran Yıldızı|HRY|yk|yildiz
Zonguldak Ocak|ZOC|ka|cekic
Kızılırmak Birlik|KZB|ry|dalga`,
EN:`Thamesgate Royals|THG|rn|tac
Merseyford Harbour|MFH|tw|capa
Ironbridge Forge|IBF|kr|cekic
Northmoor Castle|NMC|wk|kule
Kingsreach Athletic|KGR|pd|tac
Westerley Oaks|WOK|gw|agac
Silverdale City|SDC|sn|yildiz
Pennine Wolves Town|PWT|ok|dag
Harrowgate Lanterns|HGL|yn|alev
Seacliff Mariners|SCM|bw|yelken
Blackmere Colliery|BMC|ka|cekic
Avonbrook Vale|AVB|mg|dalga
Cotswick Shepherds|COT|wg|bugday
Redfern Mills|RFM|rw|cark
Dunhollow Rangers AFC|DHR|bo|ok
Saltmarsh United AFC|SMA|yk|dalga
Eastwick Clockmakers|EWC|db|cark
Fernhill Borough|FHB|gy|agac
Stonebridge Park|SBP|ar|kule
Lowtide Bay|LTB|sw|capa`,
ES:`Corona de Castilla|CCA|wp|tac
Marea Catalana|MCT|tr|dalga
Sol de Andalucía|SAN|yg|gunes
Tormenta Madrid|TOM|rk|simsek
Puerto Valiente|PVA|ow|yelken
Sierra Blanca CF|SBL|wb|dag
Costa Naranja|CNJ|ok|palmiye
Faro de Galicia|FGA|sw|kule
Toros del Ebro|TEB|mw|boynuz
Molinos CF|MOL|bw|cark
Isla Coral|ICO|fn|palmiye
Olivar de Jaén|OLJ|gw|agac
Minas de Asturia|MAS|ky|cekic
Viento del Norte|VDN|sb|ok
Estrella de Murcia|EMU|ry|yildiz
Azafrán CF|AZA|yp|alev
Riberas del Duero|RDU|mg|dalga
Ciudad Alcázar|CAL|dn|kule
Llanos de Badajoz|LBA|kw|bugday
Playa Dorada|PDO|yt|gunes`,
DE:`Donauwacht München|DWM|rw|kule
Ruhrfeuer 09|RUF|yk|alev
Hansekraft Hamburg|HKH|bn|capa
Rheingold Köln|RGK|dr|tac
Spreeblitz Berlin|SBB|wb|simsek
Schwarzwald Tannen|SWT|gk|agac
Mainadler Frankfurt|MAF|kr|kanat
Neckarwerk|NWK|ar|cark
Alpenglanz 04|ALG|fb|dag
Elbflorenz Dresden|EFD|yw|kule
Weserstern|WST|gw|yildiz
Harzbergbau|HBB|kd|cekic
Bodensee Segler|BSS|sw|yelken
Lüneburger Heide|LHE|pw|bugday
Moselperle|MOP|mw|dalga
Saarstahl 1911|SST|bk|cekic
Ostseewind Rostau|OWR|tn|yelken
Pfalzritter|PFR|ry|ok
Leipziger Linden|LLI|gy|agac
Erzgebirge Silber|EGS|ap|dag`,
IT:`Aquila Lombarda|AQL|bk|kanat
Vesuvio Napoli Nuova|VNN|so|alev
Torre Torinese|TTO|wk|kule
Gladio Romano|GLA|md|ok
Laguna Veneta|LAV|to|dalga
Fiordaliso Firenze|FIF|pw|yildiz
Lanterna Genovese|LGE|rn|capa
Dolomiti Calcio|DOL|wr|dag
Etna Rossa|ETR|rk|alev
Portici Bologna|PBO|nm|kule
Trulli di Puglia|TRP|wo|gunes
Riviera Smeralda|RIS|gw|palmiye
Marmo Carrara Alta|MCA|aw|cekic
Ulivi Umbri|ULU|gd|agac
Scaligera Nuova|SCN|yb|simsek
Stretto Messinese|STM|yr|dalga
Nuraghe Sarda|NUR|br|kule
Risaie Vercelline|RVC|wg|bugday
Falco Abruzzese|FAB|sw|kanat
Corno Calabro|COR|mk|boynuz`,
FR:`Lumière de Paris|LDP|nr|yildiz
Mistral Marseillais|MIM|sw|yelken
Soierie Lyonnaise|SOL|wb|tac
Azur Niçois Étoile|ANE|kb|palmiye
Beffroi du Nord|BDN|rd|kule
Vignes de Bordeaux|VIB|mw|bugday
Bretagne Marine|BRM|kw|capa
Cigogne d'Alsace|CIA|br|kanat
Volcans d'Auvergne|VOA|or|alev
Garonne Violette|GAV|pw|dalga
Alpes Grenobloises|AGR|by|dag
Canuts Stéphanois|CAS|gk|cark
Champagne Royale|CHR|dw|tac
Falaises Normandes|FAN|wr|yelken
Camargue Taureaux|CAT|rk|boynuz
Loire Châteaux|LOC|ty|kule
Jura Horloge|JUH|gw|cark
Ardennes Sangliers|ARS|gr|agac
Picardie Moulins|PIM|yb|bugday
Corse Granit|COG|ak|dag`
};

const NAMES = {
TR:['Emre Kaan Tuna Yiğit Mert Onur Deniz Baran Alp Tolga Selim Koray Umut Batu Serhat Çınar Ozan Doruk','Karabulut Taşkıran Yalçınkaya Demirhan Akdoğan Sarıkaya Boztepe Ulusoy Kılıçarslan Özbay Gökdemir Tekinalp Aksoylu Çetinkaya Durmaz Bayraktar Soykan Erdemli Yücedağ Karaca'],
EN:['Oliver Jack Callum Theo Lewis Mason Archie Ellis Finley Rowan Toby Jude Miles Reece Owen Harvey','Ashdown Whitlock Barrowby Tanner Holloway Pemberton Cartwell Langley Thornbury Marlowe Fenwick Hargrave Stockdale Ridley Winslow Croft Ellerby Dunmore'],
ES:['Álvaro Iker Marcos Hugo Rubén Adrián Pablo Izan Diego Gael Mateo Unai Nico Joel Bruno Lucas','Montalbán Quiroga Salcedo Barrientos Olmedo Peñalver Carrizo Valdés Requena Escudero Lozano Arrieta Bastida Villar Cordero Maldonado Zúñiga Robledo'],
DE:['Lukas Jonas Felix Moritz Niklas Tim Leon Fabian Emil Paul Anton Hannes Till Jannik Oskar Matteo','Brandstetter Kaltenbach Vogelsang Eichhorn Reinders Lindner Hohmann Steinfurt Albers Krähenbühl Dorfmann Wiesner Rothaus Falkner Seidler Baumgart Grünwald Hartwig'],
IT:['Lorenzo Matteo Davide Riccardo Elia Tommaso Nicolò Simone Gabriele Pietro Samuele Edoardo Luca Filippo Diego Marco','Bellandi Montefiori Carraro Santoro Vianello Ferrante Galvani Lombardi Pastorelli Rinaldi Marchesi Colonna Bernasconi Tedesco Sartori Castellani Morandi Zanella'],
FR:['Hugo Enzo Mathis Léo Théo Baptiste Jules Noah Adama Moussa Yanis Clément Rayan Axel Maël Loïc','Beaumont Delacourt Marchand Lefort Sylla Roussel Garnier Diakhaté Montagne Perrin Chevalier Vasseur Koulou Belmont Renaud Lacombe Traoret Faure'],
BR:['Caio Thiago Rafael Mateus Vitinho Lucas Renan Igor Davi Wesley Danilo Bruno Luan Kauã','Figueira Barroso Queiroz Amaral Teixeira Moura Pacheco Siqueira Brandão Vasques Nogueira Prado Ventura Caldeira Falcone'],
AR:['Tomás Facundo Lautaro Franco Joaquín Santiago Ramiro Agustín Bautista Ezequiel Nahuel Thiago','Bianchedi Ledesma Oviedo Santillán Carranza Ferreyra Ibarra Moyano Quinteros Bustamante Peralta Corvalán Agüeros Luna'],
PT:['Diogo Tiago Gonçalo Rúben Martim Afonso Duarte Nuno André João Simão Rodrigo','Vilhena Cardoso Serrano Magalhães Pimenta Azevedo Tavares Rebelo Loureiro Coimbra Antunes Valente Sequeira Barros'],
NL:['Daan Sem Bram Thijs Jesse Luuk Milan Ruben Stijn Jurre Kees Lars','Van der Linden Hoekstra De Wolff Vermeer Brouwer Terpstra Van Houten Kuiper Dijkhuis Molenaar Postma Zeeman'],
HR:['Luka Ivan Marko Ante Josip Domagoj Filip Karlo Mateo Nikola Borna Roko','Perković Vuković Barišić Knežević Radman Matulić Grgić Šarić Bandić Zorić Tomašić Lončar'],
NG:['Emeka Chidi Tunde Kelechi Samuel Ola Femi Victor Uche Ifeanyi','Okonjo Adebanjo Eze Nwachukwu Balogunde Okafor Adeyemo Obiora Umeh Ogunleye Akande'],
SN:['Ibrahima Cheikh Pape Lamine Ousmane Mamadou Abdou Moustapha Habib','Diagne Ndoye Faye Sarrou Badji Thiam Mbengue Sow Cissokho Wade Niang'],
JP:['Haruto Ren Sota Yuki Kaito Riku Daichi Takumi Hinata Shun','Kurosawa Fujimoto Hayashi Nakagawa Shimizu Okada Ishikawa Morimoto Arakawa Takeda Miyazawa'],
MA:['Youssef Ayoub Bilal Ilias Soufiane Nabil Zakaria Anas Hamza','El Fassi Bennani Tazi Lahlou Berrada Chraibi Alaoui Sebti Kettani Idrissi'],
US:['Tyler Brandon Cole Mason Jordan Caleb Ethan Aiden Logan Chase','Whitaker Delgado Brooks Sullivan Hayes Coleman Ramirez Bennett Foster Maddox Pierce']
};
for (const k in NAMES) {
  const [a,b] = NAMES[k];
  // Çok kelimeli soyadlar (Van der, De, El) tek parça tutulur.
  NAMES[k] = [a.split(' '), b.replace(/(Van der|Van|De|El) (?=[A-Z])/g, m => m.replace(/ /g,'_')).split(' ').map(s=>s.replace(/_/g,' '))];
}
const FORMS = {'4-3-3':[4,3,3],'4-4-2':[4,4,2],'4-5-1':[4,5,1],'3-5-2':[3,5,2],'3-4-3':[3,4,3],'5-3-2':[5,3,2]};
const POS = ['GK','DF','MF','FW'];
const POSTR = {GK:'KL',DF:'DEF',MF:'OS',FW:'FOR'};
const POSNAME = {GK:'Kaleci',DF:'Defans',MF:'Orta saha',FW:'Forvet'};
