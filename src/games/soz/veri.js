export const CIZ = 'ev,araba,güneş,kedi,köpek,balık,ağaç,çiçek,şemsiye,uçak,gemi,bisiklet,tren,roket,ay,yıldız,bulut,yağmur,kardan adam,gökkuşağı,dağ,ada,palmiye,kaktüs,mantar,elma,muz,karpuz,çilek,limon,ananas,üzüm,havuç,mısır,ekmek,pizza,hamburger,dondurma,pasta,yumurta,peynir,çay bardağı,cezve,çaydanlık,simit,şiş kebap,çatal,kaşık,bıçak,tencere,tava,buzdolabı,televizyon,telefon,bilgisayar,lamba,mum,saat,anahtar,kilit,kapı,pencere,merdiven,sandalye,masa,yatak,yastık,ayna,tarak,diş fırçası,makas,çekiç,testere,süpürge,kova,çadır,ateş,köprü,cami,kale,yel değirmeni,deniz feneri,piramit,hazine,korsan,hayalet,cadı,vampir,robot,uzaylı,astronot,melek,kral,prenses,ejderha,dinozor,denizkızı,fil,zürafa,aslan,maymun,tavşan,kaplumbağa,yılan,timsah,penguen,ahtapot,köpekbalığı,balina,yengeç,kelebek,arı,örümcek,salyangoz,kurbağa,horoz,tavuk,ördek,baykuş,kartal,papağan,at,inek,koyun,deve,eşek,kirpi,sincap,gözlük,şapka,ayakkabı,çorap,eldiven,atkı,kravat,elbise,pantolon,yüzük,taç,çanta,valiz,top,uçurtma,salıncak,kaydırak,kaykay,balon,hediye,davul,gitar,piyano,zil,mikrofon,kalem,kitap,okul,otobüs,ambulans,itfaiye,kamyon,traktör,helikopter,balon,denizaltı,paraşüt,kalp,göz,kulak,burun,el,ayak,bıyık,iskelet,diş,beyin,bebek,palyaço,futbolcu,balerin,aşçı,doktor,berber,kaleci,uyumak,koşmak,yüzmek,balık tutmak,düğün,piknik,trafik ışığı,asansör,çöp kutusu,mangal,nargile,kum saati,pusula,harita,bayrak,madalya,şelale,yanardağ,fırtına,kutup ayısı,Nasreddin Hoca'.split(',').filter((x, i, a) => a.indexOf(x) === i && x !== 'nargile');
export const YER = `Hastane|doktor,hemşire,hasta,ziyaretçi,temizlikçi,ambulans şoförü,eczacı
Düğün salonu|gelin,damat,kayınvalide,fotoğrafçı,garson,davetsiz misafir,halay başı
Okul|öğretmen,müdür,öğrenci,kantinci,hademe,veli,servisçi
Plaj|cankurtaran,turist,mısırcı,şezlongcu,sörfçü,çocuk,güneşte yanan amca
Uçak|pilot,hostes,yolcu,uçmaktan korkan,ağlayan bebek,yardımcı pilot,iş insanı
Vapur|kaptan,çaycı,simitçi,martı besleyen,turist,öğrenci,geç kalan yolcu
Berber|usta,çırak,müşteri,sıra bekleyen,çaycı,damat,gazete okuyan
Stadyum|hakem,kaleci,taraftar,teknik direktör,spiker,çekirdekçi,top toplayıcı
Sinema|biletçi,mısırcı,seyirci,telefonla konuşan,filmi anlatan,makinist,uyuyan
Pazar yeri|manav,balıkçı,pazarlıkçı teyze,zabıta,poşet taşıyan çocuk,peynirci,hırsız
Hamam|tellak,natır,müşteri,turist,kasiyer,damat,külhancı
Kahvehane|kahveci,okeyci,emekli,tavlacı,seyreden,muhtar,garson
Sirk|palyaço,cambaz,sihirbaz,aslan terbiyecisi,biletçi,seyirci,akrobat
Otel|resepsiyonist,kat görevlisi,turist,müdür,balayı çifti,şef,bavulcu
Hapishane|gardiyan,mahkûm,müdür,avukat,aşçı,ziyaretçi,kaçmayı planlayan
Uzay istasyonu|kaptan,mühendis,bilim insanı,doktor,acemi astronot,turist,robot
Korsan gemisi|kaptan,aşçı,dümenci,esir,gözcü,papağan,topçu
Müze|rehber,güvenlik,turist,ressam,öğrenci,müdür,hırsız
Restoran|şef,garson,müşteri,bulaşıkçı,yemek eleştirmeni,kasiyer,vale
Benzinlik|pompacı,kamyoncu,marketçi,yolda kalan,tatilci aile,motorcu,müdür
Köy|muhtar,çoban,çiftçi,imam,bakkal,dede,şehirden gelen torun
Metro|makinist,yolcu,müzisyen,güvenlik,turist,uyuyan,öğrenci
Kütüphane|görevli,öğrenci,yazar,fısıldayan,uyuyan,profesör,çocuk
Spor salonu|antrenör,üye,ilk günü olan,aynaya bakan,temizlikçi,kasiyer,boksör
Mahkeme|hâkim,avukat,sanık,tanık,savcı,kâtip,gazeteci
Lunapark|biletçi,çocuk,baba,pamuk şekerci,midesi bulanan,tamirci,palyaço
Noter|noter,kâtip,araba alan,araba satan,emlakçı,sıra bekleyen,emekli
Film seti|yönetmen,başrol,figüran,kameraman,makyöz,senarist,dublör
Kamp alanı|izci,rehber,ayıdan korkan,balıkçı,gitar çalan,çadırı kuramayan,doğa fotoğrafçısı
Kuaför|kuaför,gelin,müşteri,çırak,manikürcü,dedikoducu,sıra bekleyen`.split('\n').map((l) => { const [y, r] = l.split('|'); return [y, r.split(',')]; });
export const SORU = ['Buraya en son ne zaman geldin?', 'Burada ne giyilir?', 'Burası kalabalık mı olur?', 'Buraya çocuk getirir misin?', 'Burada en sinir bozucu şey ne?', 'Gece mi gündüz mü gelinir?', 'Burada ne kokar?', 'Buraya girmek için para verdin mi?', 'Burada ne kadar kalırsın?', 'Yanında ne getirirdin?', 'Burada bağırsan ne olur?', 'Buradan nasıl çıkılır?', 'Burada karnını doyurabilir misin?', 'Burada çalışmak ister miydin?', 'Burada kiminle tanışırsın?', 'Hava nasıl burada?'];
export const HARF = 'ABCÇDEFGHIİKLMNOÖPRSŞTUÜVYZ', KAT = ['İsim', 'Şehir', 'Hayvan', 'Bitki', 'Eşya'];
