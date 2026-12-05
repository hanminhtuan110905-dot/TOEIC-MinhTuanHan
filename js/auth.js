let mode='login';
const $=id=>document.getElementById(id);
const next=new URLSearchParams(location.search).get('next');
const allowed=['home','practice','theory','vocab','errors','roadmap','stats','settings','soon','profile','dashboard','mock','placement'];
const destination=next==='reading'?'reading.html': 'index.html'+(allowed.includes(next)&&next!=='home'?'#'+next:'');
let authSubmitting=false;
async function skipLoginIfSignedIn(){
 if(authSubmitting)return;
 try{const r=await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store'});if(r.ok&&(await r.json()).user&&!authSubmitting)location.replace(destination);}catch{}
}
window.addEventListener('pageshow',skipLoginIfSignedIn);
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===b));$('submitBtn').textContent=mode==='login'?'Đăng nhập':'Tạo tài khoản';$('password').autocomplete=mode==='login'?'current-password':'new-password';$('authMessage').textContent=''});
$('authForm').onsubmit=async e=>{e.preventDefault();if(authSubmitting)return;authSubmitting=true;$('submitBtn').disabled=true;$('authMessage').textContent='Đang xử lý...';try{const r=await fetch('/api/auth/'+mode,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({email:$('email').value,password:$('password').value})});const data=await r.json();if(!r.ok)throw Error(data.error||'Có lỗi');location.replace(destination);}catch(err){$('authMessage').textContent=err.message;$('submitBtn').disabled=false;authSubmitting=false;}};
