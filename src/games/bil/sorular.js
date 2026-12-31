// Soru bankası. Her satır: soru|doğru|yanlış|yanlış|yanlış. Zamanla değişen bilgi (rekor, başkan, nüfus) konmaz.
export const KAT = [['cog', 'Coğrafya', '#2f8f5b'], ['bil', 'Bilim', '#2b6fc2'], ['hay', 'Hayvanlar', '#c2701c'], ['spo', 'Spor', '#c43a3a'], ['yem', 'Yemek', '#b8860b'], ['tar', 'Tarih', '#7a5236'], ['san', 'Sanat', '#a83a78'], ['dil', 'Dil ve sözler', '#1d8a8a']];
const H = {
  cog: `Türkiye'nin en büyük gölü hangisi?|Van Gölü|Tuz Gölü|Beyşehir Gölü|Eğirdir Gölü
Türkiye'nin en yüksek dağı hangisi?|Ağrı Dağı|Erciyes|Uludağ|Kaçkar
Peri bacaları hangi ilimizle anılır?|Nevşehir|Konya|Isparta|Sivas
Pamukkale travertenleri hangi ilde?|Denizli|Aydın|Muğla|Burdur
Sümela Manastırı hangi ilde?|Trabzon|Rize|Artvin|Giresun
Nemrut Dağı'ndaki dev heykeller hangi ilde?|Adıyaman|Mardin|Şanlıurfa|Diyarbakır
Efes Antik Kenti hangi ilde?|İzmir|Aydın|Manisa|Balıkesir
Türkiye'nin yüzölçümü en büyük ili hangisi?|Konya|Ankara|Sivas|Erzurum
Çanakkale Boğazı hangi iki denizi bağlar?|Ege ve Marmara|Marmara ve Karadeniz|Akdeniz ve Ege|Karadeniz ve Ege
Kızılırmak hangi denize dökülür?|Karadeniz|Akdeniz|Ege|Marmara
Avustralya'nın başkenti neresi?|Canberra|Sidney|Melbourne|Perth
Kanada'nın başkenti neresi?|Ottawa|Toronto|Montreal|Vancouver
Brezilya'nın başkenti neresi?|Brasilia|Rio de Janeiro|Sao Paulo|Salvador
İsviçre'nin başkenti sayılan şehir hangisi?|Bern|Zürih|Cenevre|Basel
Dünyanın en büyük okyanusu hangisi?|Büyük Okyanus|Atlas Okyanusu|Hint Okyanusu|Arktik Okyanusu
Dünyanın en büyük sıcak çölü hangisi?|Sahra|Gobi|Kalahari|Atakama
Everest hangi sıradağların parçası?|Himalayalar|Alpler|And Dağları|Kafkaslar
Machu Picchu hangi ülkede?|Peru|Meksika|Bolivya|Şili
Petra Antik Kenti hangi ülkede?|Ürdün|Mısır|Lübnan|Umman
Tuna Nehri hangi denize dökülür?|Karadeniz|Akdeniz|Adriyatik|Baltık
Hangi ülke hem Avrupa'da hem Asya'da toprağa sahip?|Türkiye|İran|Bulgaristan|Hindistan
İzlanda'nın başkenti neresi?|Reykjavik|Oslo|Helsinki|Kopenhag`,
  bil: `Güneş Sistemi'nin en büyük gezegeni hangisi?|Jüpiter|Satürn|Neptün|Dünya
Güneş'e en yakın gezegen hangisi?|Merkür|Venüs|Mars|Dünya
Kızıl Gezegen diye bilinen gezegen hangisi?|Mars|Venüs|Merkür|Satürn
Suyun kimyasal formülü nedir?|H₂O|CO₂|O₂|NaCl
Altının kimyasal simgesi nedir?|Au|Ag|Al|At
Sofra tuzunun kimyasal formülü nedir?|NaCl|KCl|H₂O|CaCO₃
İnsan vücudundaki en büyük organ hangisi?|Deri|Karaciğer|Akciğer|Kalp
Vücudumuzdaki en uzun kemik hangisi?|Uyluk kemiği|Kaval kemiği|Pazı kemiği|Omurga
Oda sıcaklığında sıvı olan metal hangisi?|Cıva|Kurşun|Kalay|Çinko
Havada en çok bulunan gaz hangisi?|Azot|Oksijen|Karbondioksit|Argon
Bitkiler ışıkla besin yaparken hangi gazı kullanır?|Karbondioksit|Oksijen|Azot|Hidrojen
Depremleri inceleyen bilim dalı hangisi?|Sismoloji|Meteoroloji|Botanik|Ekoloji
Işık bir saniyede yaklaşık kaç kilometre yol alır?|300 bin|3 bin|30 bin|3 milyon
Düşen elma hikâyesiyle anılan bilim insanı kim?|Newton|Einstein|Galileo|Tesla
E=mc² denklemi kime aittir?|Einstein|Newton|Curie|Bohr
Penisilini bulan bilim insanı kim?|Alexander Fleming|Louis Pasteur|Marie Curie|Gregor Mendel
İki farklı dalda Nobel alan ilk kişi kim?|Marie Curie|Albert Einstein|Niels Bohr|Max Planck
Bir dik açı kaç derecedir?|90|45|180|60
Kanı vücuda pompalayan organ hangisi?|Kalp|Akciğer|Böbrek|Mide
Gökkuşağında en dıştaki renk hangisi?|Kırmızı|Mor|Sarı|Yeşil
Ses hangisinde yayılamaz?|Boşlukta|Suda|Havada|Demirde
Bilinen en sert doğal madde hangisi?|Elmas|Demir|Granit|Kuvars`,
  hay: `Karadaki en hızlı hayvan hangisi?|Çita|Aslan|At|Tazı
Dünyanın en büyük hayvanı hangisi?|Mavi balina|Fil|Köpek balığı|Zürafa
Uçamayan kuş hangisi?|Penguen|Leylek|Martı|Baykuş
Tek uçabilen memeli hangisi?|Yarasa|Uçan sincap|Penguen|Kelebek
Pandaların ana besini nedir?|Bambu|Balık|Bal|Okaliptüs
Koalalar en çok hangi ağacın yaprağını yer?|Okaliptüs|Çam|Söğüt|Meşe
Ahtapotun kaç kolu vardır?|8|6|10|12
Örümceğin kaç bacağı vardır?|8|6|10|4
Ahtapotun kaç kalbi vardır?|3|1|2|4
Arı kovanında yumurtlayan arıya ne denir?|Kraliçe arı|İşçi arı|Erkek arı|Bekçi arı
Van kedisinin en bilinen özelliği nedir?|Gözlerinin farklı renkte olması|Kuyruğunun olmaması|Tüysüz olması|Üç renkli olması
Yavrusunu kesesinde taşıyan hayvan hangisi?|Kanguru|Zebra|Kunduz|Lama
Çölün gemisi diye anılan hayvan hangisi?|Deve|Lama|Katır|Bizon
Renk değiştirmesiyle ünlü sürüngen hangisi?|Bukalemun|Kaplumbağa|Timsah|Kertenkele
Yumurtlayan memeli hangisi?|Ornitorenk|Yunus|Kirpi|Yarasa
Dünyanın en büyük kuşu hangisi?|Deve kuşu|Kartal|Albatros|Flamingo
Yunus hangi gruptandır?|Memeli|Balık|Sürüngen|Kurbağagil
Kurbağanın yavrusuna ne denir?|İribaş|Enik|Oğlak|Buzağı
Keçinin yavrusuna ne denir?|Oğlak|Kuzu|Sıpa|Tay
Eşeğin yavrusuna ne denir?|Sıpa|Tay|Buzağı|Oğlak
Denizatlarında yavruyu kim taşır?|Erkek|Dişi|İkisi birden|Hiçbiri
En uzun boylu kara hayvanı hangisi?|Zürafa|Fil|Deve|At`,
  spo: `Bir futbol takımı sahaya kaç kişi çıkar?|11|10|9|12
Bir basketbol takımı sahada kaç kişidir?|5|6|7|4
Bir voleybol takımı sahada kaç kişidir?|6|5|7|8
Olimpiyat halkaları kaç tanedir?|5|4|6|7
Maraton koşusu yaklaşık kaç kilometredir?|42|21|36|50
Yaz Olimpiyatları kaç yılda bir yapılır?|4|2|3|5
Naim Süleymanoğlu hangi sporda efsane oldu?|Halter|Güreş|Boks|Atletizm
Kırkpınar hangi sporun şenliğidir?|Yağlı güreş|Cirit|Okçuluk|At yarışı
Kırkpınar güreşleri hangi ilde yapılır?|Edirne|Bursa|Tekirdağ|Çanakkale
Filenin Sultanları hangi sporun millî takımıdır?|Voleybol|Basketbol|Tenis|Hentbol
12 Dev Adam hangi sporun millî takımıdır?|Basketbol|Futbol|Voleybol|Hentbol
Teniste sıfır puana ne denir?|Love|Zero|Ace|Net
Wimbledon hangi zeminde oynanır?|Çim|Toprak|Sert zemin|Halı
Bowlingde ilk atışta bütün lobutları devirmeye ne denir?|Strike|Spare|Goal|Ace
Satrançta en değerli taş, oyunun bittiği taş hangisi?|Şah|Vezir|Kale|At
Satranç tahtasında kaç kare vardır?|64|81|49|100
Futbolda penaltı noktası kaleye kaç metredir?|11|9|12|16
Judo hangi ülkede doğdu?|Japonya|Çin|Kore|Tayland
Usain Bolt hangi ülkenin koşucusudur?|Jamaika|ABD|Kenya|Küba
Türkiye 2002 Dünya Kupası'nı kaçıncı bitirdi?|Üçüncü|İkinci|Dördüncü|Beşinci
Galatasaray UEFA Kupası'nı hangi yıl kazandı?|2000|1996|2002|1998
Beyzbolda topa neyle vurulur?|Sopa|Raket|Ayak|El`,
  yem: `Antep fıstığıyla ünlü ilimiz hangisi?|Gaziantep|Kayseri|Adana|Bursa
Mantısıyla ünlü ilimiz hangisi?|Kayseri|Rize|Edirne|İzmir
İskender kebap hangi şehirle anılır?|Bursa|Adana|Urfa|Ankara
Cağ kebabı hangi ilimize aittir?|Erzurum|Adana|Bursa|Samsun
Künefe hangi ilimizle anılır?|Hatay|Trabzon|Bolu|Çorum
Leblebisiyle ünlü ilimiz hangisi?|Çorum|Ordu|Malatya|Manisa
Kayısısıyla ünlü ilimiz hangisi?|Malatya|Rize|Mersin|Kars
Fındık en çok hangi bölgemizde yetişir?|Karadeniz|Ege|Akdeniz|İç Anadolu
Türkiye'de çay en çok hangi ilde yetişir?|Rize|Aydın|Antalya|Van
Humusun ana malzemesi nedir?|Nohut|Mercimek|Fasulye|Bezelye
Cacığın ana malzemesi hangisi?|Yoğurt|Süt|Peynir|Ayran
Pizza hangi ülkenin yemeğidir?|İtalya|Yunanistan|Fransa|İspanya
Suşi hangi ülkenin yemeğidir?|Japonya|Çin|Tayland|Vietnam
Taco hangi ülkenin yemeğidir?|Meksika|Brezilya|İspanya|Küba
Çikolata hangi bitkiden yapılır?|Kakao|Kahve|Keçiboynuzu|Hurma
Tahin neyden yapılır?|Susam|Fıstık|Ceviz|Nohut
Pekmez en çok hangi meyveden yapılır?|Üzüm|Elma|Portakal|Kiraz
Guacamole hangi meyveden yapılır?|Avokado|Domates|Mango|Limon
Aşurede hangisi bulunmaz?|Kıyma|Buğday|Nohut|Kuru kayısı
İmam bayıldı hangi sebzeyle yapılır?|Patlıcan|Kabak|Biber|Pırasa
Dünyanın en pahalı baharatı hangisi?|Safran|Karabiber|Kimyon|Tarçın
Paella hangi ülkenin yemeğidir?|İspanya|Portekiz|İtalya|Yunanistan`,
  tar: `Türkiye Cumhuriyeti hangi yıl ilan edildi?|1923|1920|1919|1938
İstanbul hangi yıl fethedildi?|1453|1071|1299|1517
Malazgirt Savaşı hangi yıl oldu?|1071|1176|1243|1453
TBMM hangi yıl açıldı?|1920|1923|1919|1922
Osmanlı Devleti'nin kurucusu kimdir?|Osman Bey|Orhan Bey|Ertuğrul Gazi|Fatih Sultan Mehmet
Mustafa Kemal Atatürk hangi şehirde doğdu?|Selanik|İstanbul|Manastır|Ankara
Ankara hangi yıl başkent oldu?|1923|1920|1925|1930
Türk kadını milletvekili seçme ve seçilme hakkını hangi yıl aldı?|1934|1923|1946|1950
Mustafa Kemal 19 Mayıs 1919'da nereye çıktı?|Samsun|Trabzon|İzmir|Sinop
Süleymaniye Camii'nin mimarı kimdir?|Mimar Sinan|Mimar Kemaleddin|Davud Ağa|Vedat Tek
Piramitleriyle ünlü eski uygarlık hangisi?|Mısır|Roma|Hitit|Fenike
Hititlerin başkenti neresiydi?|Hattuşa|Truva|Sardes|Efes
Tahta atıyla anlatılan antik kent hangisi?|Truva|Bergama|Hattuşa|Perge
Parayı ilk basan uygarlık hangisi kabul edilir?|Lidyalılar|Hititler|Sümerler|Romalılar
Yazıyı ilk kullananlar kim kabul edilir?|Sümerler|Romalılar|Persler|Lidyalılar
Fransız Devrimi hangi yıl başladı?|1789|1689|1815|1848
İkinci Dünya Savaşı hangi yıl bitti?|1945|1918|1939|1950
Berlin Duvarı hangi yıl yıkıldı?|1989|1961|1979|1991
Ay'a ilk ayak basan insan kim?|Neil Armstrong|Yuri Gagarin|Buzz Aldrin|John Glenn
Uzaya çıkan ilk insan kim?|Yuri Gagarin|Neil Armstrong|Laika|Alan Shepard
Titanik hangi yıl battı?|1912|1905|1920|1898
Göbeklitepe hangi ilimizde?|Şanlıurfa|Gaziantep|Mardin|Diyarbakır`,
  san: `Mona Lisa'yı kim yaptı?|Leonardo da Vinci|Picasso|Van Gogh|Michelangelo
Yıldızlı Gece tablosu kime ait?|Van Gogh|Monet|Picasso|Dali
Kaplumbağa Terbiyecisi kimin tablosu?|Osman Hamdi Bey|İbrahim Çallı|Abidin Dino|Fikret Mualla
Çığlık tablosu kime ait?|Edvard Munch|Van Gogh|Klimt|Monet
Nobel Edebiyat Ödülü'nü alan ilk Türk yazar kim?|Orhan Pamuk|Yaşar Kemal|Nazım Hikmet|Elif Şafak
İnce Memed romanını kim yazdı?|Yaşar Kemal|Orhan Kemal|Kemal Tahir|Sabahattin Ali
Kürk Mantolu Madonna'yı kim yazdı?|Sabahattin Ali|Peyami Safa|Reşat Nuri Güntekin|Oğuz Atay
Çalıkuşu romanını kim yazdı?|Reşat Nuri Güntekin|Halide Edib Adıvar|Yakup Kadri|Ömer Seyfettin
Tutunamayanlar'ı kim yazdı?|Oğuz Atay|Yusuf Atılgan|Orhan Pamuk|Sait Faik
İstiklal Marşı'nın şairi kim?|Mehmet Akif Ersoy|Namık Kemal|Ziya Gökalp|Yahya Kemal
Romeo ve Juliet'i kim yazdı?|Shakespeare|Victor Hugo|Goethe|Tolstoy
Sefiller romanını kim yazdı?|Victor Hugo|Balzac|Dostoyevski|Zola
Suç ve Ceza'yı kim yazdı?|Dostoyevski|Tolstoy|Çehov|Gogol
Küçük Prens'i kim yazdı?|Saint-Exupéry|Jules Verne|Andersen|Lewis Carroll
Don Kişot'un yazarı kim?|Cervantes|Dante|Lorca|Homeros
Dokuzuncu Senfoni'yi işitme kaybına rağmen kim besteledi?|Beethoven|Mozart|Bach|Vivaldi
Dört Mevsim konçertoları kime ait?|Vivaldi|Bach|Chopin|Verdi
Karagöz'ün gölge oyunundaki arkadaşı kim?|Hacivat|Keloğlan|İbiş|Pişekâr
Piyanoda kaç tuş vardır?|88|76|92|64
Normal bir gitarda kaç tel vardır?|6|4|5|8
Bağlama ne tür bir çalgıdır?|Telli|Üflemeli|Vurmalı|Tuşlu
Sherlock Holmes'un yazarı kim?|Arthur Conan Doyle|Agatha Christie|Edgar Allan Poe|Maurice Leblanc`,
  dil: `Damlaya damlaya ne olur?|Göl|Sel|Deniz|Pınar
Sakla samanı, gelir ...|Zamanı|Kışı|İneği|Pazarı
Bir elin nesi var, iki elin ... var.|Sesi|Gücü|İşi|Süsü
Ağaç yaşken ...|Eğilir|Kesilir|Dikilir|Sulanır
Gülme komşuna, gelir ...|Başına|Kapına|Yanına|Evine
Dost kara günde ...|Belli olur|Yalnız kalır|Uzaklaşır|Güldürür
Ayağını ... göre uzat.|Yorganına|Yatağına|Boyuna|Halına
Bal tutan ... yalar.|Parmağını|Kaşığını|Kavanozu|Elini
Üzüm üzüme baka baka ...|Kararır|Olgunlaşır|Tatlanır|Kurur
Görünen köy ... istemez.|Kılavuz|Yol|Araba|Harita
Etekleri zil çalmak ne demek?|Çok sevinmek|Çok korkmak|Acele etmek|Utanmak
Ağzı kulaklarına varmak ne demek?|Çok sevinmek|Bağırmak|Çok yemek|Şaşırmak
Pabucu dama atılmak ne demek?|Gözden düşmek|Zengin olmak|Yola çıkmak|Kavga etmek
Çam devirmek ne demek?|Pot kırmak|Çok çalışmak|Güçlü olmak|Ormana gitmek
Kulak misafiri olmak ne demek?|İstemeden duymak|Eve konuk gitmek|Yüksek sesle konuşmak|Hiç dinlememek
"Hızlı" sözünün eş anlamlısı hangisi?|Süratli|Yavaş|Ağır|Durgun
"Cömert" sözünün zıt anlamlısı hangisi?|Cimri|Zengin|İyi|Eli açık
Türk alfabesinde kaç harf vardır?|29|26|28|31
Türk alfabesinde kaç ünlü harf vardır?|8|5|6|10
Hangi harf Türk alfabesinde yoktur?|W|Ğ|J|Ö
"Merhaba" İtalyancada nasıl denir?|Ciao|Hola|Hallo|Salut
"Teşekkürler" İspanyolcada nasıl denir?|Gracias|Grazie|Merci|Danke` };
// en yakın tahmin: soru|cevap|en az|en çok|birim
const S = `İstanbul'daki 15 Temmuz Şehitler Köprüsü hangi yıl açıldı?|1973|1940|2000|
Ağrı Dağı kaç metredir?|5137|3000|8000|metre
Everest kaç metredir?|8849|5000|12000|metre
Eyfel Kulesi hangi yıl tamamlandı?|1889|1800|1960|
İnsan vücudunda (yetişkinde) kaç kemik vardır?|206|100|400|kemik
Türkiye'de kaç il vardır?|81|50|110|il
Yetişkin bir insanda en çok kaç diş olur? (20'lik dişler dahil)|32|16|50|diş
Bir yılda kaç saat vardır? (365 gün)|8760|3000|15000|saat
İlk iPhone hangi yıl satışa çıktı?|2007|1995|2015|
Dünya'nın Ay'a ortalama uzaklığı kaç bin kilometredir?|384|100|900|bin km
Van Gölü'nün yüzölçümü yaklaşık kaç kilometrekare?|3713|1000|9000|km²
Bir basketbol potası kaç santimetre yüksektedir?|305|200|450|cm
Bir maraton kaç metredir?|42195|30000|60000|metre
Mimar Sinan hangi yıl öldü?|1588|1400|1750|
Ses havada saniyede yaklaşık kaç metre gider?|343|100|900|metre
Dünyanın çevresi ekvatorda yaklaşık kaç kilometredir?|40075|15000|80000|km
Bir destede kaç oyun kâğıdı vardır? (joker hariç)|52|30|80|kâğıt
İnsanlı ilk Ay inişi hangi yıl oldu?|1969|1940|1990|
Kızılırmak kaç kilometre uzunluğundadır?|1355|500|3000|km
Bir tam gün kaç dakikadır?|1440|600|3000|dakika
Ayasofya hangi yıl tamamlandı?|537|100|1300|
Dubai'deki Burj Khalifa gökdeleni kaç metredir?|828|400|1300|metre
Güneş ışığı Dünya'ya yaklaşık kaç saniyede ulaşır?|499|60|1500|saniye
Fatih Sultan Mehmet İstanbul'u aldığında kaç yaşındaydı?|21|14|50|yaş`;
export const SORU = Object.fromEntries(Object.entries(H).map(([k, t]) => [k, t.split('\n').map((s) => s.split('|'))])), TAHMIN = S.split('\n').map((s) => { const [q, c, a, b, u] = s.split('|'); return { q, c: +c, a: +a, b: +b, u }; });
