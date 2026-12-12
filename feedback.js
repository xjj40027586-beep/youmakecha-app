"use strict";
const form = document.querySelector("#feedback form");
const message = form.elements.message;
const sendButton = form.querySelector("button");
const result = document.querySelector("#result");
const count = form.querySelector(".count");
const install = document.querySelector("#install");
function reveal(){
  if(location.hash==="#install") install.open = true;
}
document.querySelector(".help").addEventListener("click",()=>{install.open=true;});
window.addEventListener("hashchange",reveal);
reveal();
function announce(text, error=false){
  result.classList.toggle("error",error);
  result.textContent = text;
}
function update(){
  count.textContent = Array.from(message.value).length+" / 600";
  announce("");
}
message.addEventListener("input",update);
form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(sendButton.disabled) return;
  if(Array.from(message.value.trim()).length<5){announce("请至少填写 5 个字。",true);message.focus();return;}
  const data = Object.fromEntries(new FormData(form));
  form.setAttribute("aria-busy","true");
  message.disabled=sendButton.disabled=form.elements.category.disabled=true;
  sendButton.textContent="提交中…";
  announce("");
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),18000);
  try{
    const response=await fetch("https://youmakecha.icyjam7.chatgpt.site/feedback",{
      method:"POST",mode:"cors",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",
      headers:{"Content-Type":"application/json"},body:JSON.stringify(data),signal:controller.signal
    });
    const info=await response.json();
    if(response.status===201 && info.ok){
      form.reset();update();announce("意见已收到，谢谢你的反馈。");
    }else announce(info.error||"暂时无法保存意见，请稍后重试。",true);
  }catch{ announce("尚未确认提交结果，请检查网络后再试。",true); }
  finally{
    clearTimeout(timer);
    form.setAttribute("aria-busy","false");
    message.disabled=sendButton.disabled=form.elements.category.disabled=false;
    sendButton.textContent="提交意见";
  }
});
