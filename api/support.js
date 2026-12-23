const QRCode = require('qrcode');
function tlv(id,value){if(typeof value!=='string'||value.length>99||!/^[\x20-\x7E]*$/.test(value))throw Error('Invalid BR Code field');return id+String(value.length).padStart(2,'0')+value;}
function crc16(s){let crc=0xffff;for(const b of Buffer.from(s,'ascii')){crc^=b<<8;for(let i=0;i<8;i++)crc=((crc&0x8000)?(crc<<1)^0x1021:crc<<1)&0xffff;}return crc.toString(16).toUpperCase().padStart(4,'0');}
function normalize(s,n){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 .-]/g,'').trim().slice(0,n);}
function pixPayload(key,name,city){const account=tlv('00','br.gov.bcb.pix')+tlv('01',key);const body=tlv('00','01')+tlv('26',account)+tlv('52','0000')+tlv('53','986')+tlv('58','BR')+tlv('59',normalize(name,25))+tlv('60',normalize(city,15))+tlv('62',tlv('05','***'))+'6304';return body+crc16(body);}
module.exports=async function(req,res){
res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('X-Content-Type-Options','nosniff');
if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'method'});}
const key=(process.env.SUPPORT_PIX_KEY||'').trim(),name=(process.env.SUPPORT_PIX_NAME||'').trim(),city=(process.env.SUPPORT_PIX_CITY||'').trim();
if(!key||!name||!city)return res.status(503).json({error:'unavailable'});
try{const payload=pixPayload(key,name,city);const qr=await QRCode.toDataURL(payload,{errorCorrectionLevel:'M',margin:4,width:320,color:{dark:'#10281eff',light:'#ffffffff'}});return res.status(200).json({key,name,payload,qr});}catch{return res.status(503).json({error:'unavailable'});}
};
