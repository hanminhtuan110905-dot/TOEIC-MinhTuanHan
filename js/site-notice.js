"use strict";

function showNotice(message, tone = "error") {
  let host = document.getElementById("siteToasts");
  if (!host) {
    host = document.createElement("div");
    host.id = "siteToasts";
    host.className = "site-toasts";
    document.body.append(host);
  }
  while (host.childElementCount >= 3) host.firstElementChild.remove();
  const box = document.createElement("div");
  box.className = "site-toast " + (tone === "success" ? "success" : "warning");
  box.setAttribute("role", tone === "success" ? "status" : "alert");
  const content = document.createElement("span");
  content.textContent = String(message);
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Đóng thông báo");
  close.onclick = () => box.remove();
  box.append(content, close);
  host.append(box);
  if (tone === "success") setTimeout(() => box.remove(), 4500);
}

function confirmNotice({title, message, accept = "Xác nhận", cancel = "Quay lại", warning = true}) {
  if (document.querySelector(".site-dialog[open]")) return Promise.resolve(false);
  return new Promise(resolve => {
    const dialog = document.createElement("dialog");
    dialog.className = "site-dialog" + (warning ? " warning" : "");
    dialog.setAttribute("aria-labelledby", "siteDialogTitle");
    dialog.setAttribute("aria-describedby", "siteDialogMessage");
    dialog.innerHTML = '<form method="dialog"><h2 id="siteDialogTitle"></h2><p id="siteDialogMessage"></p>' +
      '<div class="site-dialog-actions"><button autofocus value="cancel" class="btn btn-ghost"></button>' +
      '<button value="accept" class="btn btn-primary"></button></div></form>';
    dialog.querySelector("h2").textContent = title;
    dialog.querySelector("p").textContent = message;
    dialog.querySelector('[value="cancel"]').textContent = cancel;
    dialog.querySelector('[value="accept"]').textContent = accept;
    const opener = document.activeElement;
    dialog.addEventListener("close", () => {
      const answer = dialog.returnValue === "accept";
      dialog.remove();
      if (opener?.isConnected) opener.focus({preventScroll: true});
      resolve(answer);
    }, {once: true});
    document.body.append(dialog);
    dialog.showModal();
  });
}

function askNotice(message) {
  return confirmNotice({title: "Xác nhận thao tác", message});
}

function inputNotice(title,value) {
  if(document.querySelector(".site-dialog[open]"))return Promise.resolve(null);
  return new Promise(resolve=>{
    const dialog=document.createElement("dialog");
    dialog.className="site-dialog";
    dialog.setAttribute("aria-labelledby","siteInputTitle");
    dialog.innerHTML='<form method="dialog"><h2 id="siteInputTitle"></h2><input autofocus required maxlength="160">'+
      '<div class="site-dialog-actions"><button value="cancel" formnovalidate class="btn btn-ghost">Hủy</button>'+
      '<button value="accept" class="btn btn-primary">Lưu</button></div></form>';
    const input=dialog.querySelector("input");
    dialog.querySelector("h2").textContent=title;
    input.setAttribute("aria-labelledby","siteInputTitle");
    input.value=value || "";
    dialog.addEventListener("close",()=>{
      const answer=dialog.returnValue==="accept"?input.value:null;
      dialog.remove();
      resolve(answer);
    },{once:true});
    document.body.append(dialog);
    dialog.showModal();
    input.select();
  });
}
