# Görsel değiştirme

Aşağıdaki adla bir `.png` (ya da `.webp`) dosyasını ilgili klasöre koyman yeter. Kod değiştirmeye gerek yok.
Dosya yoksa oyun kendi basit çizimini gösterir. Aynı ada iki uzantı koyarsan `.png` kullanılır.

## public/art/karakter  (şeffaf arka plan, bel üstü, en az 720x720)
| Dosya | Karakter |
|---|---|
| bey | Bey (oyuncu) |
| hatun | Gülbahar Hatun |
| bilge | Korkut Ata |
| alp | Alper Alp |
| elci | Elçi İnci |
| casus | Gölge |
| dusman | Kara Han |
| tuccar | Tüccar Yakup |

## public/art/bina  (şeffaf arka plan, izometrik, alt kenar binanın tabanı, boşluksuz kırpılmış)
konak, tarla, oduncu, maden, ambar, kisla, ordugah, kule, top, sur, demirci, usta
İstersen 5. seviye ve üstü için ayrı görsel: konak_5, kisla_5 ...

## public/art/asker  (şeffaf arka plan, ayaklar alt kenarda)
piyade, okcu, atli, kocbasi, muhafiz

## public/art/arkaplan  (dikey, 720x1280)
sahne: ara sahnelerin arkasındaki mekân

Haritadaki küçük simgeler `public/kenney` klasöründedir (adları `src/game/sprites.js` içinde).
