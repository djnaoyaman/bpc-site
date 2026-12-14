// Components keep authored asset paths stable; only delivery origin changes.
const archive='https://djnaoyaman.github.io/bpc-images/';
// The validated image bytes remain solely in bpc-images. Pin this known subset during Pages recovery.
const vermeerDeliveryPin = "https://raw.githubusercontent.com/djnaoyaman/bpc-images/b0d93740f90292eb04d501975019f13940c10c88/assets/noir-vermeer/";
const vermeerDeliveryFiles = new Set([
  "vermeer-08-p01.webp",
  "delft-mauritshuis-92-full.jpg",
  "vermeer-08-p03.webp",
  "vermeer-08-p04.webp",
  "delft-mauritshuis-92-detail-shadow-and-sun.webp",
  "vermeer-08-p05.webp",
  "vermeer-08-p06.webp",
  "vermeer-09-p01.webp",
  "diana-mauritshuis-406-full.jpg",
  "vermeer-09-p03.webp",
  "vermeer-09-p04.webp",
  "vermeer-09-p05.webp",
  "vermeer-09-p06.webp",
  "vermeer-10-p01.webp",
  "vermeer-10-p02.webp",
  "vermeer-10-p03.webp",
  "vermeer-10-p04.webp",
  "vermeer-10-p05.webp",
  "vermeer-10-p06.webp"
]);
const vermeer11Pin = "https://raw.githubusercontent.com/djnaoyaman/bpc-images/d9655e95704d3994dee2bdd3582ffc01e05b2c6b/assets/noir-vermeer/";
const vermeer11Files = new Set(["vermeer-11-p01.webp", "vermeer-11-p02.webp", "vermeer-11-p03.webp", "vermeer-11-p04.webp", "vermeer-11-p05.webp", "vermeer-11-p06.webp"]);
const vermeer12Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/410535f0ea916e0a3cbf60cef5582eac8fef12e8/assets/noir-vermeer/";
const vermeer12Files=new Set(["vermeer-12-p01.webp", "geographer-stadel-1149-full.jpg", "vermeer-12-p03.webp", "vermeer-12-p04.webp", "vermeer-12-p05.webp", "vermeer-12-p06.webp"]);
const vermeer13Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/d349f5fa19e07b9402ea1f6eb3680a4cb3ab80e6/assets/noir-vermeer/";
const vermeer13Files=new Set(["vermeer-13-p01.webp", "bosch-ecce-homo-stadel-1577-full.jpg", "vermeer-13-p03.webp", "vermeer-13-p04.webp", "vermeer-13-p05.webp", "vermeer-13-p06.webp"]);
const vermeer14Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/aff3fb8fbd5da91e7a4f84cf50bb4ebde7870a0b/assets/noir-vermeer/";
const vermeer14Files=new Set(["vermeer-14-p01.webp", "vermeer-wineglass-braunschweig-gg316-full.jpg", "vermeer-14-p03.webp", "vermeer-14-p04.webp", "vermeer-14-p05.webp", "vermeer-14-p06.webp"]);
const vermeer15Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/b4262e9f3e6cee73756fab837c2c1621908ffe44/assets/noir-vermeer/";
const vermeer15Files=new Set(["vermeer-15-p01.jpg", "vermeer-15-p02.webp", "vermeer-15-p03.webp", "vermeer-15-p04.webp", "vermeer-15-p05.webp", "vermeer-15-p06.webp"]);
const vermeer16Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/1fe7074129871969243f197542657373b37fa7aa/assets/noir-vermeer/";
const vermeer16Files=new Set(["vermeer-16-p01.webp", "vermeer-16-glass-of-wine-912c.jpg", "vermeer-16-p03.webp", "vermeer-16-p04.webp", "vermeer-16-p05.webp", "vermeer-16-p06.webp"]);
const vermeer17Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/0d2228f98ce732d858c73d1bff04899033c24cf5/assets/noir-vermeer/";
const vermeer17Files=new Set(["vermeer-17-p01.webp", "vermeer-17-pearl-necklace-912b.jpg", "vermeer-17-p03.webp", "vermeer-17-p04.webp", "vermeer-17-p05.webp", "vermeer-17-p06.webp"]);
const vermeer18Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/464dbfb10e5dd50cf2eecc9836e2b52e30fd39c9/assets/noir-vermeer/";
const vermeer18Files=new Set(["vermeer-18-p01.webp", "vermeer-18-p02.webp", "vermeer-18-p03.webp", "vermeer-18-p04.webp", "vermeer-18-p05.webp", "vermeer-18-p06.webp"]);
const vermeer19Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/5137c837919ffbdee0ba5d982b2019d2550d5a93/assets/noir-vermeer/";
const vermeer19Files=new Set(["vermeer-19-p01.webp", "vermeer-19-p02.webp", "vermeer-19-p03.webp", "vermeer-19-p04.webp", "vermeer-19-p05.webp", "vermeer-19-p06.webp"]);
const vermeer20Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/b5747f1039e9b14d6518526ad28f0e6bddef5c83/assets/noir-vermeer/";
const vermeer20Files=new Set(["vermeer-20-p01.webp", "vermeer-20-letter-at-window-1336-prerestoration.jpg", "vermeer-20-p03.webp", "vermeer-20-p04.webp", "vermeer-20-p05.webp", "vermeer-20-p06.webp"]);
const vermeer21Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/ffcde9ce4cf580b3f7e126e53a4891d762b30e9c/assets/noir-vermeer/";
const vermeer21Files=new Set(["vermeer-21-p01.webp","vermeer-21-procuress-1335-full.jpg","vermeer-21-p03.webp","vermeer-21-p04.webp","vermeer-21-p05.webp","vermeer-21-p06.webp"]);
const chapter22Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/9e79eccae2ff03fb5a57804454cb4384a48b2746/assets/noir-vermeer/";
const chapter22Files=new Set(["vermeer-22-p01.jpg","vermeer-22-p02.jpg","vermeer-22-p03.jpg","vermeer-22-p04.jpg","vermeer-22-p05.jpg","vermeer-22-p06.jpg"]);
const chapter44Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/b4953b6d303e213f79fa253f0885636d20004880/assets/noir-vermeer/";
const chapter44Files=new Set(["vermeer-23-p01.webp","vermeer-23-p02.webp","vermeer-23-p03.webp","vermeer-23-p04.webp","vermeer-23-p05.webp","vermeer-23-p06.webp","vermeer-31-p01.webp","vermeer-31-p02.webp","vermeer-31-p03.webp","vermeer-31-p04.webp","vermeer-31-p05.webp","vermeer-31-p06.webp","vermeer-32-p01.webp","vermeer-32-p02-full.jpg","vermeer-32-p03.webp","vermeer-32-p04.webp","vermeer-32-p05.webp","vermeer-32-p06.webp","vermeer-33-p01.webp","vermeer-33-p02-full.jpg","vermeer-33-p03.webp","vermeer-33-p04.webp","vermeer-33-p05.webp","vermeer-33-p06.webp","vermeer-35-p01.webp","vermeer-35-p02.webp","vermeer-35-p03.webp","vermeer-35-p04.webp","vermeer-35-p05.webp","vermeer-35-p06.webp","vermeer-36-p01.webp","vermeer-36-p02-full.jpg","vermeer-36-p03.webp","vermeer-36-p04.webp","vermeer-36-p05.webp","vermeer-36-p06.webp","vermeer-37-p01.webp","vermeer-37-p02.webp","vermeer-37-p03.webp","vermeer-37-p04.webp","vermeer-37-p05.webp","vermeer-37-p06.webp","vermeer-38-p01.webp","vermeer-38-p02.webp","vermeer-38-p03.webp","vermeer-38-p04.webp","vermeer-38-p05.webp","vermeer-38-p06.webp","vermeer-39-p01.webp","vermeer-39-p02.webp","vermeer-39-p03.webp","vermeer-39-p04.webp","vermeer-39-p05.webp","vermeer-39-p06.webp","vermeer-40-p01.webp","vermeer-40-p02-full.webp","vermeer-40-p03.webp","vermeer-40-p04-full.webp","vermeer-40-p05.webp","vermeer-40-p06.webp","vermeer-41-p01.webp","vermeer-41-p02-full.webp","vermeer-41-p03.webp","vermeer-41-p04.webp","vermeer-41-p05.webp","vermeer-41-p06.webp","vermeer-42-p01.webp","vermeer-42-p02-full.webp","vermeer-42-p03.webp","vermeer-42-p04.webp","vermeer-42-p05.webp","vermeer-42-p06.webp","vermeer-43-p01.webp","vermeer-43-p02.webp","vermeer-43-p03-full.webp","vermeer-43-p04.webp","vermeer-43-p05.webp","vermeer-43-p06.webp","vermeer-44-p01.webp","vermeer-44-p02.webp","vermeer-44-p04.webp","vermeer-44-p05.webp","vermeer-44-p06.webp"]);
const margePin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/b4953b6d303e213f79fa253f0885636d20004880/assets/noir-vermeer/";
const margeImages=new Set(["vermeer-01-p02-marge-v1.webp", "vermeer-01-p06-marge-v1.webp", "vermeer-02-p03-marge-v1.webp", "vermeer-02-p04-marge-v1.webp", "vermeer-07-p02-marge-v1.webp", "vermeer-07-p04-marge-v1.webp", "vermeer-07-p05-marge-v1.webp", "vermeer-09-p04-marge-v1.webp", "vermeer-09-p05-marge-v1.webp", "vermeer-11-p04-marge-v1.webp", "vermeer-14-p01-marge-v1.webp", "vermeer-14-p03-marge-v1.webp", "vermeer-16-p03-marge-v1.webp", "vermeer-19-p02-marge-v1.webp", "vermeer-19-p04-marge-v1.webp", "vermeer-20-p04-marge-v1.webp", "vermeer-20-p06-marge-v1.webp", "vermeer-21-p04-marge-v1.webp"]);
const chapter26Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/4d44c1d527791bc5e2450afd10d73ab79f37400c/assets/noir-vermeer/";
const chapter26Files=new Set(["vermeer-24-p01.webp","vermeer-24-p02-full.webp","vermeer-24-p03.webp","vermeer-24-p04.webp","vermeer-24-p05.webp","vermeer-24-p06.webp","vermeer-25-p01.webp","vermeer-25-p02-full.webp","vermeer-25-p03.webp","vermeer-25-p04.webp","vermeer-25-p05.webp","vermeer-25-p06.webp","vermeer-26-p01.webp","vermeer-26-p02-full.webp","vermeer-26-p03.webp","vermeer-26-p04.webp","vermeer-26-p05.webp","vermeer-26-p06.webp"]);
const chapter47Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/98b59f445d1476d20d0d3b983095076daefb20c7/assets/noir-vermeer/";
const chapter47Files=new Set(["vermeer-27-p01.webp","vermeer-27-p02.webp","vermeer-27-p03.webp","vermeer-27-p04.webp","vermeer-27-p05.webp","vermeer-27-p06.webp","vermeer-28-p01.webp","vermeer-28-p03.webp","vermeer-28-p04.webp","vermeer-28-p05.webp","vermeer-28-p06.webp","vermeer-29-p01.webp","vermeer-29-p02.webp","vermeer-29-p03.webp","vermeer-29-p04.webp","vermeer-29-p05.webp","vermeer-29-p06.webp","vermeer-30-p01.webp","vermeer-30-p02.webp","vermeer-30-p03.webp","vermeer-30-p04.webp","vermeer-30-p05.webp","vermeer-30-p06.webp","vermeer-45-p01.webp","vermeer-45-p02-full.jpg","vermeer-45-p03.webp","vermeer-45-p04.webp","vermeer-45-p05.webp","vermeer-45-p06.webp","vermeer-46-p01.webp","vermeer-46-p02.webp","vermeer-46-p03.webp","vermeer-46-p04.webp","vermeer-46-p05.webp","vermeer-46-p06.webp","vermeer-47-p01.webp","vermeer-47-p02-full.jpg","vermeer-47-p03.webp","vermeer-47-p04.webp","vermeer-47-p05.webp","vermeer-47-p06.webp"]);
const chapter58Pin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/7b6386938ad1fa2b5e00023d632fb8130d7e1a71/assets/noir-vermeer/";
const chapter58Files=new Set(["vermeer-48-p01.webp","vermeer-48-p02.webp","vermeer-48-p03.webp","vermeer-48-p04.webp","vermeer-48-p05.webp","vermeer-48-p06.webp","vermeer-50-p01.webp","vermeer-50-p02.webp","vermeer-50-p03.webp","vermeer-50-p04.webp","vermeer-50-p05.webp","vermeer-50-p06.webp","vermeer-51-p01.webp","vermeer-51-p02.webp","vermeer-51-p03.webp","vermeer-51-p04.webp","vermeer-51-p05.webp","vermeer-51-p06.webp","vermeer-52-p01.webp","vermeer-52-p02-full.jpg","vermeer-52-p03.webp","vermeer-52-p04.webp","vermeer-52-p05.webp","vermeer-52-p06.webp","vermeer-53-p01.webp","vermeer-53-p02-full.jpg","vermeer-53-p03.webp","vermeer-53-p04.webp","vermeer-53-p05.webp","vermeer-53-p06.webp","vermeer-54-p01.webp","vermeer-54-p02.webp","vermeer-54-p03.webp","vermeer-54-p04.webp","vermeer-54-p05.webp","vermeer-54-p06.webp","vermeer-55-p01.webp","vermeer-55-p02.webp","vermeer-55-p03.webp","vermeer-55-p04.webp","vermeer-55-p05.webp","vermeer-55-p06.webp","vermeer-56-p01.webp","vermeer-56-p02.webp","vermeer-56-p03.webp","vermeer-56-p04.webp","vermeer-56-p05.webp","vermeer-56-p06.webp","vermeer-57-p01.webp","vermeer-57-p03.webp","vermeer-57-p04.webp","vermeer-57-p05.webp","vermeer-57-p06.webp","vermeer-58-p01.webp","vermeer-58-p02.webp","vermeer-58-p03.webp","vermeer-58-p04.webp","vermeer-58-p05.webp","vermeer-58-p06.webp"]);
const finalMuseumLinkPin="https://raw.githubusercontent.com/djnaoyaman/bpc-images/0c51bcdcf7faad602664f734ec6c7142273a9bbd/assets/noir-vermeer/";
const finalMuseumLinkFiles=new Set(["vermeer-34-p01.webp","vermeer-34-p03.webp","vermeer-34-p04.webp","vermeer-34-p06.webp","vermeer-34-p07.webp","vermeer-34-p08.webp","vermeer-34-p10.webp","vermeer-49-p01.webp","vermeer-49-p03.webp","vermeer-49-p04.webp","vermeer-49-p05.webp","vermeer-49-p06.webp"]);
export function roadImage(value){
 if(typeof value!=='string')return value;
 const m=/^(?:\.\/|\/bpc-site\/)?((?:assets\/|noir\/\d+\/assets\/)[A-Za-z0-9_./-]+\.(?:webp|png|jpe?g|svg|gif|avif|ico|bmp))([?#].*)?$/i.exec(value);
 if(!m || m[1].split('/').some(s=>s==='..'||s==='.'||!s))return value;
 const work=m[1].startsWith('assets/noir-vermeer/')?m[1].slice('assets/noir-vermeer/'.length):'';
 if(chapter22Files.has(work))return chapter22Pin+work;
 if(margeImages.has(work))return margePin+work;
 if(chapter44Files.has(work))return chapter44Pin+work;
 if(chapter26Files.has(work))return chapter26Pin+work;
 if(chapter47Files.has(work))return chapter47Pin+work;
 if(chapter58Files.has(work))return chapter58Pin+work;
 if(finalMuseumLinkFiles.has(work))return finalMuseumLinkPin+work;
 if(vermeer21Files.has(work))return vermeer21Pin+work;
 if(vermeer20Files.has(work))return vermeer20Pin+work;
 if(vermeer19Files.has(work))return vermeer19Pin+work;
 if(vermeer18Files.has(work))return vermeer18Pin+work;
 if(vermeer17Files.has(work))return vermeer17Pin+work;
 if(vermeer16Files.has(work))return vermeer16Pin+work;
 if(vermeer15Files.has(work))return vermeer15Pin+work;
 if(vermeer14Files.has(work))return vermeer14Pin+work;
 if(vermeer13Files.has(work))return vermeer13Pin+work;
 if(vermeer12Files.has(work))return vermeer12Pin+work;
 if(vermeer11Files.has(work))return vermeer11Pin+work;
 if(vermeerDeliveryFiles.has(work))return vermeerDeliveryPin+work;
 return archive+m[1]+(m[2]||'');
}
