// Components keep authored asset paths stable; only delivery origin changes.
const archive='https://djnaoyaman.github.io/bpc-images/';
export function roadImage(value){
 if(typeof value!=='string')return value;
 const m=/^(?:\.\/|\/bpc-site\/)?((?:assets\/|noir\/\d+\/assets\/)[A-Za-z0-9_./-]+\.(?:webp|png|jpe?g|svg|gif|avif|ico|bmp))([?#].*)?$/i.exec(value);
 if(!m || m[1].split('/').some(s=>s==='..'||s==='.'||!s))return value;
 return archive+m[1]+(m[2]||'');
}
